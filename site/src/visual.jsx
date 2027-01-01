import React,{useState as S} from 'react'
import {openPage} from './routes'
import {frames,printURL,name} from './frames'
import {Art} from './art'
export const FEATURED=['054','061','062','064','065','072','073','075','076','077','078','080']
export const COLORS={"001": "#5c6e81", "002": "#6c6b68", "003": "#44433d", "004": "#cfa18a", "005": "#605854", "006": "#6b5e44", "007": "#acb3b2", "008": "#615d55", "009": "#96999d", "010": "#825a2f", "011": "#4d514f", "012": "#39493c", "013": "#6a7275", "014": "#7b7543", "015": "#7f624a", "016": "#292822", "017": "#74694e", "019": "#b0724b", "020": "#8e2f34", "021": "#7e664e", "022": "#816c58", "023": "#6c522c", "024": "#904924", "025": "#884031", "026": "#7d4036", "027": "#657176", "028": "#6e6965", "029": "#6a665d", "030": "#96938f", "031": "#5a5d21", "032": "#8b847f", "033": "#cfd0c1", "034": "#a23525", "035": "#a26931", "036": "#bdacab", "037": "#978282", "038": "#7b7a7f", "039": "#332319", "040": "#697272", "041": "#363e3e", "042": "#5c5351", "043": "#748284", "044": "#8f9aae", "045": "#aeabb4", "046": "#d98668", "047": "#a0665d", "048": "#7b7a7a", "049": "#522a21", "050": "#4b4e50", "051": "#2e5261", "052": "#44595d", "053": "#636030", "054": "#4f6153", "055": "#4693ac", "056": "#7c828f", "057": "#8a674a", "058": "#757877", "059": "#4c5825", "060": "#845a53", "061": "#504b42", "062": "#642b1c", "063": "#868b8e", "064": "#44413a", "065": "#525343", "066": "#495432", "068": "#72583f", "069": "#74838a", "070": "#536b71", "071": "#588092", "072": "#574d3f", "073": "#4a4a2e", "074": "#434839", "075": "#42392d", "076": "#3a3a2f", "077": "#4d5242", "078": "#423a2c", "080": "#9098a2"}
export function FilmStrip(){
 const items=FEATURED.map(id=>frames.find(x=>x.id===id)).filter(Boolean)
 if(!items.length)return null
 const row=[...items,...items]
 return <section className="filmstrip" aria-label="精选胶片"><div className="filmtrack">{row.map((x,i)=><button key={i} onClick={()=>openPage('gallery')}><img src={printURL(x)} alt={name(x)} loading="lazy"/><span>{x.id} · {name(x)}</span></button>)}</div></section>
}
export function ColorWall({onPick}){
 const [hover,set]=S(null)
 const items=frames.filter(x=>COLORS[x.id])
 if(!items.length)return null
 return <div className="colorwall"><div className="cwhead"><b>照片色卡</b><small>{hover?name(hover)+' · '+hover.id:'77 张照片的主色，点一张看看'}</small></div>
 <div className="cwgrid">{items.map(x=><button key={x.id} style={{background:COLORS[x.id]}} onMouseEnter={()=>set(x)} onFocus={()=>set(x)} onClick={()=>onPick(x)} aria-label={name(x)}><img src={printURL(x)} alt="" loading="lazy"/></button>)}</div></div>
}
export function AlbumWall({songs,onPick}){
 const seen=new Map()
 for(const s of songs||[]){if(s[5]&&!seen.has(s[5]))seen.set(s[5],s);if(seen.size>=48)break}
 const items=[...seen.values()]
 if(items.length<8)return null
 return <div className="albumwall">{items.map(s=><button key={s[5]} onClick={()=>onPick&&onPick(s)} aria-label={s[2]}><Art mid={s[5]}/></button>)}</div>
}
