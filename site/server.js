// Young__Yang Worker（无卡方案）：
// - env.MEDIA  Workers KV：prints/v3/* 专题图与 media/* 后台上传（二进制）
// - env.DB     D1 表 kv_store(key,value,version)：content/social/qq-favorites/calendar/login-limit
// - env.ASSETS Workers Static Assets：dist/ 静态文件
// - secrets：ADMIN_PASSWORD（站主密码）、SESSION_SECRET（会话签名）、PLAYLIST_KEY（歌单同步）
const reply=(data,status=200,type='text/plain;charset=utf-8')=>new Response(data,{status,headers:{'Content-Type':type,'Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'}})
const json=d=>reply(JSON.stringify(d),200,'application/json')
export default {async fetch(req,env){
 const url=new URL(req.url),p=url.pathname
 const auth=await owner(req,env)
 if(/^\/prints\/v3\/\d{3}(-t)?\.webp$/.test(p)&&['GET','HEAD'].includes(req.method)){
 const id=p.split('/').pop().slice(0,3)
 const isPublished=(await read(env)).items.some(x=>x.type==='专题'&&x.id===id&&published(x))
 if(!auth&&!isPublished)return reply('Missing',404)
 const buf=await env.MEDIA?.get(p.slice(1),'arrayBuffer');if(!buf)return reply('Missing',404)
 // 已发布专题图编号固定、后台无法替换同编号文件，可 immutable 长缓存；未发布仅站主可见，不缓存
 return new Response(req.method==='HEAD'?null:buf,{headers:{'Content-Type':'image/webp','Cache-Control':isPublished?'public, max-age=31536000, immutable':'private,no-store','Content-Length':buf.byteLength}})
 }
 if(p==='/playlist.json'&&req.method==='GET'){const row=await storeGet(env,'qq-favorites');return cachedText(req,row?row.value:JSON.stringify(playlist))}
 if(p==='/sync-qq'){
 if(req.method!=='POST'||!env.PLAYLIST_KEY||req.headers.get('X-Playlist-Key')!==env.PLAYLIST_KEY)return reply('Forbidden',403)
 return updatePlaylist(req,env)
 }

 if(p==='/schedule.json'&&req.method==='GET'){
  const urls=await storeJSON(env,'ical-urls')||[]
  const now=Date.now(),until=now+14*864e5,events=[]
  const parseD=s=>{const m=s.match(/(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?/);if(!m)return null
   return m[7]?Date.UTC(+m[1],+m[2]-1,+m[3],+m[4]||0,+m[5]||0):new Date(+m[1],+m[2]-1,+m[3],+m[4]||0,+m[5]||0).getTime()-8*3600e3+new Date().getTimezoneOffset()*60e3}
  await Promise.all(urls.map(async u=>{try{
   const txt=await(await fetch(u.replace('webcal://','https://'))).text()
   const cal=(txt.match(/X-WR-CALNAME:(.+)/)||[])[1]?.trim()||''
   for(const block of txt.split('BEGIN:VEVENT').slice(1)){
    const get=k=>(block.match(new RegExp(k+'[^:\\r\\n]*:([^\\r\\n]+)'))||[])[1]?.trim()
    const start=parseD(get('DTSTART')||''),title=get('SUMMARY')
    if(start&&title&&start>=now&&start<=until)events.push({title,start,cal,allDay:!/T\d/.test(get('DTSTART')||'')})
   }}catch{}}))
  events.sort((a,b)=>a.start-b.start)
  return new Response(JSON.stringify({events:events.slice(0,14)}),{headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})
 }


 if(p==='/album-info.json'&&req.method==='GET'){
  const mid=(url.searchParams.get('mid')||'').replace(/[^A-Za-z0-9]/g,'')
  if(!mid)return reply('Bad',400)
  const cached=await storeJSON(env,'album-'+mid)
  if(cached)return json(cached)
  try{
   const data=encodeURIComponent(JSON.stringify({album:{module:'music.musichallAlbum.AlbumInfoServer',method:'GetAlbumDetail',param:{albumMid:mid}}}))
   const r=await fetch('https://u.y.qq.com/cgi-bin/musicu.fcg?data='+data,{headers:{Referer:'https://y.qq.com/'}})
   const j=await r.json();const b=j?.album?.data?.basicInfo||{}
   const info={name:b.albumName||'',publishDate:b.publishDate||'',desc:b.desc||'',genre:b.genre||b.genreNew||'',language:b.language||'',type:b.albumType||'',company:b.brand?.name||'',awards:(b.awards||[]).map(a=>a.title||a.name||'').filter(Boolean),recText:b.recText||'',labels:(b.recLabels||[]).map(a=>a.label||a.name||a).filter(Boolean)}
   if(info.name)await storePut(env,'album-'+mid,JSON.stringify(info))
   return json(info)
  }catch{return json({})}
 }
 if(p==='/weibo.json'&&req.method==='GET'){
  const data=await storeJSON(env,'weibo-bai')||{user:null,posts:[]}
  return new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})
 }
 if(p==='/sync-weibo'&&req.method==='POST'){
  if(!env.PLAYLIST_KEY||req.headers.get('X-Playlist-Key')!==env.PLAYLIST_KEY)return reply('Forbidden',403)
  const data=await req.json().catch(()=>null)
  if(!data||!Array.isArray(data.posts))return reply('Bad',400)
  await storePut(env,'weibo-bai',JSON.stringify(data))
  return json({ok:true,count:data.posts.length})
 }
 if(p==='/wbimg'&&req.method==='GET'){
  const u=url.searchParams.get('u')||''
  let host='';try{host=new URL(u).hostname}catch{}
  if(!/(^|\.)sinaimg\.cn$/.test(host))return reply('Bad',400)
  const r=await fetch(u,{headers:{'Referer':'https://weibo.com/','User-Agent':'Mozilla/5.0'}})
  if(!r.ok)return reply('Missing',404)
  return new Response(r.body,{headers:{'Content-Type':r.headers.get('Content-Type')||'image/jpeg','Cache-Control':'public, max-age=86400'}})
 }
 if(p==='/owner')return json(auth)
 if(p==='/community'&&req.method==='POST'&&req.headers.get('Origin')===url.origin&&req.headers.get('X-YY')==='visit')return community(req,env)
 if(p==='/activity'){
 const prev=await storeJSON(env,'calendar')
 if(prev&&Date.now()-prev.time<86400000)return json(prev)
 try{const res=await fetch('https://github.com/users/csy2006/contributions',{headers:{'User-Agent':'YoungYang-site'}})
 const cells=[...(await res.text()).matchAll(/data-date="([0-9-]+)"[^>]*data-level="([0-4])"/g)].map(m=>[m[1],m[2]]).sort()
 if(cells.length>350){let value={first:cells[0][0],levels:cells.map(a=>a[1]).join(''),time:Date.now()};await storePut(env,'calendar',JSON.stringify(value));return json(value)}}catch{}
 return json(prev||{})}
 if(p==='/admin/login'){
 if(req.method==='GET')return auth?Response.redirect(url.origin+'/admin/',302):reply(loginPage(),200,'text/html;charset=utf-8')
 if(req.method==='POST')return login(req,env,url)
 return reply('Method',405)
 }
 if(p==='/admin/logout'&&['GET','POST'].includes(req.method)){
 return new Response(null,{status:302,headers:{Location:url.origin+'/admin/login','Set-Cookie':sessionCookie('',0)}})
 }
 if(p==='/admin'||p.startsWith('/admin/')){
 if(!auth){
 if(req.method==='GET'&&(p==='/admin/'||p==='/admin'))return Response.redirect(url.origin+'/admin/login',302)
 return reply('仅站主可访问，请先登录。',403)
 }
 if(req.method==='GET'&&(p==='/admin/'||p==='/admin'))return reply(admin,200,'text/html;charset=utf-8')
 if(!env.DB||!env.MEDIA)return reply('存储未连接',503)
 if(req.method==='GET'&&p==='/admin/data')return json(await read(env))
 if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||req.headers.get('X-YY')!=='edit')return reply('Forbidden',403)
 if(p==='/admin/password')return changePassword(req,env)
 if(p==='/admin/playlist'){
 return updatePlaylist(req,env)
 }
 if(p==='/admin/mod')return community(req,env,true)
 if(p==='/admin/audio'||p==='/admin/video'){
 const audio=p.endsWith('audio'),buf=await req.arrayBuffer(),b=new Uint8Array(buf)
 if(b.length>20000000||!(audio?((b[0]===255&&(b[1]&224)===224)||String.fromCharCode(...b.slice(0,3))==='ID3'):String.fromCharCode(...b.slice(4,8))==='ftyp'))return reply('仅支持 20 MB 内的 MP3 或 MP4',400)
 const key='media/'+crypto.randomUUID()+(audio?'.mp3':'.mp4');await env.MEDIA.put(key,buf);return json('/'+key)
 }
 if(p==='/admin/image'){
 const buffer=await req.arrayBuffer(),b=new Uint8Array(buffer)
 if(b.length>6e6||b[0]!==255||b[1]!==216||b[2]!==255)return reply('请选择小于 6MB 的照片',400)
 const key='media/'+crypto.randomUUID()+'.jpg'
 await env.MEDIA.put(key,buffer);return json('/'+key)
 }
 if(p==='/admin/data'){
 const body=await req.text()
 if(body.length>800000)return reply('内容太长',400)
 const {items,version}=JSON.parse(body)
 if(!Array.isArray(items)||items.some(x=>!x.title||!x.id||!/^[a-zA-Z0-9_.-]+$/.test(x.id)||x.id in {}||!validPath(x.thumb,'jpg')||!validAlbum(x.album)||!validPath(x.audio,'mp3')||!validPath(x.video,'mp4')||!validURL(x.url)||!['照片','手记','生活','作品','个人资料','音乐','专题'].includes(x.type)||Object.values(x).some(v=>typeof v!=='string')||x.url&&!/^https:\/\//.test(x.url)||x.image&&!/^\/media\/[a-f0-9-]+\.jpg$/.test(x.image)))return reply('检查标题和 https 链接',400)
 if(new Set(items.map(x=>x.id)).size!==items.length||items.some(x=>x.type==='专题'?(!originalIDs.has(x.id)||!['人物','城市','细节','建筑','自然'].includes(x.exhibit)):originalIDs.has(x.id)))return reply('请检查照片编号和分类',400)
 const result=await storePutVersion(env,'content',JSON.stringify(items),version)
 if(result!==null)await mutate(env,'social',s=>{s.log=[new Date().toISOString()+' · 更新 '+items.length+' 项',...(s.log||[])].slice(0,60)})
 return result!==null?json(String(result)):reply('内容已被修改，请刷新后重试',409)
 }
 return reply('Not found',404)
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return reply('Method',405)
 if(p==='/content.json')return cachedText(req,JSON.stringify((await read(env)).items.filter(published)))
 if(/^\/media\/[a-f0-9-]+\.(jpg|mp3|mp4)$/.test(p)){
 const referenced=(await read(env)).items.some(x=>[x.image,x.thumb,x.video,x.audio,...(x.album||"").split(",")].includes(p)&&published(x))
 if(!auth&&!referenced)return reply('Not found',404)
 const buf=await env.MEDIA?.get(p.slice(1),'arrayBuffer');if(!buf)return reply('',404)
 const type=p.endsWith('mp3')?'audio/mpeg':p.endsWith('mp4')?'video/mp4':'image/jpeg'
 const range=parseRange(req.headers.get('Range'),buf.byteLength)
 if(range==='invalid'){
 const r=reply('',416,type);r.headers.set('Content-Range','bytes */'+buf.byteLength);return r
 }
 const body=range?buf.slice(range.start,range.end+1):buf
 const r=reply(req.method==='HEAD'?null:body,range?206:200,type)
 // media 文件名是 uuid 不会复用；但内容下架后不应长期留在共享缓存，故一天 + SWR，不用 immutable
 r.headers.set('Cache-Control',referenced?'public, max-age=86400, stale-while-revalidate=604800':'private,no-store')
 r.headers.set('Accept-Ranges','bytes');r.headers.set('Content-Length',body.byteLength)
 if(range)r.headers.set('Content-Range','bytes '+range.start+'-'+range.end+'/'+buf.byteLength)
 return r
 }
 const path=p.slice(1).replace(/\/$/,'')
 if(env.ASSETS){
 if(/^work\/p-[a-z0-9-]+$/.test(path))return env.ASSETS.fetch(new Request(url.origin+'/work/',req))
 if(/^(life\/(today|weibo)|youshu)$/.test(path))return env.ASSETS.fetch(new Request(url.origin+'/life/',req))
 if(/^camera\/(a6000|zve10|70d|ricoh)$/.test(path))return env.ASSETS.fetch(new Request(url.origin+'/about/',req))
 const asset=await env.ASSETS.fetch(req)
 if(asset.status!==404)return asset
 }
 return reply('Not found',404)
}}
// ---- D1 kv_store 存储层 ----
// version 为整数，每次成功写入 +1；条件更新用 WHERE version=? 防并发覆盖（对应原 R2 etag onlyIf）。
async function storeGet(env,key){
 if(!env.DB)return null
 return env.DB.prepare('SELECT value,version FROM kv_store WHERE key=?').bind(key).first()
}
async function storeJSON(env,key){
 const row=await storeGet(env,key)
 if(!row)return null
 try{return JSON.parse(row.value)}catch{return null}
}
// 无条件写（插入或覆盖），返回新 version
async function storePut(env,key,value){
 const row=await env.DB.prepare('INSERT INTO kv_store(key,value,version) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET value=excluded.value,version=kv_store.version+1 RETURNING version').bind(key,value).first()
 return row.version
}
// 条件写：version 为 ''/null/undefined 表示期望无记录（首次插入）；
// 否则期望当前 version 与之相等。成功返回新 version（整数），冲突返回 null。
async function storePutVersion(env,key,value,version){
 if(version===''||version===null||version===undefined){
 const r=await env.DB.prepare('INSERT INTO kv_store(key,value,version) VALUES(?,?,1) ON CONFLICT(key) DO NOTHING').bind(key,value).run()
 return r.meta.changes?1:null
 }
 const expected=Number(version)
 if(!Number.isInteger(expected))return null
 const r=await env.DB.prepare('UPDATE kv_store SET value=?,version=version+1 WHERE key=? AND version=?').bind(value,key,expected).run()
 return r.meta.changes?expected+1:null
}
// 读-改-写，version 条件更新失败重试（原 mutate 语义）。
// edit 返回 Response 表示中止并直接返回该 Response；否则返回其返回值（无则 {}）。
async function mutateStore(env,key,edit){
 for(let i=0;i<5;i++){
 const prev=await storeGet(env,key)
 let state={}
 if(prev){try{state=JSON.parse(prev.value)}catch{state={}}}
 const res=edit(state)
 if(res instanceof Response)return res
 if(await storePutVersion(env,key,JSON.stringify(state),prev?prev.version:'')!==null)return res||{}
 }
 return null
}
async function mutate(env,key,edit){
 const res=await mutateStore(env,key,edit)
 if(res instanceof Response)return res
 return res===null?reply('请稍后重试',409):json(res)
}
const originalIDs=new Set(prints.map(x=>x.id))
async function read(env){
 const row=await storeGet(env,'content')
 let saved=defaults
 if(row){try{saved=JSON.parse(row.value)}catch{saved=defaults}}
 const known=new Set(saved.filter(x=>x.type==='专题').map(x=>x.id))
 const missing=prints.filter(x=>!known.has(x.id)).map(x=>({type:'专题',id:x.id,title:x.title,exhibit:x.group,w:String(x.w),h:String(x.h),date:x.date,camera:x.camera,params:x.params}))
 return {version:row?String(row.version):'',items:saved.concat(missing)}
}
const published=x=>x.hidden!=='1'&&(!x.access||x.access==='公开')&&(!x.publishAt||Date.parse(x.publishAt)<=Date.now())
const validURL=s=>!s||/^https:\/\/[^\s]+$/i.test(s)
const validAlbum=a=>!a||typeof a==='string'&&a.split(',').length<=8&&a.split(',').every(s=>!!s&&validPath(s,'jpg'))
const validPath=(s,ext)=>!s||(new RegExp('^/media/[a-f0-9-]+\\.'+ext+'$')).test(s)
// 单段 Range 解析：返回 {start,end}（含端点）、null（无/忽略）、'invalid'（416）
function parseRange(header,size){
 if(!header)return null
 const m=/^bytes=(\d*)-(\d*)$/.exec(header.trim())
 if(!m||(m[1]===''&&m[2]===''))return null
 let start,end
 if(m[1]===''){const suffix=Number(m[2]);if(!suffix)return 'invalid';start=Math.max(0,size-suffix);end=size-1}
 else{start=Number(m[1]);end=m[2]===''?size-1:Math.min(Number(m[2]),size-1)}
 if(start>=size||end<start)return 'invalid'
 return {start,end}
}
async function community(req,env,admin=false){
 if(+(req.headers.get('content-length')||0)>5000)return reply('',413)
 const payload=await req.text()
 if(payload.length>4000)return reply('',413)
 let input;try{input=JSON.parse(payload)}catch{return reply('',400)}
 const {id='',action,text,privateMail,visitor}=input||{},date=new Date().toISOString().slice(0,10)
 if(typeof id!=='string'||id.length>100||!/^[a-zA-Z0-9_.-]*$/.test(id)||id in {})return reply('',400)
 if(['wall','count','dashboard'].includes(action)){
 const s=await storeJSON(env,'social')||{}
 if(action==='dashboard'){if(!admin)return reply('Forbidden',403);const {limit,...summary}=s;return json(summary)}
 return json(action==='wall'?{wall:(s.messages||[]).filter(m=>m.ok&&!m.privateMail).map(({id,text,date,reply})=>({id,text,date,reply}))}:{likes:s.likes?.[id]||0})}
 if(!admin&&!['send','report','view','pet','like'].includes(action))return reply('',403)
 const token=req.headers.get('cf-connecting-ip')||'guest',now=Date.now()
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(date+token)))).slice(0,8).join('-')
 return mutate(env,'social',s=>{
 s.messages??=[];s.limit??={};s.views??={};s.days??={};s.regions??={};s.likes??={}
 const k=hash+action+(action==='like'?id:'')
 if(!admin){
 if(now-(s.limit[k]||0)<({send:30000,like:86400000,pet:700,report:5000,view:300}[action]))return reply('稍后重试',429)
 s.limit[k]=now;if(Object.keys(s.limit).length>1800)s.limit=Object.fromEntries(Object.entries(s.limit).slice(-1200))}
 if(action==='view'){
 if(Object.keys(s.views).length<500||s.views[id])s.views[id]=(s.views[id]||0)+1
 const d=s.days[date]??={views:0,sessions:0};d.views++;if(visitor){d.sessions++;let region=req.cf?.country||'未知';s.regions[region]=(s.regions[region]||0)+1}
 }else if(action==='pet'){s.pets=(s.pets||0)+1;return {pets:s.pets}}
 else if(action==='like'){if(!id||(!s.likes[id]&&Object.keys(s.likes).length>=800))return reply('',400);return {likes:s.likes[id]=(s.likes[id]||0)+1}}
 else if(action==='send'){
 if(!text?.trim?.()||text.length>500||s.messages.length>=500)return reply('',400)
 s.messages.unshift({id:crypto.randomUUID(),text,privateMail:!!privateMail,date})
 }else{
 let m=s.messages.find(x=>x.id===id);if(!m)return reply('',404)
 if(action==='report')m.report=true
 if(admin){if(action==='delete')s.messages=s.messages.filter(x=>x.id!==id);else if(!m.privateMail){m.ok=action==='approve';m.reply=String(text||'').slice(0,500);m.report=false}}}
 })
}
async function updatePlaylist(req,env){
 const raw=await req.text()
 if(raw.length>1800000)return reply('歌单过大',413)
 let d;try{d=JSON.parse(raw)}catch{return reply('文件格式不正确',400)}
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d?.date)||!Array.isArray(d.songs)||!d.songs.length||d.songs.length>10000||d.songs.some(s=>!Array.isArray(s)||s.length!==6||!s[0]||s.slice(0,3).some(t=>typeof t!=='string'||t.length>1000)||!Number.isInteger(s[3])||s[3]<0||s.slice(4).some(t=>typeof t!=='string'||!/^([a-zA-Z0-9]{14})?$/.test(t))))return reply('请使用桌面的 QQ 音乐同步工具导出的 JSON',400)
 const old=await storeJSON(env,'qq-favorites')||playlist
 // 同步工具每 120 秒推一次；日期与曲目都未变时跳过写，省 D1 写额度
 if(old.date===d.date&&JSON.stringify(old.songs)===JSON.stringify(d.songs))return json(d.songs.length)
 const history=Object.entries({...Object.fromEntries(old.history||[]),[old.date]:old.songs.length,[d.date]:d.songs.length}).sort().slice(-60)
 await storePut(env,'qq-favorites',JSON.stringify({date:d.date,songs:d.songs,history}))
 return json(d.songs.length)
}

