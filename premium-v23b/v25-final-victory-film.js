/** Optional silent, original beach victory film; never writes game state or wallet. */
export const FINAL_FILM=Object.freeze({src:'assets/cinema/victory-beach-r2.mp4',poster:'assets/cinema/victory-beach-r2.jpg'});
export function makeFinalFilm({container,video,poster,status,playButton,film=FINAL_FILM}){
 let epoch=0,available=false;
 function clear(){video.onended=video.onerror=video.onloadeddata=video.onplay=null;video.pause();video.removeAttribute('src');video.load()}
 function stop(){epoch++;available=false;clear();container.hidden=true;video.hidden=true;poster.hidden=true;status.textContent='';playButton.disabled=true}
 function play(){if(!available)return false;const mine=++epoch;clear();container.hidden=false;video.hidden=false;poster.hidden=true;poster.src=film.poster;video.poster=film.poster;video.muted=true;video.playsInline=true;playButton.disabled=false;playButton.textContent='▶ Rever filme';status.textContent='Carregando final feliz…';
  const start=()=>{try{Promise.resolve(video.play()).catch(()=>{if(mine===epoch&&!video.error)status.textContent='Toque no controle do vídeo para assistir.'})}catch{if(mine===epoch&&!video.error)status.textContent='Toque no controle do vídeo para assistir.'}};
  video.onerror=()=>{if(mine!==epoch)return;poster.hidden=false;video.hidden=true;status.textContent='Não foi possível carregar o filme. Toque em Rever filme para tentar outra vez.'};video.onloadeddata=()=>{if(mine===epoch){status.textContent='Caramelo e Pipoca na praia · final feliz';start()}};video.onplay=()=>{if(mine===epoch)status.textContent='Caramelo e Pipoca na praia · final feliz'};video.onended=()=>{if(mine===epoch)status.textContent='Final feliz! Você pode rever o filme.'};video.src=film.src;video.load();start();return true
 }
 function offer({celebrated=false,allowed=false,reduced=false}={}){stop();if(!celebrated||!allowed)return false;available=true;container.hidden=false;playButton.disabled=false;if(reduced){poster.src=film.poster;poster.hidden=false;playButton.textContent='▶ Ver filme';status.textContent='Movimento reduzido · filme opcional. Toque em Ver filme para assistir.';return true}return play()}
 playButton.onclick=()=>play();return {offer,stop,get available(){return available}};
}
