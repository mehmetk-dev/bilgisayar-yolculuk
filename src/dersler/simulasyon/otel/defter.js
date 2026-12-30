import {dates} from '../site/defter.js';
export const board='mudur@mavikiyi.ornek';
export const weeks=['Oda ve rezervasyon','Grup ve transfer','Konuk hizmetleri','Kanal ve kapanış'];
export const rateFor=name=>1000+[...(name||'')].reduce((a,c)=>(a+c.codePointAt(0))%3,0)*100;
export const rooms=['101','102','103','104','201','202'];
export const roomType=id=>id==='201'?'Bahçe süit':id==='202'?'Deniz süit':'Standart';
export const rate=(id,r)=>r+(id==='201'?500:id==='202'?800:0);
export const nights=bookings=>bookings.reduce((sum,b)=>sum+b.end-b.start,0);

// Çıkış günü yeni girişe açık. Oda değişiminde eski geceler eski odada kalır.
export function ledger(days,r0=1000) {
  const n=days.length, today=dates[n]??30;
  const r=days[0]?.rate??r0, suite=days[8]?.room??'201', price=rate(suite,r);
  const bookings=[];
  function stay(code,room,start,end,from=0) {
    if(n>=from) bookings.push({code,room,start,end});
  }
  stay('R11','101',4,7,1);
  stay('R12','201',4,8);
  stay('R13','102',5,8,2);
  if(n<3) stay('R14','202',6,8);
  stay('G21','101',11,14,6);
  stay('G21','102',11,14,6);
  stay('G21','103',11,n>=7?12:14,6);
  stay('G21','104',12,14,7);
  stay('R31',suite,15,19,9);
  stay('G41','201',20,22,13);
  stay('G41','202',20,22,13);
  stay('R51','101',25,n>=17?28:27,16);
  stay('R52',n>=17?'102':'101',27,29,16);
  const entries=[
    [1,'R11','Kapora',500],[1,'R12','Kapora',1000],[1,'R14','Ön ödeme',800],
    [2,'R13','Kapora',600],[3,'R14','İptal iadesi',-600],
    [4,'R11','Çıkış',3*r+240-500],[5,'R12','Çıkış',4*(r+500)-1000],[5,'R13','Çıkış',3*r-600],
    [6,'G21','Avans',3000],[9,'G21','Grup kapanış',9*(r-100)+600-3000],
    [10,'R31','Kapora',1500],[12,'R31','Çıkış',4*price+400-1500],
    [13,'G41','Avans',2000],[15,'G41','Etkinlik kapanış',4*(r+500)+1800-2000],
    [16,'R51','Kanal brüt',2*r],[16,'R51','Komisyon',-r/5],
    [18,'R52','Ön ödeme',2*r],[18,'R51','Uzatma',r]
  ].filter(([d])=>d<=n);
  const received=entries.reduce((a,e)=>a+Math.max(0,e[3]),0);
  const expense=entries.reduce((a,e)=>a+Math.max(0,-e[3]),0);
  const chart=[['İlk hafta',nights(bookings.filter(b=>b.code.startsWith('R1')))],
    ['Grup',nights(bookings.filter(b=>b.code==='G21'))],['Süit',nights(bookings.filter(b=>['R31','G41'].includes(b.code)))],
    ['Son hafta',nights(bookings.filter(b=>b.code.startsWith('R5')))]];
  return {brand:'Mavi Kıyı Otel',n,today,r,suite,price,bookings,entries,received,expense,cash:received-expense,chart};
}
// Takvim gecelemeyi gösterir. Sabah vardiyasında önceki misafir henüz çıkış yapabilir.
export function shiftStatus(l,id) {
  const night = status(l,id,l.today);
  if (!l.bookings.some(b=>b.room===id && b.end===l.today)) return night;
  return night==='Boş' ? 'Bugün çıkış' : 'Bugün çıkış · Ardından '+night;
}
export function status(l,id,date) {
  if(id==='103' && (date<7 || (l.n>=7 && date>=12 && date<15))) return 'Bakım';
  if(id==='104' && date===4) return 'Temizlik';
  return l.bookings.find(b=>b.room===id && b.start<=date && date<b.end)?.code||'Boş';
}
export function schedule(l,table,start) {
  const controls='<div class="hotel-week">'+
    '<button data-week="-7" '+(start<=4?'disabled':'')+'>← Önceki</button>'+
    '<button data-week="0">Bugün · '+l.today+' Ocak</button>'+
    '<button data-week="7" '+(start>=23?'disabled':'')+'>Sonraki →</button></div>';
  const range=Array.from({length:7},(_,i)=>start+i);
  const showNights=l.n<18;
  return '<h2>Oda takvimi · Ocak</h2><p>Devir ve onaylı kayıtlar. Çıkış günü gecelemeye dahil değildir.</p>'+
    controls+'<div class="hotel-plan">'+table([['Oda',...range],...rooms.map(id=>[id,...range.map(d=>status(l,id,d))])])+'</div>'+
    '<h3>Rezervasyon defteri</h3>'+table([['Kod','Oda','Tür','Giriş','Çıkış',...(showNights?['Gece']:[])],...l.bookings.map(b=>[b.code,b.room,roomType(b.room),b.start,b.end,...(showNights?[b.end-b.start]:[])])]);
}
export function transactions(l,table) {
  const showBalance=l.n<18;
  let balance=0;
  const rows=l.entries.map(([d,c,t,v])=>{
    balance+=v;
    return [dates[d-1],c,t,v,...(showBalance?[balance]:[])];
  });
  return '<h2>Kasa defteri</h2><p>Sadece teslim edilmiş vardiyalar · Açılış bakiyesi 0 TL</p>'+
    table([['Ocak','Kod','İşlem','Hareket',...(showBalance?['Bakiye']:[])],...rows]);
}

export function bindWeek(root,l,start,setWeek) {
  for(const b of root.querySelectorAll('[data-week]')) b.onclick=()=>{
    const step=Number(b.dataset.week);
    setWeek(Math.max(4,Math.min(23,step?start+step:l.today-3)));
  };
  for(const row of root.querySelectorAll('.hotel-plan tbody tr')) {
    for(const cell of [...row.cells].slice(1)) {
      const day=start+cell.cellIndex-1;
      cell.dataset.state=cell.textContent==='Boş'?'free':/^(Bakım|Temizlik)$/.test(cell.textContent)?'closed':'booked';
      if(day===l.today) cell.classList.add('today');
      cell.title=row.cells[0].textContent+' · '+day+' Ocak · '+cell.textContent;
    }
  }
}
