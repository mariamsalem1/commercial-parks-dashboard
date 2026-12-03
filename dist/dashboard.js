'use strict';
const variance=value=>value===0?'EGP 0':(value>0?'+':'−')+money(Math.abs(value));
function financialsPage(){
 const rows=financeRows(ui.period,ui.financeBuilding,ui.financeCategory);
 const budget=sum(rows,row=>row.budget),actual=sum(rows,row=>row.actual);
 const delta=actual-budget,scope=ui.financeBuilding==='all'?'All buildings':buildingName(ui.financeBuilding);
 const period=periods[ui.period];
 return pageTitle('Financials & reporting','Compare operating expenses and download portfolio reports.')+
 '<div class="metrics" data-dashboard-panel="finance-metrics">'+metric('OpEx budget',compact(budget)+'M','EGP','Filtered OpEx · '+scope,'money','financials/costs/costs')+
 metric('OpEx actual',compact(actual)+'M','EGP','Filtered OpEx · '+scope,'chart','financials/costs/costs','blue')+
 metric('OpEx variance',pct((delta/budget)*100),'',delta>0?'Above filtered budget':delta<0?'Below filtered budget':'Matches filtered budget','tool','financials/costs/costs',delta>0?'alert':'')+
 metric('Park monthly NOI',compact(monthlyNoi(ui.period))+'M','EGP','All buildings · '+period.label,'building','financials/reports')+'</div>'+
 '<div class="stack"><section class="panel pad" data-dashboard-panel="costs">'+panelHead('Budget vs. actuals','Expense detail in EGP · '+period.label,field('period','Financial reporting period',Object.entries(periods).map(([key,value])=>[key,value.label]),ui.period)+
 buildingField('financeBuilding','Finance building',ui.financeBuilding)+field('financeCategory','Expense category',[['all','All categories'],...financeCategories.map(name=>[name,name])],ui.financeCategory))+
 table(['Building','Expense category','Budget','Actual','Variance'],[...rows.map(row=>[buildingLink(row.building),row.category,numeric(money(row.budget)),numeric(money(row.actual)),numeric(variance(row.actual-row.budget))]),
 ['<strong>Total</strong>','',numeric('<strong>'+money(budget)+'</strong>'),numeric('<strong>'+money(actual)+'</strong>'),numeric('<strong>'+variance(delta)+'</strong>')]])+
 '</section><section class="panel pad" data-dashboard-panel="reports">'+panelHead('Automated reports','Generate portfolio-wide CSV files for '+period.label+'.')+
 '<div class="report-list">'+[
  ['executive','Monthly executive summary','Occupancy, open work orders, NOI and operating expenses.'],
  ['esg','ESG metrics summary','Estimated grid emissions, solar offsets, and waste diversion.'],
  ['billing','Tenant utility sub-metering bills','Sample meter readings, usage, rates, and charges by tenant.']
 ].map(([id,title,note])=>'<button type="button" class="report card-action" data-report="'+id+'"><span><strong>'+title+'</strong><span class="muted">'+note+'</span></span><span class="button">'+icon('download')+' Download CSV</span></button>').join('')+'</div></section></div>';
}
function reportRows(kind){
 const period=ui.period, chosen=periods[period], rows=financeRows(period);
 const top=[['Meridian Park','SIMULATED DEMO DATA'],['Reporting period',chosen.label],[]];
 if(kind==='executive'){
  return [...top,['Measure','Value','Unit'],
   ['Portfolio occupancy',parkOccupancy().toFixed(2),'percent'],
   ['Active work orders at scenario snapshot',openCount('all'),'work orders'],
   ['Critical alerts at scenario snapshot',criticalCount(),'alerts'],
   ['Operating income',chosen.income,'EGP'],['OpEx budget',sum(rows,row=>row.budget),'EGP'],
   ['OpEx actual',sum(rows,row=>row.actual),'EGP'],['Net operating income',monthlyNoi(period),'EGP']];
 }
 if(kind==='esg'){
  const [year,month]=period.split('-').map(Number),days=new Date(Date.UTC(year,month,0)).getUTCDate();
  return [...top,['Method','Sample day extrapolation weighted by period activity. Illustrative emission factor 0.47 kg CO2e per grid kWh.'],
   ['Building','Gross electricity (kWh)','Solar generation (kWh)','Solar offset (%)','Estimated grid emissions (tCO2e)','Waste diverted (%)'],
   ...buildings.map((b,i)=>{
    const consumption=Math.round(b.energy*days*chosen.actual),solar=Math.round(b.solar*days*chosen.actual);
    return [b.name,consumption,solar,(solar/consumption*100).toFixed(2),((consumption-solar)*.47/1000).toFixed(2),([57,42,44,66,20,6][i]/[86,72,64,102,39,13][i]*100).toFixed(2)];
   })];
 }
 return [...top,['Bill status','Sample charges only'],['Tenant','Building','Start meter (kWh)','End meter (kWh)','Usage (kWh)','Sample tariff (EGP/kWh)','Sample charge (EGP)'],
  ...meterAccounts.map(item=>{
   const usage=Math.round((item.end-item.start)*chosen.actual);
   const precedingUsage=Object.entries(periods).filter(([key])=>key>period&&key!=='2026-11').reduce((total,[,prior])=>total+Math.round((item.end-item.start)*prior.actual),0);
   const start=period==='2026-11'?item.start:item.start-precedingUsage-usage;
   return [item.tenant,buildingName(item.building),start,start+usage,usage,item.tariff,(usage*item.tariff).toFixed(2)];
  })];
}
function exportReport(kind){
 const csv=reportRows(kind).map(row=>row.map(value=>'"'+String(value).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const blob=new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'});
 const url=URL.createObjectURL(blob), link=document.createElement('a');
 link.href=url;link.download='meridian-'+kind+'-'+ui.period+'.csv';
 document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1500);
 notify('CSV report generated.');
}
const pageFunctions=studioPages;
document.querySelectorAll('[data-icon]').forEach(element=>element.innerHTML=icon(element.dataset.icon));
document.getElementById('navigation').innerHTML=Object.entries(studioNav).map(([key])=>
 '<button type="button" class="nav-button" data-page="'+key+'">'+studioNav[key]+'</button>').join('');
function redraw(){
 drawGraphs();studioDrawCharts();
}
function render(focusSelector){
 document.querySelectorAll('#navigation [data-page]').forEach(element=>{
  if(element.dataset.page===(ui.page==='buildings'?'portfolio':ui.page)) element.setAttribute('aria-current','page');
  else element.removeAttribute('aria-current');
 });
 document.body.classList.toggle('is-overview',ui.page==='portfolio');
 document.body.classList.toggle('is-landing',ui.page==='home');
 document.body.classList.toggle('is-dashboard',ui.page!=='home');
 document.body.classList.toggle('is-detail',ui.page!=='home'&&dashboardView!=='overview');
 document.title=(ui.page==='home'?'Park Operations':sections[ui.page][0])+' | Meridian Park';
 node.querySelector('.home-video')?.pause();
 disposeCameraWall();
 disposeCameraWall=()=>{};
 const savedScroll=node.querySelector('.dashboard-scroll');
 const top=savedScroll?.scrollTop||0;
 node.innerHTML=dashboardBody();
 const nextScroll=node.querySelector('.dashboard-scroll');
 if(nextScroll) nextScroll.scrollTop=top;
 updateZoom();
 mountOpening();
 mountCameraWall();
 redraw();
 if(focusSelector) node.querySelector(focusSelector)?.focus({preventScroll:true});
}
const cardFilters={
 'energy/demand':['utility',utilityOptions.map(([value])=>value)],
 'maintenance/work-orders':['workState',workOptions.map(([value])=>value)],
 'security/access':['accessResult',accessResults.map(([value])=>value)],
 'financials/costs':['financeCategory',financeCategories]
};

function route(moveFocus=false){
 const [path,query]=location.hash.slice(1).split('?');
 const [key,requested,panelKey]=path.split('/');
 if(key==='main-content'&&moveFocus) return;
 ui.page=key==='buildings'?'portfolio':Object.hasOwn(pageFunctions,key)?key:'home';
 const section=dashboardViews[ui.page];
 const view=key==='buildings'?'site-map':requested;
 dashboardView=section?.tabs.some(([id])=>id===view)?view:'overview';
 const filter=cardFilters[ui.page+'/'+dashboardView];
 if(filter){
  const [name,allowed]=filter;
  const value=new URLSearchParams(query).get(name);
  if(allowed.includes(value)) ui[name]=value;
 }
 render(moveFocus&&!panelKey?'h1':undefined);
 if(moveFocus){
  node.querySelector('.dashboard-scroll')?.scrollTo(0,0);
  window.scrollTo(0,0);
 }
 if(panelKey){
  const panel=Array.from(node.querySelectorAll('[data-card-panel],[data-dashboard-panel]')).find(element=>
   element.dataset.cardPanel===panelKey||element.dataset.dashboardPanel===panelKey);
  const heading=panel?.querySelector('h2')||node.querySelector('h1');
  heading?.setAttribute('tabindex','-1');
  if(moveFocus) heading?.focus({preventScroll:true});
  panel?.scrollIntoView({block:'nearest'});
 }
}
function go(key){
 if(location.hash==='#'+key) route(true);
 else location.hash=key;
}
window.addEventListener('hashchange',()=>route(true));
window.addEventListener('resize',redraw);
document.addEventListener('click',event=>{
 const link=event.target.closest('a.card-action');
 if(link?.hash===location.hash&&event.button===0&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){
  event.preventDefault();
  route(true);
  return;
 }
 const control=event.target.closest('button');
 if(!control) return;
 const values=control.dataset;
 if(control.hasAttribute('data-home')) go('home');
 if(values.page) go(values.page);
 if(values.map){
  ui.building=values.map;
  render('[data-map="'+values.map+'"]');
 }
 if(values.building){
  const b=buildById[values.building];
  showDialog(b.name,photoDetails(b));
 }
 if(values.toWork){
  ui.workBuilding=values.toWork;ui.workState='all';ui.pmDate='';
  if(dialog.open) dialog.close();
  go('maintenance/work-orders');
 }
 if(values.segment){
  ui[values.segment]=values.value;
  render('[data-segment="'+values.segment+'"][data-value="'+values.value+'"]');
 }
 if(values.work) workDetails(values.work);
 if(values.ticketState){
  workChanges={...workChanges,[values.ticketState]:values.value};
  try{localStorage.setItem('meridian-work-states',JSON.stringify(workChanges));}catch{}
  dialog.close();
  render('[data-work="'+values.ticketState+'"]');
  if(!node.contains(document.activeElement)) node.querySelector('[data-field="workState"], h1')?.focus({preventScroll:true});
  notify(values.ticketState+' updated to '+values.value.toLowerCase()+'.');
 }
 if(Object.hasOwn(values,'pmDay')){
  ui.pmDate=values.pmDay;
  if(ui.pmDate){
   const date=utcDate(ui.pmDate),anchor=utcDate(snapshot);
   ui.pmOffset=(date.getUTCFullYear()-anchor.getUTCFullYear())*12+date.getUTCMonth()-anchor.getUTCMonth();
  }
  render(ui.pmDate?'[data-pm-day="'+ui.pmDate+'"]':'[data-pm-reset]');
 }
 if(Object.hasOwn(values,'pmReset')){
  ui.pmOffset=0;ui.pmDate=snapshot;
  render('[data-pm-day="'+snapshot+'"]');
 }
 if(values.pmStep){
  ui.pmOffset+=Number(values.pmStep);ui.pmDate='';
  render('[data-pm-step="'+values.pmStep+'"]');
 }
 if(Object.hasOwn(values,'lease')) leaseDetails(Number(values.lease));
 if(Object.hasOwn(values,'accessToggle')){
  ui.accessPaused=!ui.accessPaused;
  render('[data-access-toggle]');
 }
 if(values.incident) incidentDetails(values.incident);
 if(values.report) exportReport(values.report);
 if(Object.hasOwn(values,'close')) dialog.close();
});
document.addEventListener('change',event=>{
 const key=event.target.dataset.field;
 if(!key||!Object.hasOwn(ui,key)) return;
 ui[key]=event.target.value;
 if(key==='workBuilding') ui.pmDate='';
 render('[data-field="'+key+'"]');
});
window.setInterval(()=>{
 simulationTick++;
 if(ui.page==='energy') drawGraphs();
 if(ui.page==='security'&&!ui.accessPaused){
  advanceAccess();
  const feed=document.getElementById('access-feed');
  if(feed&&!feed.contains(document.activeElement)) feed.innerHTML=accessRows();
  const studioFeed=document.getElementById('studio-access-feed');
  if(studioFeed&&!studioFeed.contains(document.activeElement)) studioFeed.innerHTML=studioAccessRows();
  const denied=node.querySelector('[data-dashboard-panel="security-metrics"] .metric:last-child .metric-value');
  if(denied) denied.textContent=accessLog.filter(item=>item.state==='Denied').length;

 }
},10000);
route();