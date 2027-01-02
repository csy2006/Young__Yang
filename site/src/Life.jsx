import {ExhibitLink} from './frames'
import {Moments,Footprints} from './Today'
const Playlist=React.lazy(()=>import('./Playlist'))
const MusicLinks=React.lazy(()=>import('./Plus').then(m=>({default:m.MusicLinks})))
const Journal=React.lazy(()=>import('./Plus').then(m=>({default:m.Journal})))
const Youshu=React.lazy(()=>import('./Youshu'))
const Preset=React.lazy(()=>import('./Plus').then(m=>({default:m.Preset})))
import {Entries,data} from './cms'
import React,{useState,useMemo,useEffect,useRef} from 'react'
import {Camera,Disc3,Coffee,BookOpen,Shuffle,Heart,MapPin,Search,Music2,RotateCcw,Grid3x3,Plus} from 'lucide-react'
import {AnimatePresence,motion} from 'motion/react'
import NumberFlow from '@number-flow/react'
import {Star,Segment,Sheet,ext,useLang,spring} from './ui'
import {assets} from './works'
import {openPage,useRoute,linkFor,interests,sections} from './routes'
export {interests,sections} from './routes'
import shops from './cafes.json'
import './life.css'

const dailyLinks=['places','music','photo']
const daily=[
 ['coffee2',Coffee,'汕头咖啡散步','Café walks','从 48 家店里，挑一杯今天的咖啡。','Find a café among 48 stops in Shantou.'],
 ['record',Disc3,'我喜欢','My favorites','我的 QQ 音乐收藏。','My QQ Music playlist.'],
 ['coast',Camera,'摄影练习册','Photo studies','同一片海，换个取景框。','One coastline, three ways to frame it.']
]
export function Daily(){
 const i=useLang()
 return <section className="wrap daily"><div className="heading"><h2><Star/>{i?'Off the clock':'我的日常'}</h2><button className="all-work" onClick={()=>openPage('notes')}><BookOpen size={18}/>{i?'Read notes':'读手记'}</button></div>
 <div className="daily-grid">{daily.map(([art,Icon,zh,en,s,t],n)=><a className="daily-card" key={art} href={linkFor(dailyLinks[n])} onClick={e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();openPage(dailyLinks[n])}}}>
 <div className="daily-art"><img src={assets[art]} alt=""/><span className="glass"><Icon size={21}/></span></div>
 <h3>{i?en:zh}</h3><p>{i?t:s}</p></a>)}</div></section>
}
const areas=['龙湖区','金平区','东海岸','澄海区'],labels=['手冲','意式','特调','环境','宠物友好']
const translated={'龙湖区':'Longhu','金平区':'Jinping','东海岸':'East Coast','澄海区':'Chenghai','手冲':'Pour-over','意式':'Espresso','特调':'Specialty','环境':'Ambience','宠物友好':'Pet friendly','推荐':'Picks','收藏':'Saved'}
function CoffeeList(){
 const i=useLang(),name=s=>i?translated[s]||s:s
 const [zone,area]=useState(''),[tag,choose]=useState(''),[q,query]=useState(''),[random,pick]=useState(null)
 const [saved,save]=useState(()=>{try{return JSON.parse(localStorage.getItem('yy-cafes')||'[]')}catch{return []}})
 const favorites=Array.isArray(saved)?saved:[]
 const found=shops.filter(c=>(!zone||c.area===zone)&&(!tag||(tag==='收藏'?favorites.includes(c.id):tag==='推荐'?c.pick:c.tags.includes(tag)))&&(c.name+c.address+name(c.area)).toLowerCase().includes(q.toLowerCase().trim())).sort((a,b)=>Number(b.pick)-Number(a.pick))
 function toggle(id){const v=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];save(v);try{localStorage.setItem('yy-cafes',JSON.stringify(v))}catch{}}
 function randomize(){const pool=found.length>1?found.filter(c=>c.id!==random?.id):found;pick(pool[Math.floor(Math.random()*pool.length)])}
 function cafe(c,modal=false){
 const favorite=favorites.includes(c.id)
 return <div className="shop" key={c.id}><div className="row"><h3>{c.name}</h3>
 <motion.button aria-label={(i?'Save ':'收藏 ')+c.name} aria-pressed={favorite} whileTap={{scale:.78}} className="heart" onClick={()=>toggle(c.id)}><Heart size={20} fill={favorite?'currentColor':'none'}/></motion.button></div>
 <div className="tags">{c.pick&&<b>{name('推荐')}</b>}{[c.area,...c.tags].map(t=><span key={t}>{name(t)}</span>)}</div>
 <a {...ext} className="address" href={'https://maps.apple.com/?q='+encodeURIComponent('汕头市'+c.address+' '+c.name)}><MapPin size={16}/>{c.address}</a>
 {modal&&found.length>1&&<button className="btn secondary" onClick={randomize}><Shuffle size={16}/>{i?'Pick again':'再换一家'}</button>}</div>
 }
 return <div className="cafes">
 <div className="cafe-intro"><div><h3>{i?'Where to today?':'今天去哪家？'}</h3>
 <p>{i?'From my Shantou coffee map. Check opening hours before visiting.':'来自我的汕头咖啡地图。点地址查看位置，出发前记得确认营业时间。'}</p></div>
 <button className="btn primary" onClick={randomize} disabled={!found.length}><Shuffle size={17}/>{i?'Surprise me':'帮我挑一家'}</button></div>
 <label className="find"><Search size={18}/><input type="search" placeholder={i?'Café or street':'搜店名或街道'} value={q} onChange={e=>query(e.target.value)}/></label>
 {[[areas,zone,area,i?'All areas':'全部区域'],[[...labels,'推荐','收藏'],tag,choose,i?'All tags':'全部偏好']].map(([items,key,set,all])=><div className="chips" key={all} aria-label={all} role="group">{['',...items].map(s=><button key={s} aria-pressed={s===key} onClick={()=>set(key===s?'':s)}>{s?name(s):all}</button>)}</div>)}
 <div className="cafe-summary"><span><NumberFlow value={found.length}/> {i?'cafés':'家店'}</span><a {...ext} href="https://csy2006.github.io/Coffee-Map-of-YoungYang/">{i?'Open full map':'打开完整地图'}</a></div>
 <div className="shoplist">{found.map(c=>cafe(c))}</div>{!found.length&&<p className="empty">{tag==='收藏'&&!favorites.length?(i?'Tap a heart to save a café on this device.':'点击爱心，就能把想去的店保存在这台设备上。'):(i?'No matches. Try another street or tag.':'没有找到合适的小店，换个街区或偏好试试。')}</p>}
 <AnimatePresence>{random&&<Sheet title={random.name} dismiss={()=>pick(null)} className="pick"><img className="pick-img" src={assets.coffee2} alt=""/>{cafe(random,true)}</Sheet>}</AnimatePresence>
 </div>
}
export function Music(){return <React.Suspense fallback={<div className="page-loading" aria-busy="true"/>}><Playlist/><MusicLinks/></React.Suspense>}
function Photo(){
 const i=useLang(),[crop,set]=useState(0),[grid,show]=useState(true),[tone,color]=useState(0)
 const formats=['16:9','4:3','1:1']
 const tips=[['宽幅保留了左侧的海。沿着栏杆看过去，视线最后会停在灯塔上。','The wide frame leaves the sea open on the left. Follow the railing toward the lighthouse.'],['把海面收窄一点，公路和灯塔之间的距离更容易看清。','With less open water, the road and lighthouse start to read as a pair.'],['正方形里，红白条纹成了主角。关掉颜色，再看看你的目光会先落在哪里。','The square frame favors the red and white stripes. With the color removed, where do you look first?']]
 return <div className="photo feature"><div className="viewer"><div style={{width:[100,75,56.25][crop]+'%'}} className="crop"><img alt={i?'Illustrative lighthouse':'灯塔构图示例'} src={assets.coast} style={{filter:['none','sepia(.43) contrast(1.08)','grayscale(1) contrast(1.15)'][tone]}}/>{grid&&<span/>}</div></div>
 <div><h3>{i?'The same coast, reframed':'给海岸换个取景框'}</h3><p>{tips[crop][i]}</p>
 <Segment items={formats.map(name=>({name}))} name={i?'Frame':'画幅'} cls="palettes" value={crop} onChange={set}/>
 <Segment items={(i?['Natural','Warm','B&W']:['原色','暖调','黑白']).map(name=>({name}))} name={i?'Tone':'色彩'} cls="palettes" value={tone} onChange={color}/>
 <button className="btn secondary" aria-pressed={grid} onClick={()=>show(!grid)}><Grid3x3 size={18}/>{grid?(i?'Hide grid':'隐藏网格'):(i?'Show grid':'显示网格')}</button>
 <p className="caption">{i?'AI-generated study image inspired by the coast of Nan’ao.':'以南澳海岸为灵感的 AI 构图练习图。'}</p></div></div>
}
const writings=[
 [['散步','Walking'],['给一杯咖啡留一点绕路的时间','A small detour for coffee'],['从地图上看，最近的店只要过一个路口。可如果把条件换成「想喝手冲」，路线就可能多拐两道弯。多出来的那段路，会经过什么？','On a map the nearest café might be one crossing away. Ask for a pour-over instead and the route takes two extra turns. What fits inside that detour?'],['一条有树荫的人行道，一面晒得发白的招牌，或者一家门口放着两张矮凳的小店。给咖啡地图加上口味标签以后，挑一杯咖啡也顺便挑了一条散步的路。','A shaded pavement. A sun-bleached sign. A shop with two stools outside. Adding flavor tags to a coffee map also gives you a way to choose a walk.']],
 [['实验室','Lab'],['把旧闻留在专辑旁边','An album and its surroundings'],['歌单能把许多年份压缩成一个下午。上一首和下一首之间只有几秒，录下它们的两间录音室，却可能隔了好几年。','A playlist compresses years into an afternoon. A few seconds separate recordings that may have been made years apart.'],['在方大同的纪念页里，专辑和旧闻各有一个入口。听到熟悉的声音时，顺手翻一翻那个年份的消息，再回到专辑，时间就慢慢展开了。','The Khalil Fong tribute has separate doors for albums and old stories. Open one of those stories and then return to the record. A little of that time comes back.']],
 [['摄影','Photography'],['照片的四条边','Four edges of a photo'],['给灯塔拍照，最容易忽略的是左下角。那里的一截栏杆，也许比天上的云更能决定视线怎么走。','The easiest thing to miss in a lighthouse picture is the lower-left corner. A section of railing can direct the eye more than the clouds do.'],['先试着裁掉它。灯塔还在，海也还在，画面却少了一个可以走进去的入口。再把边界往外推一点，等那条线重新出现。','Try cropping it away. The lighthouse and sea remain, but the picture loses its way in. Pull back until the line returns.']]
]
function Notes(){
 const i=useLang(),[open,set]=useState(0)
 if(data)return <React.Suspense fallback={null}><Journal/></React.Suspense>
 return <div className="notes">{writings.map(([tag,title,a,b],n)=><div className="note" key={n}><button aria-expanded={open===n} onClick={()=>set(open===n?-1:n)}><span>{tag[i]}</span><strong>{title[i]}</strong><Plus size={21}/></button>
 <AnimatePresence initial={false}>{open===n&&<motion.div className="note-body" initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} transition={{duration:.25}}><p>{a[i]}</p><p>{b[i]}</p><button className="all-work" onClick={()=>openPage(dailyLinks[n])}>{[i?'Browse cafés':'去挑咖啡',i?'Visit the shelf':'去看歌单',i?'Try framing':'去试试构图'][n]}</button></motion.div>}</AnimatePresence></div>)}</div>
}
export function Life({index,children}){
 const i=useLang(),Part=[null,null,Moments,Photo,Notes,Footprints,null,()=><React.Suspense fallback={null}><Youshu/></React.Suspense>][index]
 return <section className="wrap life"><div className="heading"><h2><Star/>{i?'Off the clock':'我的日常'}</h2><Segment cls="topics" name={i?'Topics':'生活栏目'} value={index} onChange={n=>openPage(interests[n])} items={sections.map(s=>({name:s[i]}))}/></div>{index===2||index===3?<ExhibitLink/>:null}{index===3&&<React.Suspense fallback={null}><Journal photos/></React.Suspense>}{Part?<Part/>:children}{index===3&&<React.Suspense fallback={null}><Preset/></React.Suspense>}{index===5&&<details className="walks"><summary>汕头咖啡散步 · 48 家</summary><CoffeeList/></details>}</section>
}
