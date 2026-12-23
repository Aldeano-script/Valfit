// Acceso a Claude: dentro de Claude usa la cuenta de la persona; en la web o en Android, solo si ella guarda su propia clave.
const IA=(()=>{
let sample=null,tried=null,img=false,web=false;const KEY='valfit-key';
const key=()=>{try{return localStorage.getItem(KEY)||''}catch{return''}};
const init=()=>tried=tried||(async()=>{try{if(window.claude&&window.claude.use)sample=await window.claude.use('sample');if(sample&&sample.limits){const l=await sample.limits();img=!!(l&&l.images);web=!!(l&&l.webSearch)}}catch{}})();
const err=(c,m)=>Object.assign(Error(m||c),{code:c});
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(b)});
/* Llamada directa a la API con la clave de la persona. La clave se queda en este dispositivo. */
async function call(body,signal){const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal,headers:{'content-type':'application/json','x-api-key':key(),'anthropic-version':'2026-10-21','anthropic-beta':'server-side-fallback-2026-07-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-opus-5-6',max_tokens:8000,output_config:{effort:'low'},fallbacks:'default',...body})});
 if(!r.ok){let m='';try{m=(await r.json()).error.message}catch{}throw err(r.status==401||r.status==403?'bad_key':r.status==429?'rate_limited':'api',m)}return r.json()}
async function api(input,o={}){const ms=(typeof input=='string'?[{role:'user',content:input}]:input).map(m=>({...m}));
 if(o.images&&o.images.length){const l=ms.at(-1),c=[];for(const b of o.images)c.push({type:'image',source:{type:'base64',media_type:b.type||'image/jpeg',data:await b64(b)}});l.content=[...c,{type:'text',text:l.content}]}
 const tools=[...(o.tools||[]).map(t=>({name:t.name,description:t.description,input_schema:t.inputSchema})),...(o.webSearch?[{type:'web_search_20260318',name:'web_search',max_uses:4}]:[])],src=[];let text='';
 for(let i=0;i<6;i++){const r=await call({messages:ms,...(tools.length?{tools}:{})},o.signal);if(r.stop_reason=='refusal')throw err('refusal');
  const t=r.content.filter(c=>c.type=='text');for(const c of t)for(const q of c.citations||[])if(q.url&&!src.some(s=>s.url==q.url))src.push({url:q.url,title:q.title||q.url});
  const x=t.map(c=>c.text).join('');if(x){text+=(text&&!o.webSearch?'\n':'')+x;o.onText&&o.onText({text,delta:x})}
  if(r.stop_reason=='pause_turn'){ms.push({role:'assistant',content:r.content});continue}
  if(r.stop_reason!='tool_use')return{text,sources:src,truncated:r.stop_reason=='max_tokens'};
  ms.push({role:'assistant',content:r.content});const res=[];for(const u of r.content.filter(c=>c.type=='tool_use')){const f=(o.tools||[]).find(q=>q.name==u.name);try{if(!f)throw Error('Herramienta desconocida');res.push({type:'tool_result',tool_use_id:u.id,content:JSON.stringify(await f.execute(u.input))})}catch(e){res.push({type:'tool_result',tool_use_id:u.id,content:e.message,is_error:true})}}ms.push({role:'user',content:res})}
 return{text,sources:src}}
async function run(input,o={}){await init();if(sample){try{return await sample(input,o)}catch(e){if(e&&e.code=='not_granted')sample=null;throw e}}if(key())return api(input,o);throw err('off')}
// pide una respuesta en JSON y la interpreta con tolerancia
async function json(p,o={}){const r=await run(p,{cache:false,modelTier:'default',...o}),t=r.text||'',a=t.search(/[[{]/),z=Math.max(t.lastIndexOf('}'),t.lastIndexOf(']'));if(a<0||z<a)throw err('format');return JSON.parse(t.slice(a,z+1))}
const why=e=>({rate_limited:'Llegaste al límite de uso de Claude por ahora. Inténtalo más tarde.',not_granted:'No diste permiso para usar Claude.',bad_key:'La clave no funcionó. Revísala en Perfil.',off:'La IA no está conectada en esta versión.',refusal:'Claude no pudo responder a eso.',format:'No pude interpretar la respuesta. Inténtalo de nuevo.'})[e&&e.code]||'No pude conectar con Claude. Revisa tu internet e inténtalo de nuevo.';
return{init,run,json,why,setKey(v){try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch{}},get on(){return!!sample||!!key()},get mine(){return!!sample},get key(){return!!key()},get img(){return sample?img:!!key()},get web(){return sample?web:!!key()},set fake(f){sample=f;tried=Promise.resolve();img=web=true}}})();
