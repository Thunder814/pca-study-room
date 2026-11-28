(()=>{'use strict';
const $=id=>document.getElementById(id),$$=s=>[...document.querySelectorAll(s)];
// Pointing cues share the final, unmodified slide image.
$$('.point-slide').forEach(b=>b.addEventListener('click',()=>{
 const n=b.dataset.slide,guide=$('guide-'+n),r=b.dataset.region.split(',').map(Number),overlay=guide.querySelector('.focus-region');
 overlay.hidden=false;['left','top','width','height'].forEach((k,i)=>overlay.style[k]=r[i]+'%');
 b.closest('.chapter').querySelectorAll('.mapping').forEach(x=>x.classList.remove('active'));b.closest('.mapping').classList.add('active');
 $('guide-status-'+n).textContent='当前指图 / Point here: '+b.closest('.mapping').querySelector('h3').textContent;
 guide.scrollIntoView({block:'center',behavior:'instant'});
}));
$$('.slide-guide img').forEach(im=>im.addEventListener('click',()=>{$('zoom-img').src=im.src;$('zoom-img').alt=im.alt;$('zoom-caption').textContent=im.alt;$('zoom').showModal();}));

const pts=[[-2,-.8],[-1,-.6],[1,.6],[2,.8]],M=window.lessonMath,ev=M.eig2(M.cov2(pts).S),a=ev.w.map(x=>ev.w[0]<0?-x:x),opt=Math.atan2(a[1],a[0])*180/Math.PI;
const f=(n,d=6)=>Math.abs(n)<5e-12?(0).toFixed(d):n.toFixed(d);
function docDraw(){
 const theta=+$('doc-angle').value,r=theta*Math.PI/180,w=[Math.cos(r),Math.sin(r)],scores=pts.map(x=>x[0]*w[0]+x[1]*w[1]),v=M.variance(scores),total=12;
 const residual=pts.map((x,i)=>x.map((xx,j)=>xx-scores[i]*w[j]));const sse=residual.flat().reduce((s,x)=>s+x*x,0);
 const cv=$('doc-canvas'),ctx=cv.getContext('2d'),cx=400,cy=230,scale=68,px=x=>cx+scale*x,py=y=>cy-scale*y;
 ctx.clearRect(0,0,800,460);ctx.fillStyle='#fffdf8';ctx.fillRect(0,0,800,460);ctx.lineWidth=1;ctx.strokeStyle='#d4d8d4';ctx.font='15px Arial';
 for(let t=-3;t<=3;t++){ctx.beginPath();ctx.moveTo(px(t),py(-2.7));ctx.lineTo(px(t),py(2.7));ctx.moveTo(px(-4.8),py(t));ctx.lineTo(px(4.8),py(t));ctx.stroke();ctx.fillStyle='#57635f';ctx.fillText(String(t),px(t)+4,py(0)+19);}
 function line(x,y,col,width=1,dash=[]){ctx.strokeStyle=col;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(px(x[0]),py(x[1]));ctx.lineTo(px(y[0]),py(y[1]));ctx.stroke();ctx.setLineDash([]);}
 line(w.map(x=>-3.3*x),w.map(x=>3.3*x),'#ac822d',3);
 pts.forEach((x,i)=>{const pr=w.map(z=>z*scores[i]);line(x,pr,'#9aaca6',1,[4,4]);[[x,'#294d5b'],[pr,'#ba852a']].forEach(([p,col])=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(px(p[0]),py(p[1]),6,0,2*Math.PI);ctx.fill();});ctx.fillStyle='#233a42';ctx.fillText('ABCD'[i],px(x[0])+10,py(x[1])-10);});
 $('doc-steps').innerHTML=`<p class="metric">θ=${f(theta,3)}° · a=(${f(w[0])}, ${f(w[1])})</p><div class="table-wrap"><table><thead><tr><th>酒 / Point</th><th>逐项相乘再相加 / Score</th><th>得分 t</th><th>t²</th></tr></thead><tbody>${pts.map((x,i)=>`<tr><td>${'ABCD'[i]}</td><td>${x[0]}×${f(w[0],4)} + ${x[1]}×${f(w[1],4)}</td><td>${f(scores[i])}</td><td>${f(scores[i]**2)}</td></tr>`).join('')}</tbody></table></div><p>得分均值为 0。投影样本方差 / score variance = Σt² ÷ 3 = <strong>${f(v)}</strong>。</p><p>总平方和 12 = 保留的 Σt² ${f(v*3)} + 垂直残差平方和 ${f(sse)}。相对平方误差 = ${f(sse/total)}。</p><p>固定数据的最大方差为 ${f(ev.values[0])}，在约 ${f(opt,4)}° 达到。The best direction maximises variance and minimises squared residuals.</p>`;
 window.v6Toy={theta,variance:v,sse,total,scores,optimalAngle:opt,eigenvalues:ev.values};
}
// Allow the analytic optimum rather than rounding it to a range-step grid.
$('doc-angle').step='any';$('doc-angle').addEventListener('input',docDraw);$('doc-optimal').onclick=()=>{$('doc-angle').value=opt;docDraw();};docDraw();

const prompts=[
 'Direction 1 · linear PCA · variable scales · retained components',
 '178 wines × 13 measurements · 99.98% vs 55.41% · different scales',
 'Proline ÷ 1,000 · PC1: Proline → Magnesium · variance ÷ 1,000,000 · c cancels · 3.44 × 10⁻¹⁴',
 'Top row changes · bottom row unchanged · cultivar symbols only · unsupervised',
 'Planned · fewer coordinates vs lost variation · same fitted Z · relative squared error = 1 − retained proportion · justify k',
 'Planned · fixed main data · one point on a fixed off-axis ray · separate d1/d2/d3 trials · re-centre · unit vectors · absolute dot product'
];
const scripts=$$('.speech[data-script]').slice(0,6).map(el=>el.textContent);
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
$('v6-random').onclick=()=>{const qs=[...$('v6-viva').querySelectorAll('details.question')];qs.forEach(q=>q.open=false);const target=qs[Math.floor(Math.random()*qs.length)];$('v6-random-result').textContent=target.querySelector('summary').textContent;target.style.outline='2px solid #ad8b42';setTimeout(()=>target.style.outline='',3000);};
})();