// ---- 接口缓存（ETag / 304）----
// content.json 已用 published() 过滤 hidden/私人/草稿/未到发布时间，playlist 为公开歌单，
// 两者都可 public 短缓存；ETag 取正文哈希，内容变了必然失效。
async function cachedText(req,body){
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body))
 const etag='"'+Array.from(new Uint8Array(digest)).slice(0,16).map(b=>b.toString(16).padStart(2,'0')).join('')+'"'
 const cache='public, max-age=60, stale-while-revalidate=300'
 const inm=req.headers.get('If-None-Match')
 if(inm&&inm.split(',').map(s=>s.trim().replace(/^W\//,'')).includes(etag))
 return new Response(null,{status:304,headers:{ETag:etag,'Cache-Control':cache}})
 return new Response(body,{headers:{'Content-Type':'application/json',ETag:etag,'Cache-Control':cache,'X-Content-Type-Options':'nosniff'}})
}
// ---- 后台密码（D1 admin-auth 优先，env.ADMIN_PASSWORD 兜底）----
const hex=buf=>Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('')
async function passwordHash(salt,password){
 return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+'.'+password)))
}
async function verifyPassword(env,password){
 const rec=await storeJSON(env,'admin-auth')
 if(rec?.salt&&rec?.hash){
 const given=await passwordHash(rec.salt,String(password))
 return timingSafeEqual(new TextEncoder().encode(given),new TextEncoder().encode(rec.hash))
 }
 if(!env.ADMIN_PASSWORD)return false
 const [given,expected]=await Promise.all([
 crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(password))),
 crypto.subtle.digest('SHA-256',new TextEncoder().encode(env.ADMIN_PASSWORD))
 ])
 return timingSafeEqual(new Uint8Array(given),new Uint8Array(expected))
}
async function changePassword(req,env){
 let body;try{body=await req.json()}catch{return reply('格式不正确',400)}
 const current=String(body?.current||''),next=String(body?.next||'')
 if(next.length<8)return reply('新密码至少 8 位',400)
 if(next.length>200)return reply('新密码太长',400)
 if(!(await verifyPassword(env,current)))return reply('当前密码不对',403)
 const salt=hex(crypto.getRandomValues(new Uint8Array(16)))
 await storePut(env,'admin-auth',JSON.stringify({salt,hash:await passwordHash(salt,next)}))
 return json(true)
}
// ---- 密码登录与会话 ----
const SESSION_COOKIE='yy_session',SESSION_DAYS=30
const enc=new TextEncoder()
const b64url=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
function unb64url(s){
 s=s.replace(/-/g,'+').replace(/_/g,'/')
 while(s.length%4)s+='='
 return Uint8Array.from(atob(s),c=>c.charCodeAt(0))
}
function timingSafeEqual(a,b){
 if(a.length!==b.length)return false
 let diff=0
 for(let i=0;i<a.length;i++)diff|=a[i]^b[i]
 return diff===0
}
async function hmac(secret,data){
 const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
 return crypto.subtle.sign('HMAC',key,enc.encode(data))
}
async function makeSession(env){
 const exp=Date.now()+SESSION_DAYS*86400000
 return exp+'.'+b64url(await hmac(env.SESSION_SECRET,'yy-admin.'+exp))
}
const sessionCookie=(value,maxAge)=>SESSION_COOKIE+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+maxAge
async function owner(req,env){
 if(!env.SESSION_SECRET)return false
 const cookie=req.headers.get('Cookie')||''
 const m=new RegExp('(?:^|;\\s*)'+SESSION_COOKIE+'=([^;]+)').exec(cookie)
 if(!m)return false
 const [exp,sig]=m[1].split('.')
 if(!exp||!sig||!(Number(exp)>Date.now()))return false
 try{
 const expected=new Uint8Array(await hmac(env.SESSION_SECRET,'yy-admin.'+exp))
 return timingSafeEqual(expected,unb64url(sig))
 }catch{return false}
}
async function login(req,env,url){
 if(!env.SESSION_SECRET)return reply('后台未配置',503)
 if(req.headers.get('Origin')&&req.headers.get('Origin')!==url.origin)return reply('Forbidden',403)
 const ip=req.headers.get('cf-connecting-ip')||'guest'
 const ipHash=b64url(await crypto.subtle.digest('SHA-256',enc.encode('yy-login.'+ip))).slice(0,24)
 const now=Date.now(),windowMs=3600000,limit=10
 const limits=await storeJSON(env,'login-limit')||{}
 const rec=limits[ipHash]
 if(rec&&now-rec.first<windowMs&&rec.count>=limit)
 return reply(loginPage('尝试次数过多，请一小时后再试。'),429,'text/html;charset=utf-8')
 let password=''
 const type=req.headers.get('Content-Type')||''
 try{
 if(type.includes('application/json'))password=(await req.json())?.password||''
 else password=(await req.formData()).get('password')||''
 }catch{password=''}
 if(!(await verifyPassword(env,password))){
 await mutateStore(env,'login-limit',s=>{
 for(const k of Object.keys(s))if(now-s[k].first>=windowMs)delete s[k]
 const r=s[ipHash]
 if(r&&now-r.first<windowMs)r.count++
 else s[ipHash]={count:1,first:now}
 })
 return reply(loginPage('密码不对，再试一次。'),401,'text/html;charset=utf-8')
 }
 if(rec)await mutateStore(env,'login-limit',s=>{delete s[ipHash]})
 return new Response(null,{status:302,headers:{Location:url.origin+'/admin/','Set-Cookie':sessionCookie(await makeSession(env),SESSION_DAYS*86400)}})
}
function loginPage(error=''){
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Young__Yang · 站主登录</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f1ea;color:#26221c;font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}
main{width:min(88vw,340px);background:#fffdf8;border:1px solid #e3dccd;border-radius:18px;padding:34px 30px 28px;box-shadow:0 18px 50px rgba(60,50,30,.10)}
h1{margin:0 0 6px;font-size:22px;letter-spacing:.02em}
p{margin:0 0 22px;color:#8a8172;font-size:14px}
label{display:block;font-size:13px;color:#6d6455;margin-bottom:8px}
input{width:100%;box-sizing:border-box;padding:12px 14px;font-size:16px;border:1px solid #d8d0bf;border-radius:12px;background:#fff;outline:none}
input:focus{border-color:#a08c5a}
button{width:100%;margin-top:16px;padding:12px;font-size:15px;border:0;border-radius:12px;background:#26221c;color:#f4f1ea;cursor:pointer}
button:active{opacity:.85}
.err{margin:0 0 16px;padding:10px 12px;border-radius:10px;background:#fbeae6;color:#9c3a26;font-size:14px}
a{color:#8a8172;font-size:13px}
.back{margin-top:18px;text-align:center}
</style></head><body><main>
<h1>Young__Yang</h1><p>站主登录</p>
${error?'<div class="err">'+error+'</div>':''}
<form method="post" action="/admin/login">
<label for="password">密码</label>
<input id="password" name="password" type="password" autocomplete="current-password" autofocus required>
<button type="submit">登录</button>
</form>
<div class="back"><a href="/">← 回首页</a></div>
</main></body></html>`
}
