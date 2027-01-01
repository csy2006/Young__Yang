import React from 'react'


export let data=null,exhibition=[]
export async function load(){
 if(globalThis.embeddedArt)return
 try{const r=await fetch('/content.json',{signal:AbortSignal.timeout(9500)});if(!r.ok)return;const x=await r.json();if(Array.isArray(x)){
 data=x.filter(a=>a.type!=='专题')
 exhibition=x.filter(a=>a.type==='专题'||(a.type==='照片'&&a.image&&a.thumb&&['人物','城市','细节','建筑','自然'].includes(a.exhibit))).map(a=>({...a,params:a.params||a.tags,group:a.exhibit}))
 }}catch{}
}
export const rows=type=>data?.filter(x=>x.type===type)||[]
export function Entries({type}){
 const list=rows(type)
 return <div className={'entries '+(type==='手记'?'long':'')}>{list.map(x=><article key={x.id}>{x.image&&<img loading="lazy" src={x.image} alt=""/>}<h3>{x.title}</h3><p>{x.body}</p>{x.url&&<a href={x.url} target="_blank" rel="noopener noreferrer">{x.url.startsWith('https://github.com/')?'GitHub':'打开链接'}</a>}</article>)}</div>
}
