import {useSyncExternalStore} from 'react'
import {flushSync} from 'react-dom'
export const pages=['home','work','life','music','about']
export const extras=['music','photo','notes','places','today','weibo','youshu']
export const interests=['today','weibo','life','photo','notes','places','lab','youshu']
export const sections=[['日常','Today'],['白敬亭','Bai'],['动态','Feed'],['摄影','Photo'],['手记','Notes'],['足迹','Places'],['实验室','Lab'],['有数','Assets']]
export const stories=['pixelcraft','coffee-map','prismden','ashen-moon']
export const cameras=['cam-a6000','cam-zve10','cam-70d','cam-ricoh']
const offline=Boolean(window.embeddedArt)||location.protocol==='file:'
export const pathFor=id=>id==='youshu'?'/youshu/':id==='home'?'/':extras.includes(id)?'/life/'+id+'/':stories.includes(id)?'/work/'+id+'/':cameras.includes(id)?'/camera/'+id.slice(4)+'/':'/'+id+'/'
export const linkFor=id=>(offline?'#':'')+pathFor(id)
function locationID(){
 const segments=(offline?location.hash.slice(1):location.pathname).split('/').filter(Boolean)
 const last=segments.pop()
 const seg=segments.join('/');if(seg.startsWith('camera/')){const id='cam-'+last;if(cameras.includes(id))return id}
 return ['gallery','lab',...pages,...stories,...extras].includes(last)?last:'home'
}
let current=locationID()
history.scrollRestoration='manual'
const subscribers=new Set()
const subscribe=fn=>{subscribers.add(fn);return ()=>subscribers.delete(fn)}
export function useRoute(){return useSyncExternalStore(subscribe,()=>current)}
let transition,finishSlide
function slide(from,to,direction){
 if(!to)return
 const distance=direction*Math.min(innerWidth*.074,48)
 const timing={duration:365,easing:'cubic-bezier(.22,.75,.24,1)'}
 const shift=(px,z)=>'translate3d('+px+'px,0,0) scale('+z+')'
 const outgoing=from?.isConnected?from:null
 if(outgoing)outgoing.dataset.leaving=''
 const exit=outgoing?.animate([{transform:'none'},{transform:shift(-distance*.65,.982)}],{...timing,fill:'both'})
 to.dataset.arriving=''
 const enter=to.animate([{opacity:0,transform:shift(distance,.992)},{opacity:1,transform:'none'}],{...timing,fill:'both'})
 const clear=()=>{
  enter.onfinish=null
  enter.cancel();exit?.cancel()
  if(outgoing)delete outgoing.dataset.leaving
  delete to.dataset.arriving
  finishSlide=null
 }
 finishSlide=clear
 enter.onfinish=clear
}
function swap(id){
 if(id===current)return
 finishSlide?.()
 const from=document.querySelector('.screen.current')
 document.body.classList.remove('docked');const previous=current
 const root=document.documentElement
 const detail=stories.includes(id)||stories.includes(previous)||cameras.includes(id)||cameras.includes(previous)
 const rank=p=>p==='gallery'?2.9:p==='lab'?2.8:p==='places'?2.6:p==='photo'?2.2:p==='notes'?2.4:pages.indexOf(p)
 const direction=(stories.includes(id)||cameras.includes(id))?1:(stories.includes(previous)||cameras.includes(previous))?-1:Math.sign(rank(id)-rank(previous))
 function show(){
  flushSync(()=>{current=id;subscribers.forEach(fn=>fn())})
  const panel=document.querySelector('.screen.current')
  panel?.focus({preventScroll:true})
 }
 transition?.skipTransition()
 const motion=root.dataset.quiet!=='1'&&!matchMedia('(prefers-reduced-motion:reduce)').matches
 if(motion&&detail&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  root.dataset.transition='detail'
  const active=document.startViewTransition(show);transition=active
  active.finished.finally(()=>{if(active===transition){delete root.dataset.transition;transition=null}})
 }else{
  delete root.dataset.transition
  transition=null
  show()
  if(motion)slide(from,document.querySelector('.screen.current'),direction)
 }
}
export function openPage(id){
 if(id===current){document.querySelector('.screen.current')?.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});return}
 history.pushState({yyFrom:current},'',linkFor(id));swap(id)
}
export function back(){
 if(history.state?.yyFrom)history.back()
 else{history.replaceState(null,'',linkFor('work'));swap('work')}
}
export function go(n){const id=pages[n];if(stories.includes(current)&&id===history.state?.yyFrom)back();else openPage(id)}
window.addEventListener('popstate',()=>swap(locationID()))
if(offline)window.addEventListener('hashchange',()=>swap(locationID()))
export function refresh(){current=locationID()}
