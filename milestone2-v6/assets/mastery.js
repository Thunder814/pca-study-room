(()=>{'use strict';
const $=id=>document.getElementById(id),$$=s=>[...document.querySelectorAll(s)];
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))||fallback;}catch{return fallback;}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}};
if($('mini-canvas')){
const pts=[[-2,-.8],[-1,-.6],[1,.6],[2,.8]];
const bestAngle=.5*Math.atan2(2*4.4/3,(10-2)/3)*180/Math.PI;
function drawMini(){
 const canvas=$('mini-canvas'),ctx=canvas.getContext('2d'),angle=Number($('mini-angle').value),r=angle*Math.PI/180,a=[Math.cos(r),Math.sin(r)];
 const scores=pts.map(p=>p[0]*a[0]+p[1]*a[1]),variance=scores.reduce((s,x)=>s+x*x,0)/3;
 window.masteryToy={angle,direction:a,scores,variance};
 const W=canvas.width,H=canvas.height,ox=W/2,oy=H/2,unit=Math.min(W/6.4,H/4.5),xy=p=>[ox+p[0]*unit,oy-p[1]*unit];
 ctx.clearRect(0,0,W,H);ctx.fillStyle='#fbfcff';ctx.fillRect(0,0,W,H);
 function line(p,q,color,width=1,dash=[]){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.moveTo(...xy(p));ctx.lineTo(...xy(q));ctx.stroke();ctx.setLineDash([]);}
 for(let x=-3;x<=3;x++)line([x,-2.1],[x,2.1],'#e5e9ef');
 for(let y=-2;y<=2;y++)line([-3.1,y],[3.1,y],'#e5e9ef');
 line([-3.1,0],[3.1,0],'#a0acba');line([0,-2.1],[0,2.1],'#a0acba');
 line(a.map(x=>-3.1*x),a.map(x=>3.1*x),'#b67a22',3);
 ctx.font='17px system-ui';ctx.fillStyle='#516076';ctx.fillText('x',W-25,oy-10);ctx.fillText('y',ox+12,25);
 pts.forEach((p,i)=>{
  const projection=a.map(x=>scores[i]*x);line(p,projection,'#73849a',2,[5,5]);
  ctx.fillStyle='#b67a22';ctx.beginPath();ctx.arc(...xy(projection),5,0,2*Math.PI);ctx.fill();
  ctx.fillStyle='#245678';ctx.beginPath();ctx.arc(...xy(p),7,0,2*Math.PI);ctx.fill();
  const [px,py]=xy(p);ctx.fillText(String.fromCharCode(65+i),px+10,py-12);
 });
 $('mini-result').textContent=`角度 ${angle.toFixed(2)}°；单位方向 (${a.map(x=>x.toFixed(4)).join(', ')})。A–D 得分：${scores.map(x=>x.toFixed(4)).join('，')}。投影样本方差 = ${variance.toFixed(6)}。蓝点是样本，金点是投影位置，虚线表示垂直投影。`;
}
$('mini-angle').addEventListener('input',drawMini);
$('mini-best').onclick=()=>{$('mini-angle').value=bestAngle;drawMini();};drawMini();
}

const stageKey='pca-continuation-stages-v1';let stages=read(stageKey,{});
function stageStatus(ok=true){const n=$$('[data-stage]').filter(x=>x.checked).length;$('study-status').textContent=`四阶段已完成 ${n} / 4。${ok?'记录保存在当前浏览器。':'此浏览器未允许保存，当前页面仍可使用。'}`;}
$$('[data-stage]').forEach(input=>{input.checked=!!stages[input.dataset.stage];input.onchange=()=>{stages[input.dataset.stage]=input.checked?new Date().toISOString():null;stageStatus(save(stageKey,stages));};});stageStatus();
const ratingKey='pca-continuation-viva-ratings-v1';let ratings=read(ratingKey,{});
function updateRatings(){
 $$('[data-rating-status]').forEach(el=>{const r=ratings[el.dataset.ratingStatus];el.textContent=r==='mastered'?'✓ 已稳过（自评）':r==='practise'?'↻ 需再练':'尚未自评';});
 $$('[data-rate]').forEach(b=>b.setAttribute('aria-pressed',String(ratings[b.dataset.q]===b.dataset.rate)));
 const vals=Array.from({length:16},(_,i)=>ratings[i+1]);
 $('viva-progress').textContent=`16 题中：已稳过（自评）${vals.filter(x=>x==='mastered').length} 题 · 需再练 ${vals.filter(x=>x==='practise').length} 题。标记仅保存在当前浏览器。`;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rate]');if(!b)return;ratings[b.dataset.q]=b.dataset.rate;const ok=save(ratingKey,ratings);updateRatings();if(!ok)$('viva-progress').textContent+=' 当前浏览器未允许持久保存。';});updateRatings();
let interval=null,examIds=[];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
$('viva-draw').onclick=()=>{
 clearInterval(interval);const all=Array.from({length:16},(_,i)=>i+1),practice=all.filter(i=>ratings[i]==='practise');
 const pool=$('prefer-practice').checked?[...shuffle(practice),...shuffle(all.filter(i=>!practice.includes(i)))]:shuffle(all);
 examIds=pool.slice(0,2);const container=$('viva-exam-questions');container.replaceChildren();
 const deadline=Date.now()+5000;window.masteryExam={ids:examIds,ready:false,deadline};
 examIds.forEach((id,index)=>{
  const original=$('vq-'+id),card=document.createElement('article');card.className='exam-card';
  const title=document.createElement('h3');title.textContent=`第 ${index+1} 题 · `;original.querySelector('summary').childNodes.forEach(node=>title.appendChild(node.cloneNode(true)));
  const button=document.createElement('button');button.textContent='先思考，再展开参考答案';button.disabled=true;button.className='reveal-answer';button.setAttribute('aria-expanded','false');
  const answer=original.querySelector('.viva-content').cloneNode(true);answer.hidden=true;answer.id='exam-answer-'+index;button.setAttribute('aria-controls',answer.id);
  button.onclick=()=>{answer.hidden=!answer.hidden;button.setAttribute('aria-expanded',String(!answer.hidden));button.textContent=answer.hidden?'展开参考答案':'收起参考答案';};
  card.append(title,button,answer);container.append(card);
 });updateRatings();
 function tick(){const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));$('viva-countdown').textContent=left?`还剩 ${left} 秒：先想清理由，暂不看答案。`:'可以开始回答。试着讲完后，再按需展开参考答案。';if(!left){clearInterval(interval);window.masteryExam.ready=true;$$('.reveal-answer').forEach(b=>{b.disabled=false;b.textContent='我已试答，展开参考答案';});}}
 tick();interval=setInterval(tick,100);
};
})();
