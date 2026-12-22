// Tutarlar TL. Oranlar ve işlemler kurgusal sınıf verileridir.
export const board='mudur@ufuk.ornek';
export const weeks=['Belgeler ve faturalar','Tahsilat ve teklif','Cari mutabakat','Kontrol ve kapanış'];
export const suppliers=[
  {name:'Pera',net:3000,days:4},
  {name:'Atlas',net:3300,days:2}
];
export const openingFor=name=>18000+[...(name||'')].reduce((a,c)=>(a+c.codePointAt(0))%3,0)*1000;
export function ledger(days,bankStart=18000) {
  const n=days.length, bank0=days[0]?.bank0??bankStart;
  const firm=suppliers.find(f=>f.name===days[8]?.firm)||suppliers[0];
  const vat=firm.net/5, cost=firm.net+vat;
  // Her satır tek bir belgeyi temsil eder. Virman ayrı hesaplarda ters işaretle izlenir.
  const entries=[
    [1,'Devir',bank0,2000],[4,'Lale · H41',3000,0],[4,'Mavi · H42',3600,0],[4,'Deniz · H43',1200,0],
    [7,'Sedir · POS-7',6000,0],[7,'POS komisyonu',-120,0],[8,'Kargo',0,-360],[8,'Ulaşım',0,-240],
    [12,'Tuna · devir',-6000,0],[12,'Tuna · A-21',-4200,0],[14,firm.name+' · baskı',-cost,0],
    [15,'Lale · H81',5688,0],[15,'Deniz · H82',1200,0],[16,'Virman',1000,-1000],[18,'Banka ücreti',-80,0],
  ].filter(r=>r[0]<=n);
  const sum=fn=>entries.reduce((a,r)=>a+fn(...r),0);
  const bank=sum((d,k,b)=>b), till=sum((d,k,b,t)=>t);
  const received=sum((d,k,b,t)=>d>1?Math.max(0,b+t):0);
  const expense=sum((d,k,b,t)=>d>1?Math.max(0,-b-t):0);
  const moves=[
    [1,'Lale','Devir',4800],[1,'Mavi','Devir',3600],[1,'Deniz','Devir',2400],[1,'Tuna','Devir',6000],
    [2,'Tuna','A-21',8400],[3,'Lale','S-31',4320],[4,'Lale','H41',-3000],[4,'Mavi','H42',-3600],[4,'Deniz','H43',-1200],
    [5,'Lale','İ-5',-432],[7,'Sedir','Satış',6000],[7,'Sedir','POS-7',-6000],[11,'Deniz','S-44',6480],
    [12,'Tuna','Ödeme',-10200],[13,'Tuna','İ-13',-600],[14,firm.name,'Baskı',cost],[14,firm.name,'Ödeme',-cost],
    [15,'Lale','H81',-5688],[15,'Deniz','H82',-1200]
  ].filter(r=>r[0]<=n);
  const accounts=['Lale','Mavi','Deniz','Sedir','Tuna',...(n>=9?[firm.name]:[])].map((name,i)=>{
    const rows=moves.filter(r=>r[1]===name);
    const gross=rows.reduce((a,r)=>a+Math.max(0,r[3]),0),closed=rows.reduce((a,r)=>a+Math.max(0,-r[3]),0);
    return [name,i<4?'Müşteri':'Tedarikçi',gross,closed,gross-closed];
  });
  const balance=rows=>rows.reduce((a,r)=>a+r[4],0);
  return {n,bank0,firm,vat,cost,entries,bank,till,received,expense,cash:bank+till,moves,accounts,
    ar:balance(accounts.slice(0,4)),ap:balance(accounts.slice(4)),
    chart:[['Tuna',10200],['Baskı',cost],['Kasa',600],['Banka',200]]};
}
