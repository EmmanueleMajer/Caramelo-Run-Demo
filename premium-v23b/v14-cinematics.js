export const PHASE_ORDER=['colonial','praca','lapa','parque','orla','ipanema','leblon','subida','becos','vila'];
export const TERMINAL_CLIPS=['canil','vitoria'];
export const LABELS={canil:'CARAMELO RODOU · Canil',vitoria:'CARAMELO VENCEU · Vitória',colonial:'Fase 1/10 · Centro colonial',praca:'Fase 2/10 · Praça histórica',lapa:'Fase 3/10 · Lapa',parque:'Fase 4/10 · Parque e lagoa',orla:'Fase 5/10 · Copacabana',ipanema:'Fase 6/10 · Ipanema',leblon:'Fase 7/10 · Leblon',subida:'Fase 8/10 · Subida da comunidade',becos:'Fase 9/10 · Becos e escadarias',vila:'Fase 10/10 · Rocinha'};
// Only verified, visually approved silent video entries can be added here.
export const PHASE_CLIPS=Object.freeze({
 colonial:Object.freeze({approved:true,src:'../premium-v17b/assets/cinema/colonial.mp4',poster:'../premium-v17b/assets/cinema/colonial.jpg',duration:3,preview:true}),
 orla:Object.freeze({approved:true,src:'../premium-v17b/assets/cinema/orla.mp4',poster:'../premium-v17b/assets/cinema/orla.jpg',duration:3,preview:true}),
 parque:Object.freeze({approved:true,src:'../premium-v17b/assets/cinema/parque.mp4',poster:'../premium-v17b/assets/cinema/parque.jpg',duration:3,preview:true}),
 canil:Object.freeze({approved:true,src:'../premium-v17b/assets/cinema/canil.mp4',poster:'../premium-v17b/assets/cinema/canil.jpg',duration:3,preview:true})
});
export function makePhaseCinema({panel,video,skip,toggle,heading,status,enabled,reduced,clips=PHASE_CLIPS,focusGame=()=>{},schedule=setTimeout,cancel=clearTimeout}){
 let active=false,seen=new Set(),timer=null,epoch=0,blocked=[],completion=null;
 const block=()=>{blocked=Array.from(panel.parentElement?.children||[]).filter(o=>o!==panel&&o.tagName!=='AUDIO').map(o=>[o,o.inert]);for(const [o] of blocked)o.inert=true};
 const unblock=()=>{for(const [o,old] of blocked)o.inert=old;blocked=[]};
 const clear=()=>{if(timer!==null){cancel(timer);timer=null}};
 const finish=()=>{if(!active)return false;active=false;epoch++;clear();video.onended=null;video.onerror=null;video.onloadeddata=null;video.pause();video.removeAttribute?.('src');video.load?.();panel.hidden=true;unblock();toggle.hidden=false;toggle.textContent='Pausar';focusGame();const fn=completion;completion=null;fn?.();return true};
 const play=()=>{if(!active)return;const mine=epoch;let result;try{result=video.play()}catch(e){if(mine===epoch)finish();return}Promise.resolve(result).then(()=>{if(active&&mine===epoch){toggle.hidden=false;toggle.textContent=video.paused?'Reproduzir':'Pausar';status.textContent=video.paused?'Toque em Reproduzir ou Pular.':''}}).catch(()=>{if(active&&mine===epoch){toggle.hidden=false;toggle.textContent='Reproduzir';status.textContent='Toque em Reproduzir ou Pular.'}})};
 const maybe=(phase,onFinish=null)=>{
  if(active||![...PHASE_ORDER,...TERMINAL_CLIPS].includes(phase)||seen.has(phase))return false;
  seen.add(phase);
  const clip=clips[phase];
  if(!enabled()||reduced()||!clip?.src||!clip.approved)return false;
  completion=onFinish;epoch++;const mine=epoch;active=true;panel.hidden=false;block();heading.textContent=LABELS[phase];status.textContent='Carregando abertura…';toggle.hidden=true;video.poster=clip.poster||'';video.muted=true;video.playsInline=true;video.src=clip.src;video.onended=()=>{if(mine===epoch)finish()};video.onerror=()=>{if(mine===epoch)finish()};video.onloadeddata=()=>{if(active&&mine===epoch){clear();status.textContent='';play();timer=schedule(()=>{if(active&&mine===epoch)finish()},16000)}};skip.focus();timer=schedule(()=>{if(active&&mine===epoch)finish()},3500);video.load?.();return true;
 };
 const togglePlay=()=>{if(!active)return;if(video.paused){clear();play();const mine=epoch;timer=schedule(()=>{if(active&&mine===epoch)finish()},16000)}else{clear();video.pause();toggle.textContent='Reproduzir';status.textContent='Vídeo pausado.'}};
 skip.onclick=finish;toggle.onclick=togglePlay;panel.onkeydown=e=>{if(!active||e.key!=='Tab')return;if(toggle.hidden){e.preventDefault();skip.focus();return}if(e.shiftKey&&e.target===toggle){e.preventDefault();skip.focus()}else if(!e.shiftKey&&e.target===skip){e.preventDefault();toggle.focus()}};
 return {get active(){return active},maybe,finish,toggle:togglePlay,reset(){completion=null;finish();seen=new Set()},markSeen(phase){if(PHASE_ORDER.includes(phase))seen.add(phase)},pauseForVisibility(){if(active){clear();video.pause();toggle.hidden=false;toggle.textContent='Reproduzir';status.textContent='Vídeo pausado.'}}};
}
