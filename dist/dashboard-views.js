'use strict';

const dashboardViews={
 portfolio:{source:()=>portfolioPage(),tabs:[
  ['overview','Overview'],['site-map','Site Map','site-map'],['comparison','Building Comparison','portfolio-metrics','comparison']
 ]},
 energy:{source:()=>energyPage(),tabs:[
  ['overview','Overview'],['demand','Demand & Trends','demand','peak'],['usage','Building Usage & ESG','energy-metrics','usage','esg']
 ]},
 maintenance:{source:()=>maintenancePage(),tabs:[
  ['overview','Overview'],['work-orders','Work Orders','maintenance-metrics','work-orders'],['calendar','Maintenance Calendar','calendar'],['assets','Asset Health','assets']
 ]},
 tenants:{source:()=>tenantPage(),tabs:[
  ['overview','Overview'],['leases','Lease Timeline','tenant-metrics','leases'],['space','Space Utilization','space'],['requests','Tenant Requests','requests']
 ]},
 security:{source:()=>securityPage(),tabs:[
  ['overview','Overview'],['cameras','Cameras'],['access','Access Logs','security-metrics','access'],['incidents','Alarms & Incidents','alarms','incidents']
 ]},
 financials:{source:()=>financialsPage(),tabs:[
  ['overview','Overview'],['costs','Budget vs. Actuals','finance-metrics','costs'],['reports','Reports','reports']
 ]}
};

let dashboardView='overview';

function dashboardBody(){
 const section=dashboardViews[ui.page];
 if(!section) return pageFunctions[ui.page]();
 const tab=section.tabs.find(([id])=>id===dashboardView);
 const [id,label,...panels]=tab;
 const links=section.tabs.map(([key,name])=>
  '<a href="#'+ui.page+(key==='overview'?'':'/'+key)+'"'+(id===key?' aria-current="page"':'')+'>'+name+'</a>'
 ).join('');
 const navigation='<nav class="dashboard-tabs" aria-label="'+studioNav[ui.page]+' views">'+links+'</nav>';
 if(id==='overview') return navigation+'<div class="dashboard-scroll">'+pageFunctions[ui.page]()+'</div>';
 const filters={
  calendar:()=>buildingField('workBuilding','Inspection building',ui.workBuilding),
  assets:()=>buildingField('workBuilding','Asset building',ui.workBuilding),
  space:()=>buildingField('tenantBuilding','Tenant building',ui.tenantBuilding),
  requests:()=>buildingField('tenantBuilding','Tenant building',ui.tenantBuilding),
  reports:()=>field('period','Report period',Object.entries(periods).map(([key,value])=>[key,value.label]),ui.period)
 };
 const filter=Object.hasOwn(filters,id)?filters[id]():'';
 const head='<div class="dashboard-detail-heading"><h1 tabindex="-1">'+label+'</h1>'+(filter?'<div class="fields">'+filter+'</div>':'')+'</div>';
 if(id==='cameras') return navigation+'<div class="dashboard-scroll"><div class="dashboard-detail camera-workspace">'+head+
  '<section class="panel pad">'+panelHead('Live Cameras','Simulated footage',cameraWallControls())+cameraWall()+'</section></div></div>';
 const source=document.createElement('template');
 source.innerHTML=section.source();
 const contents=panels.map(key=>source.content.querySelector('[data-dashboard-panel="'+key+'"]').outerHTML).join('');
 const layout=['demand','usage','incidents'].includes(id)?' dashboard-panels-pair':'';
 return navigation+'<div class="dashboard-scroll"><div class="dashboard-detail detail-'+id+'">'+head+
  '<div class="dashboard-panels'+layout+'">'+contents+'</div></div></div>';
}
