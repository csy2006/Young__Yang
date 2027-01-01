import React,{useState} from 'react'
import {BookOpen,BookMarked,Camera,NotebookPen,Pin,Disc3,Calculator,Cpu,Image,Smartphone,Aperture,ChartColumn,Mail,FlaskConical,Frame} from 'lucide-react'
import {useLang,Github,ext} from './ui'
import {works,assets,profile} from './works'
import {rows,data} from './cms'
import {linkFor,openPage,stories} from './routes'
import {levels as snap,first as initial} from './activity'
export function Print({w}){
 const {label,light,dark,icon}=w.paint,Icon={Disc:Disc3,Calc:Calculator,Chip:Cpu,Image,Phone:Smartphone,Aperture,Chart:ChartColumn,Mail,Flask:FlaskConical,Frame}[icon]
 return <div className="artprint" style={{'--paper':'#'+light,'--tone':'#'+dark}}><strong>{label}</strong><div><Icon strokeWidth={1.1}/></div></div>
}
export function Calendar(){
 const [{first,levels},refresh]=useState({first:initial,levels:snap})
 React.useEffect(()=>{fetch('/activity').then(r=>r.json()).then(x=>{if(x.levels)refresh(x)}).catch(()=>{})},[])
 const i=useLang(),[day,set]=useState(null),date=n=>new Date(Date.parse(first)+86400000*n).toISOString().slice(0,10)
 return <><div className="ghhead"><b>GitHub · {levels.replaceAll('0','').length}{i?' active days':' 个活跃日'}</b><small>{day===null?date(0)+' — '+date(levels.length-1):date(day)+' · '+(i?'Level ':'活跃度 ')+levels[day]+'/4'}</small></div>
 <div className="ghpanel heat"><div ref={el=>{if(el&&day===null)el.scrollLeft=el.scrollWidth}}><div className="days">{[...levels].map((l,n)=><i key={n} data-level={l} title={date(n)} onMouseEnter={()=>set(n)} onClick={()=>set(n)}/>)}</div></div><small>{i?'Less':'少'}{[0,1,2,3,4].map(l=><i key={l} data-level={l}/>)}{i?'More':'多'}</small></div></>
}
export default function Overview({clock,children,about=false}){
 const [bio,setBio]=useState(about),i=useLang(),me=rows('个人资料')[0],visible=works.filter(w=>!data||rows('作品').some(x=>x.id===w.art))
 const pins=[...visible].sort((a,b)=>Number(rows('作品').find(x=>x.id===b.art)?.pinned==='1')-Number(rows('作品').find(x=>x.id===a.art)?.pinned==='1')||rows('作品').findIndex(x=>x.id===a.art)-rows('作品').findIndex(x=>x.id===b.art)).slice(0,6)
 return <section className="wrap githubpage"><aside><div className="ghidentity"><img src={me?.image||assets.avatar} alt=""/><div><h1>{me?.title||'Young__Yang'}</h1><a href={profile} {...ext}>@csy2006</a></div></div><p>{me?.body||'写代码，听方大同，带着相机找咖啡。'}</p>{clock}<div className="ghlinks"><button onClick={()=>openPage('gallery')}><Camera size={16}/>{i?'Photos':'相册'}</button><button onClick={()=>openPage('notes')}><NotebookPen size={16}/>{i?'Notes':'手记'}</button></div>{about&&<a href="/admin/">{i?'Manage content':'内容管理'}</a>}</aside>
 <div className="ghmain"><div className="ghtabs">{[['home',BookOpen,'概览','Overview'],['work',BookMarked,'作品','Work'],['about',NotebookPen,'关于我','About']].map(([id,Icon,cn,en])=><button key={id} aria-current={id===(bio?'about':'home')} onClick={()=>id==="work"?openPage(id):setBio(id==="about")}><Icon size={16}/>{i?en:cn}{id==='work'&&<small>{visible.length}</small>}</button>)}</div>
 {bio?<div className="ghpanel readme"><small>csy2006 / README.md</small>{children}</div>:<><div className="ghhead"><b><Pin size={16}/>{i?'Pinned':'置顶作品'}</b><button onClick={()=>openPage('work')}>{i?'View all':'查看全部'} →</button></div>
 <div className="pins">{pins.map(w=>{const x=rows('作品').find(x=>x.id===w.art),id=stories[works.indexOf(w)];return <a className="ghpanel" key={id} href={linkFor(id)} onClick={e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();openPage(id)}}}><b><BookMarked size={16}/>{(!w.custom&&x?.title)||w.title[i]}</b><p>{(!w.custom&&x?.body)||w.blurb[i]}</p><small><i style={{background:['','#9560de','#d4833d','#309d68','#dd5275','#e8b637','#4c94dd'][w.group]}}/>{w.kind[i]}</small></a>})}</div></>}
 <Calendar/></div></section>
}
