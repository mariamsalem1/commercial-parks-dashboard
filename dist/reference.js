'use strict';
const navigationLabels={
 portfolio:'Overview',buildings:'Buildings',energy:'Utilities',security:'Security',
 maintenance:'Maintenance',tenants:'Tenants',financials:'Financials'
};
const landmarks=[['B01','Building A'],['B02','Building B'],['B04','Retail Plaza']];
const parkZoomLevels=[1,1.12,1.25,1.4];
let parkZoom=0;
let parkScope='all';
const pinIcon='<svg class="icon" viewBox="0 0 28 34" aria-hidden="true"><path fill-rule="evenodd" d="M14 1.5a11.5 11.5 0 0 0-11.5 11.4c0 8.2 11.5 19.6 11.5 19.6S25.5 21.1 25.5 12.9A11.5 11.5 0 0 0 14 1.5Zm0 5.4a5.8 5.8 0 1 1 0 11.6 5.8 5.8 0 0 1 0-11.6Z"/></svg>';
function openingMetric(symbol,value,label,page){
 return '<button type="button" class="opening-kpi" data-page="'+page+'">'+icon(symbol)+'<div><strong>'+value+'</strong><span>'+label+'</span></div></button>';
}
function openingOverview(){
 const activeAlerts=work.filter(item=>item.priority==='Critical'&&workState(item)!=='Completed').length+
  securityAlarms.filter(alarm=>alarm.state==='Active').length;
 return '<section class="opening" aria-labelledby="opening-title">'+
  '<div class="opening-scene"><div class="scene-layer"><img src="assets/park-dusk.png" alt="Commercial park at dusk with illuminated office towers, palm-lined paths and the Cairo skyline" fetchpriority="high">'+
  '<video class="home-video" muted loop playsinline preload="none" aria-hidden="true" src="assets/opening-1080p.mp4"></video>'+
  '<div class="opening-markers" role="group" aria-label="Park landmarks">'+landmarks.map(([id,label])=>openingLandmark(id,label)).join('')+'</div></div></div>'+
  '<div class="opening-shade"></div><div class="opening-title">'+
  '<h1 id="opening-title" tabindex="-1">Commercial<br>Parks</h1><p>Portfolio Overview</p>'+
  '<label class="park-filter"><span class="visually-hidden">Filter by park</span><select id="park-scope"><option value="all"'+(parkScope==='all'?' selected':'')+'>All Parks</option><option value="meridian"'+(parkScope==='meridian'?' selected':'')+'>Meridian Park</option></select></label></div>'+
  '<div class="opening-kpis" aria-label="Portfolio highlights">'+openingMetric('building',buildings.length,'Buildings','buildings')+openingMetric('users',pct(parkOccupancy()),'Occupancy','tenants')+openingMetric('bell',activeAlerts,'Active Alerts','security')+'</div>'+
  '<button type="button" class="opening-motion" aria-label="Play opening video" title="Play opening video">'+motionIcons.play+'</button>'+
  '<div class="opening-zoom" role="group" aria-label="Park scene zoom">'+
  '<button type="button" data-zoom="-1" aria-label="Zoom out">−</button><button type="button" data-zoom="1" aria-label="Zoom in">+</button></div></section>';
}
function updateZoom(){
 const layer=node.querySelector('.scene-layer');
 if(!layer) return;
 const scale=parkZoomLevels[parkZoom];
 layer.style.setProperty('--zoom',scale);
 layer.style.setProperty('--pin-scale',1/scale);
 node.querySelector('[data-zoom="-1"]').disabled=parkZoom===0;
 node.querySelector('[data-zoom="1"]').disabled=parkZoom===parkZoomLevels.length-1;
}
document.addEventListener('click',event=>{
 const zoom=event.target.closest('[data-zoom]');
 if(!zoom) return;
 parkZoom=Math.max(0,Math.min(parkZoomLevels.length-1,parkZoom+Number(zoom.dataset.zoom)));
 updateZoom();
 if(zoom.disabled) node.querySelector('[data-zoom="'+(-Number(zoom.dataset.zoom))+'"]').focus();
});
document.addEventListener('change',event=>{
 if(event.target.id==='park-scope') parkScope=event.target.value;
});