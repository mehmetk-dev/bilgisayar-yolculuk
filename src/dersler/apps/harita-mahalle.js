// Ortak koordinat düzleminde iki çevrimdışı altlık. Kamera hareketi yeniden çizim gerektirmez.
const layers = new Map();
export function district(sat) {
  if (layers.has(sat)) return layers.get(sat);
  const canvas = document.createElement('canvas');
  const scale = sat ? 4 : 2;
  canvas.width = 1000 * scale;
  canvas.height = 600 * scale;
  const c = canvas.getContext('2d');
  c.scale(scale, scale);
  let seed = 723;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const rect = (x,y,w,h,color) => { c.fillStyle=color; c.fillRect(x,y,w,h); };
  function path(d,color,width) {
    const p = new Path2D(d);
    if (width) { c.strokeStyle=color; c.lineWidth=width; c.stroke(p); }
    else { c.fillStyle=color; c.fill(p); }
  }
  function dot(x,y,r,color) {
    c.beginPath(); c.arc(x,y,r,0,2*Math.PI); c.fillStyle=color; c.fill();
  }
  const grass = sat?'#84915c':'#bce6bd', paving=sat?'#b7b2a5':'#f9f6ef';
  rect(0,0,1000,600,sat?'#aaa491':'#f2f1ed');
  const roads = [
    ['M0 300H1000',16],['M430 0V600',13],['M700 0V600',16],
    ['M0 160H1000',12],['M0 470H1000',9],['M200 0V600',9],
    ['M0 60H1000 M0 560H1000 M60 0V600 M940 0V600',7],
    ['M315 60V560 M580 60V160 M830 160V560 M555 160V470 M0 230H430 M555 230H940 M0 385H200 M200 397H700 M830 385H1000 M110 470V560',5],
  ];
  c.lineJoin='round';
  for (const [d,w] of roads) path(d,sat?'#d0c9bc':'#d7dbde',w+(sat?4:2));
  for (const [d,w] of roads) path(d,sat?'#606265':w>=13?'#ffdf94':'white',w);
  if (sat) {
    c.setLineDash([3,3]);
    for (const [d,w] of roads) if(w>=9) path(d,'#ede7d7aa',.55);
    c.setLineDash([]);
    for(const x of [200,430,700,940]) for(const y of [160,300,470]) {
      for(let i=-4;i<=4;i+=1.4) for(const j of [-12,9]) {
        rect(x+j,y+i,3,.7,'#eee9dc'); rect(x+i,y+j,.7,3,'#eee9dc');
      }
    }
  }
  function car(x,y,i) {
    if(!sat) return;
    rect(x+.5,y+.5,2.4,4.8,'#24252c88');
    rect(x,y,2.4,4.8,['#ededeb','#35373a','#919ca2','#b04c37','#e5e1cf','#4a6477'][i%6]);
    rect(x+.15,y+.8,2.1,1,'#293236'); rect(x+.15,y+3.5,2.1,.6,'#383f43');
  }
  function tree(x,y,r) {
    if (!sat) return;
    dot(x+r*.55,y+r*.6,r,'#18251966');
    dot(x,y,r,'#344829');
    for(let j=0;j<12;j++) {
      const a=j*2.4;
      dot(x+Math.cos(a)*r*.56,y+Math.sin(a)*r*.56,r*(.32+.18*Math.sin(x+j)),
        ['#496135','#61793e','#374d30','#79884b'][Math.abs(Math.floor(x+y+j))%4]);
    }
    dot(x-r*.32,y-r*.36,r*.44,'#afbb6877');
  }
  if (sat) {
    for(const x of [426,701,694,197,937]) for(let i=0;i<22;i++) {
      const y=(x*17+i*91)%600;
      if([60,160,300,470,560].every(cross=>Math.abs(cross-y)>18)) car(x,y,i);
    }
    c.save(); c.translate(0,300); c.rotate(-Math.PI/2);
    for(let i=0;i<29;i++) car(i%2 ? -5 : 3, 18+i*34,i);
    c.restore();
  }
  // Kırma çatı, teras ve kiremit sıraları. Her parça yerel koordinatlarla çizilir.
  function roof(x,y,w,h,type=0,tint='#dedfdd') {
    c.save(); c.translate(x,y);
    rect(1,sat?3:1,w,h,sat?'#26262888':'#c5c9c9');
    if (!sat) { rect(0,0,w,h,tint); c.restore(); return; }
    if(type===0) {
      rect(0,0,w,h,'#e4e0d5'); rect(.9,.9,w-1.8,h-1.8,'#b9b8b0');
      rect(1,1,w-2,.7,'#666561');
      for(let i=3;i<w-3;i+=7) {
        rect(i+.7,4,3,3,'#666766'); rect(i,3,3,3,'#e4e2da'); dot(i+1.5,4.5,1,'#686e71');
      }
    } else {
      rect(0,0,w,h,['','#b86549','#965140','#cc8463','#78848c','#956d5e'][type]);
      const m=h/2, a=Math.min(w*.38,m);
      path(`M0 0H${w}L${w-a} ${m}H${a}Z`,'#fff3cc42');
      path(`M0 ${h}H${w}L${w-a} ${m}H${a}Z`,'#301b1a50');
      path(`M${w} 0v${h}L${w-a} ${m}Z`,'#18101377');
      for(let j=1;j<h;j+=.85) rect(0,j,w,.23,'#381f223d');
      path(`M0 0L${a} ${m}H${w-a}L${w} 0M0 ${h}L${a} ${m}M${w-a} ${m}L${w} ${h}`,'#ffe9c98c',.55);
      rect(3,4,2,3,'#33261e99'); rect(2,3,2,2,'#dac9b3');
      if(w>22) { rect(w-10,3,6,3.5,'#334353'); rect(w-7,3,.25,3.5,'#adbfce'); }
    }
    c.restore();
  }
  // Parsel sınırları ara sokakları takip eder. Bahçeli ev, L plan ve apartmanlar.
  function plots(x,y,end,bottom) {
    const rows=Math.max(1,Math.round((bottom-y)/34));
    const height=(bottom-y)/rows;
    for(let j=0;j<rows;j++) {
      let left=x;
      const top=y+j*height;
      while(end-left>12) {
        let width=19+rand()*20;
        if(end-left-width<17) width=end-left;
        const garden=rand()<.25, kind=Math.floor(rand()*6);
        const w=width*(garden ? .59 : .79), h=height*(.49+rand()*.31);
        const bx=left+2, by=top+2+rand()*Math.max(0,height-h*1.1-4);
        if(garden) rect(left,top,width-1,height-1,grass);
        else if(sat) rect(left,top,width-1,height-1,paving);
        roof(bx,by,w,h,kind);
        if(w>20 && h>16 && kind%2) roof(bx+w*.57,by+h*.55,w*.43,h*.54,kind);
        tree(left+width-2,top+height*.65,2+rand()*2);
        if(garden) tree(left+width-4,top+5,4);
        else car(left+width-4,top+2,kind);
        left+=width;
      }
    }
  }
  for(const [x,r] of [[-8,53],[67,192],[208,309],[321,419],[441,549],[561,689],[712,824],[836,933],[947,1010]]) {
    plots(x,-9,r,54); plots(x,566,r,610);
    if(x<441 || x>836) plots(x,67,r,151);
    if(x===441) plots(x,170,r,288);
    else if(x!==67 && x!==712) { plots(x,170,r,224); plots(x,236,r,288); }
    const mid=x<200||x>830?385:397;
    if(x===441) plots(x,339,r,mid-6); else if(x!==67 && x!==712) plots(x,312,r,mid-6);
    if(x===67) plots(x,403,r,462);
    else if(x!==712 && x!==561) plots(x,mid+6,r,462);
    if(x!==67 && x!==561) plots(x,478,r,553);
  }
  plots(441,68,573,95); plots(587,68,689,151);
  plots(837,68,933,151); plots(67,312,192,364);
  plots(67,367,147,380); plots(561,403,689,419); plots(712,236,824,288); plots(67,478,103,553); plots(117,478,192,553);
  plots(561,478,689,553);
  // Çiçek Parkı ve gölet
  rect(66,168,127,56,grass); rect(66,236,127,52,grass);
  path('M69 216Q120 181 191 194M95 168L152 224M70 250Q110 290 190 244',paving,3);
  path('M83 189C70 169 120 170 127 181S142 203 104 202Q83 202 83 189',sat?'#477e78':'#8bcefa');
  for(let i=0;i<96;i++) {
    const x=70+rand()*118,y=173+rand()*109;
    if((y<220||y>240)&&(x>136||y>207||x<79)) tree(x,y,3+rand()*4);
  }
  // Spor kompleksi
  rect(712,170,112,54,grass);
  path('M712 210C742 212 747 172 779 188S808 214 824 204M762 170Q742 206 787 224',paving,3);
  dot(759,192,10,paving);
  dot(759,192,7,sat?'#529297':'#8bcefa');
  dot(759,192,2,'#e6faff');
  for(let i=0;i<9;i++) {
    tree(717+i*12,176,4);
    tree(719+i*12,218,4.6);
  }
  for(let i=0;i<5;i++) tree(817,180+i*7,3.7);
  rect(712,312,112,150,grass);
  path('M766 347V426',sat?'#ac5b45':'#edc4ae',78);
  for(const y of [347,426]) dot(766,y,39,sat?'#ac5b45':'#edc4ae');
  rect(734,334,64,104,sat?'#547c44':'#8acb94');
  for(let i=0;i<10;i+=2) rect(734,334+i*10.4,64,10.4,'#ffffff15');
  path('M737 337H795V435H737ZM737 386H795M751 337V353H781V337M751 435V419H781V435M775 386a9 9 0 1 0 0 .1','#fff',.65);
  for(let i=0;i<14;i++) tree(817,319+i*10,4);
  // Kültür merkezi, ev, eczane ve Gül Apartmanı
  rect(441,98,132,53,paving);
  roof(458,102,91,24,4,'#ded4eb'); roof(490,118,49,25,0,'#ded4eb');
  for(let i=0;i<10;i++) tree(448+i*7,145,3);
  roof(158,371,28,22,1); roof(172,386,14,10,1);
  roof(443,313,31,20,0,'#f3d6d6');
  roof(581,430,38,26,2); roof(607,422,12,21,2);
  // Hastane kampüsü, bağlantı koridoru, ambulans girişi ve açık otopark
  rect(712,67,119,84,paving);
  rect(713,68,117,6,grass);
  if(sat) {
    rect(801,77,29,67,'#777572');
    for(let j=0;j<7;j++) for(let i=0;i<8;i++) {
      rect(802+i*3.4,78+j*9.8,.32,5.4,'#ede7d8');
      if(rand()>.3) car(802.6+i*3.4,78+j*9.8,i+j);
    }
    rect(764,131,12,23,'#777777');
  }
  for(const part of [[722,78,76,17],[727,92,16,43],[778,91,17,43],[738,107,45,17],[757,120,24,15]]) roof(...part,0,'#f3c6ca');
  if(sat) {
    dot(760,87,7,'#61696c'); c.strokeStyle='white'; c.lineWidth=.5; c.stroke();
    path('M758 83V91M762 83V91M758 87H762','white',1);
    rect(759,133,20,3,'#b54a38');
    // İnce yüzey dokusu
    const pixels=c.getImageData(0,0,canvas.width,canvas.height);
    for(let i=0;i<pixels.data.length;i+=4) {
      const noise=rand()*23-11;
      for(let j=i;j<i+3;j++) pixels.data[j]+=noise;
    }
    c.putImageData(pixels,0,0);
  }
  for(let i=0;i<10;i++) { tree(718+i*11,71,3.6); tree(718,79+i*7,3); }
  for(let i=0;i<6;i++) tree(724+i*6,145,3);
  layers.set(sat,canvas);
  return canvas;
}
