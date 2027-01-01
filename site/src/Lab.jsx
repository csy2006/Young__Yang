import React,{useState,useEffect,useRef} from 'react'
import {ImagePlus,Download,RotateCcw} from 'lucide-react'
import {AnimatePresence} from 'motion/react'
import NumberFlow from '@number-flow/react'
import {Segment,Sheet,Star,useLang} from './ui'
import {assets} from './works'
const pictures=['mascot','day','night']
const palettes=[null,[[32,31,44],[83,88,167],[50,105,236],[95,188,215],[151,201,241],[255,143,86],[255,195,91],[249,218,195],[249,244,229],[233,235,247],[161,145,168],[160,92,67]],[[30,43,38],[75,96,74],[143,169,105],[216,227,167]]]
function render(img,cols,index){
 const thumb=document.createElement('canvas')
 thumb.width=cols;thumb.height=Math.round(cols*img.naturalHeight/img.naturalWidth)
 const ctx=thumb.getContext('2d',{willReadFrequently:true})
 ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,cols,thumb.height)
 const data=ctx.getImageData(0,0,cols,thumb.height),d=data.data
 for(let p=0;p<d.length;p+=4){
  if(d[p+3]<105){d[p+3]=0;continue}
  d[p+3]=255
  if(index===0){for(let c=0;c<3;c++)d[p+c]=Math.round(d[p+c]/20)*20;continue}
  let nearest,best=Infinity
  for(const rgb of palettes[index]){
   const cost=(rgb[0]-d[p])**2+1.4*(rgb[1]-d[p+1])**2+(rgb[2]-d[p+2])**2
   if(cost<best){best=cost;nearest=rgb}
  }
  d.set(nearest,p)
 }
 ctx.putImageData(data,0,0)
 return thumb
}
export default function Lab(){
 const en=useLang(),[source,select]=useState(0),[upload,file]=useState(''),[img,setImg]=useState(null),[palette,paint]=useState(0),[size,scale]=useState(56),[download,save]=useState(''),[bad,err]=useState(false)
 const canvas=useRef(),input=useRef(),url=source===3?upload:assets[pictures[source]]
 useEffect(()=>()=>{if(upload)URL.revokeObjectURL(upload)},[upload])
 useEffect(()=>{
  const image=new Image();setImg(null)
  image.onload=()=>{if(Math.max(image.width/image.height,image.height/image.width)>8){image.onerror();return}setImg(image)}
  image.onerror=()=>{err(true);select(0);if(source===3)file('')}
  image.src=url
  return ()=>{image.onload=image.onerror=null}
 },[url])
 useEffect(()=>{
  if(!img)return
  const bitmap=render(img,size,palette),out=canvas.current
  const k=Math.max(1,Math.floor(1800/Math.max(bitmap.width,bitmap.height)))
  out.width=bitmap.width*k;out.height=bitmap.height*k
  const c=out.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(bitmap,0,0,out.width,out.height)
 },[img,size,palette])
 const titles=en?['Yang','Day','Night','Your image']:['小羊','晴空','星夜','你的照片']
 return <section id="lab" className="wrap section lab">
 <div className="heading"><h2><Star/>{en?'Pixel lab':'像素实验室'}</h2></div>
 <div className="editor"><div className="monitor">
 <canvas ref={canvas} aria-label={en?'Pixel preview':'像素画预览'}/></div>
 <div className="controls"><div className="row"><h3>{en?'Make a pixel sticker':'做一张像素贴纸'}</h3><button className="plain" aria-label={en?'Reset':'还原'} title={en?'Reset':'还原'} onClick={()=>{select(0);paint(0);scale(56);file('');err(false)}}><RotateCcw size={18}/></button></div>
 <p>{en?'Try a sample or pick a photo. It stays on this device.':'选示例或自己的照片，仅在本机处理。'}</p>
 <div className="samples">{[...pictures.map(n=>assets[n]),...(upload?[upload]:[])].map((url,i)=><button key={i} aria-label={titles[i]} title={titles[i]} aria-pressed={source===i} onClick={()=>{select(i);err(false)}}><img src={url} alt=""/></button>)}<button className="upload" title={en?'Choose photo':'选择照片'} aria-label={en?'Choose photo':'选择照片'} onClick={()=>input.current.click()}><ImagePlus size={21}/></button>
 <input hidden type="file" ref={input} accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];if(!f)return;e.target.value='';if(!/^image\/(png|jpeg|webp)$/.test(f.type)){err(true);return}err(false);file(URL.createObjectURL(f));select(3)}}/></div>
 {bad&&<p role="alert">{en?'Choose a standard JPG, PNG or WebP image.':'请换一张常规比例的 JPG、PNG 或 WebP 图片。'}</p>}
 <Segment name={en?'Palette':'配色'} items={(en?['Original','Candy','Retro']:['原色','糖果','复古']).map(name=>({name}))} value={palette} onChange={paint} cls="palettes"/>
 <label htmlFor="scale">{en?'Grid width':'横向格数'}<span aria-hidden="true"><NumberFlow value={size}/></span></label>
 <input id="scale" type="range" min="16" max="144" step="4" value={size} onChange={e=>scale(+e.target.value)} style={{'--amount':(size-16)/128*100+'%'}}/>
 <button className="btn primary" disabled={!img} onClick={()=>save(canvas.current.toDataURL('image/png'))}><Download size={18}/>{en?'Export sticker':'导出贴纸'}</button>
 </div></div>
 <AnimatePresence>{download&&<Sheet className="export" title={en?'Export sticker':'导出贴纸'} dismiss={()=>save('')}><div className="monitor"><img src={download} alt={en?'Pixel sticker':'像素贴纸'}/></div><div className="info"><h3>{en?'Your pixel sticker':'你的像素贴纸'}</h3><p>{en?'Download the file or press and hold the image to save it.':'可下载 PNG，也可以长按或右键保存上方图片。'}</p><div className="actions"><a href={download} download={'YoungYang-'+size+'.png'} className="btn primary"><Download size={18}/>{en?'Download PNG':'下载 PNG'}</a></div></div></Sheet>}</AnimatePresence>
 </section>
}
