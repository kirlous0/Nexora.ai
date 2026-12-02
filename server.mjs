import {createAccess} from './access.mjs';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
export const valid=m=>Array.isArray(m)&&m.length>0&&m.length<=40&&m.at(-1)?.role==='user'&&m.every(x=>['user','assistant'].includes(x?.role)&&typeof x.content==='string'&&x.content.trim()&&x.content.length<=16000);
const {NEXORA_API_KEY:key,NEXORA_MODEL:model,NEXORA_BASE_URL:base='https://api.openai.com/v1'}=process.env;
const password=process.env.NEXORA_WORKSPACE_PASSWORD;
if(key&&model&&(!password||password.length<16))throw Error('Configure NEXORA_WORKSPACE_PASSWORD with at least 16 characters before enabling a provider.');
const access=createAccess(password);
if(process.argv[1]===new URL(import.meta.url).pathname){const page=readFileSync(new URL('./public/index.html',import.meta.url));createServer(async(req,res)=>{
const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
if(password&&!access.authorized(req.headers.authorization)){res.setHeader('WWW-Authenticate','Basic realm="Nexora", charset="UTF-8"');return send(401,{error:'Workspace authentication required'});}
if(req.method==='GET'&&req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(page)}
if(req.method==='GET'&&req.url==='/api/config')return send(200,{configured:!!(key&&model),model:model||null});
if(req.method!=='POST'||req.url!=='/api/chat')return send(404,{error:'Not found'});
if(req.headers['sec-fetch-site']==='cross-site'||req.headers['content-type']!=='application/json')return send(415,{error:'Expected same-site JSON'});
let messages;try{let chunks=[],size=0;for await(const chunk of req){size+=chunk.length;if(size>256000){send(413,{error:'Conversation too large'});return}chunks.push(chunk)}({messages}=JSON.parse(Buffer.concat(chunks)))}catch{return send(400,{error:'Invalid JSON'})}
if(!valid(messages))return send(400,{error:'Invalid conversation. Try a shorter message or start a new chat.'});
if(!key||!model)return send(503,{error:'No model configured. Set NEXORA_API_KEY and NEXORA_MODEL on the server.'});
if(!access.take())return send(429,{error:'Workspace request limit reached. Try again in a minute.'});
try{const r=await fetch(base.replace(/\/$/,'')+'/chat/completions',{method:'POST',redirect:'error',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},signal:AbortSignal.timeout(45000),body:JSON.stringify({model,messages:messages.map(({role,content})=>({role,content})),max_tokens:2048})});if(!r.ok)return send(r.status===429?429:502,{error:'Provider rejected the request. Check model access and quota.'});const content=(await r.json()).choices?.[0]?.message?.content;if(typeof content!=='string'||!content.trim())throw Error();send(200,{content})}catch{send(502,{error:'The provider did not return a usable response.'})}
}).listen(Number(process.env.PORT||3000),'0.0.0.0')}
