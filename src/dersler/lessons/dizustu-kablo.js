// Geometry uses the laptop deck's em units. Each face is placed in its own
// plane, so the cable, metal sleeve and tongue share the chassis perspective.
const sub = (a,b) => a.map((n,i) => n - b[i]);
const add = (a,b) => a.map((n,i) => n + b[i]);
const mul = (p,n) => p.map(v => v*n);
const dot = (a,b) => a.reduce((s,n,i) => s + n*b[i],0);
const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
const unit = p => mul(p,1/(Math.hypot(...p) || 1));
const light = unit([-0.38,-0.5,0.86]);
const tau = 2*Math.PI;
// Sample the CSS camera on each axis. Seven points recover its perspective
// projection, including the laptop's responsive scale and inspection rotation.
function cameraMarkers(root) {
  function marker(x,y,z) {
    const node = document.createElement('i');
    node.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;transform:translate3d('+[x,y,z].map(n=>n+'em')+')';
    root.append(node);
    return node;
  }
  const origin = marker(0,0,0);
  const axes = [[1,0,0],[0,1,0],[0,0,1]].map(v=>[marker(...v),marker(...mul(v,-1))]);
  return bounds => {
    const o = origin.getBoundingClientRect();
    const basis = axes.map(([p,m])=>{
      const plus=p.getBoundingClientRect(), minus=m.getBoundingClientRect();
      const dx=plus.x-minus.x, dy=plus.y-minus.y;
      const d = Math.abs(dx)>Math.abs(dy) ? -(plus.x+minus.x-2*o.x)/(dx || 1) : -(plus.y+minus.y-2*o.y)/(dy || 1);
      return [(plus.x-o.x)*(1+d),(plus.y-o.y)*(1+d),d];
    });
    const rows = [0,1,2].map(i=>basis.map(v=>v[i]));
    const depth = unit(cross(rows[0],rows[1]));
    return point => {
      const w = 1+dot(rows[2],point);
      return [o.x-bounds.x+dot(rows[0],point)/w,o.y-bounds.y+dot(rows[1],point)/w,dot(depth,point)/w];
    };
  };
}
function face(host, vertices, color, metallic) {
  const normal=unit(cross(sub(vertices[1],vertices[0]),sub(vertices[2],vertices[0])));
  const diffuse=Math.max(0,dot(normal,light));
  const shine=metallic ? 60*Math.pow(Math.max(0,dot(normal,[0,-.6,.8])),8) : 0;
  host.push({vertices, color:color.map(n=>Math.min(255,Math.round(n*(.55+.55*diffuse)+shine)))});
}
function strip(host,rings,color,metallic=false) {
  for (let i=1;i<rings.length;i++) {
    const a=rings[i-1], b=rings[i];
    for (let j=0;j<a.length;j++) {
      const next=(j+1)%a.length;
      face(host,[a[j],a[next],b[next],b[j]],color,metallic);
    }
  }
}
const rubber = [56,61,64], steel = [176,186,194];
function connectorRing(x, width, height, z = 0) {
  // Straight sides and semicircular ends match the oval USB-C opening.
  const r = height/2, side = width/2-r, ring = [];
  for (const sign of [1,-1]) {
    for (let i=0; i<=8; i++) {
      const angle = -Math.PI/2 + Math.PI*i/8 + (sign < 0 ? Math.PI : 0);
      ring.push([x,1.5+sign*side+r*Math.cos(angle), z+r*Math.sin(angle)]);
    }
  }
  return ring;
}
export function makePlug(host) {
  const ring = connectorRing;
  const sections = (...rows) => rows.map(row=>ring(...row));
  strip(host,sections([-.95,1.05,1.05],[-.7,1.38,1.28],[.1,1.5,1.4],[.6,2.7,1.65],[1,3.2,1.85],[5.9,3.2,1.85],[6.3,3,1.72]),rubber);
  for (const x of [-.58,-.28,.02]) strip(host,sections([x,1.49,1.38],[x+.12,1.5,1.4]),[43,47,50]);
  // A recessed dark floor, interior walls and rim leave a genuinely hollow end.
  strip(host,sections([6.3,3,1.72],[6.3,2.38,1.05]),rubber);
  strip(host,sections([6.29,2.38,1.05],[7.76,2.38,1.05],[7.86,2.32,.99],[7.86,1.98,.7]),steel,true);
  strip(host,sections([7.86,1.98,.7],[6.42,1.98,.7],[6.42,.04,.03]),[47,51,53]);
  strip(host,sections([6.43,1.49,.17],[7.59,1.49,.17],[7.59,.02,.015]),[65,69,70]);
  for (let i=0; i<8; i++) {
    const y = .94+i*.155;
    face(host,[[7,y,.089],[7.52,y,.089],[7.52,y+.065,.089],[7,y+.065,.089]],[191,157,97],true);
  }
}

