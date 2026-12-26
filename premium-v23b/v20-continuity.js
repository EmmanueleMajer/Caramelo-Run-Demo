import * as THREE from 'three';
import {communityGroundHeight} from './v14-landscape.js';
const P=globalThis.CarameloTerrain;
const floorMat=new Map(),paintMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.96});
const inlayGeo=new THREE.BoxGeometry(1,1,1);
function material(id,kind,existing=null){
 const key=id+':'+kind;
 if(!floorMat.has(key)){const s=P.styles[id];floorMat.set(key,new THREE.MeshStandardMaterial({color:kind==='sea'?s.sea:s.land,roughness:.98,metalness:0,side:THREE.FrontSide}));}
 const m=floorMat.get(key);if(kind==='land'&&existing&&!m.map){const family=P.styles[id].family,source=family==='vila'||family==='parque'?existing.grass:existing.stone;if(source?.map){m.map=source.map;m.normalMap=source.normalMap;m.normalScale=new THREE.Vector2(.32,.32);m.needsUpdate=true}}return m
}
function stripGeometry(id,strip,index){
 const pos=[],uv=[],tris=[];
 for(let j=0;j<=strip.nz;j++)for(let i=0;i<=strip.nx;i++){const x=strip.x0+(strip.x1-strip.x0)*i/strip.nx,z=-16+32*j/strip.nz,wz=P.worldZ(index,z);
 // community heights are shaped below the original terrace, others planar.
 let y=P.groundHeight(id,strip,x,wz,communityGroundHeight);
 if(Math.abs(x)<5.4)y=Math.min(y,-.08);
 pos.push(x,y,z);uv.push(x*.08,wz*.08);
 }
 for(let j=0;j<strip.nz;j++)for(let i=0;i<strip.nx;i++){let a=j*(strip.nx+1)+i,b=a+1,c=a+strip.nx+1,d=c+1;tris.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(tris);g.computeVertexNormals();return g
}
export function addContinuity(tile,stage,index,existing={}){
 const root=new THREE.Group();root.name='V20 solo contínuo · '+stage.id;root.userData={backgroundOnly:true,collision:false};tile.add(root);
 for(const strip of P.strips(stage.id,!!tile.userData.actualBlenderBeach)){
  const m=new THREE.Mesh(stripGeometry(stage.id,strip,index),material(stage.id,strip.kind,existing));m.receiveShadow=true;m.userData={ownGeometry:true,backgroundOnly:true,collision:false};root.add(m)
 }
 if(!tile.userData.actualBlenderBeach){const points=P.shoulder(stage.id,index);if(points.length){
  const m=new THREE.InstancedMesh(inlayGeo,paintMat,points.length),tmp=new THREE.Object3D();points.forEach((v,i)=>{tmp.position.set(v.x,v.y,v.z);tmp.scale.set(v.w,.035,v.l);tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix);m.setColorAt(i,new THREE.Color(v.color))});m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();m.receiveShadow=true;m.userData={backgroundOnly:true,collision:false,detailGroup:true};root.add(m)
 }}
 return root
}
// The far road joins visible tiles below their floor, extending toward the fogged horizon.
// Static 3 meshes, unchanged frame-to-frame except on stage selection. Never intersect rewards.
export function makeFarContinuity(scene){
 const group=new THREE.Group();group.name='V20 continuidade distante';group.userData={backgroundOnly:true,collision:false};scene.add(group);
 const G=new THREE.PlaneGeometry(1,1);const road=new THREE.Mesh(G,paintMat),land=new THREE.Mesh(G,paintMat),sea=new THREE.Mesh(G,paintMat);
 for(const m of [road,land,sea]){m.rotation.x=-Math.PI/2;m.userData={backgroundOnly:true,collision:false};m.receiveShadow=false;group.add(m)}
 road.position.set(0,-.16,-167);road.scale.set(10.56,100,1);
 land.position.set(0,-.58,-167);land.scale.set(170,105,1);
 sea.position.set(82,-.67,-167);sea.scale.set(153,105,1);sea.visible=false;
 return {group,road,land,sea,stage:null};
}
export function updateFarContinuity(far,stage,roadMat){
 if(far.stage===stage.id)return;far.stage=stage.id;far.road.material=roadMat;
 far.land.material=material(stage.id,'land');const beach=stage.family==='orla';
 far.land.position.x=beach?-33:0;far.land.scale.x=beach?90:170;far.sea.visible=beach;
 if(beach)far.sea.material=material(stage.id,'sea');
}
