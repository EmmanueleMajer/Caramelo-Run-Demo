import * as THREE from 'three';
const pavingGeo=new THREE.BoxGeometry(1,1,1);
export const COLONIAL={modelWidth:18.47,modelDepth:5.88,scaleMax:.765,blockSpacing:16,frontSetback:14.2,sidewalkStart:8.06,sidewalkEnd:11.44};
export const HISTORIC={praca:24.6,lapa:25.7};
const shadowNames=new Set(['ORLA_prop_group_00','ORLA_prop_group_03','ORLA_prop_group_04','ORLA_prop_group_05','ORLA_prop_group_07','ORLA_prop_group_11']);
export function addColonialShoulder(tile,stone){
 const w=COLONIAL.sidewalkEnd-COLONIAL.sidewalkStart,x=(COLONIAL.sidewalkEnd+COLONIAL.sidewalkStart)/2;
 const g=new THREE.Group();g.name='V21 passeio recuado';g.userData={backgroundOnly:true,collision:false};tile.add(g);
 for(const side of [-1,1]){const m=new THREE.Mesh(pavingGeo,stone);m.position.set(side*x,.105,0);m.scale.set(w,.20,32);m.receiveShadow=true;g.add(m)}return g
}
// One instanced draw per facade primitive, two placements. Real existing colonial GLB,
// no new heavy asset download; keep it behind open square and arches.
export function addHistoricBackdrop(tile,source,id,index){
 const root=new THREE.Group();root.name='V21 fachadas reais recuadas · '+id;root.userData={backgroundOnly:true,collision:false};root.userData.nearGroup=root;tile.add(root);source.updateMatrixWorld(true);
 const placements=[-1,1].map(side=>{const p=new THREE.Object3D();p.position.set(side*(HISTORIC[id]+.88*Math.sin(index*.73+side*2)),.17,Math.sin(index*.61+side*1.6)*2.1);p.rotation.y=side<0?Math.PI/2:-Math.PI/2;p.scale.setScalar(.70+.065*(.5+.5*Math.sin(index*.93+side)));p.updateMatrix();return p.matrix.clone()});
 source.traverse(o=>{if(!o.isMesh)return;const m=new THREE.InstancedMesh(o.geometry,o.material,placements.length);placements.forEach((v,i)=>m.setMatrixAt(i,new THREE.Matrix4().multiplyMatrices(v,o.matrixWorld)));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.receiveShadow=true;m.castShadow=false;m.userData={backgroundOnly:true,collision:false,v21ShadowCandidate:true};root.add(m)});return root
}
export function isBeachShadowCandidate(name){return shadowNames.has(name)}
// Existing baked E3 textures remain original. Higher anisotropic sampling at oblique angles,
// restrained normal detail and roughness only; selectively cast close shadows on desktop.
export function enhanceBeachMaterials(root,{anisotropy=4}={}){
 const seen=new Set(),textures=new Set();
 root.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats){if(!m||seen.has(m))continue;seen.add(m);
  for(const key of ['map','normalMap','roughnessMap','metalnessMap','aoMap']){const t=m[key];if(t&&!textures.has(t)){textures.add(t);t.anisotropy=Math.max(t.anisotropy||1,Math.min(8,anisotropy));t.needsUpdate=true}}
  const label=m.name||'';
  if(label.includes('E3 real stone bake')&&m.normalMap){m.normalScale.multiplyScalar(1.12);m.normalScale.x=Math.min(1.15,m.normalScale.x);m.normalScale.y=Math.min(1.15,m.normalScale.y)}
  if(label.includes('facade_plaster'))m.roughness=Math.max(.80,m.roughness);
  if(label.includes('Atlantic water'))m.roughness=Math.max(.22,m.roughness);
  m.needsUpdate=true;
 }});
 return {materials:seen.size,textures:textures.size,anisotropy:Math.min(8,anisotropy)}
}
