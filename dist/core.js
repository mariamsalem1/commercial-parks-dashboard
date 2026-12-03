'use strict';
const icons={
 brand:'<path d="M3 20V9l6-5 6 5v11M9 20V9l6-5 6 5v11M3 20h18"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 10-12h-7z"/>',tool:'<path d="M14 6a5 5 0 0 0-6.5 6.5L3 17a2 2 0 0 0 3 3l4.5-4.5A5 5 0 0 0 17 9l-3 3-3-3z"/>',
 users:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 4a3 3 0 0 1 0 6m1 4a5 5 0 0 1 4 5"/>',
 shield:'<path d="M12 22c5-2 8-5 8-10V5l-8-3-8 3v7c0 5 3 8 8 10z"/><path d="m9 12 2 2 4-4"/>',
 chart:'<path d="M4 3v17h17M7 16l4-5 4 2 5-6"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 8-3 8-3 10h18c0-2-3-2-3-10m-8 13h4"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',building:'<path d="M4 21h16M6 21V5l7-2v18m0-13h5v13M9 8h1m-1 4h1m-1 4h1m5-4h1m-1 4h1"/>',
 money:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h1m10 0h1"/>',water:'<path d="M12 3c3 4 7 8 7 12a7 7 0 0 1-14 0c0-4 4-8 7-12Z"/>',
 leaf:'<path d="M20 4c-6 0-13 2-13 8a5 5 0 0 0 5 5c6 0 8-7 8-13ZM4 20l10-10"/>',download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>'
};
const ui={
  page:'portfolio',building:'B01',rank:'work',utility:'energy',utilityBuilding:'all',utilityRange:'24h',
  workBuilding:'all',workState:'all',workSort:'priority',pmOffset:0,pmDate:'',
  tenantBuilding:'all',requestState:'all',camera:'CAM-02',accessBuilding:'all',accessResult:'all',accessPaused:false,incidentBuilding:'all',
  period:'2026-11',financeBuilding:'all',financeCategory:'all',
};
const sections={
 portfolio:['Portfolio overview','grid'],buildings:['Buildings','building'],energy:['Energy & utilities','bolt'],security:['Security & access','shield'],
 maintenance:['Maintenance & assets','tool'],tenants:['Occupancy & tenants','users'],financials:['Financials & reporting','chart']
};
const node=document.getElementById('page');
const dialog=document.getElementById('dialog');
const toastBox=document.getElementById('toast');
const format=new Intl.NumberFormat('en-EG',{maximumFractionDigits:1});
const num=value=>format.format(value);
const money=value=>'EGP '+num(Math.round(value));
const compact=value=>num(value/1000000);
const pct=value=>num(value)+'%';
const dayText=date=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
const snapshot='2026-11-18';
const timeFormat=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Africa/Cairo'});
const icon=name=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>';
const slug=value=>value.toLowerCase().replaceAll(' ','-');
const badge=(label,style=slug(label))=>'<span class="badge '+style+'"><i></i>'+label+'</span>';
const button=(label,attr='',style='')=>'<button type="button" class="button '+style+'" '+attr+'>'+label+'</button>';
const field=(key,label,options,value)=>'<select class="select" data-field="'+key+'" aria-label="'+label+'">'+options.map(([id,name])=>'<option value="'+id+'"'+(id===value?' selected':'')+'>'+name+'</option>').join('')+'</select>';
const buildingField=(key,label,value)=>field(key,label,[['all','All buildings'],...buildings.map(b=>[b.id,b.name])],value);
const segments=(key,label,options,value)=>'<div class="segments" role="group" aria-label="'+label+'">'+options.map(([id,name])=>'<button type="button" data-segment="'+key+'" data-value="'+id+'" aria-pressed="'+(id===value)+'">'+name+'</button>').join('')+'</div>';
const pageTitle=(title,subtitle)=>'<header class="page-title"><div><h1 tabindex="-1">'+title+'</h1><p>'+subtitle+'</p></div><span class="date">'+icon('calendar')+' 18 Nov 2026 sample</span></header>';
const panelHead=(title,note='',actions='')=>'<div class="panel-head"><div><h2>'+title+'</h2>'+(note?'<p class="muted">'+note+'</p>':'')+'</div>'+(actions?'<div class="fields">'+actions+'</div>':'')+'</div>';
const cardLink=(target,style,content)=>'<a class="card-action '+style+'" href="#'+target+'">'+content+'</a>';
const metric=(label,value,unit,note,mark,target,accent='')=>cardLink(target,'metric','<div class="metric-head"><span>'+label+'</span><span class="metric-icon '+accent+'">'+icon(mark)+'</span></div><strong class="metric-value">'+value+(unit?'<span class="unit">'+unit+'</span>':'')+'</strong><p>'+note+'</p>');
const empty=message=>'<p class="empty">'+message+'</p>';
const sum=(items,get)=>items.reduce((total,item)=>total+get(item),0);
const selectBuildings=id=>id==='all'?buildings:[buildById[id]];
const occupiedRate=b=>b.area?b.occupied/b.area*100:null;
const parkOccupancy=()=>sum(buildings,b=>b.occupied)/sum(buildings,b=>b.area)*100;
const buildingName=id=>buildById[id].name;
const buildingLink=id=>'<button class="text-button" data-building="'+id+'">'+buildingName(id)+'</button>';
const matchBuilding=(item,id)=>id==='all'||item.building===id;
let workChanges={};
try{
 const saved=JSON.parse(localStorage.getItem('meridian-work-states')||'{}');
 if(saved&&typeof saved==='object') workChanges=saved;
}catch{}
const workState=item=>['Open','In progress','Completed'].includes(workChanges[item.id])?workChanges[item.id]:item.state;
const overdue=item=>workState(item)!=='Completed'&&item.due<snapshot;
const openCount=id=>work.filter(item=>matchBuilding(item,id)&&workState(item)!=='Completed').length;
const criticalCount=()=>work.filter(item=>item.priority==='Critical'&&workState(item)!=='Completed').length+securityAlarms.filter(item=>item.level==='Critical'&&item.state==='Active').length;
const buildingStatus=b=>securityAlarms.some(item=>item.building===b.id&&item.level==='Critical'&&item.state==='Active')||work.some(item=>item.building===b.id&&item.priority==='Critical'&&workState(item)!=='Completed')?'Critical':b.status==='Maintenance'||work.some(item=>item.building===b.id&&overdue(item))?'Maintenance':'Normal';
const financeRow=(building,category,period)=>{
 const b=buildings.indexOf(buildById[building]),c=financeCategories.indexOf(category),f=periods[period];
 return {building,category,budget:Math.round(budgets[b][c]*f.budget),actual:Math.round(budgets[b][c]*actualRates[b][c]*f.actual)};
};
const financeRows=(period,building='all',category='all')=>selectBuildings(building).flatMap(b=>financeCategories.filter(c=>category==='all'||c===category).map(c=>financeRow(b.id,c,period)));
const monthlyNoi=period=>periods[period].income-sum(financeRows(period),row=>row.actual);
function table(head,rows,note){
 if(!rows.length) return empty(note||'No records match these filters.');
 return '<div class="table-wrap" tabindex="0" role="region" aria-label="Scrollable table"><table class="table"><thead><tr>'+head.map(label=>'<th scope="col">'+label+'</th>').join('')+'</tr></thead><tbody>'+rows.map(cells=>'<tr>'+cells.map(cell=>typeof cell==='object'?'<td class="'+cell.class+'">'+cell.text+'</td>':'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
const numeric=text=>({class:'numeric',text});
const nowrap=text=>({class:'nowrap',text});
const bar=(value,style='')=>'<span class="bar" aria-hidden="true"><i class="'+style+'" style="width:'+Math.min(Math.max(0,value),100)+'%"></i></span>';
const buildingImg=(b,decorative=false)=>'<img src="assets/'+b.image+'.jpg" alt="'+(decorative?'':b.alt)+'">';
function showDialog(title,body){
 dialog.innerHTML='<div class="modal-head"><h2 id="dialog-title">'+title+'</h2>'+button('Close','data-close autofocus','dialog-close')+'</div>'+body;
 if(!dialog.open) dialog.showModal();
}
function notify(message){
 toastBox.textContent=message;toastBox.hidden=false;
 window.clearTimeout(notify.timer);
 notify.timer=window.setTimeout(()=>toastBox.hidden=true,3500);
}
const photoDetails=b=>'<div class="modal-photo">'+buildingImg(b)+'</div><div class="modal-body">'+badge(buildingStatus(b))+'<p class="muted">'+b.id+' · '+b.kind+' · '+b.zone+'</p><div class="site-grid"><div><span class="muted">Occupancy</span><strong>'+(b.area?pct(occupiedRate(b)):'No leasable area')+'</strong></div><div><span class="muted">Electricity today</span><strong>'+num(b.energy)+' kWh</strong></div><div><span class="muted">Water today</span><strong>'+num(b.water)+' m³</strong></div><div><span class="muted">Open work orders</span><strong>'+openCount(b.id)+'</strong></div></div>'+button('View work orders','data-to-work="'+b.id+'"','primary')+'</div>';
const deviceContext=canvas=>{
 const {width,height}=canvas.getBoundingClientRect();
 if(!width||!height) return null;
 const scale=window.devicePixelRatio||1;
 canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
 const ctx=canvas.getContext('2d');ctx.scale(scale,scale);
 return {ctx,width,height};
};