import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {addV12Plaza} from './v12-scenery.js';
import {communityGroundHeight} from './v14-landscape.js';
const hillGeo=new THREE.SphereGeometry(1,28,16),hillMat=new THREE.MeshStandardMaterial({color:0x637e47,roughness:1}),baseMat=new THREE.MeshStandardMaterial({color:0x938478,roughness:.93}),terr=new THREE.MeshStandardMaterial({color:0x778158,roughness:.94});
const treeGeo=new THREE.SphereGeometry(.5,12,8),woodGeo=new THREE.CylinderGeometry(.14,.2,2.2,7),woodMat=new THREE.MeshStandardMaterial({color:0x785834,roughness:1}),leavesMat=new THREE.MeshStandardMaterial({color:0x487442,roughness:1});
const H=communityGroundHeight;
export function hybridTerrainHeight(x,z){const a=Math.max(0,Math.min(1,Math.abs(x)-47.8));return H(x,z)-.04-.08*a*a*(3-2*a)}
export const HYBRID_STAGES=Object.freeze(['subida','becos','vila']);
export const HYBRID_HOUSE_URLS=Object.freeze([0,1,2,3].map(i=>'assets/v24/favela-classic/house-'+i+'.glb'));
const STYLES=Object.freeze({subida:{seed:391,nearZ:[-11,6],width:6.25,trees:[-14,2,14],kite:0},becos:{seed:719,nearZ:[-12,-1,10],width:5.15,trees:[-15,13],kite:1},vila:{seed:997,nearZ:[-11,3,13],width:5.5,trees:[-15,-4,14],kite:2}});
const seeded=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
const geoBox=new THREE.BoxGeometry(1,1,1);
function mesh(g,m,p,s){let o=new THREE.Mesh(g,m);o.position.set(...p);o.scale.set(...s);o.receiveShadow=true;return o}
function prep(src){src.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(src),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3());return {src,center:new THREE.Vector3(c.x,b.min.y,c.z),size:s}}
function place(gr,a,x,y,z,width,rot=0,shadow=false){const wrap=new THREE.Group(),m=a.src.clone(true),s=width/a.size.x;const off=a.center.clone().multiplyScalar(-1);m.position.add(off);wrap.add(m);wrap.scale.setScalar(s);wrap.position.set(x,y,z);wrap.rotation.y=rot;wrap.traverse(o=>{if(o.isMesh){o.castShadow=shadow;o.receiveShadow=true}});gr.add(wrap);return wrap}
function pushInstanced(gr,a,places){const tmp=new THREE.Object3D(),fix=new THREE.Matrix4().makeTranslation(-a.center.x,-a.center.y,-a.center.z),world=new THREE.Matrix4();a.src.updateMatrixWorld(true);a.src.traverse(o=>{if(!o.isMesh)return;let m=new THREE.InstancedMesh(o.geometry,o.material,places.length);for(let i=0;i<places.length;i++){let [x,y,z,width,angle]=places[i];tmp.position.set(x,y,z);tmp.rotation.set(0,angle,0);tmp.scale.setScalar(width/a.size.x);tmp.updateMatrix();world.copy(tmp.matrix).multiply(fix).multiply(o.matrixWorld);m.setMatrixAt(i,world)}m.castShadow=false;m.receiveShadow=false;m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();gr.add(m)})}
// Four exact V9 sources have 17 unique material names; matching names have byte-identical
// glTF material descriptors. Batch their static submeshes in tile-local coordinates.
function batchClassic(group,wrappers){
 group.updateWorldMatrix(true,true);const inv=group.matrixWorld.clone().invert(),bins=new Map(),tmp=new THREE.Matrix4();
 for(const w of wrappers)w.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(Array.isArray(m))throw Error('unexpected V9 multi-material');const geom=o.geometry.index?o.geometry.clone():o.geometry.clone();geom.applyMatrix4(tmp.copy(inv).multiply(o.matrixWorld));let key=m.name+':'+(geom.index?'indexed':'raw');if(!bins.has(key))bins.set(key,{material:m,geometries:[]});bins.get(key).geometries.push(geom)});
 const merged=[];try{for(const {material,geometries} of bins.values()){const meshGeom=mergeGeometries(geometries,false);if(!meshGeom)throw Error('V9 merge failed');meshGeom.computeBoundingBox();meshGeom.computeBoundingSphere();const mesh=new THREE.Mesh(meshGeom,material);mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={ownGeometry:true,backgroundOnly:true,collision:false};merged.push(mesh)}for(const w of wrappers)group.remove(w);for(const mesh of merged)group.add(mesh);return merged.length;}catch(error){for(const m of merged)m.geometry.dispose();console.warn('V9 exact mesh fallback',error);return 0;}finally{for(const item of bins.values())for(const geo of item.geometries)geo.dispose();}
}
export function makeHybridRioAssets(base,classic){if(!base?.favelaNear||!base?.favelaFar||classic?.length!==4)throw Error('Four original V9 models plus V11 base required');return {...base,classic:classic.map(prep)}}
export function addHybridRioTile(tile,index,a,{grass,stageId='vila'}={}){const cfg=STYLES[stageId];if(!cfg||!a?.classic||a.classic.length!==4)throw Error('Invalid hybrid stage/assets');const group=new THREE.Group();group.name='CR024 V9+V11 · '+stageId;tile.add(group);const gZ=z=>z-index*32,rng=seeded((index*65537+cfg.seed)>>>0),facades=[],nearWrappers=[];
for(let side of [-1,1]){let P=[],UV=[],J=[];const xs=[8,10.5,13,15.5,17.6,18.7,19.8,21,24,27,30.3,31.9,33.5,35,38,41,44,47.8,48.8],nx=xs.length-1,nz=8;
 for(let iz=0;iz<=nz;iz++)for(let ix=0;ix<=nx;ix++){let x=side*xs[ix],z=-16+iz*4;P.push(x,hybridTerrainHeight(x,gZ(z)),z);UV.push(x*.07,gZ(z)*.04)}
 for(let j=0;j<nz;j++)for(let k=0;k<nx;k++){let A=j*(nx+1)+k,B=A+1,C=A+nx+1,D=C+1;if(side>0)J.push(A,C,B,B,C,D);else J.push(A,B,C,B,D,C)}
 let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));geo.setIndex(J);geo.computeVertexNormals();let t=new THREE.Mesh(geo,grass||terr);t.receiveShadow=true;t.userData.ownGeometry=true;t.userData.backgroundOnly=true;tile.add(t)
 // Exact textured V9 BLENDER GLB street-front homes; V11 natural cluster tiers retained.
 for(let j=0;j<cfg.nearZ.length;j++){const z=cfg.nearZ[j]+(rng()-.5)*.8,x=side*(14.2+(rng()-.5)*.55),y=H(x,gZ(z))+.06,rot=side<0?Math.PI/2:-Math.PI/2,n=(Math.abs(index)*3+j+(side>0?2:0)+cfg.seed)%4,near=a.classic[n],width=cfg.width*(.94+.10*rng());const obj=place(group,near,x,y,z,width,rot,true);obj.userData={classicHouse:n,backgroundOnly:true,collision:false};facades.push(n);nearWrappers.push(obj);const depth=near.size.z*width/near.size.x;group.add(mesh(geoBox,baseMat,[x,H(x,gZ(z))+.015,z],[depth+.26,.035,width+.25]));}

 const x=side*24,z=(index%2)*4-3,y=H(x,gZ(z))-.18;place(group,a.favelaNear,x,y,z,12.0,side<0?Math.PI*.20:-Math.PI*.20,false);
 const farX=side*39,farZ=-6+(index%3)*3;place(group,a.favelaFar,farX,H(farX,gZ(farZ))-.25,farZ,14.5,side*.3,false);
 for(let z of cfg.trees){let x=side*17.3,y=H(x,gZ(z));group.add(mesh(woodGeo,woodMat,[x,y+1.1,z],[1,1,1]));group.add(mesh(treeGeo,leavesMat,[x,y+2.8,z],[2.8,2.2,2.3]));}
}
addV12Plaza(group,index,{community:true,ground:(x,z)=>H(x,gZ(z))});
// Small original V9-style kites far from playable lanes; no geometry on road.
for(let i=0;i<cfg.kite;i++){const kite=new THREE.Group(),shape=new THREE.Shape();shape.moveTo(0,.64);shape.lineTo(.43,.08);shape.lineTo(0,-.55);shape.lineTo(-.43,.08);shape.closePath();kite.add(new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshBasicMaterial({color:i?0xf6c84c:0x35a5cc,side:THREE.DoubleSide})));kite.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,-.55,0),new THREE.Vector3(.13,-.86,0),new THREE.Vector3(-.14,-1.16,0),new THREE.Vector3(.1,-1.42,0)]),new THREE.LineBasicMaterial({color:0xe9e3ce})));kite.position.set((i?1:-1)*19,16+i*2,-9+i*16);kite.userData={kite:{x:kite.position.x,y:kite.position.y,z:kite.position.z,phase:index*.9+i*2},backgroundOnly:true,collision:false};kite.traverse(o=>{if(o.geometry){o.userData.ownGeometry=true;o.userData.ownMaterial=true}});group.add(kite)}
const staticNearBatches=batchClassic(group,nearWrappers);group.userData={staticNearBatches,nearGroup:group,assetType:'V9 textured foreground / V11 organic middle and far',collision:false,backgroundOnly:true,stageId,facades,nearHomes:facades.length,organicClusters:4};return group}
