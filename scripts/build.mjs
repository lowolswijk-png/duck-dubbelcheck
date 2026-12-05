import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await build({entryPoints:['worker/client.js'],bundle:true,minify:true,outfile:'worker/client-bundle.txt',platform:'browser',format:'iife'});
await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});
await build({entryPoints:['worker/index.js'],bundle:true,minify:true,outfile:'dist/server/index.js',platform:'browser',format:'esm',loader:{'.html':'text','.txt':'text'}});
try{await copyFile('.openai/hosting.json','dist/.openai/hosting.json')}catch(error){if(error.code!=='ENOENT')throw error}
