import {batch} from './batch.mjs'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {car,paint,lamps} from './model.mjs'
const $=s=>document.querySelector(s)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.03,80)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.13
$('main').append(renderer.domElement)
batch(car);scene.add(car)
const controls=new OrbitControls(cam,renderer.domElement)
controls.target.set(0,.72,0)
controls.enableDamping=true
controls.enablePan=true;controls.maxTargetRadius=1.45;controls.cursor.copy(controls.target)
controls.minDistance=2.45
controls.maxPolarAngle=Math.PI*.491
controls.autoRotateSpeed=1.7
function texture(w,h,fn){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 fn(canvas.getContext('2d'),w,h)
 let t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t
}
const env=texture(2048,1024,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h)
 for(const [v,k] of [[0,'#f8faff'],[.38,'#9da8bb'],[.5,'#19212c'],[.55,'#525568'],[1,'#a1a5ae']])g.addColorStop(v,k)
 c.fillStyle=g;c.fillRect(0,0,w,h)
 c.fillStyle='white'
 for(const r of [[30,217,640,104],[810,80,120,355],[1040,240,850,75],[1440,355,370,36],[45,389,505,40],[1940,200,64,299]])c.fillRect(...r)
})
env.mapping=T.EquirectangularReflectionMapping
scene.environment=env;scene.environmentIntensity=1.23
scene.add(new T.HemisphereLight(0xf2f7ff,0xd4dfff,1.05))
for(let [x,y,z,intensity] of [[4,6,4,2.25],[-3,3,-2,2],[-5,2,4,.75]]){
 let light=new T.DirectionalLight(0xffffff,intensity);light.position.set(x,y,z);scene.add(light)
}
const shadow=texture(256,256,c=>{
 let g=c.createRadialGradient(128,128,0,128,128,128)
 g.addColorStop(0,'#101729ed');g.addColorStop(.55,'#0d111ab0');g.addColorStop(1,'#12192900')
 c.fillStyle=g;c.fillRect(0,0,256,256)
})
function shade(x,z,w,h){
 let p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false,toneMapped:false}))
 p.rotation.x=-Math.PI/2;p.position.set(x,-.002,z);scene.add(p)
}
shade(0,0,3.3,5.65)
for(let z of [-1.315,1.268])for(let x of [-.77,.77])shade(x,z,.64,.88)
let dest,dist
function resize(){
 const {clientWidth:w,clientHeight:h}=$('main')
 renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()
 dist=Math.max(7.05,10.2/cam.aspect)
 controls.maxDistance=dist*2
 cam.position.copy(controls.target).add(new T.Vector3(.82,.28,1).setLength(dist))
 controls.update();dest=null
}
resize();window.onresize=resize
const views=[[.82,.28,1],[0,.08,1],[1,.075,0],[.62,.23,-1],[0,.08,-1],[.001,1,0]]
function stop(){
 controls.autoRotate=false;$('#spin').setAttribute('aria-pressed',false);dest=null
}
controls.addEventListener('start',stop)
document.querySelectorAll('#views button').forEach((b,i)=>b.onclick=()=>{
 stop();controls.target.set(0,.72,0)
 let v=new T.Vector3(...views[i])
 dest=new T.Spherical().setFromVector3(v.setLength(i===1||i===4?Math.max(5.08,2.05+4.1/cam.aspect):i===5?Math.max(9.5,5/cam.aspect):dist))
})
$('#spin').onclick=e=>{dest=null;controls.autoRotate=!controls.autoRotate;e.currentTarget.setAttribute('aria-pressed',controls.autoRotate)}
$('#lights').onclick=e=>{
 const active=e.currentTarget.getAttribute('aria-pressed')!=='true'
 e.currentTarget.setAttribute('aria-pressed',active)
 lamps.forEach(m=>m.emissiveIntensity=active?3:0)
 document.body.classList.toggle('night',active)
 scene.environmentIntensity=active?.48:1.23;renderer.toneMappingExposure=active?.68:1.13
}
for(const [color,name] of [['#0754b2','Demir Mavi'],['#b30c1a','Alev Kırmızı'],['#e2e5e9','İnci Beyaz'],['#585e68','Füme'],['#141721','Siyah']]){
 let b=document.createElement('button');b.style.setProperty('--color',color);b.title=name;b.setAttribute('aria-label',name)
 b.onclick=()=>{paint.color.set(color);$('#paint').textContent=name;for(let k of $('#colors').children)k.setAttribute('aria-pressed',k===b)}
 $('#colors').append(b)
}
$('#colors button').click()
lamps.forEach(m=>m.emissiveIntensity=0)
let prev=0
renderer.setAnimationLoop(t=>{
 let dt=Math.min(.06,(t-prev)/1000);prev=t
 if(dest){
 let v=cam.position.clone().sub(controls.target),s=new T.Spherical().setFromVector3(v)
 const d=dest.theta-s.theta,k=1-Math.exp(-dt*7)
 s.theta+=Math.atan2(Math.sin(d),Math.cos(d))*k
 s.phi+=(dest.phi-s.phi)*k;s.radius+=(dest.radius-s.radius)*k
 cam.position.setFromSpherical(s).add(controls.target)
 if(cam.position.distanceTo(v.setFromSpherical(dest).add(controls.target))<.001)dest=null
 }
 controls.update(dt);renderer.render(scene,cam)
})
