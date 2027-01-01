import React,{useState as S,useEffect as E,useRef} from 'react'
import {motion,AnimatePresence,useReducedMotion} from 'motion/react'
import {ArrowLeft,LayoutGrid,List,Film,X,ChevronLeft,ChevronRight,Heart,ZoomIn,ZoomOut,ArrowUpDown,Aperture,SlidersHorizontal,Share} from 'lucide-react'
import {useLang,Segment,spring} from './ui'
import {linkFor,openPage} from './routes'
import {data,exhibition} from './cms'
export const frames=[]
export function addPrints(){
 frames.splice(0,frames.length,...(globalThis.offlineFrames||exhibition))
}
export const printURL=(x,big=false)=>x.image?(big?x.image:x.thumb):globalThis.printFiles?.[x.id+(big?'':'-t')]||'/prints/v3/'+x.id+(big?'':'-t')+'.webp'
const name=x=>x.title||('No. '+x.id)
export function Thumbnail({x}){
 return <img src={printURL(x)} width={x.w} height={x.h} alt={name(x)} draggable="false" loading="lazy" decoding="async"/>
}
export function ExhibitLink(){
 const en=useLang()
 const cover=frames.find(x=>x.cover==='1')||frames[0]
 const stack=[cover,...frames.filter(x=>x!==cover).slice(0,2)].filter(Boolean).reverse()
 return <a className="exlink" href={linkFor('gallery')} onClick={e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();openPage('gallery')}}}><div className="stack">{stack.map(x=><Thumbnail key={x.id} x={x}/>)}</div><div><small>YOUNG__YANG　/　01</small><h3>{en?'In passing':'光，经过这里'}</h3><p>{en?'Photo journal':'摄影专题'} · {frames.length} {en?'frames':'幅'}</p></div><ChevronRight/></a>
}
export function Viewer({items,index,onIndex,onExit,stars=[],toggle}){
 const x=items[index],dlg=useRef(),start=useRef(),prev=useRef(0),strip=useRef(),reduced=useReducedMotion()
 const [view,zoom]=S([1,0,0]),[factor,dx,dy]=view,[ready,loaded]=S(''),[notice,say]=S('')
 const next=delta=>{zoom([1,0,0]);say('');onIndex((index+items.length+delta)%items.length)}
 const flip=()=>zoom(factor===1?[2.2,0,0]:[1,0,0])
 E(()=>{let el=dlg.current,prev=document.activeElement;el.showModal();return()=>{el.close();prev?.focus({preventScroll:true})}},[])
 E(()=>{let el=strip.current?.children[index];if(el)strip.current.scrollTo({left:el.offsetLeft-strip.current.clientWidth/2+el.offsetWidth/2,behavior:reduced?'instant':'smooth'})},[index])
 E(()=>{function key(e){if(e.key==='ArrowRight')next(1);if(e.key==='ArrowLeft')next(-1)}document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)})
 const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY)
 function down(e){let t=e.touches;start.current={x:t[0].clientX,y:t[0].clientY,z:factor,dx,dy,d:t.length>1?dist(t):0}}
 function move(e){
 const a=start.current,t=e.touches;if(!a)return
 if(a.d&&t.length>1){zoom([Math.max(1,Math.min(4,a.z*dist(t)/a.d)),0,0]);return}
 if(a.d)return
 const bound=(v,max)=>Math.max(-max,Math.min(max,v))
 const w=t[0].clientX-a.x,h=t[0].clientY-a.y
 zoom(factor>1?[factor,bound(a.dx+w,innerWidth*(factor-1)/2),bound(a.dy+h,innerHeight*(factor-1)/2)]:[1,w*.46,h*.54])
 }
 function up(e){
 let a=start.current;start.current=null;if(!a||a.d||a.z>1)return
 const w=e.changedTouches[0].clientX-a.x,h=e.changedTouches[0].clientY-a.y
 if(Math.abs(w)>50&&Math.abs(h)<Math.abs(w))next(w<0?1:-1)
 else if(h>90&&h>Math.abs(w))onExit()
 else zoom([1,0,0])
 }
 async function share(){let url=new URL(linkFor('gallery'),location.href);if(!globalThis.embeddedArt)url.searchParams.set('frame',x.id)
 try{if(navigator.share)await navigator.share({title:name(x),url:url.href});else{await navigator.clipboard.writeText(url.href);say('已复制链接')}}catch{}}
 return <dialog className="loupe" ref={dlg} onCancel={e=>{e.preventDefault();onExit()}} aria-label="照片预览">
 <motion.div className="darkroom" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.18}}>
 <div className="loupetop"><button aria-label="关闭照片" onClick={onExit}><X/></button><span>{index+1} / {items.length}</span>
 <button onClick={flip} aria-label="缩放">{factor>1?<ZoomOut/>:<ZoomIn/>}</button>{toggle&&<button aria-label="收藏照片" aria-pressed={stars.includes(x.id)} onClick={()=>toggle(x.id)}><Heart fill={stars.includes(x.id)?'#ff546c':'none'}/></button>}
 {frames.includes(x)&&!globalThis.embeddedArt&&<button aria-label="分享照片" onClick={share}><Share/></button>}</div>
 <div className="neg" onTouchStart={down} onTouchMove={move} onTouchEnd={up} onTouchCancel={()=>zoom([1,0,0])} onClick={()=>{if(Date.now()-prev.current<325)flip();prev.current=Date.now()}}>
 <motion.div key={x.id} initial={{scale:.84,opacity:.35}} animate={{scale:factor,x:dx,y:dy,opacity:1}} transition={start.current?{duration:0}:spring}>
 <img alt="" className="proxy" src={printURL(x)}/><img draggable="false" alt={name(x)} src={printURL(x,true)} style={{opacity:ready===x.id?1:0}} onLoad={()=>loaded(x.id)} onError={()=>say('当前显示缩略图')}/>
 </motion.div></div>
 <div className="loupefoot"><button aria-label="上一张" onClick={()=>next(-1)}><ChevronLeft/></button><div><strong>{name(x)}</strong><small>{notice||[x.date,x.camera,x.params].filter(Boolean).join(' · ')||x.group}</small></div><button aria-label="下一张" onClick={()=>next(1)}><ChevronRight/></button></div>
 <div className="strip" ref={strip}>{items.map((v,i)=><button key={v.id} aria-pressed={index===i} onClick={()=>next(i-index)}><Thumbnail x={v}/></button>)}</div></motion.div></dialog>
}
export default function Gallery(){
 const en=useLang(),[mode,set]=S(Number(localStorage.yyGrid)||0),[category,filter]=S('全部'),[reverse,sort]=S(false),[stars,save]=S(JSON.parse(localStorage.yyStars||'[]')),[idx,open]=S(null),[dense,pack]=S(false),pinch=useRef()
 const groups=['全部',...new Set(frames.map(x=>x.group)),'收藏']
 const filtered=frames.filter(x=>category==='全部'||x.group===category||category==='收藏'&&stars.includes(x.id))
 if(reverse)filtered.reverse()
 const [snapshot,snap]=S([])
 function view(i,list=filtered){snap(list);open(i)}
 function toggle(id){let a=stars.includes(id)?stars.filter(k=>k!==id):[...stars,id];save(a);localStorage.yyStars=JSON.stringify(a)}
 E(()=>{const id=new URLSearchParams(location.search).get('frame'),i=frames.findIndex(x=>x.id===id);if(i>=0)view(i,frames)},[])
 function close(){open(null);if(location.search.includes('frame='))history.replaceState(history.state,'',linkFor('gallery'))}
 function cell(x,i){return <button className="frame" key={x.id} onClick={()=>view(i)}><Thumbnail x={x}/><span><small>{x.image?'NEW':x.id}</small>{mode===1?<strong>{name(x)}</strong>:null}{stars.includes(x.id)&&<Heart size={13} fill="currentColor"/>}</span>{mode===1&&<small>{x.date||x.group}</small>}</button>}
 return <section className="exhibit wrap">
 <div className="exbar"><button onClick={()=>history.state?.yyFrom?history.back():openPage('life')}><ArrowLeft size={18}/> {en?'Back':'返回'}</button><small>YOUNG__YANG　 /　 PHOTO ARCHIVE</small></div>
 <div className="extitle"><div><h2>{en?'In passing':'光，经过这里'}</h2><p>{en?'Photographs':'摄影专题'}　{filtered.length} / {frames.length}</p></div>
 <Segment name="展示方式" cls="views3" items={[LayoutGrid,List,Film].map((Icon,n)=>({icon:<Icon size={18}/>,name:['网格','列表','胶片'][n]}))} value={mode} onChange={n=>{set(n);localStorage.yyGrid=n}}/></div>
 <div className="expills"><div>{groups.map(g=><button key={g} aria-pressed={g===category} onClick={()=>filter(g)}>{g==='收藏'&&<Heart size={14}/>}{g}</button>)}</div><button aria-label="反转顺序" onClick={()=>sort(!reverse)} aria-pressed={reverse}><ArrowUpDown size={16}/></button></div>
 {!frames.length?(data?<p>暂无公开照片。</p>:<button className="btn secondary" onClick={()=>location.reload()}>照片加载失败，点此重试</button>):!filtered.length&&<p>打开照片后轻触爱心，就能在这台设备上收藏。</p>}
 <motion.div key={mode+category+reverse} className={'prints v'+mode+(dense?' dense':'')} initial={{opacity:.3,y:10}} animate={{opacity:1,y:0}} transition={spring}
 onTouchStart={e=>{if(e.touches.length===2)pinch.current=Math.abs(e.touches[0].clientX-e.touches[1].clientX)}} onTouchMove={e=>{if(e.touches.length===2&&pinch.current){let d=Math.abs(e.touches[0].clientX-e.touches[1].clientX)-pinch.current;if(Math.abs(d)>25)pack(d<0)}}}>
 {mode===2?Array.from({length:Math.ceil(filtered.length/8)},(_,n)=><div className="ribbon" key={n}>{filtered.slice(n*8,n*8+8).map((x,i)=>cell(x,n*8+i))}</div>):filtered.map(cell)}</motion.div>
 <AnimatePresence>{idx!==null&&<Viewer items={snapshot} index={idx} onIndex={open} onExit={close} stars={stars} toggle={toggle}/>}</AnimatePresence>
 </section>
}
