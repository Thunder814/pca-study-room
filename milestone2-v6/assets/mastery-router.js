(()=>{'use strict';
const $=id=>document.getElementById(id),$$=s=>[...document.querySelectorAll(s)],aliases={"start": "story", "v6-map": "story", "slide1": "story", "slide2": "starting-point", "data": "starting-point", "mean": "starting-point", "variance": "starting-point", "standardise": "starting-point", "doc-basics": "starting-point", "r-fit": "rescale", "results": "rescale", "doc-results": "rescale", "slide3": "rescale", "import": "rescale", "windows": "rescale", "audit": "standardised", "plots": "standardised", "slide4": "standardised", "signs": "standardised", "identity": "components", "choose-k": "components", "reconstruct": "components", "doc-reconstruction": "components", "slide5": "components", "outlier": "outlier-plan", "simulation-r": "outlier-plan", "doc-outlier": "outlier-plan", "slide6": "outlier-plan", "doc-theory": "backups", "backup-a": "backups", "backup-b": "backups", "eigen": "backups", "svd": "backups", "optimisation": "backups", "later-pcs": "backups", "projection": "backups", "scores": "backups", "covariance": "backups", "turn": "backups", "doc-projection": "backups", "rehearse": "rehearsal", "v6-viva": "viva", "practice": "viva", "limits": "backups"};
const chapters=$$('.chapter'),links=$$('nav a'),key='pca-room-milestone2-v6-continuation-v1';
let current=0,done=new Set();try{done=new Set(JSON.parse(localStorage.getItem(key)||'[]'));}catch{}
const valid=new Set(chapters.map(s=>s.id));done=new Set([...done].filter(id=>valid.has(id)));
function progress(){
 $('progress').value=done.size;$('progress-text').textContent=`${done.size} / ${chapters.length} 已完成`;
 links.forEach(a=>a.classList.toggle('done',done.has(a.hash.slice(1))));
 $('complete').textContent=done.has(chapters[current].id)?'✓ 已学会':'标记学会';$('complete').setAttribute('aria-pressed',String(done.has(chapters[current].id)));
}
function resources(){if(!$('resources-dialog').open)$('resources-dialog').showModal();}
function show(scroll=true){
 let hash=decodeURIComponent(location.hash.slice(1))||'story';
 if(['files','sources','resources-v6','updates'].includes(hash)){resources();hash=chapters[current].id;history.replaceState(null,'','#'+hash);}
 if(aliases[hash]){hash=aliases[hash];history.replaceState(null,'','#'+hash);}
 const target=$(hash),section=target?.closest('.chapter');
 current=Math.max(0,chapters.findIndex(s=>s.id===(section?.id||hash)));
 chapters.forEach((s,i)=>s.hidden=i!==current);
 links.forEach((a,i)=>{a.classList.toggle('active',i===current);if(i===current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 $('position').textContent=`${current+1} / ${chapters.length}`;$('prev').disabled=current===0;$('next').disabled=current===chapters.length-1;
 $('sidebar').classList.remove('open');$('menu').setAttribute('aria-expanded','false');progress();
 if(scroll){if(document.body.classList.contains('all')||section&&target!==section)target?.scrollIntoView();else window.scrollTo(0,0);}
 window.redrawCourse?.();
}
window.addEventListener('hashchange',()=>show());
$('prev').onclick=()=>{if(current)location.hash=chapters[current-1].id;};
$('next').onclick=()=>{if(current<chapters.length-1)location.hash=chapters[current+1].id;};
$('complete').onclick=()=>{const id=chapters[current].id;done.has(id)?done.delete(id):done.add(id);try{localStorage.setItem(key,JSON.stringify([...done]));}catch{}progress();};
$('menu').onclick=()=>{$('menu').setAttribute('aria-expanded',String($('sidebar').classList.toggle('open')));};
$('close-nav').onclick=()=>{$('sidebar').classList.remove('open');$('menu').setAttribute('aria-expanded','false');};
$('language').onchange=()=>document.body.classList.toggle('zh-only',$('language').value==='zh');
$('font').onclick=()=>{$('font').setAttribute('aria-pressed',String(document.body.classList.toggle('larger')));};
$('all').onclick=()=>{$('all').setAttribute('aria-pressed',String(document.body.classList.toggle('all')));show(false);};
$('search').oninput=()=>{const q=$('search').value.toLowerCase();links.forEach((a,i)=>a.hidden=!!q&&!chapters[i].textContent.toLowerCase().includes(q));};
$$('[data-open-resources]').forEach(b=>b.onclick=resources);
$('resources-close').onclick=()=>$('resources-dialog').close();
$('resources-dialog').onclick=e=>{if(e.target===$('resources-dialog'))$('resources-dialog').close();};
$$('.copy').forEach(b=>b.onclick=async()=>{const val=b.closest('.codebox').querySelector('code').textContent;let ok=false;try{await navigator.clipboard.writeText(val);ok=true;}catch{const t=document.createElement('textarea');t.value=val;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove();}b.textContent=ok?'已复制':'请选中代码复制';setTimeout(()=>b.textContent='复制代码',1800);});
$$('.figure img').forEach(im=>im.onclick=()=>{$('zoom-img').src=im.src;$('zoom-img').alt=im.alt;$('zoom-caption').textContent=im.alt;$('zoom').showModal();});
$('zoom-close').onclick=()=>$('zoom').close();$('zoom').onclick=e=>{if(e.target===$('zoom'))$('zoom').close();};
// Print includes all eight modules and the collapsed reference material.
let beforePrint=null;
function preparePrint(){if(beforePrint)return;beforePrint=$$('details').map(el=>[el,el.open]);beforePrint.forEach(([el])=>el.open=true);}
function restorePrint(){beforePrint?.forEach(([el,open])=>el.open=open);beforePrint=null;}
window.addEventListener('beforeprint',preparePrint);window.addEventListener('afterprint',restorePrint);
$('print').onclick=()=>{preparePrint();window.print();};
show(false);
})();
