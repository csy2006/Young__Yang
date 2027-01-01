import React,{createContext,useContext,useEffect,useRef,useState} from 'react'
import {motion,useMotionValue,useReducedMotion,animate,useDragControls} from 'motion/react'
import {linkFor,go} from './routes'
import {X} from 'lucide-react'
export const Locale=createContext(0)
export function useLang(){return useContext(Locale)}
export const spring={type:'spring',stiffness:480,damping:34,mass:.86}
export function Mark(){return <a className="logo" href={linkFor("home")} onClick={e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();go(0)}} aria-label="Young__Yang"><svg width="63" height="38" viewBox="0 0 72 40" aria-hidden="true"><path fill="currentColor" d="M1 3h11l4 12L27 3h12L19 25l-4 12H4l5-14zm29 0h11l4 12L56 3h12L48 25l-4 12H33l5-14z"/><circle fill="var(--blue)" cx="57.5" cy="31.5" r="6"/></svg></a>}
export function Github(){return <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="currentColor"><path d="M12 .5a11.8 11.8 0 0 0-3.73 23c.59.11.8-.26.8-.57v-2.21c-3.28.72-3.97-1.39-3.97-1.39-.54-1.37-1.31-1.73-1.31-1.73-1.07-.73.08-.72.08-.72 1.19.08 1.81 1.22 1.81 1.22 1.06 1.81 2.77 1.29 3.45.99.11-.77.41-1.29.75-1.59-2.62-.3-5.38-1.31-5.38-5.83 0-1.29.46-2.34 1.22-3.17-.12-.3-.53-1.5.12-3.12 0 0 1-.32 3.25 1.21a11.3 11.3 0 0 1 5.92 0c2.25-1.53 3.24-1.21 3.24-1.21.65 1.62.24 2.82.12 3.12a4.55 4.55 0 0 1 1.22 3.17c0 4.54-2.76 5.53-5.4 5.82.43.37.81 1.09.81 2.21v3.23c0 .31.21.68.81.57A11.8 11.8 0 0 0 12 .5Z"/></svg>}
export function Star(){return <svg aria-hidden="true" className="star" viewBox="0 0 32 32" width="30" height="30"><path stroke="currentColor" strokeWidth="5" d="M16 0v32M0 16h32M5 5l22 22M27 5 5 27"/></svg>}
export const ext={target:'_blank',rel:'noopener noreferrer'}

