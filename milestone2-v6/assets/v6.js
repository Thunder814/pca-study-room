(()=>{'use strict';
const $=id=>document.getElementById(id),$$=s=>[...document.querySelectorAll(s)];
// Pointing cues share the final, unmodified slide image.
$$('.point-slide').forEach(b=>b.addEventListener('click',()=>{
 const n=b.dataset.slide,guide=$('guide-'+n),r=b.dataset.region.split(',').map(Number),overlay=guide.querySelector('.focus-region');
 overlay.hidden=false;['left','top','width','height'].forEach((k,i)=>overlay.style[k]=r[i]+'%');
 b.closest('.slide-lesson').querySelectorAll('.mapping').forEach(x=>x.classList.remove('active'));b.closest('.mapping').classList.add('active');
 $('guide-status-'+n).textContent='当前指图 / Point here: '+b.closest('.mapping').querySelector('h3').textContent;
 guide.scrollIntoView({block:'center',behavior:'instant'});
}));
$$('.slide-guide img').forEach(im=>im.addEventListener('click',()=>{$('zoom-img').src=im.src;$('zoom-img').alt=im.alt;$('zoom-caption').textContent=im.alt;$('zoom').showModal();}));

const prompts=[
 'Direction 1 · linear PCA · variable scales · retained components',
 '178 wines × 13 measurements · 99.98% vs 55.41% · different scales',
 'Proline ÷ 1,000 · PC1: Proline → Magnesium · variance ÷ 1,000,000 · c cancels · 3.44 × 10⁻¹⁴',
 'Top row changes · bottom row unchanged · cultivar symbols only · unsupervised',
 'Planned · fewer coordinates vs lost variation · same fitted Z · relative squared error = 1 − retained proportion · justify k',
 'Planned · fixed main data · one point on a fixed off-axis ray · separate d1/d2/d3 trials · re-centre · unit vectors · absolute dot product'
];
const scripts=$$('.speech[data-script]').sort((a,b)=>Number(a.dataset.script)-Number(b.dataset.script)).slice(0,6).map(el=>el.textContent);
for(let n=1;n<=6;n++){const o=document.createElement('option');o.value=n-1;o.textContent='Slide '+n;$('rehearsal-slide').append(o);}
function showScript(){let n=+$('rehearsal-slide').value;$('rehearsal-text').textContent=$('prompt-only').checked?prompts[n]:scripts[n];}
$('rehearsal-slide').onchange=showScript;$('prompt-only').onchange=showScript;showScript();
const storageKey='pca-v6-rehearsal-times';let records=Array.from({length:6},()=>({times:['','',''],note:''}));
try{const saved=JSON.parse(localStorage.getItem(storageKey)||'null');if(Array.isArray(saved)&&saved.length===6)records=saved;}catch{}
const tb=$('timing-table').querySelector('tbody');
records.forEach((row,i)=>{let tr=document.createElement('tr');tr.innerHTML=`<th>Slide ${i+1}</th>`;row.times.forEach((v,j)=>{const td=document.createElement('td'),input=document.createElement('input');input.type='number';input.min=0;input.step=1;input.value=v;input.setAttribute('aria-label',`Slide ${i+1}, run ${j+1}, seconds`);input.dataset.row=i;input.dataset.run=j;input.oninput=()=>{records[i].times[j]=input.value===''?'':Math.max(0,Number(input.value)||0);saveRecords();};td.append(input);tr.append(td);});const td=document.createElement('td'),input=document.createElement('input');input.className='timing-note';input.value=row.note;input.setAttribute('aria-label','Slide '+(i+1)+' notes');input.oninput=()=>{records[i].note=input.value;saveRecords();};td.append(input);tr.append(td);tb.append(tr);});
function clock(s){const n=Math.floor(s);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
function totals(){for(let j=0;j<3;j++){$('total-'+j).textContent=clock(records.reduce((s,r)=>s+(Number(r.times[j])||0),0));}}
function saveRecords(){totals();try{localStorage.setItem(storageKey,JSON.stringify(records));$('timing-save').textContent='已保存到当前浏览器 / Saved locally';}catch{$('timing-save').textContent='浏览器存储不可用，请导出记录 / Export to keep your record';}}
totals();
let start=null,elapsed=0,lapAt=0;
const now=()=>elapsed+(start===null?0:(performance.now()-start)/1000);
function timerUI(){$('v6-timer').textContent=clock(now());}
$('v6-timer-toggle').onclick=()=>{if(start===null){start=performance.now();$('v6-timer-toggle').textContent='暂停 / Pause';}else{elapsed=now();start=null;$('v6-timer-toggle').textContent='继续 / Resume';}timerUI();};
$('v6-timer-reset').onclick=()=>{elapsed=0;start=null;lapAt=0;$('rehearsal-slide').value=0;$('v6-timer-toggle').textContent='开始 / Start';$('v6-timer-status').textContent='本次秒表已清零；已保存的三遍记录保留。';showScript();timerUI();};
$('v6-lap').onclick=()=>{const n=+$('rehearsal-slide').value,j=+$('timing-run').value,t=now(),secs=Math.round(t-lapAt);lapAt=t;records[n].times[j]=secs;document.querySelector(`#timing-table input[data-row="${n}"][data-run="${j}"]`).value=secs;saveRecords();$('v6-timer-status').textContent=`Slide ${n+1} 已记入第 ${j+1} 遍：${secs} 秒。`;if(n<5){$('rehearsal-slide').value=n+1;showScript();}else{elapsed=t;start=null;$('v6-timer-toggle').textContent='继续 / Resume';$('v6-timer-status').textContent+=' 六页结束，请检查合计与卡壳处。';}timerUI();};
setInterval(timerUI,250);
$('timing-export').onclick=()=>{const cell=x=>'"'+String(x).replaceAll('"','""')+'"',csv='\uFEFF'+[['Slide','Run 1 seconds','Run 2 seconds','Run 3 seconds','Notes'],...records.map((r,i)=>[i+1,...r.times,r.note])].map(r=>r.map(cell).join(',')).join('\r\n'),url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='PCA-v6-rehearsal.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
if($('v6-random'))$('v6-random').onclick=()=>{const qs=[...$('v6-viva').querySelectorAll('details.question')];qs.forEach(q=>q.open=false);const target=qs[Math.floor(Math.random()*qs.length)];$('v6-random-result').textContent=target.querySelector('summary').textContent;target.style.outline='2px solid #ad8b42';setTimeout(()=>target.style.outline='',3000);};
})();
