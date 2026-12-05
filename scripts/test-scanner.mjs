import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const elements=new Map();let callback,stops=0,submits=0;
function el(id){if(!elements.has(id))elements.set(id,{value:'',checked:false,disabled:false,classList:{add(){},remove(){},toggle(){}},requestSubmit(){submits++},replaceChildren(){},append(){},style:{}});return elements.get(id)}
const context=vm.createContext({document:{getElementById:el,addEventListener(){},createElement:()=>el(Math.random())},window:{addEventListener(){}},navigator:{mediaDevices:{getUserMedia(){}},vibrate(){}},fetch:async()=>({ok:true,json:async()=>[]}),BrowserMultiFormatReader:class{async decodeFromConstraints(constraints,video,cb){assert.equal(constraints.video.facingMode.ideal,'environment');callback=cb;return {stop(){stops++}}}},console});
vm.runInContext(readFileSync('worker/client.js','utf8').replace(/^\uFEFF?import .*\r?\n/,''),context);
await new Promise(r=>setTimeout(r,0));el('bulkMode').checked=true;await el('cameraButton').onclick();
const result={getText:()=> '9780140328721'},c={stop(){stops++}};
callback(result,null,c);assert.equal(submits,1);assert.equal(stops,0);callback(result,null,c);assert.equal(submits,1);
el('nextScan').onclick();callback(result,null,c);assert.equal(submits,2);assert.equal(stops,0);
await el('cameraButton').onclick();assert.equal(stops,1);
el('bulkMode').checked=false;await el('cameraButton').onclick();callback(result,null,c);assert.equal(submits,3);assert.ok(stops>=2);
console.log('PASS: achtercamera, bulkcamera blijft aan, herhaalde scans geblokkeerd, volgende scan, camera sluiten en enkele scan.');

