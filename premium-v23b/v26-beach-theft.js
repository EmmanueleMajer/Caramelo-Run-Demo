export function settleHoodedCapture(g,{runId,catalog,profile,collarActuallyWorn,processed}){
 if(g.stage?.().id!=='orla'||g.mode!=='over'||g.defeatKind!=='hooded'||g.beachPursuit?.status!=='caught'||!runId)return {removed:false};
 if(processed.has(runId))return processed.get(runId);
 const id=catalog.state.slots.collar,owned=profile.accessories.owned.includes(id),visible=collarActuallyWorn===true;
 let removed=false;if(id&&owned&&visible){const r=catalog.setSlot('collar',null);removed=!!r?.ok&&catalog.state.slots.collar===null&&profile.accessories.owned.includes(id);}
 const result=Object.freeze({removed,id:removed?id:null,recoverable:removed,debit:0});processed.set(runId,result);return result;
}
