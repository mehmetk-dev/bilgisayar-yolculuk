import * as T from 'three'
export const car=new T.Group(), wheels=[], lamps=[]
car.name='Clio V • Phase 2'
const mat=(color,metalness=.1,roughness=.4)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
export const paint=mat(0x0754b2,.53,.235)
const black=mat(0x090c10,.16,.33), trim=mat(0x202329),glass=mat(0x152635,.56,.14),silver=mat(0xcbd2db,.83,.23),steel=mat(0x59616c,.7),rubber=mat(0x141517,0,.74),red=mat(0xa30511,.35,.18),white=mat(0xe9faff),led=mat(0xff1628),amber=mat(0xffad39)
lamps.push(white,led)
white.emissive.set(0xc9eeff);led.emissive.set(0xff0011)
const {abs,sin,cos,PI,sqrt,max,min,pow}=Math, tau=PI*2
const V=a=>new T.Vector3(...a),mix=(a,b,t)=>a+(b-a)*t
function mesh(g,m,p=[0,0,0],parent=car){
 const o=new T.Mesh(g,m);o.position.set(...p);parent.add(o);return o
}
function ball(p,r,m,parent){const o=mesh(new T.SphereGeometry(1,32,16),m,p,parent);o.scale.set(...r);return o}
function box(p,r,m,parent){return mesh(new T.BoxGeometry(...r),m,p,parent)}
function grid(m,n,k,fn,parent){
 const g=new T.BufferGeometry(),vs=[],ix=[]
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
  vs.push(...fn(i/n,j/k));const a=j*(n+1)+i,b=a+n+1
  if(i<n&&j<k)ix.push(a,a+1,b,b,a+1,b+1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ix);g.computeVertexNormals();return mesh(g,m,undefined,parent)
}
function line(ps,r,m=black,parent=car,smooth=true){
 const path=smooth?new T.CatmullRomCurve3(ps.map(V)):new T.CurvePath()
 if(!smooth)for(let i=1;i<ps.length;i++)path.add(new T.LineCurve3(V(ps[i-1]),V(ps[i])))
 return mesh(new T.TubeGeometry(path,max(8,ps.length*4),r,7,false),m,undefined,parent)
}
function panel(m,ps,map){
 const g=new T.BufferGeometry(),points=ps.map(p=>new T.Vector2(...p))
 g.setAttribute('position',new T.Float32BufferAttribute(ps.flatMap(p=>map(...p)),3))
 g.setIndex(T.ShapeUtils.triangulateShape(points,[]).flat());g.computeVertexNormals();return mesh(g,m)
}
function spline(ps){
 const c=new T.SplineCurve(ps.map(([a,b])=>new T.Vector2(a,b)))
 const data=Array.from({length:501},(_,i)=>c.getPoint(i/500))
 return x=>{let a=0,b=500;while(b-a>1){let mid=(a+b)>>1;if(data[mid].x<x)a=mid;else b=mid}
 return mix(data[a].y,data[b].y,max(0,min(1,(x-data[a].x)/(data[b].x-data[a].x))))}
}
const H=spline([[-2,1.01],[-1.81,1.02],[-1.43,1.015],[-.85,.972],[0,.92],[.77,.895],[1.21,.86],[1.63,.805],[1.88,.76],[2.06,.734]])
const W=spline([[-2,.75],[-1.84,.829],[-1.53,.89],[-1.26,.897],[-.9,.873],[-.35,.863],[.72,.868],[1.25,.894],[1.52,.884],[1.77,.832],[1.91,.775],[2.06,.69]])
const curve=spline([[0,-.048],[.12,-.015],[.21,-.012],[.38,-.033],[.64,-.017],[.81,.001],[.92,0],[1,-.025]])
const axles=[-1.315,1.268],dist=z=>min(...axles.map(a=>abs(a-z)))
function X(z,y){
 const t=(y-.155)/(H(z)-.155),d=dist(z)
 return W(z)+curve(t)+.014*Math.exp(-((d/.42)**2))+.01*Math.exp(-(((y-.787+.044*z)/.039)**2))-.019*Math.exp(-(((y-.33+.046*z)/.05)**2))*max(0,1-abs(z))
}
const bottom=z=>dist(z)<.355 ? .316+sqrt(max(0,.355**2-dist(z)**2)):.155
const Z=(u,y)=>u>0?2.027-.051*u*u-.119*(1-sqrt(max(0,1-u**6))):-2.022+.165*u**4
function deck(u,v){
 const z=mix(Z(-abs(u)),Z(abs(u)+1e-10),v)
 return [u*X(z,H(z)),H(z)+(.049+.013*z)*(1-u*u)+.024*Math.exp(-(((abs(u)-.72)/.13)**2))*max(0,min(1,z)),z]
}
grid(paint,80,90,(u,v)=>deck(2*u-1,v))
for(const s of [-1,1]){
 const side=(z,y,d=.003)=>[s*(X(z,y)+d),y,z]
 for(const [a,b] of [[-1.857,-1.67],[-1.67,-.96],[-.96,.913],[.913,1.623],[1.623,1.857]]){
  const wheel=b-a<.72&&b-a>.7
  grid(paint,90,36,(u,v)=>{let z=wheel?mix(a,b,(1-cos(PI*u))/2):mix(a,b,u)
  return side(z,mix(wheel?bottom(z):.155,H(z),v),0)})
 }
 for(const z of axles){
  const arch=u=>[z+.355*cos(u*PI),.316+.355*sin(u*PI)]
  grid(trim,70,2,(u,v)=>{let [a,y]=arch(u);return [s*mix(X(a,y),.55,v),y,a]})
  const points=[side(z+.355,.155)]
  for(let i=0;i<=64;i++)points.push(side(...arch(i/64)))
  points.push(side(z-.355,.155));line(points,.009,paint)
  for(let h of [-1,1])grid(trim,2,3,(u,v)=>[s*mix(.55,X(z+h*.355,.155+.161*v),u),.155+.161*v,z+h*.355])
 }
 const seam=ps=>line(ps.map(a=>side(...a)),.0035)
 seam([[.66,.896],[.73,.8],[.77,.63],[.755,.32],[.696,.211],[-.697,.217],[-.837,.305],[-.924,.53],[-1.07,.734],[-1.31,.84],[-1.464,1.008]])
 seam([[-.285,.94],[-.266,.8],[-.24,.48],[-.26,.215]])
 line([side(.9,.17),side(.48,.171),side(-.49,.177),side(-.946,.186)],.024,black)
 line([side(.8,.204),side(.07,.218),side(-.71,.244),side(-.886,.281)],.009,silver)
 ball(side(-.106,.8),[.009,.035,.095],black)
 ball(side(-.106,.805,.015),[.019,.021,.103],paint)
 line([side(-.174,.808,.033),side(-.06,.808,.033)],.002,silver)
 if(s===1)line(Array.from({length:33},(_,i)=>side(-1.49+.087*cos(i*tau/32),.813+.087*sin(i*tau/32))),.003)
 line(Array.from({length:21},(_,i)=>deck(s*(.65+.095*i/20),.68+.304*i/20)),.003)
}
// Curved bumper skins and decorative inlays share the same projection.
const chromeRear=mat(0xc1cbd5,.5,.2)
for(const f of [1,-1]){
 function end(u,t,d=0){
  const z=Z(f*(abs(u)+1e-10)),y=mix(.155,H(z),t)
  const top=deck(u,f>0?1:0)
  return [u*X(z,y),mix(.155,top[1],t),z+f*(d+(f>0 ? -.053*(1-t)**6+.018*Math.exp(-(((t-.46)/.15)**2))-.01*sin(PI*t) : .025*sin(t*PI*2)-.007*sin(t*PI*4))*(1-u*u))]
 }
 grid(paint,86,42,(u,v)=>end(2*u-1,v))
 const point=(x,y,d=.009)=>end(x/.85,(y-.155)/(deck(x/.85,f>0?1:0)[1]-.155),d)
 const strip=(x1,x2,lo,hi,m,d=.009)=>grid(m,48,6,(u,v)=>{let x=mix(x1,x2,u);return point(x,mix(lo(x),hi(x),v),d)})
 const edge=(ps,r,m,d=.02)=>line(ps.map(([x,y])=>point(x,y,d)),r,m)
 strip(-.846,.846,()=>.156,x=>.194+.022*abs(x),black)
 if(f===1){
 // Inset centre grille with individually bevelled, staggered lozenges.
 const lip=x=>.475+.214*x*x
 const cap=x=>.796-.085*x*x-.012*Math.exp(-(((abs(x)-.28)/.14)**2))
 strip(-.756,.756,lip,cap,black,.006)
 strip(-.72,.72,x=>lip(x)-.008,lip,steel,.01)
 const satin=mat(0x8d98a3,.63,.29),graphite=mat(0x333b46,.42,.36)
 for(let j=0;j<7;j++)for(let i=-11;i<=11;i++){
  let x=(i+(j%2)*.5)*.057,y=.505+j*.041+.115*x*x
  if(abs(x)>.642||y+.017>cap(x)||y-.019<lip(x)||abs(x)<.105-.44*abs(y-.641)||abs(x)>.394&&y>.62)continue
  for(let s of [-1,1]){
   grid(j>=4?satin:steel,3,2,(u,v)=>point(x+s*(u*.024+.003*v),y-.013+.028*u+.007*v,.012+.006*sin(v*PI)))
   grid(graphite,3,1,(u,v)=>point(x+s*u*.024,y-.013+.028*u-.009*v,.012-.005*v))
  }
 }
 // Lower intake is integrated into the number plate surround.
 strip(-.595,.595,x=>.202+.072*x*x,x=>.48-.05*x*x,black,.008)
 for(let j=0;j<6;j++){
  const y=.218+j*.041
  let b=.586-j*.018
  strip(-b,b,x=>y+.035*x*x,x=>y+.011+.035*x*x,graphite,.018)
  strip(-b,b,x=>y+.009+.035*x*x,x=>y+.012+.035*x*x,steel,.019)
 }
 for(let j=-7;j<=7;j++){
 let a=.073*j
 strip(a-.004,a+.004,()=>.224,()=>.43,trim,.014)
 }
 strip(-.72,.72,x=>.17+.047*x*x,x=>.204+.066*x*x,steel,.022)
 strip(-.7,.7,x=>.2+.066*x*x,x=>.205+.066*x*x,silver,.023)
 strip(-.73,.73,x=>.15+.05*x*x,x=>.173+.047*x*x,black,.023)
 }else{
 strip(-.812,.812,x=>.167+.037*x*x,x=>.329+.052*x*x,trim)
 strip(-.561,.561,x=>.18+.02*x*x,x=>.277+.036*x*x,black,.018)
 for(let i=-3;i<=3;i++)box([i*.132,.224,-2.056+.042*(i/3)**2],[.013,.091,.034],black)
 edge([[-.76,.963],[-.57,.925],[0,.912],[.57,.925],[.76,.963]],.004,black,.009)
 }
 for(const s of [-1,1]){
 
 const band=(a,b,l,h,m,d)=>strip(s*a,s*b,x=>l(abs(x)),x=>h(abs(x)),m,d)
 if(f===1){
 const optic=mat(0x8198ad,.52,.17),chrome=mat(0xe2ebf6,.56,.18)
 const top=x=>.758+.017*sin((x-.38)*7)-.01*(x-.4)
 const base=x=>.624+.06*(x-.39)+.32*max(0,x-.68)
 band(.383,.85,base,top,black,.019)
 band(.403,.832,x=>base(x)+.012,x=>top(x)-.013,glass,.022)
 band(.386,.85,x=>top(x)-.011,top,chrome,.026)
 band(.407,.787,x=>top(x)-.022,x=>top(x)-.012,white,.028)
 band(.415,.786,x=>base(x)+.009,x=>base(x)+.014,steel,.026)
 for(let i=0;i<3;i++){
  const a=.417+.103*i,b=a+.094,y=.648+i*.008
  band(a,b,x=>y,x=>y+.079,steel,.026)
  band(a+.004,b-.004,x=>y+.008,x=>y+.076,black,.028)
  band(a+.009,b-.009,x=>y+.017,x=>y+.061,optic,.029)
  band(a+.01,b-.01,x=>y+.028,x=>y+.048,glass,.031)
  band(a+.008,b-.008,x=>y+.009,x=>y+.019,white,.032)
  for(let k=0;k<5;k++)band(a+.012+k*.015,a+.014+k*.015,x=>y+.046,x=>y+.06,chrome,.032)
 }
 // Tapered boomerang light and the painted outer cheek.
 function ribbon(ps,m,d){
 for(let i=1;i<ps.length;i++){
 let [a,b,c]=ps[i-1],[e,g,h]=ps[i]
 grid(m,12,9,(u,v)=>point(s*mix(mix(b,c,u),mix(g,h,u),v),mix(a,e,v),d))
 }}
 ribbon([[.2,.554,.718],[.266,.525,.757],[.45,.545,.796],[.59,.647,.812],[.663,.717,.82]],black,.013)
 ribbon([[.21,.603,.71],[.276,.626,.737],[.458,.697,.778],[.614,.777,.793]],trim,.017)
 for(let i=0;i<5;i++){
 let y=.269+i*.057,a=.64+.024*i
 band(a,.735+.011*i,()=>y,x=>y+.009+.064*(x-a),black,.02)
 }
 ribbon([[.235,.56,.573],[.348,.594,.624],[.49,.657,.69],[.643,.748,.79],[.675,.78,.801]],chrome,.027)
 ribbon([[.235,.56,.568],[.348,.594,.616],[.49,.657,.68],[.643,.748,.778],[.665,.772,.791]],white,.03)
 ribbon([[.592,.569,.585],[.611,.595,.768],[.65,.744,.797],[.666,.786,.797]],white,.033)
 ribbon([[.225,.464,.534],[.284,.441,.508],[.452,.415,.503],[.489,.434,.55],[.514,.463,.568]],paint,.023)
 ribbon([[.225,.464,.566],[.284,.507,.574],[.452,.502,.623],[.514,.493,.647],[.591,.64,.692]],paint,.024)
 }else{
 const floor=x=>.887-.109*Math.exp(-(((x-.695)/.127)**2))-.042*max(0,(x-.74)/.11)
 const lid=x=>.899+.061*(x-.275)+.016*sin((x-.275)*4)
 band(.275,.85,x=>floor(x)-.008,x=>lid(x)+.006,black,.009)
 band(.301,.85,floor,lid,red,.013)
 band(.32,.85,x=>lid(x)-.014,lid,led,.017)
 band(.485,.85,x=>floor(x)+.012,x=>floor(x)+.027,led,.019)
 band(.54,.845,x=>.876-.018*sin((x-.54)*10),x=>.894+.024*(x-.54),glass,.021)
 band(.591,.8,x=>.875-.012*sin((x-.54)*10),x=>.884,steel,.023)
 for(let i=0;i<11;i++){
  let a=.595+i*.018
  band(a,a+.006,x=>.869,x=>.882,chromeRear,.024)
 }
 edge([[s*.548,.936],[s*.553,.868],[s*.57,.83]],.003,black,.025)
 edge([[s*.548,.935],[s*.571,.777],[s*.56,.617],[s*.515,.5],[s*.39,.471],[0,.464]],.0035,black,.012)
 band(.493,.814,x=>.296+.14*(x-.493),x=>.337+.21*(x-.493),black,.016)
 band(.524,.793,x=>.321+.185*(x-.524),x=>.342+.2*(x-.524),red,.021)
 band(.54,.784,x=>.326+.185*(x-.524),x=>.331+.185*(x-.524),led,.022)
 edge([[s*.028,.334],[s*.346,.338],[s*.49,.328],[s*.577,.292]],.008,steel,.019)
 }
 const side=(z,y)=>[s*(X(z,y)+.007),y,z]
 if(f<0){
 grid(black,42,6,(u,v)=>side(-1.857+u*.391,mix(.802+.122*u,.949-.025*u,v)))
 grid(red,42,6,(u,v)=>{const p=side(-1.857+u*.382,mix(.812+.111*u,.942-.019*u,v));p[0]+=s*.003;return p})
 line([side(-1.857,.828),side(-1.71,.862),side(-1.49,.92)].map(([x,y,z])=>[x+s*.007,y,z]),.006,led)
 line([side(-1.857,.927),side(-1.69,.931),side(-1.525,.92)],.009,led)
 }else{
 grid(black,32,4,(u,v)=>side(1.857-u*.34,mix(.705+.103*u,.755+.053*u,v)))
 line([side(1.857,.748),side(1.714,.769),side(1.53,.801)],.006,white)
 }
 }
 const cy=f>0?.637:.789,scale=f>0?.109:.071
 ball([0,cy,f*(f>0?2.04:2.032)],[scale*.87,scale*1.31,.028],black)
 for(let s of [-1,1]){
 const pts=[[-.093,-1.11],[-.748,0],[-.093,1.11],[.559,0],[.088,-.817]]
 for(let i=1;i<pts.length;i++)line(pts.slice(i-1,i+1).map(([x,y])=>[x*s*scale,cy+y*s*scale,f*(f>0?2.07:2.061)]),scale*.061,silver)
 }
 const py=f>0?.42:.554,pz=f>0?2.062:-2.051
 box([0,py,pz],[.54,.127,.018],black)
 box([0,py,pz+f*.011],[.521,.106,.007],mat(0xe1e4e6))
 box([-.24*f,py,pz+f*.016],[.038,.105,.003],mat(0x073c99))
 const letters=[[[1,1],[.12,1],[0,.84],[0,.16],[.12,0],[1,0]],[[0,1],[0,0],[1,0]],[[.5,1],[.5,0]],[[.15,1],[.85,1],[1,.85],[1,.15],[.85,0],[.15,0],[0,.15],[0,.85],[.15,1]]]
 function label(y,z,m,w,h){letters.forEach((ps,i)=>line(ps.map(([a,b])=>[f*((i-1.5)*w+(a-.5)*h*.71),y+(b-.5)*h,z]),h*.076,m,car,false))}
 label(py,pz+f*.019,black,.078,.065)
 if(f<0)label(.667,-2.019,silver,.096,.039)
}
// Greenhouse follows the beltline from the hatch to the bonnet.
const roof=spline([[-1.88,1.017],[-1.72,1.226],[-1.56,1.381],[-1.41,1.418],[-.95,1.442],[-.42,1.437],[-.154,1.399],[.12,1.314],[.46,1.158],[.86,.951],[.99,.874]])
const breadth=spline([[-1.88,.79],[-1.56,.646],[-1.13,.637],[-.4,.634],[0,.647],[.5,.705],[.97,.815]])
function cab(u,v){
 const z=mix(-1.85+.117*u*u,.97-.163*u*u,v)
 return [u*breadth(z),roof(z)-.048*u*u,z]
}
const glazing=mat(0x182635,.34,.16)
glazing.transparent=true;glazing.opacity=.6;glazing.depthWrite=false
const tint=glazing.clone();tint.opacity=.75
const roofPoint=(x,z)=>[x*breadth(z),roof(z)-.048*x*x,z]
function roofBand(start,finish,n){
 grid(paint,64,n,(a,b)=>{
  let u=2*a-1,z=mix(start(u),finish(u),b)
  return roofPoint(u,z)
 })
}
roofBand(u=>cab(u,0)[2],u=>win(u,0,true)[2],6)
roofBand(u=>win(u,1,true)[2],u=>win(u,1,false)[2],64)
roofBand(u=>win(u,0,false)[2],u=>cab(u,1)[2],6)
for(let rear of [false,true])for(let s of [-1,1]){
 grid(paint,5,60,(u,v)=>{
 const p=win(s,v,rear),q=roofPoint(s,p[2])
 return q.map((x,i)=>mix(x,p[i],u))
 })
}
const leather=mat(0x21242a,.03,.82),fabric=mat(0x42464b,.03,.9)
for(let s of [-1,1]){
 for(let row of [0,1]){
  const x=s*.377,z=-.18-row*.794
  const back=ball([x,.839,z],[.239,.309,.095],leather)
  back.rotation.x=-.21
  ball([x,.845,z+.048],[.176,.232,.062],fabric).rotation.x=-.21
  ball([x,.594,z+.14],[.232,.09,.238],leather)
  for(let k of [-1,1]){
   line([[x+k*.062,1.07,z-.04],[x+k*.062,1.166,z-.07]],.008,steel)
   line([[x+k*.195,.685,z+.089],[x+k*.172,.887,z+.054],[x+k*.122,1.052,z+.009]],.003,steel)
  }
  ball([x,1.188-row*.035,z-.078],[.142,.099,.072],leather)
 }
}
ball([0,.888,.67],[.768,.084,.219],leather)
ball([.38,.958,.604],[.209,.063,.132],trim)
const steering=mesh(new T.TorusGeometry(.173,.017,12,64),black,[.377,.954,.39])
steering.rotation.x=.32
ball([.377,.954,.39],[.076,.059,.044],trim)
for(let i of [-1,1])line([[.377,.952,.39],[.377+i*.162,.968,.393]],.017,trim)
line([[.377,.948,.39],[.377,.802,.34]],.017,trim)
box([0,1.009,.548],[.181,.218,.023],black).rotation.x=.21
box([0,1.31,.136],[.221,.061,.038],black)
line([[0,1.301,.136],[0,1.355,.082]],.014,trim)

