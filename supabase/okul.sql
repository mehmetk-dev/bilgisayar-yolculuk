-- Bilgisayar Dersleri & Robo ile Kodlama — Şifresiz ve cihaz onaysız sınıf kayıt şeması
create table if not exists public.ogrenciler (
  id uuid primary key default gen_random_uuid(),
  sinif text not null,
  ad text not null,
  unique (sinif, ad)
);

create table if not exists public.kayitlar (
  ogrenci uuid not null references public.ogrenciler(id) on delete cascade,
  alan text not null,
  veri jsonb not null,
  surum integer not null default 1,
  zaman timestamptz default now(),
  primary key (ogrenci, alan)
);

create table if not exists public.okul_ayar (
  anahtar text primary key,
  deger text not null
);

alter table public.ogrenciler enable row level security;
alter table public.kayitlar enable row level security;
alter table public.okul_ayar enable row level security;
revoke all on table public.ogrenciler, public.kayitlar, public.okul_ayar from anon, authenticated;

insert into public.okul_ayar (anahtar, deger)
-- Yeni kurulumun ilk parolasını yalnızca veritabanı yöneticisi okul_ayar tablosundan alır.
values ('admin_parola', gen_random_uuid()::text)
on conflict (anahtar) do nothing;

create or replace function public.okul(
  anahtar text default ''::text,
  islem text default ''::text,
  bilgi jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  sid uuid;
  s int;
  a text;
  n text;
  g text;
  v jsonb;
  admin_pw text;
begin
  if islem = 'liste' then
    return jsonb_build_object(
      'liste',
      coalesce((select jsonb_agg(to_jsonb(o) order by o.sinif, o.ad) from public.ogrenciler o), '[]'::jsonb)
    );
  end if;

  if islem = 'ozet' then
    return jsonb_build_object(
      'ozet',
      coalesce((
        select jsonb_agg(
          jsonb_build_object(
            'id', o.id,
            'sinif', o.sinif,
            'ad', o.ad,
            'pc', k_pc.veri,
            'robo', k_rb.veri,
            'maskot', k_mk.veri->>'ad',
            'zaman', (select max(k.zaman) from public.kayitlar k where k.ogrenci = o.id)
          )
          order by o.sinif, o.ad
        )
        from public.ogrenciler o
        left join public.kayitlar k_pc on k_pc.ogrenci = o.id and k_pc.alan = 'pc'
        left join public.kayitlar k_rb on k_rb.ogrenci = o.id and k_rb.alan = 'robo-ilerleme-v2'
        left join public.kayitlar k_mk on k_mk.ogrenci = o.id and k_mk.alan = 'robo-maskot'
      ), '[]'::jsonb)
    );
  end if;

  if islem in ('yonetici_ekle', 'yetki', 'guncelle', 'sil', 'parola_degistir') then
    select deger into admin_pw from public.okul_ayar where okul_ayar.anahtar = 'admin_parola';
    if admin_pw is null or coalesce(anahtar, '') <> admin_pw then
      raise exception 'yetki';
    end if;

    if islem = 'yetki' then
      return jsonb_build_object('ok', true);
    end if;

    if islem = 'parola_degistir' then
      n := trim(bilgi->>'yeni');
      if length(n) between 4 and 40 and n !~ '[[:cntrl:]]' then
        update public.okul_ayar set deger = n where okul_ayar.anahtar = 'admin_parola';
        return jsonb_build_object('ok', true);
      end if;
      raise exception 'parola';
    end if;

    sid := (bilgi->>'id')::uuid;

    if islem = 'sil' then
      delete from public.ogrenciler where id = sid;
      return jsonb_build_object('ok', true);
    end if;

    if islem = 'guncelle' then
      n := trim(bilgi->>'ad');
      g := trim(bilgi->>'sinif');
      if length(n) between 1 and 40 and length(g) between 1 and 40
         and n !~ '[<>":]' and g !~ '[<>":]'
         and n !~ '[[:cntrl:]]' and g !~ '[[:cntrl:]]' then
        if exists (
          select 1 from public.ogrenciler o
          where o.id <> sid and o.sinif = g and lower(o.ad) = lower(n)
        ) then
          raise exception 'var';
        end if;
        update public.ogrenciler set ad = n, sinif = g where id = sid;
        return jsonb_build_object('ok', true, 'id', sid, 'ad', n, 'sinif', g);
      end if;
      raise exception 'ad';
    end if;
  end if;

  if islem in ('ekle', 'yonetici_ekle') then
    n := trim(bilgi->>'ad');
    g := trim(bilgi->>'sinif');
    if length(n) between 1 and 40 and length(g) between 1 and 40
       and n !~ '[<>":]' and g !~ '[<>":]'
       and n !~ '[[:cntrl:]]' and g !~ '[[:cntrl:]]' then
      select o.id into sid from public.ogrenciler o where o.sinif = g and lower(o.ad) = lower(n) limit 1;
      if sid is null then
        if (select count(*) from public.ogrenciler) >= 2000 then
          raise exception 'limit';
        end if;
        insert into public.ogrenciler(sinif, ad) values (g, n) on conflict (sinif, ad) do nothing;
        select o.id into sid from public.ogrenciler o where o.sinif = g and lower(o.ad) = lower(n) limit 1;
      end if;
      return jsonb_build_object('id', sid);
    end if;
    raise exception 'ad';
  end if;

  sid := (bilgi->>'id')::uuid;

  if islem = 'oku' then
    return jsonb_build_object(
      'kayit',
      coalesce((
        select jsonb_object_agg(alan, jsonb_build_object('v', veri, 's', surum))
        from public.kayitlar
        where ogrenci = sid
      ), '{}'::jsonb)
    );
  end if;

  a := bilgi->>'alan';
  v := bilgi->'v';
  if islem = 'yaz'
     and a ~ '^(pc|robo-ilerleme-v2|robo-maskot|robo-taslak-[A-Za-z0-9_-]{1,100})$'
     and (jsonb_typeof(v) = 'object' or (a like 'robo-taslak-%' and v = 'null'::jsonb))
     and octet_length(v::text) < 2000000 then
    if (bilgi->>'s')::int = 0 then
      insert into public.kayitlar(ogrenci, alan, veri)
      values (sid, a, v)
      on conflict (ogrenci, alan) do nothing
      returning surum into s;
    else
      update public.kayitlar
      set veri = v, surum = surum + 1, zaman = now()
      where ogrenci = sid and alan = a and surum = (bilgi->>'s')::int
      returning surum into s;
    end if;
    return jsonb_build_object('s', s);
  end if;

  raise exception 'gecersiz';
end
$function$;
