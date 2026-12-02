'use strict';
const studioVisitorsBase=[.066,.089,.119,.138,.169,.193,.193,.181,.16,.13,.119,.108,.088,.07];
function studioChartSeries(key){
 const showMonths=studioMonthNames.slice(0,11);
 if(key==='demand'){
  const total=sum(selectBuildings(ui.utilityBuilding),b=>b.energy)/1000;
  const shape=[8.2,7.7,7.5,7.3,7.7,7.8,8.5,9.2,10.6,11.6,12.6,12.7,13.1,13.2,14,14.7,15.8,15,14.3,13.7,12.6,12,11.5,10.5,9.7];
  const weighted=shape.reduce((energy,value,i)=>energy+value*(i===0||i===shape.length-1?.5:1),0);
  const data=shape.map(value=>value/weighted*total);
  return {data,comparison:data.map(v=>v/.922),labels:Array.from({length:13},(_,i)=>String(i*2).padStart(2,'0')+':00'),digits:1,unit:'MW',flag:'max',minimum:Math.floor(Math.min(...data)*.72*10)/10};
 }
 if(key==='visitors'){
  const selected=selectBuildings(ui.accessBuilding);
  const count=sum(utilization.filter(row=>selected.some(b=>b.id===row.building)),row=>row.footfall);
  return {data:studioVisitorsBase.map(weight=>Math.round(count*weight/sum(studioVisitorsBase,x=>x)*(visitorPeriod==='prior'?.9:1))),
    labels:['08:00','10:00','12:00','14:00','16:00','18:00','20:00'],unit:'visitors',bars:true,minimum:0};
 }
 if(key==='income'){
  const share=studioIncomeShare(ui.financeBuilding);
  const range=[3.21,3.38,3.47,3.55,3.58,3.69,3.82,3.89,3.95,4.03,4.17,4.29].map(n=>n*share);
  const trendBudget=[3.19,3.31,3.36,3.46,3.5,3.57,3.65,3.76,3.84,3.92,4.04,4.13].map(n=>n*share);
  return {data:range,comparison:trendBudget,labels:studioMonthNames,unit:'EGP M',digits:1,bars:true,minimum:Math.floor(share*2.8*10)/10};
 }
 const buildingsSelected=selectBuildings(key==='portfolio'?'all':ui.tenantBuilding);
 const area=sum(buildingsSelected,b=>b.area);
 if(!area) return {data:[],labels:[],unit:'%'};
 const rate=sum(buildingsSelected,b=>b.occupied)/area*100;
 const offset=[-4,-3.5,-3.1,-2.65,-2.57,-2.32,-1.55,-1.4,-1.08,-.69,0,0];
 const times=key==='portfolio'?trendMonths:12;
 const labels=[studioMonthNames[11],...showMonths].slice(-times);
 return {data:offset.slice(-times).map(n=>rate+n),labels,unit:'%',digits:0,points:true,flag:key==='portfolio'?'all':'last',minimum:Math.floor((rate-6)/2)*2,maximum:Math.min(100,Math.ceil((rate+1)/2)*2)};
}
function studioDrawCharts(){
 document.querySelectorAll('[data-studio-chart]').forEach(canvas=>drawStudioChart(canvas,studioChartSeries(canvas.dataset.studioChart)));
}
function drawStudioChart(canvas,series){
 const setup=deviceContext(canvas);
 if(!setup) return;
 const {ctx,width,height}=setup,{data,comparison,labels,unit,bars,points,flag}=series;
 if(!data.length){
  canvas.setAttribute('aria-label','No sample data for this selection.');
  ctx.font='14px Arial';ctx.fillStyle='#c6d4d8';ctx.textAlign='center';ctx.fillText('No sample data for this selection.',width/2,height/2);
  return;
 }
 const rawMax=Math.max(...data,...(comparison||[]));
 const minimum=series.minimum??0;
 const max=series.maximum??(rawMax>0?rawMax+(rawMax-minimum)*.18:1);
 const grid=points?4:6,textSize=Math.max(10,Math.min(19,width*.019));
 const left=Math.max(35,textSize*3.2),right=width-10,top=textSize*2.3,bottom=height-textSize*2;
 const w=right-left,h=bottom-top;
 if(w<=0||h<=0) return;
 const x=(i,len=data.length)=>left+(bars?w*(i+.5)/len:w*i/(len-1));
 const xLabel=(i,len=labels.length)=>bars&&len===data.length?x(i,len):left+w*i/(len-1);
 const y=v=>bottom-h*(v-minimum)/(max-minimum);
 const txt=v=>v.toLocaleString('en-EG',{maximumFractionDigits:series.digits??0,minimumFractionDigits:series.digits??0})+(unit==='%'?'%':'');
 ctx.font=textSize+'px Arial';ctx.textBaseline='middle';ctx.lineWidth=1;
 for(let i=0;i<=grid;i++){
  const value=minimum+(max-minimum)*i/grid,row=y(value);
  ctx.strokeStyle='#627d844c';ctx.beginPath();ctx.moveTo(left,row);ctx.lineTo(right,row);ctx.stroke();
  ctx.fillStyle='#f3f9fa';ctx.textAlign='right';ctx.fillText(txt(value),left-8,row);
 }
 labels.forEach((label,i)=>{
  if(width<500&&labels.length>8&&i%2&&i!==labels.length-1) return;
  const col=xLabel(i);
  if(!bars){ctx.strokeStyle='#3d596440';ctx.beginPath();ctx.moveTo(col,top);ctx.lineTo(col,bottom);ctx.stroke();}
  ctx.fillStyle='#eef9fa';ctx.textAlign=i===0?'left':i===labels.length-1?'right':'center';ctx.fillText(label,col,bottom+textSize*1.27);
 });
 ctx.strokeStyle='#acb8bfab';ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(left,bottom);ctx.lineTo(right,bottom);ctx.stroke();
 if(unit&&unit!=='%'){ctx.fillStyle='#e7f3f5';ctx.textAlign='left';ctx.fillText(unit,7,textSize);}
 const gradient=ctx.createLinearGradient(0,top,0,bottom);gradient.addColorStop(0,'#0ce1dcb0');gradient.addColorStop(1,'#0ae8e022');
 if(bars){
  const widthBar=w/data.length*.66;
  data.forEach((n,i)=>{
   const xpos=x(i)-widthBar/2, ypos=y(n);
   const fill=ctx.createLinearGradient(0,ypos,0,bottom);fill.addColorStop(0,'#36f5e7');fill.addColorStop(1,'#10b5ae28');
   ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(xpos,ypos,widthBar,Math.max(1,bottom-ypos),[2,2,0,0]);ctx.fill();
  });
 }else{
  ctx.beginPath();ctx.moveTo(x(0),bottom);data.forEach((n,i)=>ctx.lineTo(x(i),y(n)));ctx.lineTo(x(data.length-1),bottom);ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
 }
 const line=(marks,color)=>{
  ctx.strokeStyle=color;ctx.lineWidth=Math.max(1.4,textSize*.18);ctx.beginPath();marks.forEach((n,i)=>i?ctx.lineTo(x(i),y(n)):ctx.moveTo(x(i),y(n)));ctx.stroke();
 };
 if(comparison) line(comparison,bars?'#effcff':'#81949c');
 if(!bars) line(data,'#43fbf2');
 if(points||bars&&comparison){
  const marks=points?data:comparison;
  marks.forEach((n,i)=>{ctx.beginPath();ctx.arc(x(i),y(n),textSize*.25,0,Math.PI*2);ctx.fillStyle='#a7fff9';ctx.fill();});
 }
 if(flag){
  const indices=flag==='all'?data.map((_,i)=>i):[flag==='max'?data.indexOf(Math.max(...data)):data.length-1];
  indices.forEach(i=>{
   const px=x(i),py=y(data[i]);
   if(flag==='max'){
    ctx.setLineDash([4,4]);ctx.strokeStyle='#d3fffdab';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px,bottom);ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();ctx.arc(px,py,textSize*.32,0,Math.PI*2);ctx.fillStyle='#42f9ef';ctx.fill();
   }
   ctx.font='bold '+textSize+'px Arial';ctx.textAlign=i===data.length-1&&flag==='last'?'right':'center';ctx.fillStyle='#fff';ctx.fillText(txt(data[i])+(flag==='max'?' '+unit:''),px,Math.max(textSize,py-textSize*1.15));
  });
 }
 const mode=canvas.dataset.studioChart==='income'?'Operating income demo, with forecast values. ':'';
 const suffix=unit==='%'?'':' '+unit;
 canvas.setAttribute('aria-label',mode+'Low '+txt(Math.min(...data))+suffix+', high '+txt(Math.max(...data))+suffix+'.');
 const tip=canvas.nextElementSibling;
 canvas.onpointermove=event=>{
  const i=Math.max(0,Math.min(data.length-1,Math.round((event.offsetX-left)/w*(data.length-1))));
  tip.textContent=txt(data[i])+(unit==='%'?'':' '+unit);tip.hidden=false;
 };
 canvas.onpointerleave=()=>tip.hidden=true;
}