import {repos} from './repos'
import '@fontsource/ma-shan-zheng/400.css'
import {FilmStrip} from './visual'
import {push,pressProps} from './events'
document.addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea'))e.preventDefault()});document.addEventListener('dragstart',e=>{if(e.target.tagName==='IMG')e.preventDefault()});document.addEventListener('copy',e=>{if(!e.target.closest?.('input,textarea'))e.preventDefault()});
const lazyRetry=loader=>loader().catch(e=>{if(!sessionStorage.yyReload){sessionStorage.yyReload='1';location.reload()}throw e})
const lazyNamed=(loader,name)=>React.lazy(()=>lazyRetry(loader).then(m=>({default:m[name]})))
const Hub=lazyNamed(()=>import('./Plus'),'Hub')
const ProjectExtra=lazyNamed(()=>import('./Plus'),'ProjectExtra')
const Tools=lazyNamed(()=>import('./Studio'),'Tools')
const Info=lazyNamed(()=>import('./Plus'),'Info'),Stats=lazyNamed(()=>import('./Plus'),'Stats'),CameraDetail=lazyNamed(()=>import('./Plus'),'CameraDetail')
const Social=lazyNamed(()=>import('./Plus'),'Social')
const WeatherCal=lazyNamed(()=>import('./Plus'),'WeatherCal'),Cameras=lazyNamed(()=>import('./Plus'),'Cameras'),Weibo=lazyNamed(()=>import('./Plus'),'Weibo')
const MusicPlayer=lazyNamed(()=>import('./Plus'),'MusicPlayer')
const Hello=()=>{let h=new Date().getHours();return rows('个人资料')[0]?.hello||((h<6?'Still up?':h<12?'Morning,':h<18?'Hey,':'Evening,')+' I’m')}
const PageFallback=()=><div className="page-loading" aria-busy="true"/>
import {Search} from 'lucide-react'
import Overview,{Print} from './Profile'
import {setup,groups,english} from './catalog'
import {Entries,data,load,rows} from './cms'
import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
import {motion,AnimatePresence,MotionConfig,useReducedMotion,useSpring} from 'motion/react'
import {LayoutGrid,Camera,List,Sun,Moon,MapPin,Globe2,Coffee,House,Music2,UserRound,Share,X} from 'lucide-react'
import NumberFlow from '@number-flow/react'
import BezierEasing from 'bezier-easing'
import {assets,works,profile} from './works'
import {Locale,useLang,Segment,Mark,Star,Github,spring,ext} from './ui'
import {shoreline} from './sea'
const Lab=React.lazy(()=>lazyRetry(()=>import('./Lab')))
const Life=lazyNamed(()=>import('./Life'),'Life')
const Music=lazyNamed(()=>import('./Life'),'Music')
import {useRoute,pages,stories,cameras,linkFor,pathFor,openPage,back,go,interests,sections} from './routes'
import './style.css'
import './plus.css'
import {addPrints} from './frames'
const Gallery=React.lazy(()=>import('./Gallery'))
import {Dashboard,Preferences,Buddy} from './Today'
import './v3.css'
const ease=BezierEasing(.2,.8,.18,1)

const read=key=>{try{return localStorage.getItem(key)==='1'}catch{return false}}

