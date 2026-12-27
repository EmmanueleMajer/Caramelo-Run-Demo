/** Separate optional story film after finishing phase one. No state/wallet writes. */
export const COLONIAL_WIN=Object.freeze({
  src:'assets/cinema/victory-colonial-bread.mp4',
  poster:'assets/cinema/victory-colonial-bread.jpg'
});
export function phaseVictoryFilms(id,rescue){
  if(rescue)return [rescue,...(rescue.follow?[rescue.follow]:[])];
  return id==='colonial'?[COLONIAL_WIN]:[];
}