// A draggable selection highlight with button semantics for keyboard navigation.
function Navigation({items,value,onChange,name}){
 const bar=useRef(),lens=useRef(),gesture=useRef(),reduced=useReducedMotion()
 useEffect(()=>{
  if(!window.chrome||!CSS.supports('backdrop-filter','url(#drop)'))return
  const canvas=document.createElement('canvas'),w=canvas.width=84,h=canvas.height=60
  const ctx=canvas.getContext('2d'),map=ctx.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=x+.5-Math.min(w-h/2,Math.max(h/2,x+.5)),b=y+.5-h/2
   const r=Math.hypot(a,b),d=Math.max(0,1-Math.max(0,30-r)/12)
   const bend=120*Math.sin(d*2.85)/Math.max(1,r)
   map.data.set([128-a*bend,128-b*bend,0,255],(y*w+x)*4)
  }
  ctx.putImageData(map,0,0)
  bar.current.querySelector('feImage').setAttribute('href',canvas.toDataURL())
  lens.current.style.backdropFilter='url("'+location.href.split('#')[0]+'#drop") saturate(165%) blur(2px)'
 },[])
 const count=items.length,releaseTimer=useRef()
 useEffect(()=>()=>clearTimeout(releaseTimer.current),[])
 function highlight(i){
  const buttons=bar.current.querySelectorAll('button')
  buttons.forEach((b,k)=>b.classList.toggle('filled',k===i))
 }
 function paint(n,down=false,drag=false){
  const el=lens.current
  el.style.transitionDuration=(drag||reduced?'0ms':'325ms')+', '+(down?'155ms':'360ms')
  el.style.translate=100*n+'% 0'
  el.style.setProperty('--gleam', (22+56*n/(count-1))+'%')
  if(bar.current.dataset.slot!==String(Math.round(n))){
   bar.current.dataset.slot=String(Math.round(n))
   highlight(Math.round(n))
  }
 }
 React.useLayoutEffect(()=>{if(!gesture.current){paint(value);highlight(value)}},[value,count,reduced])
 const clamp=n=>Math.min(count-1,Math.max(0,n))
 function position(g,x){
  const dx=x-g.x
  if(Math.abs(dx)>3)g.drag=true
  return clamp(g.start+(g.drag?dx/g.unit:0))
 }
 function start(e){
  if(!e.isPrimary||e.button!==0||gesture.current)return
  const r=lens.current.parentElement.getBoundingClientRect(),unit=r.width/count
  const n=clamp(Math.floor((e.clientX-r.left)/unit))
  gesture.current={id:e.pointerId,x:e.clientX,unit,start:n,time:performance.now()}
  clearTimeout(releaseTimer.current)
  if(!reduced)bar.current.dataset.held=''
  bar.current.setPointerCapture(e.pointerId)
  paint(n,true)
 }
 function move(e){
  const g=gesture.current
  if(!g||g.id!==e.pointerId)return
  const n=position(g,e.clientX)
  if(g.drag)paint(n,true,true)
 }
 function finish(e,commit){
  const g=gesture.current
  if(!g||g.id!==e.pointerId)return
  const n=commit?Math.round(position(g,e.clientX)):value
  gesture.current=null;paint(n)
  releaseTimer.current=setTimeout(()=>{if(bar.current)delete bar.current.dataset.held},Math.max(0,118-performance.now()+g.time))
  if(commit&&(!g.drag||n!==value))onChange(n)
 }
 return <div ref={bar} role="group" aria-label={name} className="segments glass nav"
 onPointerDown={start} onPointerMove={move} onPointerUp={e=>finish(e,true)} onPointerCancel={e=>finish(e,false)} onLostPointerCapture={e=>finish(e,false)}>
 <svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true"><defs><filter id="drop" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB"><feImage width="100%" height="100%" preserveAspectRatio="none" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" scale="13" xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg>
 <div className="track" style={{'--n':count}}><span ref={lens} className="lens" style={{willChange:'translate,scale'}}/></div>
 {items.map((o,i)=><button type="button" key={i} aria-label={o.name} title={o.name} aria-pressed={value===i} className={value===i?'chosen':''} onClick={e=>{if(!e.detail)onChange(i)}}>{o.icon||o.name}</button>)}
 </div>
}
export function Segment(props){
 return props.cls==='nav'?<Navigation {...props}/>:<Picker {...props}/>
}
function Picker({items,value,onChange,name,cls=''}) {
 const box=useRef(),press=useRef(null),skip=useRef(false)
 const [hover,set]=useState(null),reduced=useReducedMotion()
 const [dragX,drag]=useState(null)
 const current=hover??value
 function slot(x){
  const r=box.current.getBoundingClientRect()
  return Math.min(items.length-1,Math.max(0,Math.floor((x-r.left)/r.width*items.length)))
 }
 function release(e,commit){
  const start=press.current;if(!start)return
  press.current=null;set(null);drag(null)
  if(!commit)return
  skip.current=true;onChange(slot(e.clientX))
  requestAnimationFrame(()=>{skip.current=false})
 }
 return <div className={'segments glass '+cls} role="group" ref={box} aria-label={name}
  onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;press.current={x:e.clientX};box.current.setPointerCapture(e.pointerId);set(slot(e.clientX))}}
  onPointerMove={e=>{if(press.current){
   const r=box.current.getBoundingClientRect()
   set(slot(e.clientX))
   if(Math.abs(e.clientX-press.current.x)>3)drag(Math.max(0,Math.min(items.length-1,(e.clientX-r.left)/r.width*items.length-.5)))
  }}}
  onPointerCancel={e=>release(e,false)} onPointerUp={e=>release(e,true)}>
  <div className="track" style={{'--n':items.length}}><motion.span initial={false} animate={{x:(dragX??current)*100+'%',scaleX:hover===null?1:1.09,scaleY:hover===null?1:1.18}} transition={reduced?{duration:0}:dragX===null?spring:{type:'spring',stiffness:950,damping:40,mass:.58}} className="lens"/></div>
  {items.map((o,i)=><button type="button" key={i} aria-label={o.name} title={o.name} aria-pressed={value===i} className={current===i?'chosen':''} onClick={e=>{if(!e.detail||!skip.current)onChange(i)}}>{o.icon||o.name}</button>)}
 </div>
}

export function Sheet({children,dismiss,title,className=''}) {
 const en=useLang(),dialog=useRef(),controls=useDragControls()
 const y=useMotionValue(0),reduced=useReducedMotion()
 useEffect(()=>{
  const el=dialog.current,body=document.body,prev=document.activeElement
  el.showModal();body.style.overflow='hidden'
  return ()=>{body.style.overflow='';el.close();prev?.focus({preventScroll:true})}
 },[])
 return <dialog className={'overlay '+className} ref={dialog} aria-label={title} onCancel={e=>{e.preventDefault();dismiss()}}>
 <motion.div className="scrim" onClick={dismiss} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.2}}/>
 <motion.article className="sheet" style={{y}} drag="y" dragListener={false} dragControls={controls} dragConstraints={{top:0,bottom:0}} dragElastic={{top:.045,bottom:.83}}
 onDragEnd={(e,info)=>{if(info.offset.y>115||info.velocity.y>720)dismiss();else animate(y,0,spring)}}
 initial={reduced?{opacity:0}:{opacity:0,y:90,scale:.94}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:reduced?0:75,scale:reduced?1:.97,transition:{duration:.19}}}
 transition={{type:'spring',stiffness:380,damping:33}}>
  <div className="grab" onPointerDown={e=>controls.start(e)}><span/></div>
  <button className="close glass" aria-label={en?'Close':'关闭'} onClick={dismiss}><X size={20}/></button>
  <div className="sheet-scroll">{children}</div>
 </motion.article></dialog>
}
