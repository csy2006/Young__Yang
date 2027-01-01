import React,{useState as S,useRef,useEffect as E} from 'react'
import {AnimatePresence,motion} from 'motion/react'
import {Sheet,ext,useLang} from './ui'
import {works,assets} from './works'
import {rows,data} from './cms'
import {stories,openPage,useRoute,linkFor,back} from './routes'
import {Heart,Send,Search,Music2,ChevronRight} from 'lucide-react'
import {frames} from './frames'
import {push,pressProps,jump,mapURL} from './events'
export {push,pressProps,jump,mapURL} from './events'
import MarkdownIt from 'markdown-it'
import {levels,first} from './activity'
import {Tools} from './Studio'
export {Tools}
const md=new MarkdownIt({html:false,breaks:true,linkify:false})
md.disable(['image'])
const me=()=>rows('个人资料')[0]||{},page=w=>stories[works.indexOf(w)],record=w=>rows('作品').find(x=>x.id===w.art)||{}
const visible=()=>works.filter(w=>!data||record(w).id)
const toast=s=>push('toast',s)
const api=async (action,fields={})=>{let res=await fetch('/community',{method:'POST',headers:{'X-YY':'visit'},body:JSON.stringify({action,...fields})});if(!res.ok)throw Error('稍后再试');return res.json()}
function copy(text){navigator.clipboard.writeText(text).then(()=>toast('已复制')).catch(()=>prompt('复制',text))}
export function Hello(){let h=new Date().getHours();return me().hello||((h<6?'Still up?':h<12?'Morning,':h<18?'Hey,':'Evening,')+' I’m')}
const today=()=>new Date().toLocaleDateString('sv-SE')
export function Updates(){
 const [weather,set]=S(''),[year,choose]=S(''),all=(data||[]).filter(x=>x.type!=='个人资料').slice().sort((a,b)=>(b.date||b.created||'').localeCompare(a.date||a.created||'')),years=[...new Set(all.map(x=>(x.date||x.created||'').slice(0,4)).filter(Boolean))]
 E(()=>{if(globalThis.embeddedArt)return;fetch('https://api.open-meteo.com/v1/forecast?latitude=23.35&longitude=116.68&current=temperature_2m,weather_code,relative_humidity_2m,apparent_temperature,wind_speed_10m').then(r=>r.json()).then(({current:c})=>{set('汕头 '+Math.round(c.temperature_2m)+'°  '+(c.weather_code<2?'晴':c.weather_code<50?'多云':'雨'));document.body.dataset.sky=c.weather_code<2?'sun':'mist'}).catch(()=>{})},[])
 const list=year?all.filter(x=>(x.date||x.created||'').startsWith(year)):all.slice(0,4)
 return <section className="wrap yy recents"><div className="row"><h3>{year?year+' 年度回顾 · '+list.length:'最近动态'}</h3><select aria-label="年度回顾" onChange={e=>choose(e.target.value)}><option value="">最近</option>{years.map(y=><option key={y}>{y}</option>)}</select></div><div className="line">{me().status&&<b>● {me().status}</b>}{weather&&<a {...ext} href="https://open-meteo.com/">{weather} · Open-Meteo</a>}<button onClick={()=>push('social')}>留言与来信</button></div>
 <div className="rail">{list.map(x=><button key={x.id} onClick={()=>jump(x)}><small>{x.type}　{x.date||x.created?.slice(0,10)}</small><strong>{x.title}</strong></button>)}</div></section>
}
export function Hub(){
 const id=useRoute(),[panel,set]=S(''),[query,q]=S(''),[tip,note]=S(''),[owner,auth]=S(false),[pets,pet]=S(0),[read,progress]=S(0)
 const timer=useRef()
 E(()=>{let last=0,start=null
 const event=({detail:{type,payload}})=>{
 if(type==='play')return
 if(type==='toast'||type==='pet'){clearTimeout(timer.current);if(type==='pet'){pet(n=>n+1);api('pet').then(x=>toast('🐑  被摸了 '+x.pets+' 次')).catch(()=>{});note('咩～')}else note(payload);timer.current=setTimeout(()=>note(''),2200)}
 else{q('');progress(0);set({type,payload})}}
 const key=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();push('search')}}
 const scroll=e=>{if(!e.target.classList?.contains('current'))return;let n=e.target.scrollTop;if(Math.abs(n-last)>8){document.body.classList.toggle('docked',n>90&&n>last);last=n}}
 const down=e=>{let a=e.touches[0];start=e.target.closest('dialog,input,.segments,.rail,.detail,.mascot,.ribbon,.prints,.buddy,.expills,.reel,.mixtape')?null:[a.clientX,a.clientY,document.querySelector('main.current')?.scrollTop]}
 const up=e=>{if(!start)return;let dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];if(start[0]<29&&dx>95&&Math.abs(dy)<50&&history.state?.yyFrom)history.back();else if(start[2]===0&&dy>145&&Math.abs(dx)<32&&start[1]<180){toast('正在刷新');location.reload()}start=null}
 const bindings=[['yy',event],['keydown',key],['scroll',scroll],['touchstart',down],['touchend',up]]
 bindings.forEach(([k,f])=>window.addEventListener(k,f,true))
 fetch('/owner').then(r=>r.json()).then(auth).catch(()=>{})
 if(me().accent&&/^#[0-9a-f]{6}$/i.test(me().accent))for(let k of ['--blue','--cta'])document.documentElement.style.setProperty(k,me().accent)
 if(me().motion==='少')document.documentElement.dataset.quiet='1';if(me().background)document.documentElement.dataset.paper=me().background
 if(location.protocol==='https:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
 return()=>bindings.forEach(([k,f])=>window.removeEventListener(k,f,true))},[])
 E(()=>{set('');api('view',{id,visitor:!sessionStorage.yyVisit}).then(()=>sessionStorage.yyVisit='1').catch(()=>{})},[id])
 const close=()=>set(''),x=panel.payload,match=t=>String(t).toLowerCase().includes(query.trim().toLowerCase())
 const places=[['首页','home'],['全部作品','work'],['摄影专题 光，经过这里','gallery'],['足迹','places'],['摄影与预设','photo'],['音乐 QQ音乐','music'],['片段','life'],['手记','notes'],['实验室','lab'],['个人中心','about']]
 return <><AnimatePresence>{tip&&<motion.div key="toast" className="isle" initial={{y:-60,scale:.5}} animate={{y:0,scale:1}} exit={{y:-65}} role="status">{pets>=5?'🏅 ':''}{tip}</motion.div>}
 {panel&&<Sheet className={panel.type==='photo'?'yyphoto':''} key={panel.type} title="Young__Yang" dismiss={close}><div className="yy inset">
 {panel.type==='search'&&<><h3>搜索全站</h3><input autoFocus type="search" placeholder="作品、手记、生活…" value={query} onChange={e=>q(e.target.value)}/>{places.filter(([t])=>match(t)).map(([t,k])=><button className="result" key={k} onClick={()=>{close();openPage(k)}}>{t}<ChevronRight size={16}/></button>)}{(data||[]).filter(x=>x.type!=='个人资料'&&match(x.title+x.body+x.group+x.tags)).map(x=><button className="result" key={x.id} onClick={()=>{close();jump(x)}}>{x.title}<small>{x.type}</small></button>)}</>}
 {panel.type==='menu'&&<><h3>作品快捷操作</h3><button className="result" onClick={()=>{close();openPage(x.id)}}>查看作品</button><button className="result" onClick={()=>copy(new URL(linkFor(x.id),location.href).href)}>复制链接</button>{owner&&<a className="result" href={'/admin/#'+encodeURIComponent(x.key)}>编辑作品</a>}</>}
 {panel.type==='social'&&<Social/>}
 {panel.type==='photo'&&<PhotoView x={x} close={close} owner={owner}/>}
 {panel.type==='read'&&<article className="reader" onScroll={e=>{const o=e.currentTarget;progress(o.scrollTop/Math.max(1,o.scrollHeight-o.clientHeight))}}><progress value={read} max={1}/><small>{x.date} {x.mood} {x.place}</small><h2>{x.title}</h2>{x.image&&<img src={x.image}/>}{x.album?.split(',').filter(Boolean).map(src=><img key={src} loading="lazy" src={src} alt=""/>)}<div dangerouslySetInnerHTML={{__html:md.render(x.body||'')}}/>{x.video&&<video controls src={x.video}/>}{x.url&&<a {...ext} href={x.url}>打开链接</a>}<Like id={x.id}/>{owner&&<a href={'/admin/#'+encodeURIComponent(x.id)}>编辑</a>}</article>}
 </div></Sheet>}</AnimatePresence></>
}
export function Like({id}){
 const [likes,set]=S(null),[on,toggle]=S(localStorage['like'+id]==='1')
 E(()=>{api('count',{id}).then(a=>set(a.likes)).catch(()=>{})},[id])
 return <button className="chip" aria-pressed={on} onClick={async()=>{if(on)return toast('已经喜欢过了');try{const a=await api('like',{id});toggle(true);localStorage['like'+id]='1';set(a.likes)}catch{toast('请稍后重试')}}}><Heart size={16} fill={on?'currentColor':'none'}/>喜欢 {likes}</button>
}
export function Social(){
 const [list,set]=S([]),[privateMail,mail]=S(false),[text,type]=S(''),[msg,status]=S('')
 E(()=>{api('wall').then(x=>set(x.wall)).catch(()=>status('留言暂时不可用'))},[])
 return <section className="yy wrap extra"><h3>访客留言</h3><div className="line"><button aria-pressed={!privateMail} onClick={()=>mail(false)}>公开留言</button><button aria-pressed={privateMail} onClick={()=>mail(true)}>私信站主</button></div><textarea maxLength={500} placeholder={privateMail?'仅站主可见':'推荐一首你最近循环的歌，或留一句话（审核通过后公开）'} value={text} onChange={e=>type(e.target.value)}/><button disabled={!text.trim()} onClick={async()=>{try{await api('send',{text,privateMail});type('');status(privateMail?'已送达':'已送审')}catch{status('暂时没能发送，请稍后再试')}}}><Send size={14}/>发送</button> {msg}
 {list.map(x=><article className="tile" key={x.id}><small>{x.date} · 匿名</small><p>{x.text}</p>{x.reply&&<b>Young__Yang · {x.reply}</b>}<button onClick={()=>api('report',{id:x.id}).then(()=>status('已举报')).catch(()=>status('稍后重试'))}>举报</button></article>)}</section>
}
export function ProjectExtra({w}){
 const x=record(w),[size,set]=S(0),[meta,show]=S(null)
 E(()=>{if(w.repo&&x.url?.startsWith('https://github.com/csy2006/'))fetch('https://api.github.com/repos/csy2006/'+encodeURIComponent(w.repo)).then(r=>r.ok?r.json():null).then(show).catch(()=>{})},[])
 const related=visible().filter(t=>t!==w).sort((a,b)=>Number(b.group===w.group)-Number(a.group===w.group)).slice(0,3)
 return <section className="yy extra"><div className="line"><Like id={w.art}/>{meta&&<small>★ {meta.stargazers_count} · {meta.language} · {meta.pushed_at?.slice(0,10)}</small>}{x.url?.startsWith('https://github.com/')&&<a href={x.url+'/commits'} {...ext}>版本记录</a>}</div>
 {x.story&&<div className="tile"><h3>开发故事</h3><p>{x.story}</p></div>}
 {!w.source&&<><div className="line"><strong>实机预览</strong>{['关闭','手机','平板','桌面'].map((t,n)=><button key={n} aria-pressed={n===size} onClick={()=>set(n)}>{t}</button>)}</div>{size>0&&<div className="device" style={{maxWidth:[0,393,768,1180][size],containerType:'inline-size',aspectRatio:[0,393/852,768/1024,1180/800][size]}}><iframe style={{width:[0,393,768,1180][size],height:[0,852,1024,800][size],transformOrigin:"top left",transform:"scale(tan(atan2(100cqw, "+[0,393,768,1180][size]+"px)))"}} title={w.title[0]} sandbox="allow-scripts allow-forms" src={'https://csy2006.github.io/'+w.repo+'/'}/></div>}</>}
 <h3>相关作品</h3>{related.map(t=><button className="result" key={t.art} onClick={()=>openPage(page(t))}>{record(t).title||t.title[0]}<ChevronRight/></button>)}</section>
}

