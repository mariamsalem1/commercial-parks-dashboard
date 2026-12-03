'use strict';
const workOptions=[['all','All work orders'],['active','Open and in progress'],['open','Open'],['in-progress','In progress'],['overdue','Overdue'],['completed','Completed']];
const priorityOrder={Critical:0,High:1,Medium:2,Low:3};
function maintenancePage(){
 const matchesState={
  all:()=>true,active:item=>workState(item)!=='Completed',overdue,
  open:item=>workState(item)==='Open','in-progress':item=>workState(item)==='In progress',completed:item=>workState(item)==='Completed'
 };
 const rows=work.filter(item=>matchBuilding(item,ui.workBuilding)&&matchesState[ui.workState](item));
 const sorters={
  priority:(a,b)=>priorityOrder[a.priority]-priorityOrder[b.priority]||a.due.localeCompare(b.due),
  due:(a,b)=>a.due.localeCompare(b.due)||priorityOrder[a.priority]-priorityOrder[b.priority],
  building:(a,b)=>buildingName(a.building).localeCompare(buildingName(b.building))||priorityOrder[a.priority]-priorityOrder[b.priority]
 };
 rows.sort(sorters[ui.workSort]);
 const scopedAssets=assets.filter(asset=>matchBuilding(asset,ui.workBuilding)).sort((a,b)=>a.health-b.health);
 return pageTitle('Maintenance & assets','Manage work orders, preventive inspections, and equipment health.')+
 '<div class="metrics" data-dashboard-panel="maintenance-metrics">'+metric('Active work orders',openCount('all'),'','Open and in progress','tool','maintenance/work-orders/work-orders?workState=active')+
 metric('Overdue work orders',work.filter(overdue).length,'','Past due in this sample','bell','maintenance/work-orders/work-orders?workState=overdue','alert')+
 metric('Upcoming inspections',inspections.filter(item=>item.date>=snapshot).length,'','Across the demo schedule','calendar','maintenance/calendar')+
 metric('Assets to inspect',assets.filter(asset=>asset.health<70).length,'','Health score below 70','chart','maintenance/assets','blue')+'</div>'+
 '<div class="stack"><section class="panel pad" data-dashboard-panel="work-orders">'+panelHead('Work order queue',rows.length+' '+(rows.length===1?'work order':'work orders'),buildingField('workBuilding','Work order building',ui.workBuilding)+
 field('workState','Work order status',workOptions,ui.workState)+field('workSort','Sort work orders by',[['priority','Sort by priority'],['due','Sort by due date'],['building','Sort by building']],ui.workSort))+
 table(['Work order','Building','Priority','Due','Status','Action'],rows.map(item=>[
 '<strong>'+item.name+'</strong><span class="sub">'+item.id+' · '+item.owner+'</span>',nowrap(buildingName(item.building)),badge(item.priority),
 nowrap(dayText(item.due)+(overdue(item)?'<span class="sub">'+badge('Overdue')+'</span>':'')),badge(workState(item)),button('Open ticket','data-work="'+item.id+'" aria-label="Open '+item.id+'"')
 ]))+'</section><div class="split equal"><section class="panel pad" data-dashboard-panel="calendar">'+calendarPanel()+'</section>'+
 '<section class="panel pad" data-dashboard-panel="assets">'+panelHead('Asset lifecycle &amp; health','Simulated health scores and replacement horizons.')+
 (scopedAssets.length?'<div class="meter-list">'+scopedAssets.map(asset=>'<div class="item"><div><strong>'+asset.name+' · '+asset.id+'</strong><p class="muted">'+buildingName(asset.building)+' · '+asset.years+' of '+asset.life+' service years</p><p class="muted">'+asset.warning+'</p></div><div class="bar-scale" aria-label="Health score '+asset.health+' out of 100">'+bar(asset.health,asset.health<50?'critical':asset.health<70?'warning':'')+'<span>'+asset.health+'</span></div></div>').join('')+'</div>':empty('No assets match this building.'))+'</section></div></div>';
}
const plannerDay=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const plannerMonth=new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
const plannerShortMonth=new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'UTC'});
const calendarCategories=['Elevators','HVAC','Fire safety','Electrical'];
const isoDate=date=>date.toISOString().slice(0,10);
const utcDate=value=>new Date(value+'T00:00:00Z');
const oneDay=86400000;

