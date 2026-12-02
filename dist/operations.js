'use strict';
const workOptions=[['all','All work orders'],['open','Open'],['in-progress','In progress'],['overdue','Overdue'],['completed','Completed']];
const priorityOrder={Critical:0,High:1,Medium:2,Low:3};
function maintenancePage(){
 const rows=work.filter(item=>matchBuilding(item,ui.workBuilding)&&(ui.workState==='all'||(ui.workState==='overdue'?overdue(item):slug(workState(item))===ui.workState)));
 const sorters={
  priority:(a,b)=>priorityOrder[a.priority]-priorityOrder[b.priority]||a.due.localeCompare(b.due),
  due:(a,b)=>a.due.localeCompare(b.due)||priorityOrder[a.priority]-priorityOrder[b.priority],
  building:(a,b)=>buildingName(a.building).localeCompare(buildingName(b.building))||priorityOrder[a.priority]-priorityOrder[b.priority]
 };
 rows.sort(sorters[ui.workSort]);
 const scopedAssets=assets.filter(asset=>matchBuilding(asset,ui.workBuilding)).sort((a,b)=>a.health-b.health);
 return pageTitle('Maintenance & assets','Manage work orders, preventive inspections, and equipment health.')+
 '<div class="metrics">'+metric('Active work orders',openCount('all'),'','Open and in progress','tool')+
 metric('Overdue work orders',work.filter(overdue).length,'','Past due in this sample','bell','alert')+
 metric('Upcoming inspections',inspections.filter(item=>item.date>=snapshot).length,'','Across the demo schedule','calendar')+
 metric('Assets to inspect',assets.filter(asset=>asset.health<70).length,'','Health score below 70','chart','blue')+'</div>'+
 '<div class="stack"><section class="panel pad">'+panelHead('Work order queue',rows.length+' '+(rows.length===1?'work order':'work orders'),buildingField('workBuilding','Work order building',ui.workBuilding)+
 field('workState','Work order status',workOptions,ui.workState)+field('workSort','Sort work orders by',[['priority','Sort by priority'],['due','Sort by due date'],['building','Sort by building']],ui.workSort))+
 table(['Work order','Building','Priority','Due','Status','Action'],rows.map(item=>[
 '<strong>'+item.name+'</strong><span class="sub">'+item.id+' · '+item.owner+'</span>',nowrap(buildingName(item.building)),badge(item.priority),
 nowrap(dayText(item.due)+(overdue(item)?'<span class="sub">'+badge('Overdue')+'</span>':'')),badge(workState(item)),button('Open ticket','data-work="'+item.id+'" aria-label="Open '+item.id+'"')
 ]))+'</section><div class="split equal"><section class="panel pad">'+calendarPanel()+'</section>'+
 '<section class="panel pad">'+panelHead('Asset lifecycle &amp; health','Simulated health scores and replacement horizons.')+
 (scopedAssets.length?'<div class="meter-list">'+scopedAssets.map(asset=>'<div class="item"><div><strong>'+asset.name+' · '+asset.id+'</strong><p class="muted">'+buildingName(asset.building)+' · '+asset.years+' of '+asset.life+' service years</p><p class="muted">'+asset.warning+'</p></div><div class="bar-scale" aria-label="Health score '+asset.health+' out of 100">'+bar(asset.health,asset.health<50?'critical':asset.health<70?'warning':'')+'<span>'+asset.health+'</span></div></div>').join('')+'</div>':empty('No assets match this building.'))+'</section></div></div>';
}
function calendarPanel(){
 const date=new Date(Date.UTC(2026,10+ui.pmOffset,1));
 const year=date.getUTCFullYear(),month=date.getUTCMonth();
 const key=year+'-'+String(month+1).padStart(2,'0');
 const label=date.toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
 const first=(date.getUTCDay()+6)%7,last=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 const events=inspections.filter(item=>item.date.startsWith(key)&&matchBuilding(item,ui.workBuilding));
 const shown=ui.pmDate?events.filter(item=>item.date===ui.pmDate):events.filter(item=>item.date>=snapshot);
 const days=Array.from({length:last},(_,i)=>{
  const value=key+'-'+String(i+1).padStart(2,'0'),count=events.filter(item=>item.date===value).length;
  return '<button type="button" class="'+(count?'event':'')+'" data-pm-day="'+value+'" aria-pressed="'+(ui.pmDate===value)+'" aria-label="'+dayText(value)+(count?', '+count+' inspection':'')+'">'+(i+1)+'</button>';
 });
 return panelHead('Preventive maintenance',label,button('Previous','data-pm-step="-1" aria-label="Previous month"')+button('Next','data-pm-step="1" aria-label="Next month"'))+
 '<div class="calendar" aria-label="'+label+' inspection calendar">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=>'<span class="weekday">'+day+'</span>').join('')+
 '<span aria-hidden="true"></span>'.repeat(first)+days.join('')+'</div>'+
 '<div class="schedule-feed">'+(ui.pmDate?button('Show full month','data-pm-day=""'):'')+(shown.length?shown.map(item=>'<div class="item"><div><strong>'+item.title+'</strong><p class="muted">'+buildingName(item.building)+' · '+item.category+'</p></div><time datetime="'+item.date+'">'+dayText(item.date)+'</time></div>').join(''):empty('No inspections scheduled for this selection.'))+'</div>';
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
 '<div class="metrics">'+metric('Leased occupancy',area?pct(leased/area*100):'—','',area?num(leased)+' m² occupied':'No leasable space','users')+
 metric('Upcoming renewals',renewals,'','Through 18 February 2027','calendar')+
 metric('Vacant area',num(area-leased),'m²','Leasable space','building','blue')+
 metric('Foot traffic today',num(sum(activeUsage,item=>item.footfall)),'','Sample visitor and badge counts','shield')+'</div>'+
 '<div class="stack"><section class="panel pad">'+panelHead('Lease expiration timeline','Sample leases and vacancies · November 2026 to April 2027',buildingField('tenantBuilding','Tenant building',ui.tenantBuilding))+
 (activeLeases.length?'<div class="timeline" tabindex="0" role="region" aria-label="Scrollable lease timeline"><div class="timeline-head"><span>Tenant / space</span>'+timelineLabels.map(label=>'<span>'+label+'</span>').join('')+'</div>'+
 activeLeases.map(item=>{
  const column=(Number(item.date.slice(5,7))-11+12)%12+2;
  const name=item.tenant+' · '+item.suite;
  return '<div class="lease-row"><span class="label" title="'+name+'">'+name+'</span>'+timelineLabels.map((_,i)=>'<span class="slot" style="grid-column:'+(i+2)+'" aria-hidden="true"></span>').join('')+
  '<button class="lease-mark '+(item.vacant?'vacant':'')+'" style="grid-column:'+column+'" data-lease="'+leases.indexOf(item)+'" aria-label="'+name+', '+(item.vacant?'available':'expires')+' '+dayText(item.date)+'">'+(item.vacant?'Vacant':dayText(item.date))+'</button></div>';
 }).join('')+'</div>':empty('No sample lease milestones for this building.'))+'</section>'+
 '<div class="split equal"><section class="panel pad">'+panelHead('Space utilization','Simulated footfall counts and sensor occupancy.')+
 table(['Building','Footfall','Desks','Rooms'],activeUsage.map(item=>[buildingLink(item.building),numeric(num(item.footfall)),numeric(item.desk===null?'—':pct(item.desk)),numeric(item.room===null?'—':pct(item.room))]),'No sample utilization readings for this building.')+
 '</section><section class="panel pad">'+panelHead('Tenant portal requests','Service and space requests from tenants.',field('requestState','Tenant request status',[['all','All requests'],['pending','Pending'],['in-progress','In progress'],['completed','Completed']],ui.requestState))+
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
function accessRows(){
 const rows=accessLog.filter(item=>matchBuilding(item,ui.accessBuilding)).slice(0,6);
 return table(['Cairo time','Event','Location','Result'],rows.map(item=>[
 nowrap(timeFormat.format(item.time)),'<strong>'+item.event+'</strong><span class="sub">'+item.identity+'</span>',
 '<strong>'+item.location+'</strong><span class="sub">'+buildingName(item.building)+'</span>',badge(item.state)
 ]),'No demo access events for this building.');
}
function securityPage(){
 const cam=cameras.find(camera=>camera.id===ui.camera);
 const listed=incidents.filter(item=>matchBuilding(item,ui.incidentBuilding));
 const active=securityAlarms.filter(item=>item.state==='Active').length;
 return pageTitle('Security & access control','Review access events, camera previews, alarms, and incident reports.')+
 '<div class="metrics">'+metric('Active security alarms',active,'','Portfolio-wide','bell','alert')+
 metric('Cameras available',cameras.filter(item=>item.state==='Normal').length+' / '+cameras.length,'','Simulated camera inventory','shield')+
 metric('Open incidents',incidents.filter(item=>item.status==='Open').length,'','Portfolio-wide','tool')+
 metric('Denied entries',accessLog.filter(item=>item.state==='Denied').length,'','In the current demo feed','users','blue')+'</div>'+
 '<div class="stack"><div class="split"><section class="panel pad">'+panelHead('Access logs',ui.accessPaused?'Demo feed paused':'Simulated events update every 10 seconds.',buildingField('accessBuilding','Access event building',ui.accessBuilding)+button(ui.accessPaused?'Resume feed':'Pause feed','data-access-toggle'))+
 '<div id="access-feed">'+accessRows()+'</div></section>'+
 '<section class="panel pad">'+panelHead('Camera feeds','Simulated camera preview',field('camera','Select security camera',cameras.map(item=>[item.id,item.name]),ui.camera))+
 '<figure class="camera-feed '+slug(cam.state)+'">'+buildingImg(buildById[cam.building])+'<span class="camera-tag">SAMPLE STILL</span><figcaption><strong>'+cam.name+'</strong><span>'+cam.id+'</span></figcaption></figure>'+
 '<div class="fields">'+badge(cam.state,slug(cam.state))+'<span class="muted">'+buildingName(cam.building)+'</span></div></section></div>'+
 '<div class="split equal"><section class="panel pad">'+panelHead('Alarm feed','Door and camera events across the site.')+
 table(['Alarm','Building','Time','State'],securityAlarms.map(item=>['<strong>'+item.name+'</strong><span class="sub">'+item.place+'</span>',buildingName(item.building),nowrap(item.time),badge(item.state,item.state==='Closed'?'closed':slug(item.level))]))+
 '</section><section class="panel pad">'+panelHead('Incident reports','Security and safety events by building.',buildingField('incidentBuilding','Incident building',ui.incidentBuilding))+
 (listed.length?'<div class="feed">'+listed.map(item=>'<div class="item incident"><div><button class="text-button" data-incident="'+item.id+'">'+item.title+'</button><p class="muted">'+buildingName(item.building)+' · '+dayText(item.date)+'</p></div>'+badge(item.status)+'</div>').join('')+'</div>':empty('No incident reports match this building.'))+'</section></div></div>';
}
function incidentDetails(id){
 const item=incidents.find(incident=>incident.id===id);
 showDialog(item.id+' · '+item.title,'<div class="modal-body">'+badge(item.status)+'<p class="muted">'+buildingName(item.building)+' · '+dayText(item.date)+'</p><h3>Incident summary</h3><p>'+item.detail+'</p></div>');
}