export function GithubFeed(){
 const [items,set]=S(null),[open,setOpen]=S(()=>localStorage.yyGhOpen==='1')
 E(()=>{let on=true
  const load=()=>fetch('https://api.github.com/users/csy2006/events/public?per_page=12').then(r=>r.json()).then(d=>{if(on&&Array.isArray(d))set(d)}).catch(()=>{})
  load();const t=setInterval(load,180000);return()=>{on=false;clearInterval(t)}},[])
 const label=e=>({PushEvent:'推送了代码',CreateEvent:'创建了',WatchEvent:'星标了',ForkEvent:'复刻了',IssuesEvent:'处理了 Issue',IssueCommentEvent:'评论了 Issue',PullRequestEvent:'提交了 PR',ReleaseEvent:'发布了版本',PublicEvent:'公开了仓库'}[e.type]||e.type.replace('Event',''))
 const msg=e=>e.payload?.commits?.[0]?.message?.split('\n')[0]||e.payload?.action||''
 if(!items)return null
 return <div className="tile ghfeed"><button className="ghhead" onClick={()=>{setOpen(!open);localStorage.yyGhOpen=open?'0':'1'}}><b>GitHub 动态</b><small>每 3 分钟同步 · csy2006</small><span>{open?'收起':'展开'}</span></button>
 {open&&<ul>{[...items].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,8).map(e=><li key={e.id}><a href={'https://github.com/'+e.repo.name} target="_blank" rel="noreferrer">{label(e)} {e.repo.name.split('/')[1]}</a>{msg(e)&&<span>{msg(e)}</span>}<time>{new Date(e.created_at).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}</time></li>)}</ul>}</div>
}


