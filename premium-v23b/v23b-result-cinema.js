// The game's explicit cinema switch controls films; OS reduced-motion controls UI effects,
// not the availability of a film. Never silently hide a requested film on autoplay or load errors.
export function makeResultCinema({container,video,poster,status,replay}){
 let playlist=[],index=0,epoch=0;
 function clear(){video.onended=video.onerror=video.onloadeddata=video.onplay=video.onpause=null;video.pause();video.removeAttribute('src');video.load()}
 function stop(){epoch++;playlist=[];clear();container.hidden=true;poster.hidden=true;status.textContent='';replay.disabled=true}
 function load(i){if(!playlist[i])return;const mine=++epoch;clear();index=i;const clip=playlist[i];container.hidden=false;video.hidden=false;poster.hidden=true;video.poster=clip.poster||'';poster.src=clip.poster||'';video.muted=true;video.playsInline=true;replay.disabled=false;status.textContent='Carregando filme '+(i+1)+' de '+playlist.length+'…';
  const play=()=>{try{Promise.resolve(video.play()).catch(()=>{if(mine===epoch&&!video.error)status.textContent='Toque em reproduzir no vídeo para assistir.'})}catch{if(mine===epoch&&!video.error)status.textContent='Toque em reproduzir no vídeo para assistir.'}};
  video.onerror=()=>{if(mine!==epoch)return;poster.hidden=!clip.poster;video.hidden=!!clip.poster;status.textContent='Não foi possível carregar o filme '+(i+1)+'. Toque em Rever filme para tentar outra vez.'};
  video.onloadeddata=()=>{if(mine===epoch){status.textContent='Filme '+(i+1)+' de '+playlist.length;play()}};
  video.onplay=()=>{if(mine===epoch)status.textContent='Filme '+(i+1)+' de '+playlist.length};
  video.onended=()=>{if(mine!==epoch)return;if(index+1<playlist.length)load(index+1);else status.textContent='Filme terminado. Você pode rever a sequência.'};
  video.src=clip.src;video.load();play();
 }
 function start(clips){stop();playlist=clips.filter(x=>x?.src);if(playlist.length)load(0)}
 replay.onclick=()=>{if(playlist.length)load(0)};
 return {start,stop};
}
