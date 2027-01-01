import React from 'react'
import {ChevronRight} from 'lucide-react'
import {useLang} from './ui'
import {linkFor,openPage} from './routes'
import {exhibition} from './cms'
export const frames=[]
export function addPrints(){
 frames.splice(0,frames.length,...(globalThis.offlineFrames||exhibition))
}
export const printURL=(x,big=false)=>x.image?(big?x.image:x.thumb):globalThis.printFiles?.[x.id+(big?'':'-t')]||'/prints/v3/'+x.id+(big?'':'-t')+'.webp'
export const name=x=>x.title||('No. '+x.id)
export function Thumbnail({x}){
 return <img src={printURL(x)} width={x.w} height={x.h} alt={name(x)} draggable="false" loading="lazy" decoding="async"/>
}
export function ExhibitLink(){
 const en=useLang()
 const cover=frames.find(x=>x.cover==='1')||frames[0]
 const stack=[cover,...frames.filter(x=>x!==cover).slice(0,2)].filter(Boolean).reverse()
 return <a className="exlink" href={linkFor('gallery')} onClick={e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();openPage('gallery')}}}><div className="stack">{stack.map(x=><Thumbnail key={x.id} x={x}/>)}</div><div><small>YOUNG__YANG　/　01</small><h3>{en?'In passing':'光，经过这里'}</h3><p>{en?'Photo journal':'摄影专题'} · {frames.length} {en?'frames':'幅'}</p></div><ChevronRight/></a>
}
