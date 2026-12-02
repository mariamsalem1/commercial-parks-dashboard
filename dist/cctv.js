'use strict';

let cameraPreviewsPaused=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let disposeCameraWall=()=>{};

function cameraAsset(camera,extension){
 return 'assets/cctv/'+camera.asset+'.'+extension+(camera.revision?'?v='+camera.revision:'');
}

function cameraPreviewVideo(camera){
 return '<video class="cctv-preview-video" src="'+cameraAsset(camera,'mp4')+'" poster="'+cameraAsset(camera,'jpg')+
  '" muted loop playsinline preload="none" aria-hidden="true"></video>';
}

function cameraWall(){
 return '<div class="cctv-grid" aria-label="Nine simulated CCTV feeds">'+cameras.map(camera=>
  '<button type="button" class="cctv-tile" data-studio-camera="'+camera.id+'" aria-label="Expand '+camera.name+', '+camera.id+'">'+
  cameraPreviewVideo(camera)+'<span class="cctv-chip cctv-channel">'+camera.id+'</span>'+
  '<span class="cctv-chip cctv-demo"><i></i> SIM</span><strong>'+camera.name+'</strong></button>'
 ).join('')+'</div>';
}

function cameraWallControls(){
 return '<span class="cctv-count">'+cameras.length+' demo feeds</span><button type="button" class="button cctv-toggle" data-camera-preview-toggle>Pause previews</button>';
}

function cameraDetailVideo(camera,autoplay=false){
 return '<video class="cctv-detail-video" src="'+cameraAsset(camera,'mp4')+'" poster="'+cameraAsset(camera,'jpg')+
  '" aria-label="'+camera.name+' simulated camera video" muted loop playsinline controls preload="metadata"'+(autoplay?' autoplay':'')+'></video>';
}

function openCamera(cameraId){
 const camera=cameras.find(item=>item.id===cameraId);
 showDialog(camera.name,'<div class="modal-body cctv-modal">'+cameraDetailVideo(camera,true)+
  '<p class="muted">'+camera.id+' · '+buildingName(camera.building)+' · Simulated footage</p></div>');
}

function mountCameraWall(){
 const wall=node.querySelector('.cctv-grid'),toggle=node.querySelector('[data-camera-preview-toggle]');
 if(!wall||!toggle) return;
 const videos=Array.from(wall.querySelectorAll('video'));
 const visibleVideos=new Set();
 const sync=()=>{
  const waiting=cameraPreviewsPaused||document.hidden||dialog.open;
  toggle.textContent=cameraPreviewsPaused?'Play previews':'Pause previews';
  for(const video of videos){
   if(waiting||!visibleVideos.has(video)){
    if(!video.paused) video.pause();
   }else if(video.paused){
    video.muted=true;
    video.play().catch(()=>{});
   }
  }
 };
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.isIntersecting) visibleVideos.add(entry.target);
   else visibleVideos.delete(entry.target);
  }
  sync();
 },{threshold:.15});
 videos.forEach(video=>observer.observe(video));
 toggle.addEventListener('click',()=>{cameraPreviewsPaused=!cameraPreviewsPaused;sync();});
 document.addEventListener('visibilitychange',sync);
 dialog.addEventListener('close',sync);
 wall.addEventListener('click',event=>{
  const tile=event.target.closest('[data-studio-camera]');
  if(!tile) return;
  openCamera(tile.dataset.studioCamera);
  sync();
 });
 sync();
 disposeCameraWall=()=>{
  observer.disconnect();
  document.removeEventListener('visibilitychange',sync);
  dialog.removeEventListener('close',sync);
  videos.forEach(video=>{if(!video.paused) video.pause();});
 };
}

dialog.addEventListener('close',()=>dialog.querySelector('.cctv-detail-video')?.pause());