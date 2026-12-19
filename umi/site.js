'use strict'
const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s)
const menu=$('#menu'), hamburger=$('#hamb'), modal=$('#finder'), input=$('#keywords'), result=$('#results')
function closeMenu(){menu.classList.remove('open');hamburger.setAttribute('aria-expanded','false')}
hamburger.onclick=()=>hamburger.setAttribute('aria-expanded',menu.classList.toggle('open'))
document.addEventListener('click',e=>{if(!e.target.closest('.bar'))closeMenu()})
$('#mode').onclick=()=>{
 const root=document.documentElement
 root.dataset.color=root.dataset.color==='dark'?'light':'dark'
 try{localStorage.setItem('umi-color',root.dataset.color)}catch{}
}
let library
function render(){
 if(!library)return
 const term=input.value.trim().toLowerCase(), words=term.split(/\s+/)
 result.replaceChildren()
 const hits=library.filter(p=>words.every(w=>p.index.includes(w))).sort((a,b)=>Number(b.title.toLowerCase().includes(term))-Number(a.title.toLowerCase().includes(term)))
 $('#finder p').textContent=term?hits.length?'找到 '+hits.length+' 条结果':'没有匹配的内容，试试「助手」或「编程」。':'作品与近期文章'
 for(const p of term?hits:hits.slice(0,8)){
   const link=document.createElement('a'),sub=document.createElement('span')
   link.href=p.url;link.textContent=p.title
   const pos=Math.max(0,p.body.toLowerCase().indexOf(words[0])-18)
   sub.textContent=(pos?'…':'')+p.body.slice(pos,pos+65)+(p.body.length>pos+65?'…':'')
   link.append(sub);result.append(link)
 }
 result.scrollTop=0
}
async function search(){
 closeMenu();modal.showModal();input.focus();input.select()
 if(!library){
  $('#finder p').textContent='正在读取站内索引…'
  try{
    library=await (await fetch('/umi/search.json')).json()
    library.forEach(p=>p.index=[p.title,p.body,...p.tags].join(' ').toLowerCase())
  }catch{library=null;$('#finder p').textContent='索引暂时无法读取，请刷新或前往文章归档。';return}
 }
 render()
}
all('#search,[data-search]').forEach(t=>t.onclick=search)
input.oninput=render
input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();result.querySelector('a')?.click()}}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')closeMenu()
 if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key==='/'&&!$('dialog[open]')&&!e.target.matches('input,textarea,[contenteditable]')){e.preventDefault();search()}
})
all('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}))
const zoom=$('#zoom')
zoom.querySelector('button').onclick=()=>zoom.close()
all('.enlarge,.prose img').forEach(img=>{
 if(img.closest('a'))return
 img.tabIndex=0;img.setAttribute('role','button');img.title='查看大图'
 img.onclick=()=>{const big=zoom.querySelector('img');big.alt=img.alt;big.src=img.src;zoom.showModal()}
 img.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();img.click()}}
})
async function copy(btn,value){
 const text=btn.innerHTML
 try{await navigator.clipboard.writeText(value);btn.textContent='已复制'}catch{window.prompt('请手动复制',value)}
 setTimeout(()=>btn.innerHTML=text,1600)
}
if($('#share'))$('#share').onclick=e=>copy(e.currentTarget,location.href)
all('.highlight').forEach(el=>{
 const code=el.querySelector('.code pre,pre code')||el.querySelector('td.code')||el.querySelector('pre')
 if(!code)return
 const btn=document.createElement('button');btn.className='copy';btn.textContent='复制代码';el.prepend(btn)
 btn.onclick=()=>copy(btn,code.innerText)
})
const up=$('#up'), progress=$('#read-progress')
function scrollUI(){
 up.hidden=scrollY<620
 if(progress)progress.style.width=Math.min(100,100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%'
}
up.onclick=()=>window.scrollTo(0,0)
window.addEventListener('scroll',scrollUI,{passive:true});scrollUI()
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(()=>{})

