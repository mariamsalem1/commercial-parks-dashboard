'use strict';
function portfolioPage(buildingDirectory=false){
 const b=buildById[ui.building],occupancy=parkOccupancy();
 const rankers={
  work:(a,b)=>openCount(b.id)-openCount(a.id),
  occupancy:(a,b)=>(occupiedRate(b)??-1)-(occupiedRate(a)??-1),
  efficiency:(a,b)=>(a.area?a.energy/a.area:Infinity)-(b.area?b.energy/b.area:Infinity)
 };
 const rows=buildings.slice().sort(rankers[ui.rank]).map(building=>{
  const occupancy=occupiedRate(building);
  return ['<span class="building-cell">'+buildingImg(building,true)+buildingLink(building.id)+'</span>',
    badge(buildingStatus(building)),numeric(occupancy===null?'—':pct(occupancy)),
    numeric(num(building.energy)+' kWh'),numeric(building.area?(building.energy/building.area).toFixed(2):'—'),
    numeric('<button class="text-button" aria-label="View '+building.name+' work orders" data-to-work="'+building.id+'">'+openCount(building.id)+'</button>')];
 });
 const choices=[['work','Open work orders'],['occupancy','Occupancy'],['efficiency','Energy efficiency']];
 return (buildingDirectory?pageTitle('Buildings','Explore the site map and compare all six buildings.'):'<header class="page-title"><div><h2>Portfolio performance</h2><p>Detailed metrics across all six buildings.</p></div><span class="demo-note">Simulated data</span></header>')+
 '<div class="metrics">'+metric('Portfolio occupancy',pct(occupancy),'',num(sum(buildings,item=>item.occupied))+' m² leased','users')+
 metric('Electricity today',num(sum(buildings,item=>item.energy)/1000),'MWh','All 6 buildings · sample day','bolt','blue')+
 metric('Active critical alerts',criticalCount(),'','Facilities and security','bell','alert')+
 metric('Monthly NOI',compact(monthlyNoi('2026-11'))+'M','EGP','November forecast','money')+'</div>'+
 '<div class="stack"><div class="split"><section class="panel map-panel">'+panelHead('Interactive site map','Select a building to see its status and key readings.')+
 '<div class="map"><canvas id="site-map" aria-hidden="true"></canvas><div class="compass" aria-hidden="true">N</div>'+
 buildings.map(building=>{const status=buildingStatus(building);return '<button type="button" class="map-node '+slug(status)+'" style="left:'+building.x+'%;top:'+building.y+'%" data-map="'+building.id+'" aria-label="'+building.name+', '+status+'" aria-pressed="'+(b===building)+'"><i></i>'+building.short+'</button>';}).join('')+
 '</div><div class="legend"><span><i class="normal"></i>Normal</span><span><i class="maintenance"></i>Maintenance</span><span><i class="critical"></i>Critical</span><span class="map-note">Schematic · not to scale</span></div></section>'+
 '<section class="panel site-building" aria-label="Selected building"><div class="site-photo">'+buildingImg(b)+badge(buildingStatus(b))+'</div><div class="site-details"><div><h2>'+b.name+'</h2><p class="muted">'+b.kind+' · '+b.zone+'</p></div>'+
 '<div class="site-grid"><div><span class="muted">Occupancy</span><strong>'+(b.area?pct(occupiedRate(b)):'—')+'</strong></div><div><span class="muted">Open work orders</span><strong>'+openCount(b.id)+'</strong></div><div><span class="muted">Electricity today</span><strong>'+num(b.energy)+' kWh</strong></div><div><span class="muted">Water today</span><strong>'+num(b.water)+' m³</strong></div></div>'+button('View building details','data-building="'+b.id+'"','primary')+'</div></section></div>'+
 '<section class="panel pad">'+panelHead('Building comparison','Energy intensity is today’s electricity per square metre of leasable space.',field('rank','Rank buildings by',choices,ui.rank))+
 table(['Building','Status','Occupancy','Electricity today','kWh/m²','Open work orders'],rows)+'</section></div>';
}
function drawMap(){
 const canvas=document.getElementById('site-map');
 if(!canvas) return;
 const setup=deviceContext(canvas);
 if(!setup) return;
 const {ctx,width,height}=setup;
 ctx.scale(width/1000,height/600);
 ctx.fillStyle='#1a373e';ctx.fillRect(0,0,1000,600);
 const box=(x,y,w,h,r,color)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill();};
 box(45,47,910,510,29,'#36545a');
 box(58,60,884,484,26,'#27464a');
 box(399,99,204,385,29,'#214c4d');
 const road=(path,wide,color,dash=[])=>{
  ctx.beginPath();path.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=wide;ctx.strokeStyle=color;ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
 };
 const loop=[[78,400],[78,280],[78,90],[920,90],[920,521],[79,521],[78,400]];
 road(loop,29,'#375a64');road(loop,21,'#173440');road(loop,1.5,'#53767e',[10,15]);
 road([[72,265],[392,265]],17,'#355963');road([[606,265],[926,265]],17,'#355963');
 road([[72,385],[392,385]],17,'#355963');road([[606,385],[926,385]],17,'#355963');
 road([[500,95],[500,514]],12,'#4d746e');
 road([[411,280],[498,325],[585,280]],8,'#4d746e');
 road([[411,410],[498,360],[585,410]],8,'#4d746e');
 const pond=ctx.createLinearGradient(422,320,547,373);pond.addColorStop(0,'#3c8590');pond.addColorStop(1,'#55adb1');
 ctx.beginPath();ctx.ellipse(502,343,38,63,.34,0,Math.PI*2);ctx.fillStyle=pond;ctx.fill();
 for(let i=0;i<72;i++){
  const x=108+(i*161)%784,y=103+(i*91)%400;
  if(Math.abs(x-500)<47||buildings.some(b=>Math.abs(x-b.x*10)<131&&Math.abs(y-b.y*6)<59)) continue;
  const radius=5+i%6;
  ctx.beginPath();ctx.arc(x+3,y+3,radius,0,Math.PI*2);ctx.fillStyle='#0d292a75';ctx.fill();
  ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle=['#315f5c','#47796e','#3a7168'][i%3];ctx.fill();
 }
 const colors={Normal:['#5ca991','#2c6459'],Maintenance:['#ce9d55','#6b5436'],Critical:['#d28278','#794952']};
 buildings.forEach(b=>{
  const x=b.x*10,y=b.y*6, [edge,fill]=colors[buildingStatus(b)];
  const w=b.id==='B04'?220:178,h=b.id==='B05'?75:82;
  box(x-w/2+10,y-h/2+12,w,h,10,'#35504634');
  box(x-w/2,y-h/2,w,h,10,edge);
  box(x-w/2+5,y-h/2+5,w-10,h-11,6,fill);
  for(let i=1;i<7;i++) box(x-w/2+i*w/7-4,y+h/2-13,8,4,1,edge);
 });
}
const utilities={energy:{label:'Electricity',daily:'kWh',instant:'kW',icon:'bolt',capacity:.0605},
 water:{label:'Water',daily:'m³',instant:'m³/h',icon:'water',capacity:.064},
 hvac:{label:'HVAC electricity',daily:'kWh',instant:'kW',icon:'tool',capacity:.026}};