function Sound(){
 const en=useLang(),audio=useRef(null),[on,toggle]=useState(false),[failed,fail]=useState(false)
 useEffect(()=>()=>audio.current?.close(),[])
 const name=failed?(en?'Audio unavailable':'声音不可用'):on?(en?'Pause waves':'暂停海浪声'):(en?'Listen to waves':'播放海浪声')
 async function change(){try{audio.current??=shoreline();await audio.current.toggle(!on);toggle(!on)}catch{fail(true)}}
 return <button title={name} aria-label={name} aria-pressed={on} className="sound" onClick={change}>{failed?<X size={18}/>:<span>{[7,15,22,11,17,8].map((h,i)=><i key={i} style={{height:h,animationDelay:-i*.34+'s'}}/>)}</span>}</button>
}
function Header({night,theme,language}){
 const en=useLang(),id=useRoute(),active=stories.includes(id)?1:(interests.includes(id)||id==='gallery')?2:pages.indexOf(id)
 const Icons=[House,LayoutGrid,MapPin,Music2,UserRound]
 const label=night?(en?'Light mode':'浅色模式'):(en?'Dark mode':'深色模式')
 const [mobile,width]=useState(()=>matchMedia('(max-width:700px)').matches)
 useEffect(()=>{const q=matchMedia('(max-width:700px)'),fn=()=>width(q.matches);q.addEventListener('change',fn);return()=>q.removeEventListener('change',fn)},[])
 const navigation=<nav><Segment cls="nav" name={en?'Navigation':'主导航'} items={(en?['Home','Work','Moments','Music','About']:['首页','作品','片段','音乐','我的']).map((name,i)=>{const Icon=Icons[i];return {name,icon:<><Icon size={20}/><span>{name}</span></>}})} value={active} onChange={go}/></nav>
 return <><header><div className="wrap bar"><Mark/>
 {!mobile&&navigation}
 <div className="utilities"><button aria-label="搜索" onClick={()=>push("search")}><Search size={19}/></button><Sound/><b/><button className="lang" onClick={language} aria-label={en?'切换中文':'Switch to English'}>{en?'中':'EN'}</button>
 <button className="theme" onClick={theme} title={label} aria-label={label}><AnimatePresence mode="wait" initial={false}><motion.span key={night?'n':'d'} initial={{scale:.4,rotate:-70}} animate={{scale:1,rotate:0}} exit={{scale:.35,rotate:60}} transition={{duration:.15}}>{night?<Sun size={21}/>:<Moon size={21}/>}</motion.span></AnimatePresence></button></div></div></header>{mobile&&navigation}</>
}
function Mascot(){
 const en=useLang(),reduced=useReducedMotion(),[hit,change]=useState(()=>+localStorage.yyHit||0),[open,set]=useState(false)
 const [nap,sleep]=useState(false),[yyFrame,setFrame]=useState(0)
 useEffect(()=>{let n=0;const t=setInterval(()=>{n++;const cyc=n%100;setFrame(cyc>=92?3:1+cyc%2)},300);return()=>clearInterval(t)},[])
 useEffect(()=>{const t=setTimeout(()=>sleep(true),45000);return()=>clearTimeout(t)},[hit])
 const x=useSpring(0,{stiffness:140,damping:19}),y=useSpring(0,{stiffness:140,damping:19})
 useEffect(()=>{if(!hit)return;const t=setTimeout(()=>set(false),2450);return()=>clearTimeout(t)},[hit])
 function follow(e){
  if(reduced||e.pointerType!=='mouse')return
  const r=e.currentTarget.getBoundingClientRect();x.set(16*((e.clientX-r.x)/r.width-.5));y.set(12*((e.clientY-r.y)/r.height-.5))
 }
 const phrases=en?['Baa! I’m Yang.','Coffee break?','One more pixel…','Try me in the lab!']:['咩！我叫小羊。','去喝杯咖啡？','再调一个像素…','去实验室把我像素化！']
 return <motion.div className="stage" initial={reduced?false:{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.58,ease}}>
 <div className="dotfield"/><span aria-hidden="true" className="scribble code">&lt;/&gt;</span>
 <svg className="scribble twinkles" viewBox="0 0 74 72" aria-hidden="true"><path d="M25 18Q26 42 4 46Q26 45 30 68Q30 48 48 42Q27 42 25 18Z"/><path d="M56 3Q57 16 46 19Q58 18 60 30Q60 18 70 15Q57 16 56 3Z"/></svg>
 <svg className="scribble marks" viewBox="0 0 60 55" aria-hidden="true"><path d="m5 25 6-20m9 28 21-22m-10 34 24-5"/></svg>
 <button className="mascot" aria-label={en?'Say hi to Yang':'和小羊打个招呼'} onPointerMove={follow} onPointerLeave={()=>{x.set(0);y.set(0)}} onClick={()=>{change(n=>{localStorage.yyHit=n+1;return n+1});set(true);push("pet")}}>
 <motion.span className={nap?"nap":""} drag dragSnapToOrigin dragElastic={.3} dragConstraints={{left:-40,right:40,top:-30,bottom:30}} style={{x,y,touchAction:"none",filter:"hue-rotate("+(hit*40%360)+"deg)"}}><motion.img src="/img/mascot-sheet.webp" style={{objectFit:"cover",objectPosition:(yyFrame*33.333)+"% 0"}} alt="" draggable="false" fetchPriority="high" key={hit} initial={false} animate={!hit||reduced?{}:{y:[0,-16,0,-4,0],rotate:[0,-3,1,-1,0]}} transition={{duration:.54,ease:'easeOut'}}/>{nap?<b className="sleep">Z z z</b>:hit>=5&&<b className="outfit">{['🎧','👑','🎓','🎀','📷','☕','🎸','🕶️','🧢','🌸'][Math.floor((hit-5)/3)%10]}</b>}</motion.span></button>
 <div className="bubble-slot" aria-live="polite"><AnimatePresence>{open&&<motion.span className="bubble glass" initial={{opacity:0,scale:.65,y:14}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,y:-10,scale:.92}} transition={spring} key={hit}>{phrases[(hit-1)%phrases.length]}</motion.span>}</AnimatePresence></div></motion.div>
}
function Hero(){
 const en=useLang(),reduced=useReducedMotion()
 return <section className="hero wrap" id="home">
 <div className="intro"><div className="hello"><Hello/><svg viewBox="0 0 50 42" aria-hidden="true"><path d="m7 22 5-16m4 22 16-16m-7 24 19-3"/></svg></div>
 <h1 className="wordmark" aria-label="Young__Yang"><span aria-hidden="true">{[...'Young__Yang'].map((c,i)=><span key={i} style={{animationDelay:(-i*.18)+'s'}}>{c}</span>)}</span><i/></h1>
 <p>{en?'Data science student at GPNU. I code in C and React, listen to Khalil Fong and take my camera for coffee.':<><span style={{display:'block'}}>广师大 · 数据科学与大数据技术</span>志如青鸾凌云，谦似白鸽守朴<span style={{display:'block'}}>00337788</span></>}</p>
 <div className="actions"><button className="btn primary" onClick={()=>go(1)}><LayoutGrid size={18}/>{en?'My work':'我的作品'}</button><button className="btn secondary" onClick={()=>openPage("gallery")}><Camera size={18}/>{en?'Photography':'摄影专题'}</button></div>
 </div><Mascot/></section>
}
function Cover({w,detail=false}){
 const cover=data?.find(x=>x.id===w.art)?.image||assets[w.art]||(repos.some(x=>x.id===w.art)?"/covers/"+w.art+".webp":null)
 const logo={coffee2:<>Shantou<br/>Coffee<br/>Map</>,pixel:<>Pixel<br/>Craft</>,moon:<>烬月</>,prism:<>PrismDen</>}
 return <motion.div className={'cover '+(w.custom?'designed':w.art)} layout transition={{type:'spring',stiffness:345,damping:34}} style={{viewTransitionName:w.custom?stories[works.indexOf(w)]:undefined,borderRadius:detail?22:20}}>
 {w.custom&&!cover?<Print w={w}/>:<img src={cover} draggable="false" loading={w.source&&!detail?'lazy':'eager'} alt={w.title[0]}/>}<div aria-hidden="true" className="poster">{!data?.find(x=>x.id===w.art)?.image&&logo[w.art]}</div>
 </motion.div>
}
function Projects(){
 const i=useLang(),[mode,view]=useState(1),[kind,filter]=useState(0)
 const [q,query]=useState(''),[timeline,sort]=useState(false)
 const order=rows("作品")
 const items=works.filter(w=>[...w.title,...w.blurb,...w.tags,w.repo,...(order.filter(x=>x.id===w.art).map(x=>x.title+" "+x.tags))].join(" ").toLowerCase().includes(q.trim().toLowerCase())&&(!data||data.some(x=>x.id===w.art))&&(!kind||w.group===kind)).sort((a,b)=>{const x=order.find(i=>i.id===a.art),y=order.find(i=>i.id===b.art);return timeline?(y?.date||y?.created||"").localeCompare(x?.date||x?.created||""):Number(y?.pinned==="1")-Number(x?.pinned==="1")||order.indexOf(x)-order.indexOf(y)})
 return <section className="wrap section work collection" id="work">
 <div className="heading"><h2><Star/>{i?'All projects':'全部作品'}</h2>
 <Segment cls="view" name={i?'Display':'展示方式'} items={[{name:i?'Grid':'网格视图',icon:<LayoutGrid size={18}/>},{name:i?'List':'列表视图',icon:<List size={20}/>}]} value={timeline?1:mode} onChange={v=>{sort(false);view(v)}}/></div>
 <div className="yy toolsRow"><input type="search" placeholder={i?"Project or stack":"搜索作品、技术栈"} value={q} onChange={e=>query(e.target.value)}/><button aria-pressed={timeline} onClick={()=>sort(!timeline)}>时间轴</button></div>{!items.length&&<p>没有匹配项</p>}<Segment cls="filters" name={i?'Category':'分类'} items={(i?english:groups).map(name=>({name}))} value={kind} onChange={filter}/>
 <div className={'projects '+(mode||timeline?'list':'')}>{items.map(item=>{
 const id=stories[works.indexOf(item)],edit=data?.find(x=>x.id===item.art)
 return <motion.a {...pressProps(item.art,id)} href={linkFor(id)} layout="position" key={item.art} transition={spring} className="project" onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();openPage(id)}}><Cover w={item}/><div className="meta"><div>{timeline&&<small>{edit?.date||edit?.created?.slice(0,10)||"未标日期"}</small>}<h3>{i?item.title[i]:edit?.title||item.title[i]}</h3><p>{edit?.body||item.blurb[i]}</p></div><span>{item.kind[i]}</span></div></motion.a>
 })}</div></section>
}
function Detail({id}){
 const i=useLang(),n=stories.indexOf(id),w=works[n]
 const edit=!w.custom&&data?.find(x=>x.id===w.art)
 const [feedback,set]=useState(''),start=useRef(null),timer=useRef()
 useEffect(()=>{const key=e=>{if(e.key==='Escape')back()};document.addEventListener('keydown',key);return()=>{document.removeEventListener('keydown',key);clearTimeout(timer.current)}},[])
 async function share(){
  const url=window.embeddedArt?'https://youngyang-csy.subtlelime128.chatgpt.site'+pathFor(id):location.href
  try{
   if(navigator.share){
   const img=document.querySelector('main.current .cover img')
   if(img&&img.complete&&navigator.canShare){try{const c=document.createElement('canvas');c.width=1200;c.height=780;const ctx=c.getContext('2d');ctx.fillStyle='#fafafa';ctx.fillRect(0,0,1200,780);ctx.drawImage(img,0,0,1200,675);ctx.fillStyle='#18191c';ctx.font='bold 34px system-ui';ctx.fillText(w.title[i],34,740,770);ctx.font='24px system-ui';ctx.fillText('Young__Yang',960,740)
   const file=new File([await new Promise(done=>c.toBlob(done,'image/jpeg',.88))],'YoungYang.jpg',{type:'image/jpeg'})
   if(navigator.canShare({files:[file]})){await navigator.share({files:[file],title:w.title[i],text:url});return}}catch(e){if(e.name==='AbortError')return}}
   await navigator.share({title:w.title[i],url});return}
   await navigator.clipboard.writeText(url)
   set(i?'Link copied':'链接已复制')
  }catch(e){if(e.name!=='AbortError')set(url)}
  clearTimeout(timer.current);timer.current=setTimeout(()=>set(''),4000)
 }
 return <article className="wrap detail" onTouchStart={e=>{const p=e.touches[0];if(p.clientX<64)start.current=[p.clientX,p.clientY]}} onTouchCancel={()=>start.current=null} onTouchEnd={e=>{const a=start.current,p=e.changedTouches[0];if(a&&p.clientX-a[0]>80&&Math.abs(p.clientY-a[1])<60)back();start.current=null}}>
 <div className="row detail-nav"><button className="btn secondary" onClick={back}>{i?'Back':'返回'}</button><button className="btn secondary" onClick={share}><Share size={18}/>{i?'Share':'分享'}</button></div>
 {feedback&&<div className="toast glass" role="status">{feedback}</div>}
 <div className="detail-grid"><div><Cover w={w} detail/><div className="info-tags">{w.tags.map(t=><span key={t}>{t}</span>)}</div></div><div className="info"><h1>{edit?.title||w.title[i]}</h1>{w.custom?<p>{w.blurb[i]}</p>:<>{edit&&<p>{edit.body}</p>}<h3>{w.question[i]}</h3><p>{w.body[i]}</p><p>{w.tip[i]}</p></>}
 <div className="actions">{!w.source&&<a className="btn primary" href={'https://csy2006.github.io/'+w.repo+'/'} {...ext}><Globe2 size={18}/>{i?'Open project':'打开作品'}</a>}{(!w.custom||w.url)&&<a className="btn secondary" href={w.custom?w.url:edit?.url||profile+'/'+w.repo} {...ext}>{w.custom&&!w.url?.startsWith('https://github.com/')?(i?'Open link':'打开链接'):<><Github/>{i?'Source':'查看源码'}</>}</a>}</div></div></div><React.Suspense fallback={null}><ProjectExtra w={w}/></React.Suspense>
 </article>
}
function Clock(){
 const en=useLang(),[time,set]=useState(new Date())
 useEffect(()=>{const t=setInterval(()=>set(new Date()),1000);return()=>clearInterval(t)},[])
 return <span className="clock"><MapPin size={17}/>{en?'Shantou':'汕头'}<i/>{time.toLocaleTimeString('en-GB',{timeZone:'Asia/Shanghai',hour12:false}).split(':').map((n,i)=><React.Fragment key={i}>{i>0&&':'}<NumberFlow value={+n} format={{minimumIntegerDigits:2}} locales="en"/></React.Fragment>)}</span>
}
function About(){
 const me=rows("个人资料")[0]
 const i=useLang()
 return <Overview about clock={<Clock/>}><div className="about-body"><div><h3>{i?'A little about Young__Yang.':'前端、摄影与咖啡'}</h3>
 <p>{i?'I work with React and C. In an interface I care about how quickly a button springs back after a tap. In a photograph I wonder how much of an edge can survive a trip through a grid of beads.':'我写前端，也写 C。用 React 做界面时，我喜欢琢磨手指松开以后，按钮该用多快的速度弹回来。研究图像时，我又会盯着照片里的一条边，想知道它变成拼豆以后，还能留下多少细节。'}</p>
 <p>{i?'I’m a Khalil Fong fan and made a tribute to his music. I also like photography and pour-over coffee. If you know a café to add to my Shantou map, tell me its name and your usual order.':'我喜欢方大同，给他做过一个纪念网站。也喜欢摄影和手冲咖啡，在地图上收集了一些汕头的小店。如果你也有私藏，欢迎告诉我店名和你常点的那一杯。'}</p>
 <p>{i?'Now: sophomore year, finals season. I am in the AIoT lab working on computer vision and edge devices, and building this site as I go.':'现在：大二上，期末季。在智联 AIoT 实验室做计算机视觉和边缘设备，边学边把这个站做下去。'}</p><p>{i?'Now: sophomore year, finals season. I am in the AIoT lab working on computer vision and edge devices, and building this site as I go.':'现在：大二上，期末季。在智联 AIoT 实验室做计算机视觉和边缘设备，边学边把这个站做下去。'}</p><div className="actions"><a className="btn primary" href={profile+'/Coffee-Map-of-YoungYang/issues'} {...ext}><Coffee size={19}/>{i?'Suggest a café':'推荐咖啡馆'}</a><a className="btn secondary" href={profile} {...ext}><Github/>GitHub</a></div></div>
 <div className="print" aria-hidden="true"><div><img src={assets.coffee2} alt=""/></div><em>Shantou, one cup at a time.</em></div></div></Overview>
}
function Panel({active,children,label}){
 const offset=useRef(0),panel=useRef(),[visited,set]=useState(active)
 React.useLayoutEffect(()=>{if(active){set(true);panel.current.scrollTop=offset.current}},[active])
 return <main className={'screen '+(active?'current':'')} hidden={!active} ref={panel} aria-label={label} tabIndex={-1} onScroll={e=>{if(active)offset.current=e.currentTarget.scrollTop}}>{(visited||active)&&children}</main>
}
const Screen=React.memo(Panel,(a,b)=>a.active===b.active&&a.label===b.label)
function Pages(){
 const id=useRoute(),en=useLang()
 const detail=stories.includes(id)
 const names=en?['Home','Work','Moments','Music','About']:['首页','作品','片段','音乐','关于我']
 useEffect(()=>{const title=id==='gallery'?'摄影专题':cameras.includes(id)?({ 'cam-a6000':'Sony A6000','cam-zve10':'Sony ZV-E10','cam-70d':'Canon 70D','cam-ricoh':'理光双反'}[id]):detail?works[stories.indexOf(id)].title[en]:interests.includes(id)?sections[interests.indexOf(id)][en]:names[pages.indexOf(id)];document.title='Young__Yang · '+title},[id,en])
 return <>
 <Screen active={id==='home'} label={names[0]}><Hero/><FilmStrip/><Dashboard/></Screen>
 {id==='gallery'&&<Screen active label="摄影专题"><React.Suspense fallback={<PageFallback/>}><Gallery/></React.Suspense></Screen>}
 <Screen active={id==='work'} label={names[1]}><Projects/></Screen>
  {interests.map((v,n)=><Screen key={v} active={id===v} label={sections[n][en]}><React.Suspense fallback={<PageFallback/>}><Life index={n}>{v==="lab"&&<><Lab/><Tools/></>}{v==="today"&&<><WeatherCal/><Cameras m={{}}/></>}{v==="weibo"&&<Weibo/>}</Life></React.Suspense></Screen>)}
 <Screen active={id==='music'} label={names[3]}><section className="wrap life"><React.Suspense fallback={<PageFallback/>}><Music/></React.Suspense></section></Screen>
 <Screen active={id==='about'} label={names[4]}><About/><Preferences/><React.Suspense fallback={null}><Info/></React.Suspense><React.Suspense fallback={null}><Stats/></React.Suspense><React.Suspense fallback={null}><Social/></React.Suspense><footer className="wrap"><Mark/><span>© {new Date().getFullYear()} Young__Yang</span><button onClick={()=>go(0)}>{en?'Home':'回首页'}</button></footer></Screen>
 {cameras.includes(id)&&<Screen active key={id} label={id}><React.Suspense fallback={<PageFallback/>}><CameraDetail id={id}/></React.Suspense></Screen>}
 {detail&&<Screen active key={id} label={works[stories.indexOf(id)].title[en]}><Detail id={id}/></Screen>}
 </>
}

