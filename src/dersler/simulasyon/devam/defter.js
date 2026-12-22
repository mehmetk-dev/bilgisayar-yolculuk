import { cellReader } from '../hesap.js';
import { dates,money } from '../site/defter.js';
const sum=rows=>rows.reduce((s,row)=>s+row.at(-1),0);
const amounts=(rows,n)=>rows.filter(row=>row[0]<=n);
const history=(l,table)=>'<h2>Onaylanan hareketler</h2><p>Yalnızca tamamlanan günler · TL</p>'+
  table([['Ocak','Belge','Giriş','Çıkış'],...l.money.map(([d,t,v])=>[dates[d-1],t,v>0?v:'—',v<0?-v:'—'])]);
function balances(n,incoming,outgoing) {
  const ins=amounts(incoming,n),outs=amounts(outgoing,n);
  const received=sum(ins), expense=sum(outs);
  return {n,received,expense,cash:received-expense,money:[...ins,...outs.map(([d,t,v])=>[d,t,-v])].sort((a,b)=>a[0]-b[0])};
}
export const couriers=[{name:'Yel',cost:180,date:18},{name:'Ok',cost:300,date:15}];
function officeLedger(days){
  const n=days.length, firm=couriers.find(c=>c.name===days[8]?.firm)||couriers[0];
  const first=days[2]?.cells;
  const sales=first?cellReader(first)('D7'):81400;
  const costs=[[9,'İlk sevk',firm.cost],[12,'Değişim kargosu',90],[14,'Eğitim dosyası',540],[15,'Salon',600],[16,'İkram',1800]];
  const events=[[5,'Ege Ofis','10 klavye · teklif 4.800 TL'],[6,'S-26','Sipariş ve avans onaylı'],[7,'K-07','Adres değişikliği doğrulanamadı'],[8,'P-08','8 hazır + 2 yedek depodan'],[9,firm.name,firm.date+' Ocak teslim · '+money(firm.cost)],[10,'S-26','Teslim noktası B kapısı'],[11,'D-11','Bir klavye hasarlı'],[12,'D-11','Değişim ve tahsilat tamamlandı'],[13,'E-25','18 katılımcı'],[14,'E-25','18 dosya hazır'],[15,'E-25','25 Ocak · 11.00 · Çınar Salonu'],[16,'K-16','16 katılım · 2 mazeret'],[17,'T-17','İki açık eylem']];
  return {...balances(n,[[6,'S-26 avans',1200],[12,'S-26 kapanış',3600]],costs),brand:'Yıldız Ticaret',firm,sales,
    quote:days[3]?.quote?.text,events:amounts(events,n),chart:[['Kargo',firm.cost+90],['Dosya',540],['Salon',600],['İkram',1800]]};
}
export const office={
  board:'ahmet@yildizticaret.ornek',weeks:['Belge ve satış','Sipariş ve sevkiyat','Müşteri ve organizasyon','Kararlar ve denetim'],
  ledger:officeLedger,history,
  details:(l,table)=>'<h2>İş takip defteri</h2><p>İlk hafta satış raporu · '+money(l.sales)+' · Proje bütçesinden ayrı izlenir.</p>'+
    table([['Gün','Kayıt','Sonuç'],...l.events])+'<h3>Gönderilen teklif</h3>'+table([['Ege Ofis'],[l.quote||'10 klavye · 480 TL · 4.800 TL']])
};
export const suppliers=[{name:'Ova',qty:10,price:70},{name:'Kent',qty:12,price:65}];
export const products=['Kahve','Çay','Bal','Zeytinyağı'];
export function retailLedger(days){
  const n=days.length,firm=suppliers.find(s=>s.name===days[8]?.firm)||suppliers[0];
  const first=days[4]?.values?.[0]??3348;
  const open=[days[3]?.values?.[1]??9,days[1]?.values?.[1]??6,(days[1]?.values?.[2]??12)-4,days[1]?.values?.[3]??8];
  const moves=amounts([
    [5,'Devir',...open],[6,'İrsaliye',0,8,6,4],[7,'Satış',-4,-6,-5,-3],[8,'Fire',0,-2,-1,0],
    [10,firm.name,firm.qty,0,0,0],[11,'Set',-5,0,-5,0],[12,'İade',1,0,1,0],[13,'Şubeye',-3,-2,0,0],
    [14,'Karantina',0,0,-2,0],[16,'Değişim',0,0,2,0],[17,'Sayım',0,0,0,-1]
  ],n);
  const stock=products.map((p,i)=>moves.reduce((a,row)=>a+row[i+2],0));
  const cost=firm.qty*firm.price;
  const sales=[[5,'İlk hafta net',first],[7,'Z-07',2430],[11,'5 set',1200]];
  const payments=[[6,'Mal kabul',8*50+6*90+4*160],[10,firm.name,cost],[12,'Set iadesi',240]];
  return {...balances(n,sales,payments),brand:'Çınar Market',first,firm,stock,moves,cost,
    chart:[['İlk hafta',first],['Tekil',2430],['Set',960]],net: first+(n>=7?2430:0)+(n>=11?1200:0)-(n>=12?240:0)};
}
export const market={
  board:'selin@cinarmarket.ornek',weeks:['Sayım ve kampanya','Mal kabul ve satın alma','Satış ve izlenebilirlik','Stok ve kasa denetimi'],
  ledger:retailLedger,history,
  details:(l,table)=>'<h2>Satılabilir stok</h2><p>Karantina ve fire raf sayısına dahil değildir. Net satış '+money(l.net)+'.</p>'+
    table([['Ürün','Kahve','Çay','Bal','Zeytinyağı'],['Rafta',...l.stock]])+
    '<h3>Stok kartı</h3>'+table([['Gün','İşlem',...products],...l.moves])
};
