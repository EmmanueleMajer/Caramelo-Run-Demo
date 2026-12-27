import * as THREE from 'three';
export function contactKey(profile,high){return profile.id==='pipoca'?'pipoca':high?'carameloHigh':'carameloMobile'}
/** Contact vertices come from measured original skinned GLB poses; only a few hundred dynamic vertices per character. */
export function makeDogGrounder(model,spec,{preserveFlight=false}={}){
 if(!model||!spec?.meshes?.length)throw Error('Tabela de contato ausente');
 const all=[];model.traverse(o=>{if(o.isSkinnedMesh||o.isMesh)all.push(o)});
 const entries=spec.meshes.map(m=>{const mesh=all[m.index];if(!mesh||mesh.geometry.attributes.position.count!==m.count||!m.indices.length||m.indices.some(i=>i<0||i>=m.count))throw Error('Tabela de contato não corresponde ao modelo');return{mesh,indices:m.indices}});
 // Roll samples include distributed vertex positions and six local extrema,
 // because foot-only contact points are insufficient during inversion.
 const rollEntries=all.filter(mesh=>mesh.geometry?.attributes?.position?.count).map(mesh=>{
  const a=mesh.geometry.attributes.position,N=a.count,idx=new Set();const stride=Math.max(1,Math.floor(N/180));for(let i=0;i<N;i+=stride)idx.add(i);idx.add(N-1);
  let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],mn=[0,0,0],mx=[0,0,0];
  for(let i=0;i<N;i++){const vals=[a.getX(i),a.getY(i),a.getZ(i)];for(let j=0;j<3;j++){if(vals[j]<min[j]){min[j]=vals[j];mn[j]=i}if(vals[j]>max[j]){max[j]=vals[j];mx[j]=i}}}for(const i of [...mn,...mx])idx.add(i);const measured=spec.meshes.find(m=>all[m.index]===mesh)?.rollIndices;if(measured){if(!Array.isArray(measured)||!measured.length||measured.some(i=>!Number.isInteger(i)||i<0||i>=N))throw Error('Envolvente de rolamento incompatível');for(const i of measured)idx.add(i)}return{mesh,indices:[...idx]};
 });
 const v=new THREE.Vector3();let last={raw:0,corrected:0,target:0,offset:0};
 function lowest(){let min=Infinity;for(const {mesh,indices} of entries){for(const i of indices){mesh.getVertexPosition(i,v);v.applyMatrix4(mesh.matrixWorld);min=Math.min(min,v.y)}}return min}
 function align(group,target,{forceContact=false}={}){group.position.y=target;group.updateMatrixWorld(true);for(const {mesh} of entries)mesh.skeleton?.update();const raw=lowest(),offset=preserveFlight&&!forceContact?Math.max(0,target-raw):target-raw;if(!Number.isFinite(raw)||Math.abs(offset)>.55)throw Error('Contato do cachorro fora dos limites');group.position.y+=offset;group.updateMatrixWorld(true);last={raw,corrected:raw+offset,target,offset};return last}
 function rolledEnvelope(group){group.updateMatrixWorld(true);let lo=Infinity,hi=-Infinity;for(const {mesh,indices} of rollEntries){mesh.skeleton?.update();for(const i of indices){mesh.getVertexPosition(i,v);v.applyMatrix4(mesh.matrixWorld);lo=Math.min(lo,v.y);hi=Math.max(hi,v.y)}}return{lo,hi}}
 function alignRoll(group,target,amount){group.position.y=target;let span=rolledEnvelope(group);const height=span.hi-span.lo;if(!Number.isFinite(height))throw Error('Pose de rolamento inválida');
  // Full compact pose fits the actual beam clearance with visual padding.
  const allowed=height+(Math.min(height,.62)-height)*amount;if(height>allowed+.001){const factor=allowed/height;group.scale.x*=factor;group.scale.y*=factor;span=rolledEnvelope(group)}
  const offset=target-span.lo;group.position.y+=offset;group.updateMatrixWorld(true);return{low:span.lo+offset,high:span.hi+offset,offset};
 }
 return {align,alignRoll,lowest,get last(){return last},candidateCount:entries.reduce((a,b)=>a+b.indices.length,0)};
}
