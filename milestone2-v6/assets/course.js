(()=>{'use strict';
const $=id=>document.getElementById(id),data=window.COURSE_DATA;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const variance=a=>{const m=mean(a);return a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1);};
const fmt=(x,n=4)=>Math.abs(x)<5e-12?'0':x.toFixed(n);
const toy=[[-2,-1],[-1,-2],[1,2],[2,1]];
function eig2(S){const [a,b,d]=S,delta=Math.hypot(a-d,2*b),angle=.5*Math.atan2(2*b,a-d);return {values:[(a+d+delta)/2,(a+d-delta)/2],w:[Math.cos(angle),Math.sin(angle)],gap:delta};}
function cov2(points){const m=[mean(points.map(p=>p[0])),mean(points.map(p=>p[1]))],p=points.map(x=>[x[0]-m[0],x[1]-m[1]]),n=p.length-1;return {m,S:[p.reduce((s,x)=>s+x[0]**2,0)/n,p.reduce((s,x)=>s+x[0]*x[1],0)/n,p.reduce((s,x)=>s+x[1]**2,0)/n]};}
function axis(id,xmin,xmax,ymin,ymax,xlab,ylab,equal=false){
 const c=$(id);c.width=innerWidth<600?Math.max(300,innerWidth-70):800;c.height=innerWidth<600?350:460;const ctx=c.getContext('2d'),w=c.width,h=c.height,l=innerWidth<600?53:78,r=18,t=26,b=58,ww=w-l-r,hh=h-t-b;
 if(equal){const s=Math.max((xmax-xmin)/ww,(ymax-ymin)/hh),mx=(xmin+xmax)/2,my=(ymin+ymax)/2;xmin=mx-s*ww/2;xmax=mx+s*ww/2;ymin=my-s*hh/2;ymax=my+s*hh/2;}
 const px=x=>l+(x-xmin)/(xmax-xmin)*ww,py=y=>t+(ymax-y)/(ymax-ymin)*hh;
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#fffefa';ctx.fillRect(0,0,w,h);ctx.font=(innerWidth<600?'12':'15')+'px Arial';ctx.lineWidth=1;
 for(let i=0;i<=4;i++){const x=xmin+(xmax-xmin)*i/4,y=ymin+(ymax-ymin)*i/4;ctx.strokeStyle='#e6e3da';ctx.beginPath();ctx.moveTo(px(x),t);ctx.lineTo(px(x),h-b);ctx.moveTo(l,py(y));ctx.lineTo(w-r,py(y));ctx.stroke();ctx.fillStyle='#555e61';ctx.textAlign='center';ctx.fillText(fmt(x,xmax-xmin>50?0:1),px(x),h-b+24);ctx.textAlign='right';ctx.fillText(fmt(y,ymax-ymin>50?0:(ymax-ymin<=1?2:1)),l-10,py(y)+5);}
 ctx.strokeStyle='#9e9c91';ctx.strokeRect(l,t,ww,hh);ctx.fillStyle='#293335';ctx.textAlign='center';ctx.fillText(xlab,l+ww/2,h-12);ctx.save();ctx.translate(18,t+hh/2);ctx.rotate(-Math.PI/2);ctx.fillText(ylab,0,0);ctx.restore();
 const line=(a,b,col='#a78338',width=2,dash=[])=>{ctx.save();ctx.beginPath();ctx.rect(l,t,ww,hh);ctx.clip();ctx.strokeStyle=col;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(px(a[0]),py(a[1]));ctx.lineTo(px(b[0]),py(b[1]));ctx.stroke();ctx.restore();};
 const point=(a,col='#33474e',size=5,shape=1)=>{ctx.fillStyle=col;ctx.beginPath();const x=px(a[0]),y=py(a[1]);if(shape===2)ctx.rect(x-size,y-size,2*size,2*size);else if(shape===3){ctx.moveTo(x,y-size-1);ctx.lineTo(x-size-1,y+size);ctx.lineTo(x+size+1,y+size);ctx.closePath();}else ctx.arc(x,y,size,0,2*Math.PI);ctx.fill();};
 return {ctx,px,py,line,point};
}
const shares={raw_original:[99.8091230491897,.173591562470575],raw_rescaled:[90.9105641165664,5.13531888757321],std_original:[36.1988480999263,19.2074902570089],std_rescaled:[36.1988480999263,19.2074902570089]};
function drawFit(){const key=$('fit-choice').value,flip=$('flip-score').checked?-1:1,col=$('show-groups').checked,pts=data[key].map(x=>[flip*x[0],x[1]]),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);let xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys),dx=(xmax-xmin)*.08,dy=(ymax-ymin)*.12;const plot=axis('fit-canvas',xmin-dx,xmax+dx,ymin-dy,ymax+dy,`PC1 (${shares[key][0].toFixed(2)}%)`,`PC2 (${shares[key][1].toFixed(2)}%)`);pts.forEach((p,i)=>{const g=col?data.classes[i]:1;plot.point(p,col?['#222222','#b28a3e','#557d89'][g-1]:'#52696b',3.5,g);});$('fit-result').textContent=`178 瓶酒；PC1+PC2 = ${(shares[key][0]+shares[key][1]).toFixed(5)}%。${col?'● Cultivar 1；■ Cultivar 2；▲ Cultivar 3。':'隐藏品种标签，坐标没有改变。'}${flip<0?'PC1 已整体翻号。':''}`;}
['fit-choice','show-groups','flip-score'].forEach(id=>$(id).addEventListener('change',drawFit));drawFit();
function reconstruct(k){return data.scores.map(row=>data.names.map((_,j)=>{let s=0;for(let a=0;a<k;a++)s+=row[a]*data.V[j][a];return s;}));}
function drawK(){const k=+$('keep-k').value;let row=Math.max(1,Math.min(178,Math.trunc(Number($('wine-row').value)||1)));$('wine-row').value=row;const zh=reconstruct(k),total=data.eigen.reduce((s,x)=>s+x,0),cum=data.eigen.map((_,j)=>data.eigen.slice(0,j+1).reduce((s,x)=>s+x,0)/total),err=zh.reduce((s,r,i)=>s+r.reduce((a,x,j)=>a+(data.Z[i][j]-x)**2,0),0)/2301,plot=axis('k-canvas',1,13,0,1,'Number of components k','Proportion');
 for(let j=1;j<13;j++){plot.line([j,cum[j-1]],[j+1,cum[j]],'#567d78',2);plot.line([j,1-cum[j-1]],[j+1,1-cum[j]],'#b17e28',2);}for(let j=0;j<13;j++){plot.point([j+1,cum[j]],'#567d78',j+1===k?7:3);plot.point([j+1,1-cum[j]],'#b17e28',j+1===k?7:3);}
 $('k-result').innerHTML=`<p class="metric">k = ${k}：保留 ${(100*cum[k-1]).toFixed(2)}%；丢弃 ${(100*err).toFixed(2)}%</p><p>绿线：累计方差比例 / retained variance；金线：实际重构的相对平方误差 / reconstruction error。<br>直接重构算出的误差与 1−保留比例之差：${Math.abs(err-(1-cum[k-1])).toExponential(2)}。</p>`;
 $('reconstruction-table').innerHTML='<div class="table-wrap"><table><thead><tr><th>第 '+row+' 瓶 / Variable</th><th>原测量</th><th>重构测量</th><th>原 z</th><th>重构 z</th></tr></thead><tbody>'+data.names.map((n,j)=>`<tr><td>${n}</td><td>${fmt(data.X[row-1][j],3)}</td><td>${fmt(zh[row-1][j]*data.sd[j]+data.mean[j],3)}</td><td>${fmt(data.Z[row-1][j],3)}</td><td>${fmt(zh[row-1][j],3)}</td></tr>`).join('')+'</tbody></table></div>';
}
$('keep-k').addEventListener('input',drawK);$('wine-row').addEventListener('change',drawK);drawK();
const base=[[-3,0],[-2,1],[-2,-1],[0,.5],[0,-.5],[2,1],[2,-1],[3,0]],baseE=eig2(cov2(base).S);
function drawOut(){const d=+$('out-distance').value,phi=+$('out-angle').value*Math.PI/180,v=[d*Math.cos(phi),d*Math.sin(phi)],all=[...base,v],stats=cov2(all),e=eig2(stats.S),angle=Math.acos(Math.min(1,Math.abs(dot(baseE.w,e.w))))*180/Math.PI;const plot=axis('out-canvas',-4,19,-4,19,'x1','x2',true);plot.line([0,0],v,'#bba77c',1,[4,5]);base.forEach(x=>plot.point(x));plot.point(v,'#b44f36',7,3);plot.point(stats.m,'#785889',6,2);plot.line([-4,0],[19,0],'#7a9292',2,[5,5]);const len=13;plot.line(stats.m.map((x,j)=>x-len*e.w[j]),stats.m.map((x,j)=>x+len*e.w[j]),'#ae8427',3);$('out-result').innerHTML=`<p class="metric">d = ${d.toFixed(1)}，φ = ${(phi*180/Math.PI).toFixed(0)}°；PC1 偏转 θ = ${angle.toFixed(2)}°</p><p>新均值 = (${fmt(stats.m[0],3)}, ${fmt(stats.m[1],3)})；特征值 = ${e.values.map(x=>fmt(x,4)).join(', ')}；间距 = ${fmt(e.gap,4)}。<br>蓝点：固定主体；红三角：唯一新增点；紫方块：新均值；虚线：原 PC1；金线：重拟合 PC1。</p>${e.gap<.3?'<p class="status">两特征值较接近，主方向对扰动可能更敏感。若完全相等，PC1 不唯一。</p>':''}<p>教学演示 / Teaching simulation：本页采用只中心化 PCA，每次重新计算均值和协方差。</p>`;}
['out-distance','out-angle'].forEach(id=>$(id).addEventListener('input',drawOut));drawOut();
// Numeric helpers exposed for independent checks of the teaching widgets.
window.lessonMath={variance,cov2,eig2,reconstruct,toy,base};
window.redrawCourse=()=>{drawFit();drawK();drawOut();};
window.addEventListener('resize',()=>{drawFit();drawK();drawOut();});
// Keep search feedback visible and make reading-all anchor jumps meaningful.
const search=$('search'),nav=$('sidebar').querySelector('nav'),msg=document.createElement('p');msg.className='no-results';msg.hidden=true;msg.textContent='未找到相关章节 / No matching chapter';nav.after(msg);search.addEventListener('input',()=>{msg.hidden=[...nav.querySelectorAll('a')].some(a=>!a.hidden);});
window.addEventListener('hashchange',()=>{if(document.body.classList.contains('all')){const target=document.getElementById(location.hash.slice(1));if(target)target.scrollIntoView();}});
})();
