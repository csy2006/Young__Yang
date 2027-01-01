import {cards} from './src/cards.js'
import fs from 'node:fs'
import {works} from './src/works.js'
import {writings} from './src/notes.js'
import {repos} from './src/repos.js'
// Cloudflare 版构建：静态文件由 Workers Static Assets 直接托管 dist/，
// 这里只把歌单、专题编号、后台页面和默认内容拼进 Worker 入口 build/index.js。
const meta=JSON.parse(fs.readFileSync('meta.json','utf8'))
const defaults=[{id:'me',type:'个人资料',title:'Young__Yang',body:'写代码，听方大同，带着相机找咖啡。'},...works.map(w=>({...meta[w.repo],id:w.art,type:'作品',title:w.title[0],body:w.blurb[0],url:'https://github.com/csy2006/'+w.repo})),...repos.map((x,n)=>({...meta[x.id],...x,title:cards[n][1],body:cards[n][3],group:['','影像','城市','游戏','音乐','工具','实验'][cards[n][0]]})),...writings.map(([tag,title,a,b],n)=>({id:'note'+n,type:'手记',title:title[0],body:a[0]+'\n\n'+b[0]}))]
fs.mkdirSync('build',{recursive:true})
fs.writeFileSync('build/index.js','const playlist='+fs.readFileSync('playlist.json','utf8')+';const prints='+fs.readFileSync('src/prints.json','utf8')+',admin='+JSON.stringify(fs.readFileSync('admin.html','utf8').replace('<!-- curator -->',()=>fs.readFileSync('admin-gallery.html','utf8')))+',defaults='+JSON.stringify(defaults)+';\n'+fs.readFileSync('server.js','utf8'))