function calendarPanel(){
 const anchor=utcDate(snapshot);
 const year=anchor.getUTCFullYear(),month=anchor.getUTCMonth()+ui.pmOffset;
 const start=new Date(Date.UTC(year,month,1));
 const end=new Date(Date.UTC(year,month+1,1));
 const leading=(start.getUTCDay()+6)%7;
 const daysInMonth=(end-start)/oneDay;
 const slots=Math.ceil((leading+daysInMonth)/7)*7;
 const scoped=inspections.filter(item=>matchBuilding(item,ui.workBuilding));
 const monthEvents=scoped.filter(item=>item.date>=isoDate(start)&&item.date<isoDate(end));
 const agenda=(ui.pmDate?scoped.filter(item=>item.date===ui.pmDate):monthEvents).sort((a,b)=>a.date.localeCompare(b.date));
 const categories=calendarCategories.filter(category=>monthEvents.some(item=>item.category===category));
 const entries=new Map();
 for(const item of scoped){
  if(!entries.has(item.date)) entries.set(item.date,[]);
  entries.get(item.date).push(item);
 }
 const dates=Array.from({length:slots},(_,index)=>{
  const date=new Date(+start+(index-leading)*oneDay),key=isoDate(date),events=entries.get(key)||[];
  const adjacent=date<start||date>=end;
  const label=plannerDay.format(date)+(events.length?', '+events.length+' '+(events.length===1?'inspection':'inspections'):'');
  return '<button type="button" class="planner-day'+(adjacent?' adjacent':'')+(events.length?' scheduled':'')+'" data-pm-day="'+key+'" aria-pressed="'+(ui.pmDate===key)+'"'+
   (key===snapshot?' aria-current="date"':'')+' aria-label="'+label+'"><time datetime="'+key+'">'+date.getUTCDate()+'</time>'+
   events.slice(0,2).map(item=>'<span class="planner-event '+slug(item.category)+'"><i></i><span>'+item.title+'</span></span>').join('')+
   (events.length>2?'<span class="planner-more">+'+(events.length-2)+' more</span>':'')+'</button>';
 }).join('');
 const filters=button('Demo date','data-pm-reset')+button('‹','data-pm-step="-1" aria-label="Previous month"')+button('›','data-pm-step="1" aria-label="Next month"');
 const displayed=ui.pmDate?plannerDay.format(utcDate(ui.pmDate)):'Month agenda';
 const agendaItems=agenda.map(item=>'<div class="planner-agenda-item"><time datetime="'+item.date+'">'+dayText(item.date)+'</time><div><strong>'+item.title+'</strong><p class="muted">'+buildingName(item.building)+'</p></div><span class="planner-event '+slug(item.category)+'"><i></i><span>'+item.category+'</span></span></div>').join('');
 return '<div class="inspection-planner">'+panelHead('Preventive maintenance',plannerMonth.format(start),filters)+
  '<div class="planner-week" aria-hidden="true">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=>'<span>'+day+'</span>').join('')+'</div>'+
  '<div class="planner-grid" role="group" aria-label="'+plannerMonth.format(start)+' inspection calendar">'+dates+'</div>'+
  (categories.length?'<div class="planner-key" aria-label="Inspection categories">'+categories.map(category=>'<span class="planner-event '+slug(category)+'"><i></i><span>'+category+'</span></span>').join('')+'</div>':'')+
  '<div class="planner-agenda"><div class="planner-agenda-head"><h3>'+displayed+'</h3><div class="fields">'+
  '<span class="muted">'+agenda.length+' '+(agenda.length===1?'inspection':'inspections')+'</span>'+
  (ui.pmDate?button('Show month','data-pm-day=""'):'')+'</div></div>'+
  (agendaItems||empty('No inspections scheduled for this selection.'))+'</div></div>';
}