function win(u,v,rear){
 const z=rear?mix(-1.838+.086*u*u,-1.555+.046*u*u,v):mix(.911-.161*u*u,.036-.111*u*u,v)
 return [u*(breadth(z)-.019),roof(z)-.048*u*u+.005,z]
}
for(let rear of [false,true]){
 grid(rear?tint:glazing,56,44,(u,v)=>win(2*u-1,v,rear))
 for(let s of [-1,1]){
  line(Array.from({length:25},(_,i)=>win(s,i/24,rear)),.011,black)
  line(Array.from({length:25},(_,i)=>win(i/12-1,(s+1)/2,rear)),.01,black)
 }
}
for(let s of [-1,1]){
 const wall=(z,t,d=0)=>{
 const y=H(z)-.011,top=roof(z)-.048
 return [s*(mix(X(z,H(z))-.004,breadth(z),t)+.025*sin(t*PI)+d),mix(y,top,t),z]
 }

 const lower=z=>.057+.24*max(0,-z-1.03)+.45*max(0,z-.35)
 const upper=z=>.91-.74*max(0,z-.28)-1.34*max(0,-z-1.08)
 const windowPoint=(z,t,d=.008)=>wall(z,mix(lower(z),upper(z),t),d)
 for(const [a,b] of [[-1.733,-1.432],[.697,.807]])grid(paint,32,20,(u,v)=>wall(mix(a,b,u),v))
 for(let i of [0,1]){
 grid(paint,96,6,(u,v)=>{
  let z=mix(-1.432,.697,u)
  return wall(z,mix(i,i?upper(z):lower(z),v))
 })
 grid(black,96,4,(u,v)=>windowPoint(mix(-1.432,.697,u),mix(i,i?.95:.05,v),.002))
 }
 const pillars=[[-1.432,0],[-1.347,.046],[-1.18,-.062],[-1.145,.046],[-.354,-.062],[-.225,.046],[.641,-.062],[.697,0]]
 for(let i=0;i<7;i++){
 let [a,da]=pillars[i],[b,db]=pillars[i+1]
 grid(i%2?i===5?glazing:tint:black,40,20,(u,v)=>windowPoint(mix(a+da*v,b+db*v,u),.05+.9*v,.002))
 }
 for(let i=0;i<2;i++)line(Array.from({length:56},(_,j)=>windowPoint(mix(-1.432,.697,j/55),i,.012)),i?.009:.011,i?black:silver)
 line([windowPoint(-1.38,.25,.025),windowPoint(-1.355,.52,.025),windowPoint(-1.316,.73,.024)],.014,trim)
 line([wall(.56,.04),[s*.907,.97,.555],[s*.974,1.004,.52]],.028,black)
 ball([s*.953,1.027,.53],[.122,.066,.085],black)
 ball([s*.953,1.043,.53],[.123,.058,.086],paint)
 ball([s*.953,1.031,.466],[.103,.049,.026],steel)
 line([[s*1.068,1.02,.55],[s*1.036,1.024,.594],[s*.946,1.024,.615]],.006,white)
 line(Array.from({length:31},(_,i)=>{let z=mix(-1.505,.04,i/30);return [s*(breadth(z)-.061),roof(z)-.038,z]}),.005,trim)
 line([win(s*.83,.044,false),win(s*.49,.086,false),win(s*.02,.057,false)],.009,black)
}
line([win(-.34,.103,true),win(.08,.162,true),win(.52,.207,true)],.012,black)
ball([0,1.383,-1.566],[.697,.046,.167],paint)
ball([0,1.356,-1.645],[.64,.026,.109],black)
ball([0,1.387,-1.732],[.228,.012,.012],red)
for(const s of [-1,1])grid(black,16,6,(u,v)=>[s*.032*(1-v)*sin(PI*u),1.427+v*.087*sin(PI*u),-1.34+.226*u-.057*v])
ball([0,1.429,-1.23],[.033,.016,.117],black)
box([0,.167,0],[1.31,.065,3.67],trim)
for(let a of axles){
 const axle=mesh(new T.CylinderGeometry(.044,.044,1.62),steel,[0,.29,a]);axle.rotation.z=PI/2
 for(let s of [-1,1]){
 const wheel=new T.Group();car.add(wheel);wheel.position.set(.767*s,.318,a);wheel.rotation.y=s===1?0:PI;wheels.push(wheel)
 function ring(r,t,x,m){let obj=mesh(new T.TorusGeometry(r,t,10,72),m,[x,0,0],wheel);obj.rotation.y=PI/2}
 function disk(r,len,x,m){let o=mesh(new T.CylinderGeometry(r,r,len,64),m,[x,0,0],wheel);o.rotation.z=PI/2}
 const profile=[[-.1,.211],[-.108,.25],[-.106,.285],[-.086,.311],[-.068,.318],[.068,.318],[.086,.311],[.106,.285],[.108,.25],[.1,.211],[-.1,.211]]
 grid(rubber,96,profile.length-1,(u,v)=>{let [x,r]=profile[Math.round(v*(profile.length-1))];return [x,r*cos(tau*u),r*sin(tau*u)]},wheel)
 for(let j=-2;j<=2;j++)ring(.316,.0037,j*.031,black)
 ring(.292,.002,.104,trim);ring(.236,.003,.107,black)
 disk(.222,.148,-.012,black);disk(.178,.016,.068,steel);ring(.165,.002,.077,trim);ring(.127,.002,.077,trim);disk(.099,.021,.075,trim)
 ring(.217,.008,.101,silver);ring(.205,.006,.092,steel)
 box([.085,.02,.142],[.022,.14,.056],trim,wheel)
 for(let j=0;j<5;j++){
 const angle=tau*j/5+.31
 for(let k of [-1,1]){
 const project=(r,t,x)=>[x,r*cos(angle)-t*sin(angle),r*sin(angle)+t*cos(angle)]
 const blade=(profile,x,m)=>{
 for(let i=1;i<profile.length;i++){
 let [a,b,c]=profile[i-1],[e,f,g]=profile[i]
 grid(m,4,4,(u,v)=>{
  const r=mix(a,e,v),t=mix(mix(b,c,u),mix(f,g,u),v)
  return project(r,k*t,x+.009*sin((r-.044)*PI/.167)+.002*sin(u*PI))
 },wheel)
 }}
 blade([[.031,-.002,.033],[.089,.002,.052],[.187,.032,.092],[.208,.047,.082]],.102,black)
 blade([[.046,.003,.029],[.087,.016,.043],[.175,.043,.083],[.207,.058,.074]],.112,steel)
 blade([[.047,.004,.025],[.081,.012,.034],[.175,.044,.062],[.208,.058,.071]],.115,silver)
 blade([[.127,.05,.053],[.186,.069,.085],[.203,.073,.078]],.115,silver)
 }
 ball([.128,.041*cos(angle),.041*sin(angle)],[.007,.009,.009],black,wheel)
 }
 disk(.059,.04,.104,steel);disk(.033,.009,.128,black)
 line([[.135,.024,0],[.135,0,.015],[.135,-.024,0],[.135,0,-.015],[.135,.024,0]],.003,silver,wheel,false)
 }}
