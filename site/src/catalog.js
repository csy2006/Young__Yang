import {repos} from './repos'
import {works} from './works'
import {stories,refresh} from './routes'
import {data,rows} from './cms'
export const groups=['全部','影像','城市','游戏','音乐','工具','实验']
export const english=['All','Image','City','Game','Music','Tools','Lab']
import {cards} from './cards'
export function setup(){
 works.forEach((w,n)=>{const x=rows('作品').find(x=>x.id===w.art);w.group=Math.max(0,groups.indexOf(x?.group))||[1,2,1,3][n];if(x?.group)w.kind=[groups[w.group],english[w.group]]})
 for(const x of data?rows('作品'):repos){
 if(works.some(w=>w.art===x.id))continue
 const j=repos.findIndex(t=>t.id===x.id)
 const [g,cn,en,desc,label,dark,light,icon,live]=cards[j]||[6,x.title,x.title,x.body,x.title.slice(0,6),'304065','c3eeff','Flask']
 const group=Math.max(0,groups.indexOf(x.group))||g
 const title=(x.title===x.id||x.title===cn)?[cn,en]:[x.title,x.title],body=x.body==='GitHub · csy2006'?desc:x.body
 const kind=[groups[group],english[group]]
 const slug='p-'+x.id.toLowerCase().replace(/[^a-z0-9-]/g,'-')
 stories.push(slug)
 works.push({art:x.id,group,title,kind,repo:x.id,tags:[kind[0],...({'-Nakamori-Akina':['React','Music'],'Calculator1.0':['C','Stack'],'Calculator2.0':['C','Parser'],ewokos:['Kernel','Edge AI'],'Image-denise':['Denoise','Lab'],'In-Memory-of-Khalil-Fong':['React','Music'],'In-Memory-of-Khalil-Fong-Responsive-Optimization':['Responsive'],lightcraft:['Rust','Photo'],'Student-Score-Controll-System':['C','JSON'],test:['Bilateral Filter'],'Time--Letter--YXL':['Web'],'youngyang-lab':['Lab'],YXL:['Photo','Batch']}[x.id]||[])],blurb:[body,body],custom:true,source:!live,paint:{label,dark,light,icon},url:x.url})
 }
 refresh()
}
