// Audio feedback only for a newly earned lightning bolt, never the routine bone rewards.
export function shouldBark({previousBolts,currentBolts,elapsed,lastBark,enabled}){
 return Boolean(enabled)&&Number.isFinite(previousBolts)&&Number.isFinite(currentBolts)&&currentBolts>previousBolts&&Number.isFinite(elapsed)&&elapsed-lastBark>=10;
}
