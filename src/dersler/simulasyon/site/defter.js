// Çamlık Sitesi · Ocak 2027. Bütün kayıtlar kurgusal, para birimi TL.
// Tamamlanan günler bir kez işlenir. Bir taslağı açıp kapatmak kasayı değiştirmez.
export const residents = ['Ece','Bora','Duru','Can','İpek','Cem','Suna','Umut','İdil','Ali','Naz','Mert'];
export const units = residents.map((_,i) => (i<6?'A':'B')+(i%6+1));
export const board = 'kurul@camlik.ornek';
export const self = 'yonetim@camlik.ornek';
export const audience = ['a-blok@camlik.ornek','b-blok@camlik.ornek'];
export const weeks = ['Devir ve aidat','İşletme ve bakım','Denetim ve toplantı','Kararlar ve kapanış'];
export const dates = [4,5,6,7,8,11,12,13,14,15,18,19,20,21,22,25,26,27,28,29];
export const money = n => n.toLocaleString('tr-TR')+' TL';
export const sum = a => a.reduce((n,v)=>n+v,0);
export const offers = [
  {name:'Doruk',base:2950,extra:450,months:6,arrival:15},
  {name:'Ada',base:3200,extra:400,months:12,arrival:15},
  {name:'Koru',base:3650,extra:250,months:24,arrival:14},
];
export const feeFor = name => 1000 + [...(name || '')].reduce((n,c)=>(n+c.codePointAt(0))%3,0)*100;
export function ledger(days, fallback=1000) {
  const n = days.length;
  const fee = days[0]?.fee || fallback;
  const firm = offers.find(o => o.name === days[8]?.firm) || offers[1];
  const repair = firm.base+firm.extra;
  const opening = 8500;
  const carry = [0,300,0,0,0,0,0,-100,0,200,0,0];
  const amounts = [fee,fee+100,0,fee,fee,fee,fee,fee-100,fee,0,fee-300,fee];
  const dues = carry.map(v=>fee+v);
  const late = [[5,2,fee],[5,10,300],[17,1,200],[17,9,fee]];
  const paid = amounts.map((v,i)=>(n>=3?v:0)+sum(late.filter(([d,u])=>u===i && d<=n).map(r=>r[2])));
  const debts = dues.map((v,i)=>v-paid[i]);
  const entries = [
    [1,'Devir',opening],[3,'İlk tahsilatlar',sum(amounts)],[5,'Geç gelen ödemeler',fee+300],
    [6,'Temizlik',-1800],[6,'Bahçe',-650],[6,'Sigorta',-950],[7,'Ortak su',-840],
    [12,firm.name+' · Bakım',-repair],[13,'Elektrik',-1260],[17,'İkinci tahsilat',fee+200],
    [18,'Hesap hizmeti',-60],
  ].filter(([d])=>d<=n);
  const expense = -sum(entries.map(e=>Math.min(0,e[2])));
  return {n,fee,opening,firm,repair,dues,carry,amounts,paid,debts,entries,expense,
    received:sum(paid),cash:sum(entries.map(e=>e[2])),due:sum(dues),remaining:sum(debts)};
}
