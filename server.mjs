import http from 'node:http';
import worker from './dist/server/index.js';

const required=['DATABASE_URL','LOGIN_USERNAME','LOGIN_PASSWORD_HASH','LOGIN_PASSWORD_SALT','SESSION_SECRET'];
if(process.env.NODE_ENV==='production'&&required.some(key=>!process.env[key]))throw new Error('Required application configuration is missing.');
const port=Number(process.env.PORT||3000);
const origin=process.env.APP_ORIGIN||process.env.RENDER_EXTERNAL_URL||`http://localhost:${port}`;
const server=http.createServer(async(req,res)=>{
  try{
    const chunks=[];let size=0;
    for await(const chunk of req){size+=chunk.length;if(size>16384){res.writeHead(413);res.end('Verzoek te groot.');return}chunks.push(chunk)}
    const headers=new Headers();for(const [key,value]of Object.entries(req.headers))if(value)headers.set(key,Array.isArray(value)?value.join(', '):value);
    // The proxy's rightmost forwarded address is used; clients cannot choose a rate-limit key.
    headers.delete('cf-connecting-ip');headers.set('x-forwarded-for',req.headers['x-forwarded-for']?.split(',').at(-1).trim()||req.socket.remoteAddress||'unknown');
    const method=req.method||'GET';const path=req.url?.startsWith('/')?req.url:'/';
    const response=await worker.fetch(new Request(origin+path,{method,headers,...(!['GET','HEAD'].includes(method)?{body:Buffer.concat(chunks)}:{})}),process.env);
    const output=Object.fromEntries(response.headers);output['X-Content-Type-Options']='nosniff';output['Referrer-Policy']='same-origin';output['Permissions-Policy']='camera=(self), microphone=()';
    res.writeHead(response.status,output);res.end(method==='HEAD'?undefined:Buffer.from(await response.arrayBuffer()));
  }catch{res.writeHead(500,{'Content-Type':'text/plain;charset=utf-8'});res.end('Er ging iets mis. Probeer het opnieuw.');}
});
server.requestTimeout=20000;server.headersTimeout=15000;
server.listen(port,'0.0.0.0',()=>console.log(`Duck Dubbelcheck listening on port ${port}`));
process.on('SIGTERM',()=>{server.close(()=>process.exit(0));setTimeout(()=>process.exit(1),10000).unref()});
