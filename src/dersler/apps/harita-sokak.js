// Metre cinsinden sokak geometrisini göz hizasındaki kameraya yansıt.
import { esc } from './util.js';

export function streetScene(street, slot, heading) {
  const shapes = [];
  const angle = heading * Math.PI / 2;
  const camera = slot * 18;
  const project = ([x, y, z]) => {
    const depth = x * Math.sin(angle) + (z - camera) * Math.cos(angle);
    if (depth < 0.5) return null;
    return [480 + 510 * (x * Math.cos(angle) - (z - camera) * Math.sin(angle)) / depth,
      226 - 510 * (y - 1.75) / depth].map(v => v.toFixed(2));
  };
  const face = (points, fill) => {
    const visible = points.map(project);
    if (visible.every(Boolean)) shapes.push(`<polygon points="${visible.join(' ')}" fill="${fill}"/>`);
  };
  const ground = (x, width, z, length, color) => face([[x,0,z],[x+width,0,z],[x+width,0,z+length],[x,0,z+length]], color);
  const rows = street.slots.map((_, i) => i).sort((a,b) => Math.abs(b-slot)-Math.abs(a-slot));
  for (const i of rows) {
    const z = i * 18;
    for (let j = -9; j < 9; j++) {
      for (const x of [-9, 5]) ground(x,4,z+j,1,'#c2bcb0');
      for (const x of [-5, 4.85]) ground(x,.15,z+j,1,'#eee8d8');
      if ((j+9)%6 < 3) ground(-.08,.16,z+j,1,'#eee5cc');
    }
    for (const [key, sign] of [['l',-1],['r',1]]) {
      const building = street.slots[i][key];
      const front = sign * 8.7;
      const wall = (u,y,w,h,color,offset=0) => {
        const x = front-sign*offset;
        face([[x,y,z+u],[x,y+h,z+u],[x,y+h,z+u+w],[x,y,z+u+w]],color);
      };
      if (building.n === 'Park' || building.n === 'Hastane otoparkı') {
        const park = building.n === 'Park';
        ground(sign < 0 ? -22 : 8,14,z-8,16,park ? '#8eaa76' : '#858582');
        for (let n=0;n<4;n++) {
          if (park) {
            const pos=project([front+sign*2,3.6,z-6+n*3.6]);
            const base=project([front+sign*2,0,z-6+n*3.6]);
            if (!pos || !base) continue;
            const radius=Math.abs(base[1]-pos[1])*.46;
            shapes.push(`<path d="M${pos.join(' ')} L${base.join(' ')}" stroke="#766853" stroke-width="${radius*.18}"/><circle cx="${pos[0]}" cy="${pos[1]}" r="${radius}" fill="${n%2?'#708b64':'#57795d'}"/>`);
          } else ground(sign<0?-15:9,6,z-6+n*3.6,.12,'#e4decc');
        }
        continue;
      }
      const floors = building.place === 'hastane' ? 5 : 2 + (i+(sign+1))%3;
      const height = floors*2.85 + 3;
      const edge = z + (i >= slot ? -8.6 : 8.6);
      face([[front,0,edge],[front,height,edge],[front+sign*8,height,edge],[front+sign*8,0,edge]],'#948c80');
      wall(-8.6,0,17.2,height,building.c);
      wall(-8.7,height,17.4,.27,'#ded9cd',.12);
      for (let level=0; level<floors; level++) {
        const y = 3.5+level*2.85;
        for(let col=0;col<5;col++) {
          const u=-7.7+col*3.25;
          wall(u,y,2.15,1.72,'#ddd9ce');
          wall(u+.12,y+.12,.9,1.48,'#516973');
          wall(u+1.13,y+.12,.9,1.48,'#78919b');
          wall(u-.12,y-.12,2.4,.14,'#89877f',.06);
          if(col===1 || col===3) {
            wall(u-.23,y-.3,2.64,.28,'#ada69a',.4);
            wall(u-.23,y,2.64,.55,'#75878a',.4);
            wall(u-.23,y+.55,2.64,.07,'#4f5957',.4);
          }
        }
      }
      wall(-8.5,0,17,3,'#585c57');
      for(let col=0;col<6;col++) wall(-8+col*2.7,.14,2.48,2.08,col===3?'#39474a':'#71898c');
      const accent = building.place==='eczane'?'#aa3934':['#375c55','#775449','#425869'][(i+(sign+1))%3];
      wall(-8.45,2.23,16.9,.8,accent,.04);
      if (heading===1 && sign===1 || heading===3 && sign===-1) {
        const p=project([front,2.53,z]);
        if(p && i===slot) shapes.push(`<text x="${p[0]}" y="${p[1]}" text-anchor="middle" font-family="system-ui" font-size="18" font-weight="650" fill="white">${esc(building.n)}</text>`);
      }
    }
  }
  return `<svg viewBox="0 0 960 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><defs><linearGradient id="streetSky" x2="0" y2="1"><stop stop-color="#7aaaca"/><stop offset="1" stop-color="#e8e6dc"/></linearGradient><linearGradient id="streetRoad" x2="0" y2="1"><stop stop-color="#aaa79f"/><stop offset="1" stop-color="#64676a"/></linearGradient></defs><rect width="960" height="226" fill="url(#streetSky)"/><rect y="226" width="960" height="214" fill="url(#streetRoad)"/>${shapes.join('')}</svg>`;
}