export function WeatherCal(){
 const [w,set]=S(null),[open,setOpen]=S(true),[sch,setSch]=S(null)
 E(()=>{const cities=[['汕头',23.35,116.68],['广州',23.13,113.26]]
  Promise.all(cities.map(([n,la,lo])=>fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m,weather_code,relative_humidity_2m,apparent_temperature,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Asia%2FShanghai&forecast_days=4`).then(r=>r.json()).then(d=>({n,d})).catch(()=>null))).then(r=>set(r.filter(Boolean)))},[])
 E(()=>{fetch('/schedule.json').then(r=>r.json()).then(d=>setSch(d.events)).catch(()=>{})},[])
 const icon=c=>c===0?'☀️':c<=3?'⛅':c<=48?'🌫️':c<=67?'🌧️':c<=77?'❄️':c<=82?'🌦️':'⛈️'
 const now=new Date()
 const lunar=new Intl.DateTimeFormat('zh-CN-u-ca-chinese',{month:'long',day:'numeric'}).format(now)
 const bday=new Date(now.getFullYear(),11,26); if(bday<now)bday.setFullYear(now.getFullYear()+1)
 const days=Math.ceil((bday-now)/864e5)
 const week=['日','一','二','三','四','五','六']
 return <div className="tile wxcal"><button className="ghhead" onClick={()=>setOpen(!open)}><b>天气与日历</b><small>{now.getMonth()+1}月{now.getDate()}日 星期{week[now.getDay()]} · 农历{lunar}</small><span>{open?'收起':'展开'}</span></button>
 {open&&<><div className="wxgrid">{(w||[]).map(({n,d})=><div key={n}><b>{icon(d.current.weather_code)} {n} {Math.round(d.current.temperature_2m)}°</b>
  <span className="wxchips"><i>今天 {Math.round(d.daily.temperature_2m_min[0])}~{Math.round(d.daily.temperature_2m_max[0])}°</i><i>体感 {Math.round(d.current.apparent_temperature)}°</i><i>湿度 {d.current.relative_humidity_2m}%</i><i>风 {Math.round(d.current.wind_speed_10m)}km/h</i></span></div>)}</div>
 {sch&&sch.length>0&&<ul className="schlist">{sch.slice(0,14).map((e,i)=><li key={i}><time>{new Date(e.start).toLocaleString('zh-CN',{month:'numeric',day:'numeric',...(e.allDay?{}:{hour:'2-digit',minute:'2-digit'})})}</time><span>{e.title}</span><small>{e.cal}</small></li>)}</ul>}
 <p className="wxnote">🎂 距离生日（12月26日）还有 {days} 天</p></>}</div>
}


export function Weibo(){
 const [d,set]=S(null)
 E(()=>{fetch('/weibo.json').then(r=>r.json()).then(set).catch(()=>set({posts:[]}))},[])
 return <div className="tile weibopage">
  <div className="wbhead">{d?.user?.avatar&&<img src={'/wbimg?u='+encodeURIComponent(d.user.avatar)} alt="" referrerPolicy="no-referrer"/>}<div><b>白敬亭</b><small>{d?.user?d.user.desc||'':'微博主页同步中…'}</small>
  {d?.user&&<small>粉丝 {d.user.followers}</small>}</div>
  <a href="https://weibo.com/u/2112496475" target="_blank" rel="noreferrer">去微博看</a></div>
  {!d&&<p>加载中…</p>}
  {d&&d.posts.length===0&&<p>暂时拉不到微博动态，点右上角去微博看。</p>}
  {(d?.posts||[]).map(p=><article key={p.id} className="wbpost"><time>{p.time}</time><p>{p.text}</p>
   {p.img&&<img src={'/wbimg?u='+encodeURIComponent(p.img)} alt="" loading="lazy" referrerPolicy="no-referrer"/>}
   <small>转发 {p.reposts} · 评论 {p.comments} · 点赞 {p.likes}</small></article>)}
 </div>
}

export function Info(){
 const m=me()
 return <section className="wrap yy extra">
 <GithubFeed/>
 <div className="tile"><b>关于我</b><p>{m.about2}</p><p>{m.about3}</p><p>{m.about7}</p><p>{m.about1}</p>{m.links&&<div className="line">{m.links.split('\n').map((s,i)=>{const [a,b]=s.trim().split(/\s+/);return /^https:\/\//i.test(b)?<a key={i} className="chip" {...ext} href={b}>{a} ↗</a>:null})}</div>}</div>
 </section>
}

const CAMERAS=[
 ['a6000','Sony A6000','日常主力','APS-C · 2430 万像素','专题里大部分照片出自它。小、快、对焦利落，揣进包里就能出门扫街。'],
 ['zve10','Sony ZV-E10','拍视频','APS-C · 4K 视频','为视频而生的机身，翻转屏和产品展示对焦很顺手，记录日常和实验室。'],
 ['70d','Canon 70D','单反的仪式感','APS-C · 2020 万像素','光学取景器里看出去的世界不一样。重一点，慢一点，但每一次快门都很有分量。'],
 ['ricoh','理光双反','慢慢拍','120 胶片 · 双镜头反光','腰平取景，左右是反的。一卷只有 12 张，所以每一张都先想好再按。']]
export function Cameras({m}){
 return <div className="tile"><b>相机</b><div className="camgrid">{CAMERAS.map(([id,name,note])=><button key={id} className="camcard" onClick={()=>openPage('cam-'+id)} ><img src={'/cameras/'+id+'.webp'} alt={name} loading="lazy"/><span><strong>{name}</strong><small>{note}</small></span></button>)}</div>
 {m.about0&&<p>{m.about0}</p>}</div>
}

export function CameraDetail({id}){
 const cam=CAMERAS.find(c=>'cam-'+c[0]===id)||CAMERAS[0]
 return <section className="wrap yy extra"><button className="chip" onClick={()=>history.state?.yyFrom?history.back():openPage('about')}>← 返回</button>
 <div className="camhero"><img src={'/cameras/'+cam[0]+'.webp'} alt={cam[1]}/><div><small>{cam[2]}</small><h2>{cam[1]}</h2><p className="camspec">{cam[3]}</p><p>{cam[4]}</p>
 <div className="line">{CAMERAS.filter(c=>c[0]!==cam[0]).map(c=><button key={c[0]} className="chip" onClick={()=>openPage('cam-'+c[0])}>{c[1]}</button>)}</div></div></div></section>
}
export function Stats(){
 const [pl,setPl]=S(null)
 E(()=>{fetch('/playlist.json').then(r=>r.json()).then(setPl).catch(()=>{})},[])
 if(!pl)return null
 const songs=pl.songs||[],art={}
 songs.forEach(s=>{const a=(s[1]||'').split(' / ')[0];if(a)art[a]=(art[a]||0)+1})
 const top=Object.entries(art).sort((a,b)=>b[1]-a[1]).slice(0,6),hours=Math.round(songs.reduce((n,s)=>n+(s[3]||0),0)/3600)
 const groups={};frames.forEach(f=>{if(f.group)groups[f.group]=(groups[f.group]||0)+1})
 return <section className="wrap yy extra"><h3>数据里的我</h3><small>歌单与照片，都是自动统计的真实数字</small>
 <div className="statgrid">
 <div className="tile"><b>{songs.length} 首收藏</b><p>全部听完要 {hours} 小时，接近三天三夜。</p>{top.map(([a,n])=><label key={a}>{a} · {n}<progress value={n} max={top[0][1]}/></label>)}</div>
 <div className="tile"><b>{frames.length} 张专题</b><p>精选 12 张是门面，其余是慢慢翻的底片。</p>{Object.entries(groups).sort((a,b)=>b[1]-a[1]).map(([g,n])=><label key={g}>{g} · {n}<progress value={n} max={Math.max(...Object.values(groups))}/></label>)}</div>
 <div className="tile"><b>{visible().length} 件作品</b><p>影像、城市、游戏、音乐、工具、实验——大二的全部家当。</p><p>在做：EwokOS、Lightcraft、实验室。归档的计算器是来时路。</p></div>
 </div></section>
}
export function MusicLinks(){
 const tracks=rows('音乐'),[q,query]=S(''),[recent,save]=S(localStorage.yyRecent||'')
 const remember=t=>{save(t);localStorage.yyRecent=t}
 if(!tracks.length)return null
 return <section className="yy extra"><h3>其他收藏</h3>
 {tracks.map(x=><div key={x.id} className="tile">{x.image&&<img className="sleeve" src={x.image}/>}<small>{x.tags} {x.date}</small><h3>{x.title}</h3><p>{x.body}</p><div className="line">{x.url&&<a {...ext} className="chip" href={x.url} onClick={()=>remember(x.title)}>{/\.qq\.com\//.test(x.url)?'QQ 音乐':'打开歌单'}</a>}{x.audio&&<button onClick={()=>{remember(x.title);push('play',x)}}>播放</button>}</div></div>)}</section>
}
export function MusicPlayer(){
 const [song,play]=S(null)
 E(()=>{const fn=e=>{if(e.detail.type==='play')play(e.detail.payload)};window.addEventListener('yy',fn);return()=>window.removeEventListener('yy',fn)},[])
 return song&&<section className="yy mini glass"><b>{song.title}</b><audio controls autoPlay src={song.audio} onPlay={()=>toast(song.title)}/><button onClick={()=>play(null)}>×</button></section>
}
function PhotoView({x,close,owner}){
 const [zoom,z]=S(1),start=useRef(),last=useRef(0)
 const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY)
 return <div className="photoFull"><div style={{overflow:'auto'}}><motion.img style={{width:zoom*100+'%',maxWidth:'none',touchAction:zoom===1?'none':'pan-x pan-y'}} src={x.image} onTouchStart={e=>{const t=e.touches;start.current=t.length===2?{d:dist(t),zoom}:{y:t[0].clientY}}} onTouchMove={e=>{if(start.current?.d&&e.touches.length===2)z(Math.min(4,Math.max(1,start.current.zoom*dist(e.touches)/start.current.d)))}}
 onTouchEnd={e=>{if(zoom===1&&e.changedTouches[0].clientY-start.current?.y>85)close()}} onClick={()=>{if(Date.now()-last.current<330)z(zoom===1?2:1);last.current=Date.now()}}/></div>
 <div className="line"><button onClick={()=>z(zoom===1?2:1)}>{zoom===1?'放大':'还原'}</button><Like id={x.id}/>{owner&&<a href={'/admin/#'+x.id}>编辑照片</a>}</div><h3>{x.title}</h3><p>{x.body}</p><small>{x.date} {x.tags}</small>{x.place&&<a {...ext} href={'https://maps.apple.com/?q='+encodeURIComponent(x.place)}> · {x.place}</a>}</div>
}
export function Journal({photos=false}){
 const [locate,select]=S(null),[month,m]=S(''),[mode,view]=S(0),[day,d]=S(''),items=rows(photos?'照片':'手记'),monthNow=today().slice(0,7)
 let list=items.filter(x=>!month||x.date?.startsWith(month)).filter(x=>!day||x.date===day)
 if(mode===1)list=list.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''))
 if(mode===2)list=items.filter(x=>x.date&&x.date<today()&&x.date.slice(5)===today().slice(5))
 if(!items.length)return null
 return <section className="yy extra"><div className="line">{['全部','时间','那年今日'].map((t,n)=><button key={t} aria-pressed={n===mode} onClick={()=>{view(n);m('');d('')}}>{t}</button>)}<select value={month} aria-label="按月归档" onChange={e=>{m(e.target.value);view(1);d('')}}><option value="">月份</option>{[...new Set(items.map(x=>x.date?.slice(0,7)).filter(Boolean))].sort().reverse().map(x=><option key={x}>{x}</option>)}</select></div>
 {photos&&items.some(x=>x.coords)&&<details className="tile"><summary>摄影地图</summary><div className="line">{items.filter(x=>x.coords).map(x=><button key={x.id} onClick={()=>select(x)}>{x.place||x.title}</button>)}</div>{locate&&<><iframe title="摄影地图" style={{width:'100%',height:300,border:0,borderRadius:16}} src={mapURL(locate.coords)}/><button onClick={()=>jump(locate)}>{locate.title}</button></>}</details>}
 {month&&<div className="calendar">{['日','一','二','三','四','五','六'].map(x=><small key={x}>{x}</small>)}{Array.from({length:new Date(+month.slice(0,4),+month.slice(5),0).getDate()},(_,n)=>{const y=month+'-'+String(n+1).padStart(2,'0');return <button style={{gridColumn:n?undefined:new Date(y+'T00:00').getDay()+1}} key={y} disabled={!items.some(x=>x.date===y)} onClick={()=>d(day===y?'':y)} aria-pressed={day===y}>{n+1}</button>})}</div>}
 <div className={photos?'wall':'noteslist'}>{list.map(x=><button key={x.id} onClick={()=>jump(x)}>{x.image&&<img src={x.image} alt={x.title}/>}<small>{x.date} {x.place} {x.mood}</small><h3>{x.title}</h3>{!photos&&<p>{x.body?.slice(0,90)}</p>}</button>)}</div>{!list.length&&<p>这一天还没有记录。</p>}</section>
}
export function Preset(){
 const [url,set]=S(assets.coast),[pos,slide]=S(52)
 E(()=>()=>{if(url.startsWith('blob:'))URL.revokeObjectURL(url)},[url])
 return <section className="yy extra"><h3>海岸暖调</h3><p>拖动分界线比较原图和暖调。试色仅在本机进行。</p><div className="compare"><img src={url}/><img src={url} style={{filter:'sepia(.43) contrast(1.08)',clipPath:'inset(0 0 0 '+pos+'%)'}}/><i style={{left:pos+'%'}}/><input aria-label="调色对比" type="range" value={pos} onChange={e=>slide(e.target.value)}/></div><div className="line"><label className="chip">试自己的照片<input hidden type="file" accept="image/*" onChange={e=>e.target.files[0]&&set(URL.createObjectURL(e.target.files[0]))}/></label><a className="chip" href="/warm.xmp" download="YoungYang-Coastal-Warm.xmp">下载 XMP</a></div></section>
}