const utilityOptions=[['energy','Electricity'],['water','Water'],['hvac','HVAC']];
const rangeOptions=[['live','Live demo'],['24h','24h'],['7d','7d'],['30d','30d']];
const dayShape=[.31,.29,.27,.26,.28,.33,.39,.51,.57,.68,.73,.74,.81,.83,.79,.9,.84,.78,.78,.65,.61,.52,.49,.37];
let simulationTick=0;
const liveDemand=total=>total*utilities.energy.capacity*(.93+.035*Math.sin(simulationTick*.7));
function utilitySeries(){
 const chosen=selectBuildings(ui.utilityBuilding),metric=utilities[ui.utility],total=sum(chosen,b=>b[ui.utility]);
 const range=ui.utilityRange, live=range==='live', hourly=range==='24h';
 const count=live?15:hourly?24:range==='7d'?7:30;
 const unit=live||hourly?metric.instant:metric.daily;
 const values=Array.from({length:count},(_,i)=>{
   if(live){
    const baseline=ui.utility==='energy'?liveDemand(total):total*metric.capacity*.84;
    return baseline*(.88+.09*i/(count-1)+.033*Math.sin((i+simulationTick)*1.2));
   }
   if(hourly) return total*dayShape[i]/sum(dayShape,x=>x);
   return total*(.88+.17*Math.sin(i*1.25)+.12*Math.cos(i*.74));
 });
 const labels=live?['14 min ago','10 min','7 min','3 min','Now']:hourly?['00:00','06:00','12:00','18:00','23:00']:range==='7d'?['12 Nov','14 Nov','15 Nov','17 Nov','18 Nov']:['20 Oct','27 Oct','3 Nov','11 Nov','18 Nov'];
 return {values,labels,unit};
}
function graph(key,small=false){
 return '<figure class="chart-wrap'+(small?' small':'')+'"><canvas data-chart="'+key+'" role="img" aria-label="Loading chart"></canvas><figcaption hidden></figcaption></figure>';
}
function energyPage(){
 const chosen=selectBuildings(ui.utilityBuilding);
 const whole=ui.utilityBuilding==='all',scope=whole?'Across all buildings':buildingName(ui.utilityBuilding);
 const solar=sum(chosen,b=>b.solar),total=sum(chosen,b=>b.energy),carbon=(total-solar)*.47/1000;
 const waste=sum(chosen,b=>[86,72,64,102,39,13][buildings.indexOf(b)]);
 const diverted=sum(chosen,b=>[57,42,44,66,20,6][buildings.indexOf(b)]);
 const chart=utilitySeries();
 return pageTitle('Energy & utilities','Track consumption, tariff demand, and sustainability performance.')+
 '<div class="metrics">'+metric('Electricity',num(total),'kWh','Sample day · '+scope,'bolt')+
 metric('Water',num(sum(chosen,b=>b.water)),'m³','Sample day · '+scope,'water','blue')+
 metric('HVAC electricity',num(sum(chosen,b=>b.hvac)),'kWh','Included in electricity total','tool')+
 metric('Solar generation',num(solar),'kWh',pct(solar/total*100)+' of electricity use','leaf')+'</div>'+
 '<div class="stack"><div class="split"><section class="panel pad">'+panelHead('Consumption breakdown',scope+' · '+chart.unit,buildingField('utilityBuilding','Utility building',ui.utilityBuilding))+
 '<div class="fields">'+segments('utility','Utility type',utilityOptions,ui.utility)+segments('utilityRange','Utility time range',rangeOptions,ui.utilityRange)+'</div>'+graph('consumption')+'</section>'+
 '<section class="panel pad">'+panelHead('Peak demand tracking','Park-wide · sample demand threshold')+graph('peak',true)+
 '<div class="chart-key muted"><span><i class="line-swatch"></i>Demand</span><span><i class="line-swatch threshold"></i>2,900 kW threshold</span></div><div class="notice" id="peak-alert"></div></section></div>'+
 '<div class="split equal"><section class="panel pad">'+panelHead('Usage by building','Sample day · demand at each property is metered separately.')+
 table(['Building','Electricity','Water','HVAC'],chosen.map(b=>[buildingLink(b.id),numeric(num(b.energy)+' kWh'),numeric(num(b.water)+' m³'),numeric(num(b.hvac)+' kWh')]))+
 '</section><section class="panel pad">'+panelHead('Sustainability &amp; ESG',scope+' · sample day')+
 '<div class="meter-list"><div class="item"><div><strong>Grid electricity emissions</strong><p class="muted">Estimated at 0.47 kg CO₂e per grid kWh</p></div><strong>'+num(carbon)+' t CO₂e</strong></div>'+
 '<div class="item"><div><strong>Solar offset</strong><p class="muted">'+num(solar)+' kWh generated on site</p></div><strong>'+pct(solar/total*100)+'</strong></div>'+
 '<div class="item"><div><strong>Waste diverted</strong><p class="muted">'+num(diverted)+' kg diverted of '+num(waste)+' kg total</p></div><strong>'+pct(diverted/waste*100)+'</strong></div></div></section></div></div>';
}
function drawGraphs(){
 document.querySelectorAll('[data-chart]').forEach(canvas=>{
  const peak=canvas.dataset.chart==='peak';
  const total=sum(buildings,b=>b.energy);
  const typical=[1740,1895,2020,2165,2185,2470,2570,2665,2595,2808,2710,2880,2773];
  const series=peak?{values:[...typical,liveDemand(total)],labels:['08:30','08:50','09:10','09:30','Now'],unit:'kW'}:utilitySeries();
  drawGraph(canvas,series,peak?2900:null);
  if(peak){
   const current=series.values.at(-1),ratio=current/2900*100,near=ratio>=85;
   const alert=document.getElementById('peak-alert');
   alert.classList.toggle('good',!near);
   alert.innerHTML=icon(near?'bell':'bolt')+'<p><strong>'+num(current)+' kW · '+pct(ratio)+'</strong><br>'+(ratio>=100?'Tariff threshold exceeded.':near?'Approaching the tariff threshold.':'Below the demand warning level.')+'</p>';
  }
 });
}
function drawGraph(canvas,{values,labels,unit},threshold){
 const setup=deviceContext(canvas);
 if(!setup) return;
 const {ctx,width,height}=setup, max=Math.max(...values,threshold||0);
 const stepScale=10**Math.floor(Math.log10(max/4));
 const maximum=Math.ceil(max/(3.7*stepScale))*stepScale*4;
 const left=49,right=width-10,top=13,bottom=height-27;
 if(right<=left) return;
 const px=i=>left+(right-left)*i/(values.length-1),py=n=>bottom-(bottom-top)*n/maximum;
 ctx.font='12px Segoe UI, sans-serif';ctx.textBaseline='middle';ctx.lineWidth=1;
 for(let step=0;step<=4;step++){
  const value=maximum*step/4,y=py(value);
  ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.strokeStyle='#2f4d58';ctx.stroke();
  ctx.fillStyle='#b7ced4';ctx.textAlign='right';ctx.fillText(num(value),left-6,y);
 }
 labels.forEach((label,i)=>{
  ctx.fillStyle='#b7ced4';ctx.textAlign=i===0?'left':i===labels.length-1?'right':'center';
  ctx.fillText(label,left+(right-left)*i/(labels.length-1),height-11);
 });
 const gradient=ctx.createLinearGradient(0,top,0,bottom);gradient.addColorStop(0,'#41b4b753');gradient.addColorStop(1,'#41b4b704');
 ctx.beginPath();ctx.moveTo(left,bottom);values.forEach((n,i)=>ctx.lineTo(px(i),py(n)));ctx.lineTo(right,bottom);ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
 ctx.beginPath();values.forEach((n,i)=>i?ctx.lineTo(px(i),py(n)):ctx.moveTo(px(i),py(n)));ctx.strokeStyle='#58ede8';ctx.lineWidth=2.3;ctx.lineJoin='round';ctx.stroke();
 if(threshold){
  ctx.beginPath();ctx.moveTo(left,py(threshold));ctx.lineTo(right,py(threshold));ctx.setLineDash([5,4]);ctx.strokeStyle='#f1ae6a';ctx.lineWidth=1.5;ctx.stroke();ctx.setLineDash([]);
 }
 const tip=canvas.nextElementSibling;
 canvas.setAttribute('aria-label',(threshold?'Park peak demand. Threshold '+threshold+' kW. ':'Consumption trend. ')+'Minimum '+num(Math.min(...values))+' '+unit+', maximum '+num(Math.max(...values))+' '+unit+', latest '+num(values.at(-1))+' '+unit+'.');
 canvas.onpointermove=event=>{
  const i=Math.max(0,Math.min(values.length-1,Math.round((event.offsetX-left)/(right-left)*(values.length-1))));
  tip.textContent=num(values[i])+' '+unit;tip.hidden=false;
 };
 canvas.onpointerleave=()=>tip.hidden=true;
}