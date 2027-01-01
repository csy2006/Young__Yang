import {readFileSync, writeFileSync} from 'node:fs'
const read=(path,encoding='utf-8')=>readFileSync('dist/'+path,encoding)
const art=Object.fromEntries(['avatar','coast','record','mascot','pixel','coffee2','prism','moon','day','night'].map(name=>[name,'data:image/webp;base64,'+read('img/'+name+'.webp','base64')]))
for(const {id} of (await import('./src/repos.js')).repos)art[id]='data:image/webp;base64,'+read('covers/'+id+'.webp','base64')
const prints={}
for(const {id} of JSON.parse(readFileSync("src/prints.json","utf8")))for(const suffix of ['','-t'])prints[id+suffix]='data:image/webp;base64,'+readFileSync('../work/show/'+id+suffix+'.webp','base64')
let html=read('index.html').replace('<base href="/">','').replace(/<link rel="(apple-touch-icon|manifest)"[^>]+>/g,'')
const script=read(html.match(/src="\.\/(assets\/[^"]+\.js)"/)[1])
const css=read(html.match(/href="\.\/(assets\/[^"]+\.css)"/)[1])
html=html.replace(/<script type="module".*?<\/script>/,'').replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+css+'</style>')
.replace(/<link rel="preload"[^>]+>/,'').replace('./yy.svg','data:image/svg+xml;base64,'+read('yy.svg','base64'))
.replace('</body>',()=>'<script>window.offlineFrames='+readFileSync('src/prints.json','utf8')+';window.printFiles='+JSON.stringify(prints)+';window.qqOffline='+readFileSync('playlist.json','utf8').replaceAll('<','\\u003c')+';window.embeddedArt='+JSON.stringify(art)+'</script><script type="module">'+script.replaceAll('</script','<\\/script')+'</script></body>')
writeFileSync('../YoungYang.html',html)
console.log('Offline HTML',html.length)
