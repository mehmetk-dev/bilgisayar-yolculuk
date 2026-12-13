import {build} from 'esbuild'
import fs from 'node:fs'
const result=await build({entryPoints:['src/clio/view.mjs'],bundle:true,minify:true,format:'iife',write:false})
const page=fs.readFileSync('src/clio/template.html','utf8').replace('/*APP*/',()=>result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
for(const file of ['clio.html','dist/clio.html'])fs.writeFileSync(file,page)
