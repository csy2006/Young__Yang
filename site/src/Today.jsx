import React,{useEffect as E,useState as S,useRef} from 'react'
import {motion,AnimatePresence,Reorder} from 'motion/react'
import {ArrowUpRight,SlidersHorizontal,Check,GripVertical,ArrowUp,ArrowDown,Music2,Camera,GitBranch,MessageCircle,MapPin,BookOpen,Headphones,Clock3,Sun,CloudRain,Cloud} from 'lucide-react'
import {useLang,spring,ext,Sheet} from './ui'
import {data,rows} from './cms'
import {frames,Thumbnail,ExhibitLink} from './frames'
import {Art} from './art'
import {mapURL,push,jump} from './events'
const Viewer=React.lazy(()=>import('./Gallery').then(m=>({default:m.Viewer})))
import {openPage,useRoute,stories} from './routes'
import {Calendar} from './Profile'
import {works,assets} from './works'

const stamp=x=>String(x.date||x.created||'').slice(0,10)
const byDay=(a,b)=>stamp(b).localeCompare(stamp(a))
const feed=()=>[...rows('生活'),...rows('照片'),...rows('手记')].sort(byDay)
const me=()=>rows('个人资料')[0]||{}
function useSongs(){
 const [d,set]=S(globalThis.qqOffline)
 E(()=>{if(globalThis.qqOffline)return;let alive=true
 const refresh=()=>{if(!document.hidden)fetch('/playlist.json',{cache:'no-store'}).then(r=>r.json()).then(v=>{if(alive)set(v)}).catch(()=>{})}
 refresh();document.addEventListener('visibilitychange',refresh)
 return()=>{alive=false;document.removeEventListener('visibilitychange',refresh)}},[])
 return d
}
function Now(){
 const [time,tick]=S(new Date()),[sky,weather]=S()
 E(()=>{let t=setInterval(()=>tick(new Date()),30000)
 if(!globalThis.embeddedArt)fetch('https://api.open-meteo.com/v1/forecast?latitude=23.35&longitude=116.68&current=temperature_2m,weather_code').then(r=>r.json()).then(({current:c})=>{weather(c);document.body.dataset.sky=c.weather_code<2?'sun':c.weather_code>49?'rain':'mist'}).catch(()=>{})
 return()=>clearInterval(t)},[])
 const y=time.getFullYear(),p=100*(time-new Date(y,0))/(new Date(y+1,0)-new Date(y,0)),Icon=sky?.weather_code>49?CloudRain:sky?.weather_code>1?Cloud:Sun
 return <div className="clock3"><div><span>{time.toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'short'})}</span><strong>{time.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})}</strong>{sky&&<a title="Open-Meteo" {...ext} href="https://open-meteo.com/"><Icon size={15}/>汕头 {Math.round(sky.temperature_2m)}° · Open-Meteo</a>}</div><div className="dial" style={{'--done':p+'%'}}><div><small>{y}</small><b>{p.toFixed(1)}%</b></div></div></div>
}
const widgets=['此刻','摄影专题','最近收藏','每日一帧','作品精选','手记','更新','留言','GitHub']
const move=(a,i,d)=>{const b=a.slice();b.splice(i+d,0,...b.splice(i,1));return b}
function shuffleList(key,fallback){try{return JSON.parse(localStorage[key]||'null')||fallback}catch{return fallback}}
export function Dashboard(){
 const en=useLang(),[order,arrange]=S(()=>shuffleList('yyModules',widgets)),[hide,toggle]=S(()=>shuffleList('yyHide',[])),[edit,set]=S(false),[idx,open]=S(null),[year,choose]=S('')
 const qq=useSongs(),song=qq?.songs[0],date=new Date(),n=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/864e5)%frames.length
 const work=works.filter(w=>!data||rows('作品').some(x=>x.id===w.art)).sort((a,b)=>Number(rows('作品').find(x=>x.id===b.art)?.pinned==='1')-Number(rows('作品').find(x=>x.id===a.art)?.pinned==='1')).slice(0,3)
 const note=rows('手记').sort(byDay)[0],latest=(data||[]).filter(x=>x.type!=='个人资料').sort(byDay),years=[...new Set(latest.map(x=>stamp(x).slice(0,4)).filter(Boolean))]
 const [wall,messages]=S([]),[commit,update]=S(null)
 E(()=>{if(globalThis.embeddedArt)return
 fetch('/community',{method:'POST',headers:{'X-YY':'visit'},body:JSON.stringify({action:'wall'})}).then(r=>r.json()).then(x=>messages(x.wall||[])).catch(()=>{})
 fetch('https://api.github.com/users/csy2006/repos?sort=pushed&per_page=100').then(r=>r.json()).then(x=>{const a=x.find(r=>works.some(w=>w.repo===r.name&&(!data||data.some(v=>v.id===w.art))));if(a)update(a)}).catch(()=>{})},[])
 E(()=>{localStorage.yyModules=JSON.stringify(order);localStorage.yyHide=JSON.stringify(hide)},[order,hide])
 const parts={
 '此刻':<Now/>,
 '摄影专题':frames.length>0&&<ExhibitLink/>,
 '最近收藏':<button className="duo" onClick={()=>openPage('music')}><div><small><Headphones size={15}/>最近收藏</small><b>{song?.[0]||'我喜欢'}</b><p>{song?.[1]||'QQ 音乐'}</p></div><Art mid={song?.[5]}/></button>,
 '每日一帧':frames.length>0&&<button className="duo" onClick={()=>open(n)}><div><small><Camera size={15}/>每日一帧</small><b>{frames[n].title}</b><p>{frames[n].date||frames[n].group}</p></div><Thumbnail x={frames[n]}/></button>,
 '作品精选':<><button className="wtitle" onClick={()=>openPage('work')}>作品精选<ArrowUpRight size={18}/></button>{work.map(w=><button className="wrow" key={w.art} onClick={()=>openPage(stories[works.indexOf(w)])}><span>{w.title[en]}</span><small>{w.kind[en]}</small></button>)}</>,
 '手记':<button className="snippet" onClick={()=>note?jump(note):openPage('notes')}><small><BookOpen size={15}/>手记</small><b>{note?.title||'翻开手记'}</b><p>{note?.body}</p></button>,
 '更新':<><div className="wtitle">最近更新<select value={year} aria-label="年度回顾" onChange={e=>choose(e.target.value)}><option value="">最近</option>{years.map(y=><option key={y}>{y}</option>)}</select></div>{(year?latest.filter(x=>stamp(x).startsWith(year)):latest.slice(0,3)).map(x=><button className="wrow" key={x.id} onClick={()=>jump(x)}><span>{x.title}</span><small>{stamp(x)||x.type}</small></button>)}</>,
 '留言':<button className="snippet" onClick={()=>push('social')}><small><MessageCircle size={15}/>访客留言　{wall.length}</small><b>{wall[0]?.text||'留一句话给我'}</b><p>{wall[0]?.reply||'写公开留言，或寄一封只有我能读到的信。'}</p></button>,
 'GitHub':<><Calendar/>{commit&&<a className="wrow" {...ext} href={commit.html_url}><GitBranch size={15}/><span>{commit.name}</span><small>{commit.pushed_at?.slice(0,10)}</small></a>}</>}
 const pair=['手记','留言']
 const shown=order.filter(t=>!hide.includes(t)&&parts[t])
 const cell=t=><motion.div layout="position" transition={spring} className={'widget w'+widgets.indexOf(t)} key={t}>{parts[t]}</motion.div>
 const firstPair=shown.find(t=>pair.includes(t))
 return <section className="wrap today"><div className="tbar"><h2>{en?'Today':'今天'}</h2>{me().status&&<small>{me().status}</small>}<button aria-label="编辑首页" onClick={()=>set(true)}><SlidersHorizontal size={18}/></button></div>
 <div className="widgets">{shown.map(t=>!pair.includes(t)?cell(t):t===firstPair?<div className="widgetPair" key="pair">{pair.filter(k=>shown.includes(k)).map(cell)}</div>:null)}</div>
 <AnimatePresence>{edit&&<Sheet title="编辑首页" dismiss={()=>set(false)}><div className="tune"><h3>编辑首页</h3><p>拖动排序，点选显示。手记和留言同排显示。</p><Reorder.Group values={order} onReorder={arrange} axis="y">{order.map((t,i)=><Reorder.Item value={t} key={t}><GripVertical size={18}/><button aria-pressed={!hide.includes(t)} onClick={()=>toggle(hide.includes(t)?hide.filter(x=>x!==t):[...hide,t])}>{t}{!hide.includes(t)&&<Check size={17}/>}</button>{[-1,1].map(d=><button key={d} aria-label={d<0?'上移':'下移'} disabled={!order[i+d]} onClick={()=>arrange(move(order,i,d))}>{d<0?<ArrowUp size={16}/>:<ArrowDown size={16}/>}</button>)}</Reorder.Item>)}</Reorder.Group><button onClick={()=>{arrange(widgets);toggle([])}}>恢复默认</button><button className="btn primary" onClick={()=>set(false)}>完成</button></div></Sheet>}{idx!==null&&<React.Suspense fallback={null}><Viewer items={frames} index={idx} onIndex={open} onExit={()=>open(null)}/></React.Suspense>}</AnimatePresence></section>
}
export function Moments(){
 const [filter,set]=S('全部'),[idx,open]=S(null),[month,choose]=S(''),d=useSongs()
 const days={}
 for(const x of frames)if(x.date&&!x.image)(days[x.date]??=[]).push(x)
 const items=[...feed(),...Object.entries(days).map(([date,imgs])=>({id:date,type:'摄影',date,imgs,title:imgs[0].title}))]
 if(d?.songs.length)items.push({id:'song',type:'音乐',title:d.songs[0][0],date:d.date,body:d.songs[0][1],mid:d.songs[0][5]})
 items.sort(byDay)
 const list=items.filter(x=>(!month||stamp(x).startsWith(month))&&(filter==='全部'||(x.type==='照片'?'摄影':x.type)===filter))
 return <div className="moments"><div className="expills"><div>{['全部','摄影','手记','生活','音乐'].map(t=><button key={t} aria-pressed={t===filter} onClick={()=>set(t)}>{t}</button>)}</div><select value={month} aria-label="月份" onChange={e=>choose(e.target.value)}><option value="">月份</option>{[...new Set(items.map(x=>stamp(x).slice(0,7)).filter(Boolean))].map(m=><option key={m}>{m}</option>)}</select></div>
 <motion.div key={filter+month} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={spring}>{list.map(x=><article key={x.id}><small>{[stamp(x),x.type,x.place,x.mood].filter(Boolean).join('　')}</small>
 {x.imgs?<><h3>{x.title} · {x.imgs.length} 幅</h3><div className="reel">{x.imgs.map(v=><button key={v.id} onClick={()=>open(frames.indexOf(v))}><Thumbnail x={v}/></button>)}</div></>:<button onClick={()=>jump(x)}>{x.image&&<img src={x.thumb||x.image} loading="lazy" alt=""/>}{x.album&&<small>+ {x.album.split(',').length} 张照片</small>}{x.mid&&<Art mid={x.mid}/>}<h3>{x.title}</h3><p>{x.body?.slice(0,86)}</p></button>}</article>)}
 {!list.length&&<p>这个分类下还没有记录。</p>}</motion.div>{idx!==null&&<React.Suspense fallback={null}><Viewer items={frames} index={idx} onIndex={open} onExit={()=>open(null)}/></React.Suspense>}</div>
}
export function Footprints(){
 const all=feed().filter(x=>x.place||x.coords),[pin,select]=S(all[0])
 return <div className="places3"><div className="expills"><div>{all.map(x=><button key={x.id} aria-pressed={x===pin} onClick={()=>select(x)}>{x.place||x.title}</button>)}</div></div>{pin?<>{pin.coords&&<iframe loading="lazy" title="足迹地图" src={mapURL(pin.coords)}/>}<button className="wrow" onClick={()=>jump(pin)}>{pin.title}<ArrowUpRight size={16}/></button></>:<><h3>汕头 · 城市散步</h3><p>从海岸走进街巷，翻翻相片和咖啡地图。</p><button className="wrow" onClick={()=>openPage('gallery')}>摄影专题<ArrowUpRight size={18}/></button></>}</div>
}
const colors=[['原色',''],['松针','#198168'],['海盐','#147aa2'],['落日','#c65530'],['莓果','#bc4464'],['鸢尾','#7a56bd'],['石墨','#586478']]
export function Preferences(){
 const [theme,set]=S(localStorage.yyTint||''),[pet,show]=S(localStorage.yyPet==='1')
 return <section className="wrap prefs"><h3>外观与互动</h3><div>{colors.map(([t,c])=><button title={t} aria-label={t} key={t} aria-pressed={theme===c} style={{'--color':c||me().accent||'#245aff'}} onClick={()=>{localStorage.yyTint=c;set(c);window.dispatchEvent(new Event('yy-style'))}}>{theme===c&&<Check size={16}/>}</button>)}</div><button role="switch" aria-checked={pet} onClick={()=>{localStorage.yyPet=pet?'0':'1';show(!pet);window.dispatchEvent(new Event('yy-style'))}}>让小羊跟着逛 <i/></button></section>
}
export function Buddy(){
 const id=useRoute(),[on,set]=S(false),box=useRef()
 E(()=>{function refresh(){set(localStorage.yyPet==='1');for(const k of ['--blue','--cta']){let c=localStorage.yyTint||me().accent;const s=document.documentElement.style;if(/^#[0-9a-f]{6}$/i.test(c))s.setProperty(k,c);else s.removeProperty(k)}}
 refresh();window.addEventListener('yy-style',refresh);return()=>window.removeEventListener('yy-style',refresh)},[])
 if(!on||id==='home'||id==='gallery')return null
 return <div className="playpen" ref={box}><motion.button className="buddy" aria-label="摸摸小羊" key={id} drag dragConstraints={box} dragElastic={.1} dragMomentum={false} initial={{scale:0}} animate={{scale:1}} transition={spring} whileTap={{scale:.85}} onTap={()=>push('pet')}><img draggable="false" src={assets.mascot} alt="" style={{filter:'hue-rotate('+(Math.floor((+localStorage.yyHit||0)/4)*50)+'deg)'}}/><b>{(+localStorage.yyHit||0)>=5?['🎧','👑','🎓','🎀','📷','☕','🎸','🕶️','🧢','🌸'][Math.floor(((+localStorage.yyHit||0)-5)/3)%10]:id==='music'?'🎧':document.body.dataset.sky==='rain'?'☂️':new Date().getHours()<6?'💤':''}</b></motion.button></div>
}
