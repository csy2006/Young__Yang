import React,{useState} from 'react'
import {createPortal} from 'react-dom'
import {Search,Plus,Heart,TrendingUp,Settings,Wallet,ChevronLeft} from 'lucide-react'
import './youshu.css'
import {openPage} from './routes'
const items=[
['荣耀平板9',1499,1129,1.32,'服役中','电子终端'],['MacBook Neo',157.75,78,2.02,'已卖出','电子终端'],['小米金沙江磁吸充电宝',216.9,122,1.77,'服役中','未分类'],['剃须刀',12.88,135,.09,'服役中','未分类'],['腾龙18-300',194.96,9,21.66,'已卖出','Photograph'],['大疆Air3',254.98,9,28.33,'已卖出','Photograph'],['富士一次性胶片相机',99.75,167,.59,'服役中','Photograph'],['OPPO Pencil3 Pro',277.1,51,5.43,'已卖出','电子终端'],['OPPO Pad Mini',288.19,43,6.7,'已卖出','电子终端'],['铭匠AF 50mm F1.8',1,7,.14,'已卖出','Photograph'],['Ultanzi补光灯',79.15,1055,.07,'服役中','Photograph'],['OPPO Enco R3',60,529,.11,'服役中','电子终端'],['OPPO Find N2',252,120,2.1,'已卖出','电子终端'],['佳能SX220HS',120,656,.18,'已卖出','Photograph'],['Sony 55-210mm F3.5-6.3',250,705,.35,'已卖出','Photograph'],['卡西欧G-SHOCK GA110-SL',1390,4234,.32,'服役中','穿戴设备'],['云腾696三脚架',98.9,709,.13,'服役中','Photograph'],['佳能70D+腾龙18-200',301,167,1.8,'已卖出','Photograph'],['Xiaomi 1S口袋照片打印机',228.06,264,.86,'已卖出','Photograph'],['纽曼移动硬盘X2',215.82,535,.4,'服役中','电子终端'],['七工匠55mm F1.4 II',515,1240,.41,'服役中','Photograph'],['OPPO Find X8',808,257,3.14,'已卖出','电子终端'],['DJI Mini4 Pro',295,56,5.26,'已卖出','Photograph'],['索尼A6000',1250,920,1.35,'已卖出','Photograph'],['RICOHFLEX MODEL VII',353.7,354,.99,'服役中','Photograph'],['神牛TT520III',186.2,571,.32,'服役中','Photograph'],['QCY T17',37,1651,.02,'已退役','电子终端'],['小米Air2 SE',89,1204,.07,'已退役','电子终端'],['小米移动电源',111,1324,.08,'服役中','未分类'],['iPad 2017',999,2629,.37,'已退役','电子终端'],['Sony PZ 16-50',258,1251,.2,'服役中','Photograph'],['Sony ZVE-10',758,239,3.17,'已卖出','Photograph'],['OPPO Enco X3',472,321,1.47,'服役中','电子终端'],['小米手环9 Pro',248,492,.5,'服役中','穿戴设备'],['机械革命极光X 2025',5759.2,535,10.76,'服役中','电子终端'],['Redmi Pad SE',524,653,.8,'已卖出','电子终端'],['Redmi Note 10 Pro',850,1251,.67,'已卖出','电子终端'],['iPhone 14 Pro',3100,316,9.81,'服役中','电子终端']]
const cats=['全部','电子终端','穿戴设备','Photograph','未分类']
const stats={'全部':['38/38','22370.54','113.57'],'电子终端':['8/15','12067.02','24.65'],'穿戴设备':['2/2','1638.00','0.83'],'Photograph':['7/17','1590.70','2.75'],'未分类':['2/4','229.78','1.87']}
const wishes=[['AirPods Pro',608],['iPad Mini 7',3100],['OPPO Find X9s Pro',3988],['SONY A6700',6500],['腾龙18-300 E',2000]]
export default function Youshu(){
 const [detail,setDetail]=useState(null),[edit,setEdit]=useState(false),[data,setData]=useState(()=>{try{return JSON.parse(localStorage.getItem('yy-youshu'))||items}catch{return items}})
 const [tab,setTab]=useState(0),[cat,setCat]=useState('全部'),[st,setSt]=useState('全部'),[sort,setSort]=useState(''),[dark,setDark]=useState(false),[multi,setMulti]=useState(false),[sel,setSel]=useState([]),[sheet,setSheet]=useState('')
 let list=data.filter(x=>(cat==='全部'||x[5]===cat)&&(st==='全部'||x[4]===st))
 if(sort==='日均成本')list=[...list].sort((a,b)=>b[3]-a[3])
 if(sort==='物品价值')list=[...list].sort((a,b)=>b[1]-a[1])
 if(sort==='服役时长')list=[...list].sort((a,b)=>b[2]-a[2])
 const serving=data.filter(x=>x[4]==='服役中').sort((a,b)=>b[3]-a[3])
 return createPortal(<div className={'youshu'+(dark?' ysdark':'')}>
  {tab===0&&<><header><button onClick={()=>openPage('today')} aria-label="返回片段">‹ 返回</button><h2>有数</h2><Search/></header>
  <div className="ysblack"><small>资产总览 {stats[cat][0]}</small><strong>¥{stats[cat][1]}</strong><span>总资产 · 日均成本 ¥{stats[cat][2]}</span><div className="ysbar"><i style={{width:'50%'}}/><i style={{width:'8%',background:'#f5c542'}}/><i style={{width:'42%',background:'#999'}}/></div><small>服役中19 · 已退役3 · 已卖出16</small></div>
  <div className="yschips">{cats.map(c=><button key={c} className={cat===c?'on':''} onClick={()=>setCat(c)}>{c}</button>)}</div>
  <div className="yschips">{['全部','服役中','已退役','已卖出'].map(c=><button key={c} className={st===c?'on':''} onClick={()=>setSt(c)}>{c}</button>)}<button onClick={()=>setSheet('sort')}>排序</button><button onClick={()=>setSheet('filter')}>筛选</button><button onClick={()=>setMulti(!multi)}>{multi?'关闭多选':'多选'}</button></div>
  {multi&&<p>已选:{sel.length} <button onClick={()=>setSel(list.map(x=>x[0]))}>全选</button> 分享 删除 分类 标签 更多</p>}
  <div className="ysgrid">{list.map(x=><article key={x[0]} onClick={()=>multi?setSel(sel.includes(x[0])?sel.filter(s=>s!==x[0]):[...sel,x[0]]):setDetail(x)}><span className={'ysdot '+x[4]}/><small>{x[4]}</small><div className="ystile">{x[0][0]}</div><b>{x[0]}</b><small>¥{x[1].toFixed(2)} | {x[2]}天</small><strong>¥{x[3].toFixed(2)}<small>/天</small></strong>{x[0]==='MacBook Neo'&&<em>目标已达成</em>}</article>)}</div></>}
  {tab===1&&<><header><h2>心愿</h2></header><div className="ysblack"><small>心愿总值</small><strong>¥16196.00</strong><span>心愿数量 5</span></div>{wishes.map(w=><div className="ysrow" key={w[0]}><span className="ystile">{w[0][0]}</span><b>{w[0]}</b><strong>¥{w[1].toFixed(2)}</strong></div>)}</>}
  {tab===2&&<><header><h2>趋势 <small>洞悉</small></h2></header><div className="yschips">{['全部','本月','近7天','近30天','近90天'].map(c=><button key={c}>{c}</button>)}</div>
  <section className="yscard"><h3>智能发现</h3><p>最高日均成本 机械革命极光X 2025</p><p>最低日均成本 Ultanzi补光灯</p><p>持有最久 卡西欧G-SHOCK GA110-SL</p><p>保值率最高 佳能SX220HS</p></section>
  <section className="yscard"><h3>日均排行</h3><p>总日均 ¥30.11/天 · 平均日均 ¥1.58/天</p>{serving.slice(0,5).map(x=><div className="ysrow" key={x[0]}><b>{x[0]}</b><span>¥{x[3].toFixed(2)}/天</span></div>)}<button onClick={()=>setSheet('rank')}>查看全部</button></section>
  <section className="yscard"><h3>目标进度总览 ¥0.00</h3><h3>资产类型分布</h3><p>总价值 ¥42647.02</p><p>电子终端 52.69% ¥22469.87</p><p>Photograph 34.72% ¥14806.36</p><p>穿戴设备 3.84% ¥1638.00</p><p>未分类 8.75% ¥3732.78</p></section>
  <section className="yscard"><h3>持有时长</h3><p>平均683天 · 最长4234天</p><p>少于1个月3件 · 1-3个月4件 · 3-6个月5件 · 6个月-1年6件 · 1-3年11件 · 大于3年9件</p></section>
  <section className="yscard"><h3>资产保值率</h3><p>买入¥25996.51 卖出¥20276.48 平均78% 总盈亏-¥5720.03</p><p>🥇佳能SX220HS 120% 🥈铭匠AF 50mm 100% 🥉MacBook Neo 96%</p></section></>}
  {tab===3&&<><header><h2>设置</h2></header><div className="yspro">有数PRO 让资产心中有数</div>
  {[['数据与安全',['分类','标签','数据云同步','图库','备份与恢复','密码保护','高级']],['数值与单位',['货币单位 CNY ¥','服役时长单位 天','小数点设置 保留2位','使用千位分隔符']],['显示与外观',['主题模式','应用图标','首页风格 默认','视图模式']],['通用设置',['触感','语言']],['反馈与支持',['微信客服','微信用户群','我要提意见','分享应用']]].map(([g,rows])=><section className="yscard" key={g}><h3>{g}</h3>{rows.map(r=><button className="ysrow" key={r} onClick={()=>r==='主题模式'?setDark(!dark):setSheet(r)}><span>{r}</span><span>›</span></button>)}</section>)}</>}
  {sheet&&<div className="yssheet" onClick={()=>setSheet('')}><div onClick={e=>e.stopPropagation()}><h3>{sheet==='sort'?'排序':sheet==='filter'?'筛选标签':sheet==='rank'?'全部参与排行':sheet}</h3>
  {sheet==='sort'&&['拖拽排序','添加时间','购买时间','服役时长','物品价值','日均成本','物品状态','正序','倒序'].map(s=><button className="ysrow" key={s} onClick={()=>{setSort(s);setSheet('')}}>{s}</button>)}
  {sheet==='filter'&&<p>暂无标签</p>}
  {sheet==='rank'&&serving.map(x=><div className="ysrow" key={x[0]}><b>{x[0]}</b><span>¥{x[3].toFixed(2)}/天</span></div>)}
  {!['sort','filter','rank'].includes(sheet)&&<p>{sheet}功能已就绪</p>}
  <button onClick={()=>setSheet('')}>关闭</button></div></div>}
  {detail&&<div className="ysdetail"><div className="ysdtop"><button onClick={()=>setDetail(null)}>✕</button><button onClick={()=>setEdit(!edit)}>✎</button></div><div className="ystile big">{detail[0][0]}</div><h2>{detail[0]}</h2><strong className="ysdaily">¥{detail[3].toFixed(2)}/天</strong><p>总价：¥{detail[1].toFixed(2)} | 已服役{detail[2]}天</p>
<section className="yscard"><h3>日均成本</h3><svg viewBox="0 0 320 140" className="yschart"><path d={(()=>{let p='M0,130';for(let i=1;i<=20;i++){const d=Math.max(1,detail[2]*i/20),v=detail[1]/d,y=130-Math.min(120,Math.log10(v+1)*45);p+=' L'+(i*16)+','+y}return p})()} fill="none" stroke="#35c759" strokeWidth="3"/></svg><small>0 · 10 · 100 · 1k · 1w　今天</small></section>
<section className="yscard"><div className="ysrow"><span>价格</span><b>¥{detail[1].toFixed(2)}</b></div><div className="ysrow"><span>类别</span><b>{detail[5]}</b></div><div className="ysrow"><span>购买日期</span><b>{new Date(Date.now()-detail[2]*864e5).toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'})}</b></div><div className="ysrow"><span>状态</span><b>{detail[4]}</b></div></section>
{edit&&<div className="ysdetail ysed"><div className="ysdtop"><button onClick={()=>setEdit(false)}>✕</button><h3>编辑资产</h3><button className="yssave" onClick={()=>{const name=document.getElementById('ysname').value,price=+document.getElementById('ysprice').value,catv=document.getElementById('yscat').value;const nd=detail[0]==='新物品'?[[name,price,1,price,'服役中',catv],...data]:data.map(x=>x[0]===detail[0]?[name,price,x[2],price/x[2],x[4],catv]:x);setData(nd);localStorage.setItem('yy-youshu',JSON.stringify(nd));setDetail(nd.find(x=>x[0]===name));setEdit(false)}}>✓</button></div>
<div className="ystile big">{detail[0][0]}</div><button className="yschipbtn">更换图标</button>
<section className="yscard"><label>名称<input id="ysname" defaultValue={detail[0]==='新物品'?'':detail[0]}/></label><label>价格<input id="ysprice" type="number" defaultValue={detail[1]}/></label><div className="ysseg"><button className="on">资产</button><button>心愿</button></div></section>
<section className="yscard"><label>购买日期<input type="date" defaultValue={new Date(Date.now()-detail[2]*864e5).toISOString().slice(0,10)}/></label><label>类别<select id="yscat" defaultValue={detail[5]}>{cats.slice(1).map(c=><option key={c}>{c}</option>)}</select></label><div className="ysrow"><span>标签</span><span>›</span></div></section>
<section className="yscard"><h4>成本计算规则</h4><div className="ysseg"><button className="on">按天</button><button>按次</button><button>自定义</button></div></section>
<section className="yscard"><h4>目标日均</h4><div className="ysseg"><button className="on">不设定</button><button>按价格</button><button>按日期</button><button>自定义</button></div><label>目标日均金额<input type="number" placeholder="¥"/></label></section>
<section className="yscard">{['收益记录','市场价','附加项'].map(r=><div className="ysrow" key={r}><span>{r}</span><b>+</b></div>)}</section>
<section className="yscard">{['置顶','不计入总资产','不计入日均'].map(r=><label className="ysrow" key={r}><span>{r}</span><input type="checkbox"/></label>)}</section>
<section className="yscard">{['已退役','卖出的'].map(r=><label className="ysrow" key={r}><span>{r}</span><input type="checkbox" defaultChecked={detail[4]===r||(r==='卖出的'&&detail[4]==='已卖出')}/></label>)}</section>
<section className="yscard"><label>备注<textarea placeholder="添加备注"/></label></section></div>}
<button className="ysdel" onClick={()=>{if(confirm('确定删除 '+detail[0]+'？')){const nd=data.filter(x=>x!==detail&&x[0]!==detail[0]);setData(nd);localStorage.setItem('yy-youshu',JSON.stringify(nd));setDetail(null)}}}>删除</button></div>}
<nav className="ysnav"><div className="yspill">{[[Wallet,'有数'],[Heart,'心愿'],[TrendingUp,'趋势'],[Settings,'设置']].map(([Icon,n],i)=><button key={n} className={tab===i?'on':''} onClick={()=>setTab(i)}><Icon size={22}/>{n}</button> )}</div><button className="ysplus" onClick={()=>{setDetail(['新物品',0,1,0,'服役中','电子终端']);setEdit(true)}}><Plus/></button></nav>
 </div>,document.body)
}