'use strict';
let openingPlaybackPaused=false;
const motionIcons={
 play:'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
 pause:'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14m6-14v14"/></svg>'
};
function openingLandmark(id,label){
 const b=buildById[id],occupancy=b.area?pct(occupiedRate(b)):'—';
 return '<div class="home-landmark" data-home-building="'+id+'"><button class="opening-pin" type="button" data-home-pin aria-expanded="false" aria-controls="home-info-'+id+'">'+
  pinIcon+'<span>'+label+'</span></button><div class="home-info" id="home-info-'+id+'" hidden>'+
  '<div class="home-info-head"><strong>'+b.name+'</strong>'+badge(buildingStatus(b))+'</div>'+
  '<dl><dt>Occupancy</dt><dd>'+occupancy+'</dd><dt>Electricity today</dt><dd>'+num(b.energy)+' kWh</dd><dt>Open work orders</dt><dd>'+openCount(id)+'</dd></dl>'+
  '<div class="fields">'+button('Building details','data-building="'+id+'"','primary')+button('Work orders','data-to-work="'+id+'"')+'</div></div></div>';
}
function mountOpening(){
 const opening=node.querySelector('.opening');
 if(!opening) return;
 const video=opening.querySelector('.home-video'),control=opening.querySelector('.opening-motion');
 const landmarks=Array.from(opening.querySelectorAll('.home-landmark'));
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const showPlayback=playing=>{
  opening.classList.toggle('has-video',playing);
  control.innerHTML=playing?motionIcons.pause:motionIcons.play;
  const label=playing?'Pause opening video':'Play opening video';
  control.setAttribute('aria-label',label);
  control.title=label;
 };
 const stop=()=>{
  video.pause();
  showPlayback(false);
 };
 const start=()=>{
  video.play().catch(()=>showPlayback(false));
 };
 video.muted=true;
 video.addEventListener('playing',()=>showPlayback(true));
 video.addEventListener('pause',()=>showPlayback(false));

 video.addEventListener('error',()=>{showPlayback(false);control.hidden=true;});
 control.addEventListener('click',()=>{
  openingPlaybackPaused=!video.paused;
  if(openingPlaybackPaused) stop();
  else start();
 });
 const setOpen=(landmark,open)=>{
  landmark.querySelector('[data-home-pin]').setAttribute('aria-expanded',String(open));
  landmark.querySelector('.home-info').hidden=!open;
 };
 landmarks.forEach(landmark=>{
  const trigger=landmark.querySelector('[data-home-pin]');
  let timer;
  const open=()=>{
   clearTimeout(timer);
   landmarks.filter(other=>other!==landmark).forEach(other=>setOpen(other,false));
   setOpen(landmark,true);
  };
  landmark.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch') open();});
  landmark.addEventListener('pointerleave',()=>{
   if(!landmark.contains(document.activeElement)) timer=setTimeout(()=>setOpen(landmark,false),140);
  });
  landmark.addEventListener('focusin',event=>{if(!landmark.contains(event.relatedTarget)) open();});
  landmark.addEventListener('focusout',event=>{
   if(!landmark.contains(event.relatedTarget)&&!dialog.open) setOpen(landmark,false);
  });
  landmark.addEventListener('keydown',event=>{
   if(event.key!=='Escape'||trigger.getAttribute('aria-expanded')!=='true') return;
   trigger.focus();
   setOpen(landmark,false);
  });
  trigger.addEventListener('click',open);
 });
 opening.addEventListener('click',event=>{
  if(!event.target.closest('.home-landmark')) landmarks.forEach(landmark=>setOpen(landmark,false));
 });
 if(!openingPlaybackPaused&&!reducedMotion.matches&&!navigator.connection?.saveData) start();
}