function GithubToast(){
 const [ev,set]=useState(null)
 useEffect(()=>{let on=true
  const load=()=>fetch('https://api.github.com/users/csy2006/events/public?per_page=5').then(r=>r.json()).then(d=>{
   if(!on||!Array.isArray(d)||!d.length)return
   const last=localStorage.yyGhLast
   if(last&&d[0].id!==last)set(d[0])
   localStorage.yyGhLast=d[0].id}).catch(()=>{})
  load();const t=setInterval(load,120000);return()=>{on=false;clearInterval(t)}},[])
 if(!ev)return null
 const label=({PushEvent:'推送了代码',CreateEvent:'创建了',WatchEvent:'星标了',ForkEvent:'复刻了',IssuesEvent:'处理了 Issue',PullRequestEvent:'提交了 PR',ReleaseEvent:'发布了版本'}[ev.type]||'新动态')
 return <button className="ghtost glass" onClick={()=>{set(null);localStorage.yyGhOpen='1';openPage('about');setTimeout(()=>document.querySelector('.ghfeed')?.scrollIntoView({behavior:'smooth',block:'center'}),600)}}>
  <b>GitHub 新消息</b><span>{label} {ev.repo.name.split('/')[1]}</span><small>点开看</small></button>
}

function App(){
 const route=useRoute(),ys=route==='youshu'
 const [en,language]=useState(read('yy-en')),[dark,set]=useState(()=>localStorage.getItem('yy-theme')==='dark'||(localStorage.getItem('yy-theme')!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches)),reduced=useReducedMotion()
 useEffect(()=>{document.documentElement.lang=en?'en':'zh-CN';document.documentElement.dataset.mode=dark?'dark':'light'
 document.querySelector('meta[name=theme-color]').content=dark?'#101114':'#fafafa'
 try{localStorage.setItem('yy-en',+en);localStorage.setItem('yy-dark',+dark)}catch{}},[en,dark])
 useEffect(()=>{let mq=matchMedia('(prefers-color-scheme: dark)'),fn=()=>{if(!localStorage.getItem('yy-theme'))set(mq.matches)};mq.addEventListener('change',fn);return()=>mq.removeEventListener('change',fn)},[])
 function change(e){localStorage.setItem('yy-theme',dark?'light':'dark')
  if(!document.startViewTransition||reduced){set(!dark);return}
  const r=e.currentTarget.getBoundingClientRect(),root=document.documentElement
  root.style.setProperty('--circle',(r.left+r.width/2)+'px '+(r.top+r.height/2)+'px')
  document.startViewTransition(()=>flushSync(()=>{root.dataset.mode=dark?'light':'dark';set(!dark)}))
 }
 return <MotionConfig reducedMotion={rows("个人资料")[0]?.motion==="少"?"always":"user"}><Locale.Provider value={+en}>
 {!ys&&<Header night={dark} theme={change} language={()=>language(!en)}/>}
 <Pages/>{!ys&&<><React.Suspense fallback={null}><Hub/></React.Suspense><Buddy/></>}<GithubToast/><React.Suspense fallback={null}><MusicPlayer/></React.Suspense>
 </Locale.Provider></MotionConfig>
}
load().then(addPrints).then(setup).then(()=>{createRoot(document.getElementById('root')).render(<App/>);const prefetch=()=>{import('./Gallery');import('./Life');import('./Plus')};if('requestIdleCallback'in window)requestIdleCallback(prefetch,{timeout:4000});else setTimeout(prefetch,2500)})
