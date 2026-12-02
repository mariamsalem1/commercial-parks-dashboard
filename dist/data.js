'use strict';
const buildings = [
 {id:'B01',name:'North Tower',short:'North',image:'north',alt:'Blue glass tower framed by trees',kind:'Office',area:12400,occupied:12028,energy:12480,water:145,hvac:5860,solar:1140,zone:'North campus',status:'Normal',x:27,y:15},
 {id:'B02',name:'East Tower',short:'East',image:'east',alt:'Cream stone office tower and palm trees',kind:'Office',area:10100,occupied:9494,energy:11540,water:127,hvac:6100,solar:740,zone:'East campus',status:'Critical',x:70,y:18},
 {id:'B03',name:'West Tower',short:'West',image:'west',alt:'Steel blue office tower with horizontal glazing',kind:'Office',area:11200,occupied:10640,energy:10940,water:134,hvac:5260,solar:1030,zone:'West campus',status:'Normal',x:25,y:45},
 {id:'B04',name:'Retail Pavilion',short:'Retail',image:'retail',alt:'Retail promenade with glass storefronts and outdoor seating',kind:'Retail',area:6800,occupied:5916,energy:8340,water:98,hvac:3700,solar:830,zone:'Promenade',status:'Normal',x:73,y:46},
 {id:'B05',name:'Central Plant',short:'Plant',image:'plant',alt:'Low-rise utility building with exterior louvers',kind:'Utilities',area:0,occupied:0,energy:4210,water:84,hvac:2940,solar:350,zone:'Service court',status:'Maintenance',x:24,y:72},
 {id:'B06',name:'Parking Hub',short:'Parking',image:'parking',alt:'Parking structure with a dark slatted facade',kind:'Parking',area:0,occupied:0,energy:1760,water:17,hvac:280,solar:970,zone:'South gate',status:'Normal',x:77,y:74}
];
const buildById = Object.fromEntries(buildings.map(building=>[building.id,building]));
const scenarioDate = new Date('2026-11-18T09:42:00+02:00');
const work = [
 {id:'WO-1048',building:'B02',name:'Investigate AHU supply air temperature',priority:'Critical',due:'2026-11-17',state:'Open',owner:'HVAC team'},
 {id:'WO-1047',building:'B05',name:'Check chilled water pump vibration',priority:'High',due:'2026-11-18',state:'In progress',owner:'Plant operations'},
 {id:'WO-1046',building:'B04',name:'Replace loading bay door seal',priority:'Medium',due:'2026-11-24',state:'Open',owner:'Facilities'},
 {id:'WO-1045',building:'B03',name:'Service level 3 air filters',priority:'Medium',due:'2026-11-21',state:'In progress',owner:'HVAC team'},
 {id:'WO-1044',building:'B06',name:'Replace south ramp lighting',priority:'Low',due:'2026-11-16',state:'Open',owner:'Electrical team'},
 {id:'WO-1043',building:'B01',name:'Check elevator door sensors',priority:'High',due:'2026-11-25',state:'Open',owner:'Lift contractor'},
 {id:'WO-1041',building:'B01',name:'Calibrate main water meter',priority:'Low',due:'2026-11-15',state:'Completed',owner:'Facilities'}
];
const inspections = [
 {date:'2026-11-19',building:'B01',title:'Elevator door and sensor inspection',category:'Elevators'},
 {date:'2026-11-21',building:'B05',title:'Quarterly chiller service',category:'HVAC'},
 {date:'2026-11-24',building:'B04',title:'Fire panel and detector inspection',category:'Fire safety'},
 {date:'2026-11-27',building:'B06',title:'Emergency lighting inspection',category:'Fire safety'},
 {date:'2026-12-03',building:'B03',title:'Elevator brake and drive inspection',category:'Elevators'},
 {date:'2026-12-08',building:'B05',title:'Generator load test',category:'Electrical'},
 {date:'2027-01-11',building:'B02',title:'Quarterly air handling service',category:'HVAC'}
];
const assets = [
 {id:'AHU-02',name:'Air handling unit',building:'B02',health:41,years:11,life:15,warning:'High simulated failure risk · fan bearing vibration'},
 {id:'CH-01',name:'Chiller',building:'B05',health:64,years:14,life:20,warning:'Inspect chilled water pump · vibration trending up'},
 {id:'GEN-01',name:'Standby generator',building:'B05',health:89,years:7,life:25,warning:'Within normal operating range'},
 {id:'ELV-01',name:'Passenger elevator',building:'B01',health:92,years:5,life:25,warning:'Within normal operating range'},
 {id:'RTU-04',name:'Rooftop unit',building:'B04',health:80,years:8,life:15,warning:'Within normal operating range'},
 {id:'EF-06',name:'Garage exhaust fan',building:'B06',health:84,years:6,life:16,warning:'Within normal operating range'}
];
const leases = [
 {tenant:'Orion Consulting',building:'B01',suite:'Suite 410',date:'2026-12-09',area:930},
 {tenant:'Atlas Software',building:'B02',suite:'Suite 220',date:'2027-01-14',area:760},
 {tenant:'Available space',building:'B04',suite:'Unit R18',date:'2026-11-18',area:480,vacant:true},
 {tenant:'Rowan Partners',building:'B03',suite:'Suite 350',date:'2027-02-16',area:1150},
 {tenant:'Juniper Coffee',building:'B04',suite:'Unit R05',date:'2027-03-22',area:270},
 {tenant:'Harbour Design',building:'B01',suite:'Suite 180',date:'2027-04-08',area:620}
];
const utilization = [
 {building:'B01',footfall:407,desk:73,room:69},{building:'B02',footfall:318,desk:66,room:61},
 {building:'B03',footfall:365,desk:71,room:74},{building:'B04',footfall:543,desk:null,room:null}
];
const requests = [
 {id:'TR-202',building:'B01',name:'Conference room booking',tenant:'Orion Consulting',date:'2026-11-20',status:'Pending'},
 {id:'TR-201',building:'B02',name:'After-hours HVAC request',tenant:'Atlas Software',date:'2026-11-19',status:'In progress'},
 {id:'TR-199',building:'B06',name:'Visitor parking passes',tenant:'Rowan Partners',date:'2026-11-18',status:'Completed'},
 {id:'TR-197',building:'B04',name:'Delivery bay reservation',tenant:'Juniper Coffee',date:'2026-11-21',status:'Pending'}
];
const cameras = [
 {id:'CAM-01',building:'B06',name:'Park Entrance',state:'Normal',asset:'entrance',revision:'grounded'},
 {id:'CAM-02',building:'B01',name:'Main Lobby',state:'Normal',asset:'lobby'},
 {id:'CAM-03',building:'B06',name:'Parking Area',state:'Normal',asset:'parking',revision:'grounded'},
 {id:'CAM-04',building:'B04',name:'Retail Promenade',state:'Normal',asset:'promenade'},
 {id:'CAM-05',building:'B01',name:'North Tower Entry',state:'Normal',asset:'north-entry'},
 {id:'CAM-06',building:'B02',name:'East Perimeter',state:'Normal',asset:'east-perimeter'},
 {id:'CAM-07',building:'B05',name:'Loading Dock',state:'Normal',asset:'loading-dock',revision:'grounded'},
 {id:'CAM-08',building:'B06',name:'Lower Garage',state:'Normal',asset:'lower-garage',revision:'grounded'},
 {id:'CAM-09',building:'B05',name:'Plant Rooftop',state:'Normal',asset:'plant-roof'}
];
const accessSamples = [
 {building:'B01',location:'North lobby',event:'Badge swipe',identity:'Employee badge • 016',state:'Granted'},
 {building:'B06',location:'South gate',event:'Gate entry',identity:'Registered vehicle • 29',state:'Granted'},
 {building:'B03',location:'Reception',event:'Visitor check-in',identity:'Visitor pass • 087',state:'Granted'},
 {building:'B02',location:'East service door',event:'Badge swipe',identity:'Unrecognized badge • 102',state:'Denied'},
 {building:'B04',location:'Delivery bay',event:'Gate entry',identity:'Vendor pass • 041',state:'Granted'}
];
const securityAlarms = [
 {id:'SA-008',building:'B02',name:'Door forced open',place:'East service door',level:'Critical',state:'Active',time:'09:37'},
 {id:'SA-005',building:'B06',name:'Camera service interruption',place:'South gate',level:'Maintenance',state:'Active',time:'09:31'},
 {id:'SA-004',building:'B04',name:'Door held open',place:'Delivery bay',level:'Maintenance',state:'Closed',time:'08:58'}
];
const incidents = [
 {id:'INC-031',building:'B02',title:'Forced service door',date:'2026-11-18',status:'Open',detail:'Security was dispatched to the east service corridor. The door was secured and the cause is under review.'},
 {id:'INC-030',building:'B04',title:'Trip hazard near retail entrance',date:'2026-11-17',status:'Closed',detail:'A loose threshold was isolated and repaired. The area was reopened after inspection.'},
 {id:'INC-029',building:'B06',title:'Unauthorized pedestrian entry',date:'2026-11-15',status:'Closed',detail:'A patrol redirected a pedestrian from the vehicle ramp to the staffed pedestrian entrance.'}
];
const financeCategories=['Utilities','Janitorial','Security','Repairs'];
const budgets=[
 [193000,91000,76000,73000],[168000,79000,68000,65000],[175000,84000,70000,68000],
 [129000,67000,58000,49000],[97000,33000,42000,62000],[41000,28000,61000,37000]
];
const actualRates=[
 [1.04,.92,.96,1.08],[1.14,.97,1.02,1.18],[.97,.95,.97,.92],[1.07,.96,1.03,.94],[1.09,1.01,.92,1.16],[.93,.96,1.02,.91]
];
const periods={'2026-11':{label:'Nov 2026 forecast',budget:1,actual:1,income:4170000},'2026-10':{label:'Oct 2026 closed',budget:.98,actual:.94,income:4030000},'2026-09':{label:'Sep 2026 closed',budget:.98,actual:.92,income:3950000}};
const meterAccounts = [
 {tenant:'Orion Consulting',building:'B01',start:45200,end:51780,tariff:2.45},
 {tenant:'Atlas Software',building:'B02',start:38941,end:44311,tariff:2.45},
 {tenant:'Rowan Partners',building:'B03',start:51010,end:56840,tariff:2.45},
 {tenant:'Juniper Coffee',building:'B04',start:10950,end:13816,tariff:2.45}
];