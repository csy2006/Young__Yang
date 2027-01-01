import React,{useState as S,useRef,useEffect as E} from 'react'
import {assets} from './works'
import {openPage} from './routes'
const titles=['玻璃','缓动','白边','取色','压缩','ASCII','拼豆','粒子','时间胶囊','壁纸']
export function Tools(){
 const [mode,set]=S(0),[power,change]=S(56),[color,pick]=S('#7c86f5'),[other,tint]=S('#f5bb90'),[uri,load]=S(assets.coast),[text,write]=S(''),[caption,sign]=S('Young__Yang'),[letter,store]=S(JSON.parse(localStorage.yyLetter||'null')),[format,fmt]=S('jpeg'),[delay,date]=S(''),[play,p]=S(0)
 const ref=useRef(),pt=useRef([300,200]),r=power/100,curve='cubic-bezier('+r+',0,'+(1-r)+',1.16)'
 E(()=>{let c=ref.current;if(!c)return;let ctx=c.getContext('2d'),frame,alive=true
 if(mode===7){c.width=800;c.height=460;let move=t=>{ctx.fillStyle='#121328';ctx.fillRect(0,0,800,460)
 for(let i=0;i<600;i++){let z=Math.cos(i*4+t*.0008),s=1+z*.5;ctx.fillStyle=i%2?color:other;ctx.beginPath();ctx.arc(pt.current[0]+Math.sin(i*8+t*.001)*(55+r*200)*s,pt.current[1]+Math.cos(i*19+t*.0005)*120*s,2*s,0,7);ctx.fill()}
 if(alive&&!matchMedia('(prefers-reduced-motion:reduce)').matches)frame=requestAnimationFrame(move)}
 move(0)}
 else if(mode===9){c.width=1080;c.height=2340;let g=ctx.createRadialGradient(360,620,10,500,1200,1800);g.addColorStop(0,other);g.addColorStop(.63,color);g.addColorStop(1,'#101028');ctx.fillStyle=g;ctx.fillRect(0,0,c.width,c.height);for(let i=0;i<60000*r;i++){ctx.fillStyle='#fff3';ctx.fillRect(Math.random()*1080,Math.random()*2340,2,2)}}
 else{let im=new Image();im.onload=()=>{if(!alive)return
 let width=mode===5?56:Math.min(2000,im.width,Math.round(2000*im.width/im.height)),height=Math.max(1,Math.round(width*im.height/im.width*(mode===5?.48:1))),b=mode===2?Math.ceil(width*r*.2):0;c.width=width+2*b;c.height=height+3*b;ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,b,b,width,height)
 if(mode===2){ctx.fillStyle='#222';ctx.font=Math.max(1,b*.6)+'px system-ui';ctx.textAlign='center';ctx.fillText(caption,c.width/2,c.height-b*.65,width)}
 if(mode===5){let bytes=ctx.getImageData(0,0,width,height).data,out='';for(let i=0;i<bytes.length;i+=4){out+='@#%*+:. '[Math.floor((bytes[i]+bytes[i+1]+bytes[i+2])/96)];if((i/4+1)%width===0)out+='\n'}write(out)}
 };im.src=uri}
 return()=>{alive=false;cancelAnimationFrame(frame)}},[mode,uri,r,color,other,caption])
 function download(){let a=document.createElement('a');a.download='YoungYang.'+format;a.href=ref.current.toDataURL('image/'+format,r);a.click()}
 return <section className="wrap yy extra studio"><h3>随身工具</h3><div className="line">{titles.map((t,n)=><button key={n} aria-pressed={mode===n} onClick={()=>n===6?openPage('pixelcraft'):set(n)}>{t}</button>)}</div>
 {mode!==8&&<div className="line"><input aria-label="强度" type="range" min="5" max="100" value={power} onChange={e=>change(+e.target.value)}/><small>{power}%</small>
 {[0,1,7,9].includes(mode)&&<><input type="color" value={color} onChange={e=>pick(e.target.value)}/><input type="color" value={other} onChange={e=>tint(e.target.value)}/></>}
 {mode>=2&&mode<=5&&<label className="chip">选照片<input type="file" hidden accept="image/*" onChange={e=>{if(e.target.files[0])load(URL.createObjectURL(e.target.files[0]))}}/></label>}</div>}
 {mode===0?<div className="glassdemo" style={{backgroundImage:'url('+assets.coast+')'}}><div style={{backdropFilter:'blur('+r*32+'px) saturate(160%)',borderRadius:r*80,background:color+'40',boxShadow:'inset 3px 3px 5px '+other}}>Young__Yang</div></div>:mode===1?<><div key={play} style={{height:40,width:40,background:color,borderRadius:'50%',animation:'roll 1.5s '+curve+' infinite alternate'}}/><button onClick={()=>{p(play+1);navigator.clipboard.writeText(curve);write(curve)}}>{text===curve?'已复制':'复制'} {curve}</button></>:mode===8?<><p>保存在此浏览器，按设备时间开启。清除网站数据后会丢失。</p>{letter?<div className="tile">{Date.now()>=letter.time?letter.body:'将在 '+new Date(letter.time).toLocaleString()+' 开启'}<button onClick={()=>{if(confirm('删除胶囊？')){delete localStorage.yyLetter;store(null)}}}>删除</button></div>:<form onSubmit={e=>{e.preventDefault();const obj={time:+new Date(delay),body:e.target.elements.letter.value};if(obj.time<=Date.now())return alert('请选择未来时间');localStorage.yyLetter=JSON.stringify(obj);store(obj)}}><input required type="datetime-local" value={delay} onChange={e=>date(e.target.value)}/><textarea required name="letter"/><button>封存</button></form>}</>:<>
 <canvas hidden={mode===5} style={{touchAction:mode===7?'none':'auto'}} ref={ref} onPointerMove={e=>{const b=e.currentTarget.getBoundingClientRect();pt.current=[800*(e.clientX-b.left)/b.width,460*(e.clientY-b.top)/b.height]}} onClick={e=>{if(mode===3){const c=ref.current;let rgb=c.getContext('2d').getImageData(e.nativeEvent.offsetX*c.width/c.clientWidth,e.nativeEvent.offsetY*c.height/c.clientHeight,1,1).data;pick('#'+Array.from(rgb.slice(0,3)).map(x=>x.toString(16).padStart(2,'0')).join(''))}}}/>
 {mode===2&&<input value={caption} onChange={e=>sign(e.target.value)}/>}
 {mode===5?<><pre>{text}</pre><button onClick={()=>navigator.clipboard.writeText(text)}>复制字符画</button></>:mode===3?<button style={{borderLeft:'30px solid '+color}} onClick={()=>navigator.clipboard.writeText(color)}>点图取色 · 复制 {color}</button>:<div className="line"><select value={format} onChange={e=>fmt(e.target.value)}><option>jpeg</option><option>webp</option><option>png</option></select><button onClick={download}>保存图片</button></div>}</>}
 </section>
}

