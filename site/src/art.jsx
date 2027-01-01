import React,{useState} from 'react'
import {Disc3} from 'lucide-react'
export function Art({mid,hero=false}){
 const [bad,set]=useState(false)
 return <span className="qqart" style={mid?{filter:'none',background:'linear-gradient(137deg,hsl('+([...mid].reduce((s,k)=>s*3+k.charCodeAt(0),0)%360)+' 31% 56%),#1e2938)'}:undefined}><Disc3 size={24}/>{mid&&!bad&&<img alt="" referrerPolicy="no-referrer" loading={hero?'eager':'lazy'} onError={()=>set(true)} src={'https://y.qq.com/music/photo_new/T002R300x300M000'+mid+'.jpg'}/>}</span>
}
