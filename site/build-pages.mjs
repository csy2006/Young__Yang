import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const root=readFileSync('dist/index.html','utf8')
const pages={'gallery':'光，经过这里','life/places':'足迹','life':'我的日常','life/music':'唱片架','life/photo':'摄影练习册','life/notes':'手记','work':'全部作品','lab':'像素实验室','about':'关于我','work/pixelcraft':'PixelCraft 拼豆工坊','work/coffee-map':'汕头咖啡地图','work/prismden':'PrismDen 棱镜降噪','work/ashen-moon':'烬月 · 镇山门'}
for(const [path,title] of Object.entries(pages)){
 const dir='dist/'+path
 mkdirSync(dir,{recursive:true})
 const html=root.replace(/<title>.*?<\/title>/,'<title>'+title+' · Young__Yang</title>').replace(/<meta property="og:title" content="[^"]*">/,'<meta property="og:title" content="'+title+' · Young__Yang">').replace(/<meta name="twitter:title" content="[^"]*">/,'<meta name="twitter:title" content="'+title+' · Young__Yang">').replace('<meta property="og:url" content="https://youngyang.youngyang-csy.workers.dev/">','<meta property="og:url" content="https://youngyang.youngyang-csy.workers.dev/'+path+'/">').replace('<link rel="preload" as="image" href="./img/mascot.webp">','')
 writeFileSync(dir+'/index.html',html)
}
