import * as THREE from 'three';
export function contactKey(profile,high){return profile.id==='pipoca'?'pipoca':high?'carameloHigh':'carameloMobile'}
/** Contact vertices come from measured original skinned GLB poses; only a few hundred dynamic vertices per character. */
export function makeDogGrounder(model,spec,{preserveFlight=false}={}){
 if(!model||!spec?.meshes?.length)throw Error('Tabela de contato ausente');
 const all=[];model.traverse(o=>{if(o.isSkinnedMesh||o.isMesh)all.push(o)});
 const entries=spec.meshes.map(m=>{const mesh=all[m.index];if(!mesh||mesh.geometry.attributes.position.count!==m.count||!m.indices.length||m.indices.some(i=>i<0||i>=m.count))throw Error('Tabela de contato não corresponde ao modelo');return{mesh,indices:m.indices}});
 const v=new THREE.Vector3();let last={raw:0,corrected:0,target:0,offset:0};
 function lowest(){let min=Infinity;for(const {mesh,indices} of entries){for(const i of indices){mesh.getVertexPosition(i,v);v.applyMatrix4(mesh.matrixWorld);min=Math.min(min,v.y)}}return min}
 function align(group,target){group.position.y=target;group.updateMatrixWorld(true);for(const {mesh} of entries)mesh.skeleton?.update();const raw=lowest(),offset=preserveFlight?Math.max(0,target-raw):target-raw;if(!Number.isFinite(raw)||Math.abs(offset)>.55)throw Error('Contato do cachorro fora dos limites');group.position.y+=offset;group.updateMatrixWorld(true);last={raw,corrected:raw+offset,target,offset};return last}
 return {align,lowest,get last(){return last},candidateCount:entries.reduce((a,b)=>a+b.indices.length,0)};
}
