'use strict';
const studioNav={home:'Home',portfolio:'Portfolio Overview',energy:'Energy & Utilities',maintenance:'Maintenance & Assets',tenants:'Occupancy & Tenants',security:'Security & Access',financials:'Financials'};
let trendMonths=6, floorPick='all', cameraEvent='all', visitorPeriod='today';
const studioMonthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
Object.assign(icons,{
 warning:'<path d="M10.5 4 2.8 18a1.6 1.6 0 0 0 1.4 2.4h15.6a1.6 1.6 0 0 0 1.4-2.4L13.5 4a1.7 1.7 0 0 0-3 0Z"/><path d="M12 9v5m0 3h.01"/>',
 layers:'<path d="m2 7 10-5 10 5-10 5-10-5Zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
 coins:'<ellipse cx="15.5" cy="5" rx="6.5" ry="3"/><path d="M9 5v4m13-4v9c0 1.7-2.9 3-6.5 3M22 9c0 1.7-2.9 3-6.5 3"/><ellipse cx="7.5" cy="13" rx="6.5" ry="3"/><path d="M1 13v6c0 1.7 2.9 3 6.5 3s6.5-1.3 6.5-3v-6M1 16c0 1.7 2.9 3 6.5 3s6.5-1.3 6.5-3"/>',
 camera:'<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-4v12l-6-4"/>',
 clipboard:'<rect x="4" y="5" width="16" height="17" rx="2"/><path d="M9 5V2h6v3m-7 5h8m-8 4h8m-8 4h6"/>',
 badgecard:'<rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8" cy="10" r="2"/><path d="M5 16c0-3 6-3 6 0m3-6h4m-4 5h4"/>',
 target:'<circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="m11 13 9-9m-4 0h4V1m0 3h3"/>'
});
const studioPanel=(title,body,actions='',mark='',style='',target='',panel='')=>'<section class="glass '+style+'"'+(panel?' data-card-panel="'+panel+'"':'')+'><div class="panel-head"><h2>'+(mark?icon(mark):'')+(target?cardLink(target,'panel-link',title+'<span aria-hidden="true"> &#8250;</span>'):title)+'</h2>'+(actions?'<div class="fields">'+actions+'</div>':'')+'</div>'+body+'</section>';
const studioFrame=(kind,body)=>'<div class="studio '+kind+'"><div class="studio-bg" aria-hidden="true"></div>'+body+'</div>';
const studioHero=(title,subtitle,style,actions='')=>'<header class="studio-hero '+style+'"><h1 tabindex="-1">'+title+'</h1><p>'+subtitle+'</p>'+actions+'</header>';
const studioPark=(key,label)=>'<label class="park-filter"><span class="visually-hidden">Filter '+label+'</span>'+field(key,'Filter '+label,[['all','All Parks'],...buildings.map(b=>[b.id,b.name])],ui[key])+'</label>';
const studioStat=(mark,label,value,target,delta='',note='vs. prior day')=>cardLink(target,'stat-glass',icon(mark)+'<div class="stat-copy"><span>'+label+'</span><strong>'+value+'</strong></div>'+(delta?'<div class="stat-delta"><strong>'+delta+'</strong><small>'+note+'</small></div>':''));
const studioGraph=(key,style='')=>'<figure class="studio-chart '+style+'"><canvas role="img" data-studio-chart="'+key+'" aria-label="Loading chart"></canvas><figcaption hidden></figcaption></figure>';
const studioBadge=(text,tone=slug(text))=>badge(text,tone);
const studioReportDialog=()=>showDialog('Export report','<div class="modal-body"><div class="fields">'+[
 ['executive','Monthly executive summary'],['esg','ESG metrics summary'],['billing','Tenant utility sub-metering bills']
].map(([type,label])=>button(label,'data-report="'+type+'"')).join('')+'</div></div>');
function priorityIssue(item,options={}){
 const facility=Boolean(item.priority);
 const title=options.title||(facility?buildingName(item.building):item.name);
 const text=options.text||(facility?item.name:item.place);
 const level=options.level||(facility?item.priority:item.level);
 const attr=facility?'data-work="'+item.id+'"':'data-studio-alarm="'+item.id+'"';
 return '<button class="issue '+(level==='Critical'?'critical':'high')+'" '+attr+'>'+icon('warning')+'<span><strong>'+title+'</strong><small>'+text+'</small></span>'+studioBadge(level)+'<span aria-hidden="true">›</span></button>';
}
function studioOverview(){
 const sqft=sum(buildings,b=>b.area), leased=sum(buildings,b=>b.occupied);
 const alerts=work.filter(x=>x.priority==='Critical'&&workState(x)!=='Completed').length+securityAlarms.filter(x=>x.state==='Active').length;
 const priorities=[
  ...work.filter(item=>item.priority==='Critical'&&workState(item)!=='Completed'),
  ...securityAlarms.filter(item=>item.state==='Active')
 ];
 const draw=(mark,value,label,target)=>cardLink(target,'portfolio-stat glass',icon(mark)+'<strong>'+value+'</strong><span>'+label+'</span>');
 const parkControl='<label class="park-filter"><span class="visually-hidden">Filter by park</span><select id="park-scope"><option value="all"'+(parkScope==='all'?' selected':'')+'>All Parks</option><option value="meridian"'+(parkScope==='meridian'?' selected':'')+'>Meridian Park</option></select></label>';
 const marks='<div class="opening-markers" role="group" aria-label="Park landmarks">'+landmarks.map(([id,label])=>'<button class="opening-pin" data-landmark="'+id+'" data-building="'+id+'">'+pinIcon+'<span>'+label+'</span></button>').join('')+'</div>';
 const donut='<div class="portfolio-occupancy"><div class="donut" style="--fill:'+parkOccupancy()+'%"><div><strong>'+pct(parkOccupancy())+'</strong><span>Occupancy</span></div></div>'+
 '<div class="occupancy-legend"><div><span>Leased</span><strong>'+num(leased)+' m²</strong></div><div><span>Available</span><strong>'+num(sqft-leased)+' m²</strong></div><div><span>Total</span><strong>'+num(sqft)+' m²</strong></div></div></div>';
 return studioFrame('overview',studioHero('Commercial<br>Parks','Portfolio Overview','portfolio-hero',parkControl)+marks+
 '<div class="portfolio-stats">'+draw('building',buildings.length,'Buildings','portfolio/site-map')+draw('users',pct(parkOccupancy()),'Occupancy','tenants/leases')+draw('bell',alerts,'Active Alerts','portfolio/overview/priority-issues')+'</div>'+
 '<div class="columns split-overview">'+studioPanel('Portfolio Occupancy',donut,'','','','tenants/leases')+studioPanel('Occupancy Trend',studioGraph('portfolio','chart-occupancy'),'<div class="small-field">'+field('studioTrend','Occupancy chart range',[['6','Last 6 Months'],['12','Last 12 Months']],String(trendMonths))+'</div>')+
 studioPanel('Priority Issues ('+priorities.length+')',priorities.length?priorities.map(item=>priorityIssue(item)).join(''):empty('No active alerts.'),'','','','','priority-issues')+'</div>');
}
function studioEnergy(){
 const chosen=selectBuildings(ui.utilityBuilding);
 const total=sum(chosen,b=>b.energy),water=sum(chosen,b=>b.water),solar=sum(chosen,b=>b.solar);
 const cost=total*2.45+water*15,actual=(total-solar)*.47/1000,target=actual/.853;
 const featuredIds=['B01','B02','B04'];
 const usage=ui.utilityBuilding==='all'?[...featuredIds.map(id=>buildById[id]),{
  energy:sum(chosen.filter(b=>!featuredIds.includes(b.id)),b=>b.energy),water:sum(chosen.filter(b=>!featuredIds.includes(b.id)),b=>b.water)
 }]:chosen;
 const rows=usage.map(b=>['<span class="inline-bar">'+(b.id?buildingLink(b.id):'Others')+bar(b.energy/Math.max(...usage.map(b=>b.energy))*100)+'</span>',numeric(num(b.energy/1000)),numeric(num(b.water))]);
 const demand='<div class="chart-legend"><span class="line-tag"><i></i>Today</span><span class="line-tag prior"><i></i>Prior Day</span></div>';
 const emissions='<div class="emission-row">'+icon('leaf')+'<div><strong>'+num(actual)+'</strong> tCO₂e</div><div class="stat-delta"><strong>▼ −14.7%</strong><small>vs. target</small></div><div class="gauge-wrap"><div class="gauge" style="--angle:153.54deg"><span><strong>85%</strong>of Target</span></div><p>Target: '+num(target)+' tCO₂e</p></div></div>';
 return studioFrame('energy',studioHero('Energy &amp;<br>Utilities','Commercial Parks','',studioPark('utilityBuilding','utilities by park'))+
 '<div class="studio-cards">'+studioStat('bolt','Electricity Usage',num(total/1000)+' <b>MWh</b>','energy/demand/demand?utility=energy','▼ −7.8%')+studioStat('water','Water Usage',num(water)+' <b>m³</b>','energy/demand/demand?utility=water','▼ −5.1%')+studioStat('coins','Utility Cost',money(cost),'financials/costs/costs?financeCategory=Utilities','▼ −7.6%')+'</div>'+
 '<div class="columns split-energy">'+studioPanel('24-Hour Electricity Demand',studioGraph('demand','chart-tall'),demand,'','','energy/demand')+
 '<div class="column-stack">'+studioPanel('Usage by Building (Today)',table(['Building','Electricity (MWh)','Water (m³)'],rows),'','','','energy/usage/usage')+studioPanel('ESG: Emissions vs. Target',emissions,'','','','energy/usage/esg')+'</div></div>');
}
function studioMaintenance(){
 const chosen=work.filter(item=>matchBuilding(item,ui.workBuilding)).sort((a,b)=>priorityOrder[a.priority]-priorityOrder[b.priority]);
 const chosenAssets=assets.filter(item=>matchBuilding(item,ui.workBuilding));
 const rows=chosen.slice(0,5).map(item=>['<button class="text-button" data-work="'+item.id+'">'+item.id+'</button>',item.name,studioBadge(item.priority),nowrap(buildingName(item.building)),studioBadge(workState(item))]);
 const groups=[
 ['HVAC','tool',chosenAssets.filter(item=>['AHU','CH','RTU','EF'].some(prefix=>item.id.startsWith(prefix)))],
 ['Elevators','building',chosenAssets.filter(item=>item.id.startsWith('ELV'))],
 ['Electrical Equipment','bolt',chosenAssets.filter(item=>item.id.startsWith('GEN'))]
 ];
 const health=groups.map(([name,mark,set])=>{
  const score=set.length?Math.round(sum(set,x=>x.health)/set.length):null;
  return '<div class="asset-row">'+icon(mark)+'<div><strong>'+name+'</strong><small>'+set.length+' '+(set.length===1?'Asset':'Assets')+'</small></div><div class="asset-value">'+bar(score||0)+'<strong>'+(score===null?'—':pct(score))+'</strong></div></div>';
 }).join('');
 const stats='<div class="studio-cards work-metrics">'+studioStat('clipboard','Open Tickets',chosen.filter(x=>workState(x)!=='Completed').length,'maintenance/work-orders/work-orders?workState=active')+studioStat('warning','Overdue Work',chosen.filter(overdue).length,'maintenance/work-orders/work-orders?workState=overdue')+studioStat('layers','Asset Availability',chosenAssets.length?pct(chosenAssets.filter(x=>x.health>=50).length/chosenAssets.length*100):'—','maintenance/assets')+'</div>';
 return studioFrame('maintenance',studioHero('Commercial<br>Parks','Maintenance &amp; Assets','short')+
 '<div class="columns split-maint"><div>'+studioPanel('Work-Order Queue',table(['WO #','Description','Priority','Building','Status'],rows),buildingField('workBuilding','Work order building',ui.workBuilding),'tool','work-table','maintenance/work-orders')+stats+'</div>'+
 '<div class="column-stack">'+studioPanel('Asset Health',health,'','layers','','maintenance/assets')+'<img class="studio-photo" src="assets/studio-hvac.jpg" alt="Rooftop chillers and ductwork beside illuminated offices at dusk"></div></div>');
}
function studioAccessRows(){
 const recent=accessLog.filter(item=>matchBuilding(item,ui.accessBuilding)&&(cameraEvent==='all'||item.state===cameraEvent)).slice(0,7);
 return table(['Time','Event','Location','Result'],recent.map(item=>[nowrap(timeFormat.format(item.time)),item.event,item.location,studioBadge(item.state)]),'No events match this filter.');
}
function studioSecurity(){
 const selected=selectBuildings(ui.accessBuilding);
 const traffic=sum(utilization.filter(item=>selected.some(b=>b.id===item.building)),item=>item.footfall);
 const open=securityAlarms.filter(item=>item.state==='Active'&&matchBuilding(item,ui.accessBuilding));
 const ribbon='<div class="ribbon"><div>'+cardLink('security/access','ribbon-link',icon('users')+'<strong>'+num(traffic)+'</strong><span>Visitors Today</span>')+'</div><div>'+cardLink('security/incidents/alarms','ribbon-link',icon('shield')+'<strong>'+open.length+'</strong><span>Active Security Incidents</span>')+'</div><div>'+cardLink('security/incidents/alarms','ribbon-link',studioBadge(open.some(item=>item.level==='Critical')?'High Priority':'Normal',open.some(item=>item.level==='Critical')?'high':'normal'))+'</div></div>';
 const feeds=cameraWall();
 const eventTable=studioAccessRows();
 const eventFilter=field('studioEvent','Filter access events',[['all','All Events'],['Granted','Granted'],['Denied','Denied']],cameraEvent);
 const trendFilter=field('studioVisitors','Visitor trend period',[['today','Today'],['prior','Prior Day']],visitorPeriod);
 return studioFrame('security',studioHero('Commercial<br>Parks','Security &amp; Access','security-hero',studioPark('accessBuilding','security by park'))+ribbon+
 '<div class="columns split-security">'+studioPanel('Live Cameras',feeds,cameraWallControls(),'camera','security-panel','security/cameras')+
 studioPanel('Access Events','<div id="studio-access-feed">'+eventTable+'</div>',eventFilter,'badgecard','security-panel','security/access')+
 '<div class="column-stack">'+studioPanel('Visitor Trend',studioGraph('visitors','chart-short'),trendFilter,'users')+
 studioPanel('Active Security Incidents',open.length?open.map(item=>priorityIssue(item,{level:item.level==='Critical'?'High':'Medium'})).join(''):empty('No active incidents.'),'<strong class="tone">'+open.length+'</strong>','warning','','security/incidents/alarms')+'</div></div>');
}
function studioTenants(){
 const chosen=selectBuildings(ui.tenantBuilding),area=sum(chosen,b=>b.area),leased=sum(chosen,b=>b.occupied);
 const current=area?leased/area*100:0;
 const records=leases.filter(item=>matchBuilding(item,ui.tenantBuilding)&&!item.vacant);
 const options=buildingField('tenantBuilding','Tenant building',ui.tenantBuilding);
 const headControls='<div class="park-filter">'+options+'</div><div class="studio-cards tenant-stats">'+studioStat('building','Occupancy',area?pct(current):'—','tenants/space')+
 studioStat('calendar','Lease Expirations<br>(Next 12 Months)',records.length,'tenants/leases')+studioStat('layers','Vacant Area',num(area-leased)+' <b>m²</b>','tenants/leases')+'</div>';
 const floors=['F6','F5','F4','F3','F2','F1','GF'];
 const floorOffset=[4,-2,2,0,-2,-4,2];
 const floorRows=floors.map((f,i)=>[f,Math.round(area/7*(current+floorOffset[i])/100),Math.max(0,Math.min(100,current+floorOffset[i]))])
  .filter(([f])=>floorPick==='all'||floorPick===f);
 const floorTable=area?table(['Floor','Leased Area','Occupancy'],floorRows.map(([floor,metres,rate])=>['<strong>'+floor+'</strong>',nowrap(num(metres)+' m²'),pct(rate)+bar(rate)])):empty('No leasable space for this building.');
 const renewals=table(['Tenant','Suite','Leased Area','Lease End','Renewal Status'],records.map(item=>[
  '<button class="text-button" data-lease="'+leases.indexOf(item)+'">'+item.tenant+'</button>',item.suite,nowrap(num(item.area)+' m²'),nowrap(dayText(item.date)+' '+item.date.slice(0,4)),studioBadge(item.date<'2027-02-01'?'In Renewal':'Pending',item.date<'2027-02-01'?'normal':'pending')
 ]),'No upcoming renewals for this selection.');
 return studioFrame('occupancy',studioHero('Occupancy &amp;<br>Tenants','Commercial Parks','occupancy-hero',headControls)+
 '<div class="columns split-occupancy">'+studioPanel('Floor Occupancy','<div class="floor-layout"><img src="assets/studio-tower.jpg" alt="Illuminated glass office tower and its floor levels">'+floorTable+'</div>',field('studioFloor','Filter by floor',[['all','All Floors'],...floors.map(f=>[f,f])],floorPick))+
 '<div class="column-stack">'+studioPanel('Tenants &amp; Renewals',renewals,'','','','tenants/leases')+studioPanel('12-Month Occupancy Trend',studioGraph('tenants','chart-occupancy'),area?'<strong class="tone">+3.2 pp</strong> YoY':'')+'</div></div>');
}
const studioIncomeShare=building=>building==='all'?1:buildById[building].occupied/sum(buildings,b=>b.occupied);
function studioFinancials(){
 const month=periods[ui.period],expense=financeRows(ui.period,ui.financeBuilding);
 const actual=sum(expense,r=>r.actual),budget=sum(expense,r=>r.budget),ratio=(actual-budget)/budget*100;
 const scope=studioIncomeShare(ui.financeBuilding),past=periods['2026-10'];
 const prior=ui.period==='2026-11'?past:periods['2026-09'];
 const costPrior=sum(financeRows(ui.period==='2026-11'?'2026-10':'2026-09',ui.financeBuilding),r=>r.actual);
 const incomeDelta=(month.income/prior.income-1)*100,costDelta=(actual/costPrior-1)*100;
 const controls='<div class="finance-controls">'+buildingField('financeBuilding','Finance building',ui.financeBuilding)+button(icon('download')+' Export Report','data-studio-export')+'</div>';
 const moneyM=x=>'EGP '+num(x/1000000)+'M';
 const ytdIncome=sum(Object.values(periods),item=>item.income)*scope;
 const ytdExpenses=sum(Object.keys(periods),period=>sum(financeRows(period,ui.financeBuilding),row=>row.actual));
 const interim='<div class="ribbon ytd-ribbon"><div><span>Sep–Nov Operating Income</span><strong>'+moneyM(ytdIncome)+'</strong></div><div><span>Sep–Nov OpEx</span><strong>'+moneyM(ytdExpenses)+'</strong></div></div>';
 const rows=financeCategories.map((name,i)=>{
  const data=expense.filter(row=>row.category===name),a=sum(data,r=>r.actual),b=sum(data,r=>r.budget);
  return [icon(['bolt','layers','shield','tool'][i])+' &nbsp; '+name,numeric((a/1000000).toFixed(2)),numeric((b/1000000).toFixed(2)),numeric('<strong class="'+(a>b?'negative':'tone')+'">'+(a>b?'▲':'▼')+' '+pct((a-b)/b*100)+'</strong>')];
 });
 rows.push(['<strong>Total OpEx</strong>',numeric('<strong>'+(actual/1000000).toFixed(2)+'</strong>'),numeric('<strong>'+(budget/1000000).toFixed(2)+'</strong>'),numeric('<strong class="'+(ratio>0?'negative':'tone')+'">'+pct(ratio)+'</strong>')]);
 return studioFrame('hero-finance',studioHero('Financials','Operational Performance &amp; Cost Control','fin-hero',controls)+
 '<div class="studio-cards">'+studioStat('coins','Operating Income',moneyM(month.income*scope),'financials/overview/income','▲ +'+pct(incomeDelta),'vs. prior month')+
 studioStat('tool','OpEx',moneyM(actual),'financials/costs/costs',(costDelta>=0?'▲ +':'▼ ')+pct(costDelta),'vs. prior month')+
 studioStat('target','Budget Variance',pct(ratio),'financials/costs/costs',money(Math.abs(actual-budget)),ratio>0?'above budget':'below budget')+'</div>'+
 '<div class="columns split-finance">'+studioPanel('Operating Income: Actual vs. Budget',studioGraph('income','chart-medium')+interim,'<span class="chart-legend"><span class="line-tag"><i></i>Actual / forecast</span><span class="line-tag prior"><i></i>Budget</span></span>','','','','income')+
 studioPanel('OpEx Cost Breakdown',table(['Category','Actual (EGP M)','Budget (EGP M)','Variance'],rows),'','','','financials/costs')+'</div>');
}
const studioPages={home:openingOverview,portfolio:studioOverview,buildings:()=>portfolioPage(true),energy:studioEnergy,maintenance:studioMaintenance,tenants:studioTenants,security:studioSecurity,financials:studioFinancials};
document.addEventListener('change',event=>{
 const key=event.target.dataset.field;
 if(!['studioTrend','studioFloor','studioEvent','studioVisitors'].includes(key)) return;
 if(key==='studioTrend') trendMonths=Number(event.target.value);
 if(key==='studioFloor') floorPick=event.target.value;
 if(key==='studioEvent') cameraEvent=event.target.value;
 if(key==='studioVisitors') visitorPeriod=event.target.value;
 render('[data-field="'+key+'"]');
});
document.addEventListener('click',event=>{
 const selected=event.target.closest('button');
 if(!selected) return;
 if(selected.hasAttribute('data-studio-export')) studioReportDialog();
 if(selected.dataset.studioAlarm){
  const alarm=securityAlarms.find(item=>item.id===selected.dataset.studioAlarm);
  showDialog(alarm.name,'<div class="modal-body">'+studioBadge(alarm.level)+'<p>'+buildingName(alarm.building)+' · '+alarm.place+'</p><p class="muted">'+alarm.time+' Cairo time · '+alarm.state+'</p></div>');
 }
});