function leaseTimeline(items){
 if(!items.length) return empty('No sample lease milestones for this building.');
 const anchor=utcDate(snapshot);
 const start=new Date(Date.UTC(anchor.getUTCFullYear(),anchor.getUTCMonth(),1));
 const last=items.reduce((latest,item)=>item.date>latest?item.date:latest,snapshot);
 const newest=utcDate(last);
 const currentEnd=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+6,1));
 const lastEnd=new Date(Date.UTC(newest.getUTCFullYear(),newest.getUTCMonth()+1,1));
 const end=lastEnd>currentEnd?lastEnd:currentEnd;
 const pos=value=>(+value-+start)/(end-start)*100;
 const months=[];
 for(let at=start;at<end;at=new Date(Date.UTC(at.getUTCFullYear(),at.getUTCMonth()+1,1))){
  months.push({label:plannerShortMonth.format(at),position:pos(at)});
 }
 const snapshotX=pos(anchor);
 const calendarLines=months.map(({position})=>'<span class="lease-date-line" style="--date-x:'+position+'%" aria-hidden="true"></span>').join('')+
  '<span class="lease-snapshot-line" style="--date-x:'+snapshotX+'%" aria-hidden="true"></span>';
 const header='<div class="lease-track-head" aria-hidden="true">'+months.map(({label,position})=>'<span style="--date-x:'+position+'%">'+label+'</span>').join('')+'</div>';
 const ordered=items.slice().sort((a,b)=>a.date.localeCompare(b.date));
 const rows=ordered.map(item=>{
  const x=Math.min(100,Math.max(0,pos(utcDate(item.date))));
  const key=item.vacant?'vacancy':'expiry';
  const verb=item.vacant?'Available from':'Lease expires';
  const day=dayText(item.date),description=item.tenant+', '+item.suite+', '+verb.toLowerCase()+' '+plannerDay.format(utcDate(item.date));
  const barWidth=Math.max(0,x-snapshotX);
  return '<div class="lease-lane"><div class="lease-lane-name"><strong>'+item.tenant+'</strong><span>'+buildingName(item.building)+' · '+item.suite+'</span></div>'+
   '<div class="lease-track">'+calendarLines+
   (item.vacant?'':'<span class="lease-runway" style="--date-x:'+snapshotX+'%;--run-width:'+barWidth+'%" aria-hidden="true"></span>')+
   '<button type="button" class="lease-event '+key+(x>83?' lease-event-left':'')+'" style="--date-x:'+x+'%" data-lease="'+leases.indexOf(item)+'" aria-label="'+description+'">'+
   '<i aria-hidden="true"></i><span class="lease-event-date"><time datetime="'+item.date+'">'+day+'</time>'+(item.vacant?' · Vacant':'')+'</span></button></div></div>';
 }).join('');
 return '<div class="lease-plan"><div class="lease-key" aria-label="Lease timeline legend"><span><i class="expiry"></i>Lease expiration</span><span><i class="vacancy"></i>Vacancy</span><span><i class="snapshot-line"></i>Demo date · '+dayText(snapshot)+'</span></div>'+
  '<div class="lease-scroll" role="region" aria-label="Lease timeline, horizontally scrollable" tabindex="0"><div class="lease-board">'+
  '<div class="lease-lane lease-header"><div class="lease-lane-name"><strong>Tenant / space</strong></div>'+header+'</div>'+rows+
  '</div></div></div>';
}
function workDetails(id){
 const item=work.find(ticket=>ticket.id===id);
 const states=['Open','In progress','Completed'];
 showDialog(item.id+' · '+item.name,'<div class="modal-body">'+badge(item.priority)+' <p class="muted">'+buildingName(item.building)+' · '+item.owner+' · due '+dayText(item.due)+'</p><h3>Ticket status</h3><div class="fields">'+
 states.map(value=>button(value,'data-ticket-state="'+id+'" data-value="'+value+'"'+(workState(item)===value?' disabled':''),workState(item)===value?'primary':'')).join('')+
 '</div><p class="muted">Demo status changes are saved in this browser.</p></div>');
}
function tenantPage(){
 const activeLeases=leases.filter(item=>matchBuilding(item,ui.tenantBuilding));
 const activeUsage=utilization.filter(item=>matchBuilding(item,ui.tenantBuilding));
 const activeRequests=requests.filter(item=>matchBuilding(item,ui.tenantBuilding)&&(ui.requestState==='all'||slug(item.status)===ui.requestState));
 const chosen=selectBuildings(ui.tenantBuilding);
 const leased=sum(chosen,b=>b.occupied),area=sum(chosen,b=>b.area);
 const renewals=activeLeases.filter(item=>!item.vacant&&item.date<='2027-02-18').length;
 return pageTitle('Occupancy & tenants','Track lease expirations, space use, and tenant service requests.')+
 '<div class="metrics" data-dashboard-panel="tenant-metrics">'+metric('Leased occupancy',area?pct(leased/area*100):'—','',area?num(leased)+' m² occupied':'No leasable space','users','tenants/space')+
 metric('Upcoming renewals',renewals,'','Through 18 February 2027','calendar','tenants/leases/leases')+
 metric('Vacant area',num(area-leased),'m²','Leasable space','building','tenants/leases/leases','blue')+
 metric('Foot traffic today',num(sum(activeUsage,item=>item.footfall)),'','Sample visitor and badge counts','shield','tenants/space')+'</div>'+
 '<div class="stack"><section class="panel pad" data-dashboard-panel="leases">'+panelHead('Lease expiration timeline','Lease deadlines and vacancy dates across the park.',buildingField('tenantBuilding','Tenant building',ui.tenantBuilding))+
 leaseTimeline(activeLeases)+'</section>'+
 '<div class="split equal"><section class="panel pad" data-dashboard-panel="space">'+panelHead('Space utilization','Simulated footfall counts and sensor occupancy.')+
 table(['Building','Footfall','Desks','Rooms'],activeUsage.map(item=>[buildingLink(item.building),numeric(num(item.footfall)),numeric(item.desk===null?'—':pct(item.desk)),numeric(item.room===null?'—':pct(item.room))]),'No sample utilization readings for this building.')+
 '</section><section class="panel pad" data-dashboard-panel="requests">'+panelHead('Tenant portal requests','Service and space requests from tenants.',field('requestState','Tenant request status',[['all','All requests'],['pending','Pending'],['in-progress','In progress'],['completed','Completed']],ui.requestState))+
 (activeRequests.length?'<div class="feed">'+activeRequests.map(item=>'<div class="item"><div><strong>'+item.name+'</strong><p class="muted">'+item.tenant+' · '+buildingName(item.building)+' · '+dayText(item.date)+'</p></div>'+badge(item.status)+'</div>').join('')+'</div>':empty('No tenant requests match these filters.'))+'</section></div></div>';
}
function leaseDetails(index){
 const item=leases[index];
 showDialog(item.tenant+' · '+item.suite,'<div class="modal-body">'+badge(item.vacant?'Vacant':'Lease expiry',item.vacant?'maintenance':'normal')+'<h3>'+buildingName(item.building)+'</h3><p>'+num(item.area)+' m² · '+(item.vacant?'Available from ':'Expires on ')+dayText(item.date)+' '+item.date.slice(0,4)+'</p></div>');
}
let accessTick=0;
let accessLog=accessSamples.map((record,index)=>({...record,time:new Date(scenarioDate.getTime()-index*72000)}));
function advanceAccess(){
 const record=accessSamples[accessTick%accessSamples.length];
 accessTick++;
 const time=new Date(scenarioDate.getTime()+accessTick*10000);
 accessLog=[{...record,time},...accessLog].slice(0,20);
}
const accessResults=[['all','All results'],['Granted','Granted'],['Denied','Denied']];
function accessRows(){
 const rows=accessLog.filter(item=>matchBuilding(item,ui.accessBuilding)&&(ui.accessResult==='all'||ui.accessResult===item.state)).slice(0,6);
 return table(['Cairo time','Event','Location','Result'],rows.map(item=>[
 nowrap(timeFormat.format(item.time)),'<strong>'+item.event+'</strong><span class="sub">'+item.identity+'</span>',
 '<strong>'+item.location+'</strong><span class="sub">'+buildingName(item.building)+'</span>',badge(item.state)
 ]),'No demo access events match these filters.');
}
function securityPage(){
 const cam=cameras.find(camera=>camera.id===ui.camera);
 const listed=incidents.filter(item=>matchBuilding(item,ui.incidentBuilding));
 const active=securityAlarms.filter(item=>item.state==='Active').length;
 return pageTitle('Security & access control','Review access events, camera previews, alarms, and incident reports.')+
 '<div class="metrics" data-dashboard-panel="security-metrics">'+metric('Active security alarms',active,'','Portfolio-wide','bell','security/incidents/alarms','alert')+
 metric('Cameras available',cameras.filter(item=>item.state==='Normal').length+' / '+cameras.length,'','Simulated camera inventory','shield','security/cameras')+
 metric('Open incidents',incidents.filter(item=>item.status==='Open').length,'','Portfolio-wide','tool','security/incidents/incidents')+
 metric('Denied entries',accessLog.filter(item=>item.state==='Denied').length,'','In the current demo feed','users','security/access/access?accessResult=Denied','blue')+'</div>'+
 '<div class="stack"><div class="split"><section class="panel pad" data-dashboard-panel="access">'+panelHead('Access logs',ui.accessPaused?'Demo feed paused':'Simulated events update every 10 seconds.',buildingField('accessBuilding','Access event building',ui.accessBuilding)+field('accessResult','Access event result',accessResults,ui.accessResult)+button(ui.accessPaused?'Resume feed':'Pause feed','data-access-toggle'))+
 '<div id="access-feed">'+accessRows()+'</div></section>'+
 '<section class="panel pad cctv-detail-panel">'+panelHead('Camera feeds','Simulated camera preview',field('camera','Select security camera',cameras.map(item=>[item.id,item.name]),ui.camera))+
 cameraDetailVideo(cam)+
 '<div class="fields">'+badge(cam.state,slug(cam.state))+'<span class="muted">'+buildingName(cam.building)+'</span></div></section></div>'+
 '<div class="split equal"><section class="panel pad" data-dashboard-panel="alarms">'+panelHead('Alarm feed','Door and camera events across the site.')+
 table(['Alarm','Building','Time','State'],securityAlarms.map(item=>['<strong>'+item.name+'</strong><span class="sub">'+item.place+'</span>',buildingName(item.building),nowrap(item.time),badge(item.state,item.state==='Closed'?'closed':slug(item.level))]))+
 '</section><section class="panel pad" data-dashboard-panel="incidents">'+panelHead('Incident reports','Security and safety events by building.',buildingField('incidentBuilding','Incident building',ui.incidentBuilding))+
 (listed.length?'<div class="feed">'+listed.map(item=>'<div class="item incident"><div><button class="text-button" data-incident="'+item.id+'">'+item.title+'</button><p class="muted">'+buildingName(item.building)+' · '+dayText(item.date)+'</p></div>'+badge(item.status)+'</div>').join('')+'</div>':empty('No incident reports match this building.'))+'</section></div></div>';
}
function incidentDetails(id){
 const item=incidents.find(incident=>incident.id===id);
 showDialog(item.id+' · '+item.title,'<div class="modal-body">'+badge(item.status)+'<p class="muted">'+buildingName(item.building)+' · '+dayText(item.date)+'</p><h3>Incident summary</h3><p>'+item.detail+'</p></div>');
}