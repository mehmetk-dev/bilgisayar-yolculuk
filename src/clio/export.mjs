import {car} from './model.mjs'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import fs from 'node:fs'
globalThis.FileReader=class{
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
}
let triangles=0
car.traverse(o=>{if(o.isMesh){
const g=o.geometry
for(const a of Object.values(g.attributes))if(!a.array.every(Number.isFinite))throw Error('Invalid geometry')
triangles+=(g.index?.count??g.attributes.position.count)/3
}})
const glb=await new GLTFExporter().parseAsync(car,{binary:true})
fs.writeFileSync('clio.glb',Buffer.from(glb))
console.log(triangles,glb.byteLength)
