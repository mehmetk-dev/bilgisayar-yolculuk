import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export function batch(car){
 const groups=new Map()
 car.updateMatrixWorld(true)
 car.traverse(o=>{
  if(!o.isMesh||o.material.transparent)return
  if(!groups.has(o.material))groups.set(o.material,[])
  groups.get(o.material).push(o)
 })
 for(const [m,parts] of groups){
  if(parts.length<2)continue
  const buffers=parts.map(o=>{
   const g=o.geometry.clone().applyMatrix4(o.matrixWorld)
   g.deleteAttribute('uv')
   if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
   return g
  })
  const result=mergeGeometries(buffers)
  if(!result)continue
  parts.forEach(o=>o.removeFromParent())
  car.add(new T.Mesh(result,m))
 }
}
