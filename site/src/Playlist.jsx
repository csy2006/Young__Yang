import React,{useState,useMemo,useEffect,useRef} from 'react'
import NumberFlow from '@number-flow/react'
import {Play,ChevronLeft,ChevronRight,Download,Heart,Ellipsis,Search,ArrowDownWideNarrow,Shuffle,Disc3,ExternalLink,Link2,UserRound,Music2,X} from 'lucide-react'
import {AnimatePresence,motion} from 'motion/react'
import {Sheet,useLang,ext,spring} from './ui'
import {push} from './events'
import {Art} from './art'
import {AlbumWall,ArtistHeat} from './visual'
export {Art} from './art'
import './playlist.css'
const official='https://y.qq.com/n/ryqq_v2/'

const find=t=>'https://y.qq.com/n/ryqq/search?w='+encodeURIComponent(t)
const url=s=>s[4]?official+'songDetail/'+s[4]:find(s[0]+' '+s[1])
const duration=n=>n?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):''
const norm=s=>s.toLocaleLowerCase().normalize('NFKC').replace(/\s/g,'')
function Report({songs,history,mode,focus,limit,more}){
 useEffect(()=>{if(mode!==2)return;const rows=[...document.querySelectorAll('.albumrow')];const on=()=>{const y=innerHeight/3;let best=null,bd=1e9;for(const r of rows){const b=r.getBoundingClientRect(),d=Math.abs(b.top+b.height/2-y);if(d<bd){bd=d;best=r}}rows.forEach(r=>r.classList.toggle('albumfocus',r===best))};on();addEventListener('scroll',on,{passive:true,capture:true});return()=>removeEventListener('scroll',on,{capture:true})},[mode,limit])
 const {artists,albums,total}=useMemo(()=>{
 const a=new Map(),b=new Map();let total=0
 for(const s of songs){
 total+=s[3]
 for(const artist of s[1].split(' / ').filter(Boolean))a.set(artist,(a.get(artist)||0)+1)
 const k=s[5]||s[2]+'-'+s[1]
 if(!s[2])continue
 if(!b.has(k))b.set(k,{s,n:0})
 b.get(k).n++
 }
 return {artists:[...a].sort((a,b)=>b[1]-a[1]),albums:[...b.values()].sort((a,b)=>b.n-a.n),total}
 },[songs])
 if(mode===2)return <motion.div className="albumlist" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={spring}><h2 className="albumtitle">Album <small>{albums.length}</small></h2>{albums.slice(0,limit).map(({s,n},i)=><button key={s[5]||i} className="albumrow" style={{zIndex:1000-i}} onClick={()=>focus(s[2],s)}><span className="album3d"><span className="albumbox"><Art mid={s[5]}/><i className="side1">{s[2]}</i><i className="side2"/></span></span><span className="albummeta"><b>{s[2]}</b><small>{s[1]}</small><small>{n}首</small></span>{i===0&&<span className="albumplay"><Play size={20} fill="currentColor"/></span>}</button>)}{limit<albums.length&&<button className="qqmore" onClick={()=>more(limit+36)}>更多专辑</button>}</motion.div>
 return <motion.div className="report" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={spring}>
 <div>{[[artists.length,'位歌手'],[albums.length,'张专辑'],[Math.floor(total/3600),'小时曲长']].map(([v,t])=><span key={t}><NumberFlow value={v}/>{t}</span>)}</div>
 {history?.length>1&&<details><summary>收藏变化 · {history.at(-1)[1]-history.at(-2)[1]>=0?'+':''}{history.at(-1)[1]-history.at(-2)[1]} 首</summary>{history.slice().reverse().map(([d,v])=><p key={d}>{d}　{v} 首</p>)}</details>}
 <h3>收藏最多的歌手</h3>{artists.slice(0,10).map(([t,n],i)=><button key={t} onClick={()=>focus(t,null,true)}><span>{i+1}</span><b>{t}</b><motion.i initial={{scaleX:0}} animate={{scaleX:n/artists[0][1]}} transition={{duration:.52,delay:i*.035}}/>{n}</button>)}
 <AlbumWall songs={songs} onPick={s=>focus(s[2],s)}/><ArtistHeat songs={songs}/>
 </motion.div>
}
function poster(s){
 const c=document.createElement('canvas');c.width=960;c.height=1280
 const ctx=c.getContext('2d'),bg=ctx.createLinearGradient(0,0,900,1280)
 bg.addColorStop(0,'#234a4c');bg.addColorStop(1,'#101422');ctx.fillStyle=bg;ctx.fillRect(0,0,960,1280)
 ctx.textAlign='center'
 for(let r=290;r>78;r-=5){ctx.beginPath();ctx.arc(480,470,r,0,2*Math.PI);ctx.fillStyle=r%10?'#151618':'#222422';ctx.fill()}
 for(let r of [93,14]){ctx.beginPath();ctx.arc(480,470,r,0,2*Math.PI);ctx.fillStyle=r===93?'#c1eed6':'#121212';ctx.fill()}
 for(let [txt,size,y] of [['YOUNG__YANG    /    COLLECTION',26,100],[s[0],59,898],[s[1],36,976],[s[2],28,1044],[duration(s[3]),24,1180]]){ctx.fillStyle='#f3fff7';ctx.font='600 '+size+'px sans-serif';ctx.fillText(txt,480,y,850)}
 const a=document.createElement('a');a.download='Young__Yang-'+s[0]+'.png';a.href=c.toDataURL();a.click()
}
export default function Playlist(){
 const [mode,tab]=useState(0),[exact,choose]=useState(null)
 const [albumLimit,expand]=useState(36),albumOffset=useRef(0)
 const [ainfo,setAinfo]=useState(null),[amore,setAmore]=useState(false),[adesc,setAdesc]=useState(false)
 const album=Array.isArray(exact)?exact:null
 function change(n){tab(n);show(40);setQ('');choose(null)}
 const en=useLang(),[data,load]=useState(globalThis.qqOffline),[q,setQ]=useState(''),[sort,order]=useState(0),[selected,select]=useState(null),[limit,show]=useState(40),[retry,setRetry]=useState(0)
 const search=useRef(),end=useRef(),top=useRef()
 useEffect(()=>{if(globalThis.qqOffline)return;let alive=true
 const reload=()=>fetch('/playlist.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(alive)load(d)}).catch(()=>{if(alive)load(d=>d||null)})
 reload();const tick=()=>{if(!document.hidden&&location.pathname.includes('/music'))reload()}
 const timer=setInterval(tick,120000);document.addEventListener('visibilitychange',tick)
 return()=>{alive=false;clearInterval(timer);document.removeEventListener('visibilitychange',tick)}},[retry])
 const songs=data?.songs||[]
 const rows=useMemo(()=>{const needle=norm(q),list=songs.map((s,i)=>({s,i})).filter(({s})=>exact?exact.artist?s[1].split(' / ').includes(exact.artist):exact[5]?s[5]===exact[5]:s[2]===exact[2]&&s[1]===exact[1]:!needle||norm(s.slice(0,3).join(' ')).includes(needle))
 if(sort===1)list.reverse()
 if(sort>1){const collator=new Intl.Collator('zh-CN',{numeric:true});list.sort((a,b)=>collator.compare(a.s[sort-2],b.s[sort-2]))}
 return list},[songs,q,sort,exact])
 useEffect(()=>{if(!end.current)return;const io=new IntersectionObserver(entries=>{if(entries[0].isIntersecting)show(n=>n+50)},{rootMargin:'420px'});io.observe(end.current);return()=>io.disconnect()},[limit,rows])
 function filter(t){choose(null);setQ(t);show(40);select(null)}
 const orders=en?['Newest','Oldest','Song','Artist','Album']:['最近收藏','最早收藏','按歌名','按歌手','按专辑']
 function pick(){if(!rows.length)return;select(rows[Math.floor(Math.random()*rows.length)].s)}
 function step(n){if(rows.length)select(rows[(rows.findIndex(x=>x.s===selected||(x.s[4]&&x.s[4]===selected[4]))+rows.length+n)%rows.length].s)}
 function focus(t,s,artist){
 const panel=top.current?.closest('main')
 if(mode===2)albumOffset.current=panel.scrollTop
 else if(!album)albumOffset.current=0
 tab(0);filter(t);choose(artist?{artist:t}:s)
 requestAnimationFrame(()=>panel?.scrollTo({top:0,behavior:'instant'}))
 }
 useEffect(()=>{setAmore(false);setAinfo(null);if(album?.[5])fetch('/album-info.json?mid='+album[5]).then(r=>r.json()).then(setAinfo).catch(()=>{})},[album?.[5]])
 function backToAlbums(){
 const panel=top.current?.closest('main');change(2)
 requestAnimationFrame(()=>panel?.scrollTo({top:albumOffset.current,behavior:'instant'}))
 }
 return <div className="qqzone">
 {!data?data===null?<button className="btn secondary" onClick={()=>{load(undefined);setRetry(retry+1)}}>加载失败，点此重试</button>:<div aria-busy="true"/>:
 <motion.div key="songs" className="qqbody" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={spring}>
 {album&&<button className="albumBack" onClick={backToAlbums}><ChevronLeft size={18}/>{en?'Albums':'返回专辑墙'}</button>}
 <motion.div key={album?album[5]||album[2]:'favorites'} className="qqintro" initial={{opacity:.5,y:7}} animate={{opacity:1,y:0}} transition={spring}>
 {album?(amore&&ainfo?<div className="albumdetail"><button className="albumBack" onClick={()=>setAmore(false)}><ChevronLeft size={18}/>返回专辑</button><h3>更多专辑信息</h3><div className="adtop"><div className="adcover"><Art mid={album[5]} hero/><span className="advinyl"/></div><div className="admeta"><p>{album[1]}</p><h3>{album[2]}</h3></div></div><div className="admore"><div className="adgrid"><span>发行日期<b>{ainfo.publishDate||"—"}</b></span><span>唱片公司<b>{ainfo.company||"—"}</b></span><span>类型<b>{ainfo.type||ainfo.genre||"—"}</b></span><span>语种<b>{ainfo.language||"—"}</b></span></div>{ainfo.labels?.length>0&&<div className="adtags">{ainfo.labels.map(a=><span key={a}>{a}</span>)}</div>}{ainfo.recText&&<><h5>推荐理由</h5><p>{ainfo.recText}</p></>}<h5 className="adeschead">专辑简介<button onClick={()=>setAdesc(!adesc)}>{adesc?"收起":"展开"}</button></h5><p style={{whiteSpace:"pre-wrap"}}>{adesc?ainfo.desc:(ainfo.desc||"").slice(0,220)+"…"}</p></div></div>:<div className="albumdetail"><div className="adtop"><div className="adcover"><Art mid={album[5]} hero/><span className="advinyl"/></div><div className="admeta"><p>{album[1]}</p><h3>{album[2]}</h3>{ainfo?.publishDate&&<><strong>{ainfo.publishDate.slice(0,4)}</strong><small>发行时间 {ainfo.publishDate}</small></>}<small>{[ainfo?.genre,ainfo?.language,rows.length+'首'].filter(Boolean).join(' · ')}</small>{ainfo?.company&&<small>{ainfo.company}</small>}</div></div>{ainfo?.awards?.length>0&&<div className="adtags">{ainfo.awards.map(a=><span key={a}>{a}</span>)}</div>}{ainfo?.desc&&<p className="addesc">{amore?ainfo.desc:ainfo.desc.slice(0,180)}<button onClick={()=>setAmore(!amore)}>{amore?'收起':'更多'}</button></p>}<div className="adbtns"><button><Heart size={18}/>收藏</button><button onClick={()=>rows[0]&&select(rows[0].s)}><Play size={18}/>全部播放</button></div><small>{rows.length}首歌曲 · 可播{Math.round(rows.reduce((s,x)=>s+(x.s[3]||0),0)/60)}分钟</small></div>):<><div className="qqhero">{songs.slice(0,4).map((s,i)=><Art key={i} mid={s[5]} hero/>)}<Heart fill="white" color="white"/></div>
 <div><small>QQ 音乐</small><h3>{en?'My favorites':'我喜欢'}</h3><p>Young__Yang</p><small>{songs.length.toLocaleString('en-US')} {en?'tracks':'首'} · {data.date} {en?'synced':'同步'}</small></div></>}
 </motion.div>
 <div className="qqbar" ref={top}><div className="modes">{(en?['Songs','Albums','Stats']:['歌曲','专辑','报告']).map((t,i)=><button key={t} aria-pressed={mode===[0,2,1][i]} onClick={()=>change([0,2,1][i])}>{t}{mode===[0,2,1][i]&&<motion.i layoutId="music-line" transition={spring}/>}</button>)}</div>
 <button type="button" onClick={pick} disabled={!rows.length} aria-label="随机推荐"><Shuffle size={21}/></button>
 {mode===0&&<label><ArrowDownWideNarrow size={21}/><select value={sort} aria-label="排序" onChange={e=>{order(+e.target.value);show(40)}}>{orders.map((s,n)=><option key={s} value={n}>{s}</option>)}</select></label>}</div>
 {mode!==0?<Report limit={albumLimit} more={expand} mode={mode} songs={songs} history={data.history} focus={focus}/>:<>
 <div className="qqfind"><Search size={17}/><input type="search" ref={search} placeholder={en?'Search songs, artists, albums':'搜索歌名、歌手或专辑'} value={q} onChange={e=>filter(e.target.value)}/>{q&&<button aria-label="清空" onClick={()=>filter('')}><X size={16}/></button>}</div>
 <div className="qqtotal">{orders[sort]} · {rows.length} {en?'tracks':'首'}</div>
 <div className="qqlist">{rows.slice(0,limit).map(({s,i})=><div className="qqrow" key={i}>
 <a href={url(s)} {...ext} title={s[0]+' · '+s[1]}><Art mid={s[5]}/><span className="qqtext"><strong>{s[0]}</strong><small>{!s[4]&&<em>搜索</em>}{s[1]||'未知歌手'}{s[2]?' · '+s[2]:''}</small></span><time>{duration(s[3])}</time></a>
 <button aria-label={s[0]+' 更多'} onClick={()=>select(s)}><Ellipsis size={21}/></button></div>)}</div>
 {rows.length>limit?<button ref={end} className="qqmore" onClick={()=>show(limit+50)}>继续加载</button>:<button className="qqmore" onClick={()=>rows.length?top.current.scrollIntoView():filter('')}>{!rows.length?'没有匹配歌曲，清空搜索':'已显示全部 '+rows.length+' 首 · 回到顶部'}</button>}
 </>}
 </motion.div>}
 <AnimatePresence>{selected&&<Sheet key="track" title={selected[0]} dismiss={()=>select(null)}><div className="qqsheet"><div className="vinyl"><button aria-label="上一首" onClick={()=>step(-1)}><ChevronLeft/></button><motion.div key={selected.join()} drag="x" dragConstraints={{left:0,right:0}} onDragEnd={(e,g)=>{if(Math.abs(g.offset.x)>36)step(g.offset.x<0?1:-1)}} initial={{scale:.7,opacity:0}} animate={{scale:1,opacity:1}} transition={spring}><Art mid={selected[5]}/></motion.div><button aria-label="下一首" onClick={()=>step(1)}><ChevronRight/></button></div><div className="qqrow"><div><strong>{selected[0]}</strong><small>{selected[1]} · {duration(selected[3])}</small></div></div>

 {selected[1]&&<button onClick={()=>focus(selected[1].split(' / ')[0],null,true)}><UserRound/>查看这位歌手的收藏</button>}
 {selected[2]&&<button onClick={()=>focus(selected[2],selected)}><Disc3/>{selected[2]}</button>}
 <button onClick={async()=>{try{await navigator.clipboard.writeText(url(selected));select(null);push('toast','链接已复制')}catch{prompt('复制歌曲链接',url(selected))}}}><Link2/>复制链接</button>
 <button onClick={()=>poster(selected)}><Download/>保存歌曲海报</button><button onClick={pick}><Shuffle/>再推荐一首</button></div></Sheet>}</AnimatePresence>
 </div>
}
