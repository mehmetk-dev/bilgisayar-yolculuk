// Metre cinsinden sokak geometrisini göz hizasındaki kameraya yansıt.
import { esc } from './util.js';

export function streetScene(street, slot, heading) {
  const shapes = [];
  const across = heading % 2 === 1;
  const focal = across ? 325 : 410;
  const horizon = across ? 284 : 236;
  const sin = [0,1,0,-1][heading], cos = [1,0,-1,0][heading];
  const camera = slot * 18;
  const project = ([x, y, z]) => {
    const depth = x * sin + (z - camera) * cos;
    if (depth < 0.5) return null;
    return [480 + focal * (x * cos - (z - camera) * sin) / depth,
      horizon - focal * (y - 1.75) / depth].map(v => v.toFixed(2));
  };
  const face = (points, fill) => {
    // Kameranın içinden geçen cepheyi tamamen silmek yerine yakın düzlemde kes.
    if (!across) {
      const depth = p => (p[2]-camera)*cos;
      if (points.every(p => depth(p)<1)) return;
      points = points.map(p => depth(p)<1 ? [p[0],p[1],camera+cos] : p);
    }
    const visible = points.map(project);
    if (visible.every(Boolean)) shapes.push(`<polygon points="${visible.join(' ')}" fill="${fill}"/>`);
  };
  const ground = (x, width, z, length, color) => face([[x,0,z],[x+width,0,z],[x+width,0,z+length],[x,0,z+length]], color);
  // Ufukta yolun bittiği yer ve uzak şehir silueti.
  for(let i=0;i<24;i++) {
    const h=16+(i*37)%52;
    shapes.push(`<rect x="${i*42}" y="${horizon-h}" width="43" height="${h}" fill="${i%2?'#a4bbc3':'#95acb6'}"/>`);
  }
  const last = heading===0 ? slot===street.n-1 : heading===2 && slot===0;
  if(last) shapes.push(`<path d="M0 274H960V306H0" fill="#cbc7b8"/><path d="M0 253H960" stroke="#62835c" stroke-width="58" stroke-dasharray="30 4"/><rect x="387" y="190" width="186" height="39" rx="6" fill="#264659"/><text x="480" y="216" text-anchor="middle" fill="white" font-size="17">Sokak sonu</text>`);
  const rows = street.slots.map((_, i) => i)
    .filter(i => across ? Math.abs(i-slot)<=1 : (i-slot)*(heading===0?1:-1)>=0)
    .sort((a,b) => Math.abs(b-slot)-Math.abs(a-slot));
  for (const i of rows) {
    const z = i * 18;
    for (const x of [-9, 5]) ground(x,4,z-9,18,'#c2bcb0');
    for (const x of [-5, 4.85]) ground(x,.15,z-9,18,'#eee8d8');
    for (let j=-9;j<9;j+=3) {
      for(const x of [-9,5]) ground(x,4,z+j,.035,'#948e83');
      if ((j+9)%6===0) ground(-.08,.16,z+j,3,'#eee5cc');
    }
    for (const [key, sign] of [['l',-1],['r',1]]) {
      if(across && (heading===1 ? sign<0 : sign>0)) continue;
      const building = street.slots[i][key];
      const {kind,index} = building;
      const front = sign * 8.7;
      const wall = (u,y,w,h,color,offset=0) => {
        const x = front-sign*offset;
        face([[x,y,z+u],[x,y+h,z+u],[x,y+h,z+u+w],[x,y,z+u+w]],color);
      };
      const label = (u,y,text,size,color='white') => {
        if(!across || i!==slot) return;
        const p=project([front,y,z+u]);
        shapes.push(`<text x="${p[0]}" y="${p[1]}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="${size}" font-weight="700" fill="${color}">${esc(text)}</text>`);
      };
      const tree = (u,depth) => {
        const x=front+sign*depth;
        const p=project([x,3.1,z+u]), base=project([x,0,z+u]);
        if(!p || !base) return;
        const r=(base[1]-p[1])*.43;
        shapes.push(`<path d="M${p.join(' ')} L${base.join(' ')}" stroke="#685343" stroke-width="${r*.22}"/><circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="#386347"/><circle cx="${p[0]-r*.32}" cy="${p[1]-r*.38}" r="${r*.82}" fill="#649356"/><circle cx="${+p[0]+r*.35}" cy="${p[1]-r*.6}" r="${r*.54}" fill="#88ac5e"/>`);
      };
      if (kind==='park' || kind==='parking') {
        ground(sign<0?-22:8,14,z-9,18,kind==='park'?'#8eaa76':'#858582');
        for(let n=0;n<4;n++) {
          const u=-7.6+n*4.1;
          if(kind==='park') tree(u+1,n%2+1);
          else {
            ground(sign<0?-15:9,6,z+u, .12,'#e4decc');
            wall(u+.7,.6,2.1,1,['#b64936','#ede8da','#38618b','#68717b'][n]);
            wall(u+.8,.84,1.9,.62,'#334c5c');
            wall(u+.3,.2,2.9,.7,['#b64936','#ede8da','#38618b','#68717b'][n]);
            for(const k of [.43,2.55]) {wall(u+k,0,.43,.27,'#283338');wall(u+k,.57,.47,.2,'#fff4c8');}
          }
        }
        if(kind==='park') {
          if(building.n==='Havuzlu Park') {
            wall(-2.7,0,5.4,.44,'#c5d6d7');
            wall(-2.52,.44,5.04,.14,'#40a4c2');
            for(let n=-2;n<=2;n++) wall(n*.48,.58,.08,1.12-.17*Math.abs(n),'#c0f5ff');
          }
          for(const u of [-5,3]) {
            wall(u,.2,2.2,.9,'#84583b');
            for(let j=0;j<3;j++) wall(u,.3+j*.29,2.2,.07,'#c89461');
          }
        }
        wall(-.09,0,.18,2.8,'#45534f');
        wall(-3.5,2,7,.95,kind==='park'?'#21573f':'#215990');
        label(0,2.32,building.n,18);
        continue;
      }
      const house=kind==='house', flat=kind==='flat', office=kind==='office';
      const hospital=kind==='hospital', culture=kind==='culture', cafe=kind==='cafe';
      const floors = house || cafe ? 1 : hospital ? 4 : culture || kind==='stadium' ? 2 : 2+index%4;
      const height=floors*2.7+3.4;
      const half=house?5.7:cafe?7.5:8.5;
      const edge=z+(i>slot?-half:half);
      const paint=hospital?'#ecf3f5':culture?'#f5ddbc':office?'#3c5363':building.c;
      const accent=({hospital:'#b92f3d',pharmacy:'#bd2736',culture:'#773252',office:'#243e53',
        stadium:'#225745',house:'#744735'})[kind] || ['#186555','#a3522a','#305777','#845246','#644f75'][index%5];
      if(!across && i!==slot) {
        face([[front,0,edge],[front,height,edge],[front+sign*8,height,edge],[front+sign*8,0,edge]],'#857f79');
        for(let j=0;j<floors;j++) for(let n=0;n<3;n++){
          const x=front+sign*(1+n*2.4), y=3.9+j*2.7;
          face([[x,y,edge],[x,y+1.5,edge],[x+sign*1.2,y+1.5,edge],[x+sign*1.2,y,edge]],'#425565');
        }
      }
      wall(-half,0,half*2,height,paint);
      wall(-half,height-.22,half*2,.24,accent,.04);
      if(house || cafe) {
        face([[front,height,z-half-.4],[front,height+2.1,z],[front,height,z+half+.4]],'#984d38');
        wall(-half-.38,height-.1,half*2+.76,.21,'#693b30');
        wall(3,height+.45,.65,1.4,'#874635');
      }
      const count=house?3:office?8:hospital?6:4+index%2;
      const step=(half*2-1)/count;
      for(let level=0;level<floors;level++) {
        const y=3.78+level*2.7;
        if(hospital || office) wall(-half,y-.15,half*2,2.16,hospital?'#49788c':'#1e3e52');
        for(let col=0;col<count;col++) {
          const u=-half+.67+col*step, w=step-.43;
          wall(u,y,w,1.77,office?'#7097a9':'#faf8ec');
          wall(u+.09,y+.1,w-.18,1.57,(col+level+index)%5?'#496677':'#a2bdc4');
          wall(u+.12,y+1.3,w-.24,.34,'#7794a2');
          wall(u+w/2,y,.07,1.77,'#deded7');
          if(flat && (col+index)%2===0) {
            wall(u-.15,y-.29,w+.3,.26,'#81776d',.35);
            wall(u-.15,y,w+.3,.61,'#5d7476',.35);
            for(let j=0;j<7;j++) wall(u+j*w/6,y,.045,.67,'#d0deda',.38);
            wall(u-.15,y+.63,w+.3,.08,'#334545',.38);
          }
        }
      }
      if(hospital || culture) {
        wall(-1.65,3.4,3.3,height-3.4,hospital?'#e9eff2':'#9a5861');
        if(hospital) {wall(-1.1,4.95,2.2,.65,accent);wall(-.33,4.18,.66,2.2,accent);}
        else for(let j=-1;j<=1;j++) wall(j-.24,3.4,.48,5.3,'#f8dfb7');
      }
      if(!house && !flat) {
        wall(-half,0,half*2,2.55,'#344750');
        for(let j=0;j<6;j++) {
          const u=-half+.12+j*half/3;
          wall(u,.22,half/3-.24,2.24,'#77949b');
          wall(u,.3,half/3-.24,.35,'#59787f');
          if(kind==='shop' || kind==='pharmacy') {
            for(let k=0;k<4;k++) wall(u+.19+k*.5,.66,.36,.44,['#efca78','#f1e9d6','#b36548','#597b52'][k]);
          }
        }
      } else for(const u of [-half+1,half-3.2]) {
        wall(u,.65,2.2,1.5,'#405864');wall(u+1,.65,.1,1.5,'#eee7dd');
        wall(u-.15,.51,2.5,.23,accent);
      }
      const d=hospital?2.1:1.15;
      wall(-d-.16,0,d*2+.32,2.55,accent);
      wall(-d,0,d*2,2.39,house?'#674333':'#263f50');
      for(const u of [-d+.1,.08]) wall(u,.35,d-.18,1.9,house?'#925f45':'#64858e');
      wall(-.15,.87,.07,.46,'#eee2bb');wall(.08,.87,.07,.46,'#eee2bb');
      const panel=house?3.1:flat?4:half;
      wall(-panel,2.52,panel*2,.91,accent);
      label(0,2.81,building.n.toLocaleUpperCase('tr'),house?15:18);
      if(building.place==='ev' || building.place==='kizim') {
        wall(1.59,1.5,.89,.74,'#23465b'); label(2,1.72,house?'5':'8',16);
      }
      if(cafe) for(let j=0;j<20;j++) wall(-half+j*half/10,2.12,half/10,.42,j%2?accent:'#fff0d2',.32);
      if(hospital || kind==='pharmacy') {
        wall(-4.6,1.25,1.92,1.06,accent);
        label(-3.64,1.61,hospital?'ACİL':'E',hospital?16:22);
      }
      if(culture || kind==='stadium') for(const u of [-7,-5,5,7]) wall(u,0,.49,6.9,'#fff0d5',.15);
      if(house || cafe || index%3===1) tree(half-.4,-.6);
      if(house) {
        tree(-half-.2,-.5);
        for(const u of [-5.5,1.7]) {
          for(let j=0;j<10;j++) wall(u+j*.4,0,.19,.85,'#f9efd9',.78);
          for(const y of [.2,.61]) wall(u,y,3.8,.1,'#d2c4ab',.8);
        }
      }
    }
  }
  // Bir adım ilerideki cepheleri yolun iki yanında, bakış yönüne göre işaretle.
  const next = street.slots[slot+cos];
  if (!across && next) {
    for(const side of [-1,1]) {
      const b=next[side*cos<0?'l':'r'];
      const x=480+side*226;
      const w=Math.max(124,b.n.length*9.5+24);
      shapes.push(`<g transform="translate(${x} 167)">
        <path d="M-8 15L0 26L8 15" fill="#183747"/>
        <rect x="${-w/2}" y="-17" width="${w}" height="34" rx="8" fill="#183747" stroke="#ffffffaa"/>
        <text y="6" text-anchor="middle" font-size="16" font-family="system-ui,sans-serif" font-weight="650" fill="white">${esc(b.n)}</text></g>`);
    }
  }
  return `<svg viewBox="0 0 960 440" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><defs><linearGradient id="streetSky" x2="0" y2="1"><stop stop-color="#7aaaca"/><stop offset="1" stop-color="#e8e6dc"/></linearGradient><linearGradient id="streetRoad" x2="0" y2="1"><stop stop-color="#aaa79f"/><stop offset="1" stop-color="#64676a"/></linearGradient></defs><rect width="960" height="${horizon}" fill="url(#streetSky)"/><rect y="${horizon}" width="960" height="${440-horizon}" fill="url(#streetRoad)"/>${shapes.join('')}</svg>`;
}
