import {works} from './works'
import {stories,openPage} from './routes'
export const push=(type,payload)=>window.dispatchEvent(new CustomEvent('yy',{detail:{type,payload}}))
let hold,fired
export function pressProps(key,id){return {onPointerDown:e=>{fired=false;hold=setTimeout(()=>{fired=true;push('menu',{key,id})},560)},onPointerCancel:()=>clearTimeout(hold),onPointerUp:()=>clearTimeout(hold),onContextMenu:e=>e.preventDefault(),onClickCapture:e=>{if(fired){e.preventDefault();e.stopPropagation();fired=false}}}}
export function jump(x){
 if(x.type==='作品')openPage(stories[works.findIndex(w=>w.art===x.id)])
 else if(x.type==='照片')push('photo',x)
 else if(x.type==='音乐')openPage('music')
 else push('read',x)
}
export function mapURL(s){let [a,b]=s.split(/[,，]/).map(Number);if(!(Math.abs(a)<=85&&Math.abs(b)<=180))return 'about:blank'
 return 'https://www.openstreetmap.org/export/embed.html?bbox='+[b-.02,a-.02,b+.02,a+.02].join(',')+'&layer=mapnik&marker='+a+','+b}