// Close the cowl, hatch sill and light returns.
for(let s of [-1,1]){
 for(let f of [-1,1]){
 grid(paint,32,10,(u,v)=>{
 let [x,y,z]=cab(s*u,f>0?1:0)
 let a=z+f*(f>0?.125:.023)
 return [mix(x,s*u*X(a,H(a)),v),mix(y,H(a)+(.049+.013*a)*(1-u*u)-.003,v),mix(z,a,v)]
 })
 grid(f>0?black:red,12,6,(u,v)=>{
 let y=f>0?.704+.055*v:.813+.127*v
 let a=[s*(X(f*1.857,y)+.007),y,f*1.857],b=[s*(X(f*1.857,y)+.002),y,f*(1.857+(f>0?.021:.016))]
 return a.map((x,i)=>mix(x,b[i],u))
 })
 }
}
// Coordinate the bumper roll-under, tailgate rake and shoulder taper across trim and paint.
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
car.children.forEach(o=>{
 if(!o.isMesh)return
 o.updateMatrix()
 const g=o.geometry
 g.applyMatrix4(o.matrix)
 o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const nose=smooth((z-1.62)/.38),tail=smooth((-z-1.67)/.33)
  const base=smooth((.42-y)/.28),corner=smooth((abs(x)-.44)/.39)
  x*=1-.052*(nose+tail)*base-.044*tail*smooth((y-.62)/.41)-.032*smooth((-z-1.43)/.42)*smooth((y-.78)/.21)
  z-=nose*(.079*base+.026*smooth((y-.57)/.22)+.042*corner)
  z+=tail*(.13*smooth((.46-y)/.31)+.085*smooth((y-.65)/.41)+.045*corner)
  y+=.041*base*tail+.012*base*nose
  p.setXYZ(i,x,y,z)
 }
 g.computeVertexNormals()
})
// Interior trim along the waistline and the parcel shelf.
grid(leather,36,48,(u,v)=>{
 const z=mix(-1.69,.735,v),x=2*u-1
 return [x*(X(z,H(z))-.015),H(z)+(.056+.013*z)*(1-x*x)+.004,z]
})
car.traverse(o=>{
 if(!o.isMesh)return
 const n=o.geometry.attributes.normal
 for(let i=0;i<n.count;i++)if(n.getX(i)===0&&n.getY(i)===0&&n.getZ(i)===0)n.setXYZ(i,0,1,0)
})