function tubeRings(path, radius) {
  return path.map((point,i) => {
    const forward = unit(sub(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)]));
    const side = unit(cross([0,0,1],forward));
    const up = cross(forward,side);
    return Array.from({length:10}, (_,j) => {
      const angle = j*tau/10;
      return add(point,add(mul(side,radius*Math.cos(angle)),mul(up,radius*Math.sin(angle))));
    });
  });
}
function cordPath(f) {
  const p0 = [-24.25,28.48,-.6], p1 = [-18,28.48,-1.13];
  const p2 = [-10.4+f*1.1,35,-1.13], p3 = [-12.5+f*1.4,25,-1.13];
  const p4 = add(p3,sub(p3,p2)), p5 = [-24+6*f,10.47,-.7], p6 = [-14.9+7.68*f,10.47,-.7];
  const points = [];
  for (const [a,b,c,d] of [[p0,p1,p2,p3],[p3,p4,p5,p6]]) {
    for (let i=points.length ? 1 : 0; i<=14; i++) {
      const t=i/14, u=1-t;
      points.push(a.map((n,j)=>u*u*u*n+3*u*u*t*b[j]+3*u*t*t*c[j]+t*t*t*d[j]));
    }
  }
  return points;
}
// Both views render the same solid connector. The main camera also sees the
// flexible lead; the inspection camera follows pointer and keyboard rotation.
export function cableRenderer(root, canvas, inspect) {
  const camera = cameraMarkers(root);
  const connector = [];
  makePlug(connector);
  if (inspect) strip(connector,tubeRings([[-6,1.5,0],[-3,1.5,0],[-.9,1.5,0]],.54),rubber);
  const pen = canvas.getContext('2d');
  return fraction => {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1,2);
    const width=Math.round(bounds.width*ratio), height=Math.round(bounds.height*ratio);
    if (canvas.width!==width || canvas.height!==height) {canvas.width=width; canvas.height=height;}
    pen.setTransform(ratio,0,0,ratio,0,0);
    pen.clearRect(0,0,bounds.width,bounds.height);
    const project=camera(bounds);
    const faces=[];
    function collect(mesh,offset,clip) {
      for (const panel of mesh) {
        let world=panel.vertices.map(v=>add(v,offset));
        if (clip) {
          // The metal sleeve disappears into the opaque chassis at x = 0.
          const visible=[];
          for (let i=0;i<world.length;i++) {
            const a=world[i], b=world[(i+1)%world.length];
            if (a[0]<=0) visible.push(a);
            if ((a[0]<=0)!==(b[0]<=0)) visible.push(add(a,mul(sub(b,a),a[0]/(a[0]-b[0]))));
          }
          world=visible;
        }
        if (world.length<3) continue;
        const points=world.map(project);
        faces.push({points, color:panel.color, });
      }
    }
    collect(connector,inspect ? [0,0,0] : [-14+7.68*fraction,8.96,-.7],!inspect);
    if (!inspect) {
      const lead=[];
      strip(lead,tubeRings(cordPath(fraction),.48),[59,64,67]);
      collect(lead,[0,0,0],false);
    }
    // A depth test keeps the contacts inside the metal shell as it turns.
    const vertices=faces.flatMap(f=>f.points);
    const x0=Math.max(0,Math.floor(Math.min(...vertices.map(p=>p[0]))*ratio)-1);
    const y0=Math.max(0,Math.floor(Math.min(...vertices.map(p=>p[1]))*ratio)-1);
    const x1=Math.min(width,Math.ceil(Math.max(...vertices.map(p=>p[0]))*ratio)+1);
    const y1=Math.min(height,Math.ceil(Math.max(...vertices.map(p=>p[1]))*ratio)+1);
    const w=x1-x0,h=y1-y0;
    if (w<=0 || h<=0) return;
    const image=pen.createImageData(w,h), depth=new Float32Array(w*h).fill(-Infinity);
    for (const {points,color} of faces) {
      const pixels=points.map(([x,y,z])=>[x*ratio-x0,y*ratio-y0,z]);
      const a=pixels[0];
      for (let k=1;k+1<pixels.length;k++) {
        const b=pixels[k],c=pixels[k+1];
        const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1];
        const det=bx*cy-by*cx;
        if (Math.abs(det)<1e-7) continue;
        const left=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))), right=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0])));
        const top=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))), bottom=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));
        for (let y=top;y<=bottom;y++) for (let x=left;x<=right;x++) {
          const dx=x+.5-a[0],dy=y+.5-a[1];
          const u=(dx*cy-dy*cx)/det,v=(bx*dy-by*dx)/det;
          if (u<-.0001 || v<-.0001 || u+v>1.0001) continue;
          const z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]), pos=y*w+x;
          if (z<=depth[pos]) continue;
          depth[pos]=z;
          const idx=pos*4;
          image.data[idx]=color[0]; image.data[idx+1]=color[1]; image.data[idx+2]=color[2]; image.data[idx+3]=255;
        }
      }
    }
    pen.putImageData(image,x0,y0);
  };
}
