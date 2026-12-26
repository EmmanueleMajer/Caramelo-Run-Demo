import * as THREE from 'three';
import {addV12Plaza} from './v12-scenery.js';
import {communityGroundHeight} from './v14-landscape.js';
const hillGeo=new THREE.SphereGeometry(1,28,16),hillMat=new THREE.MeshStandardMaterial({color:0x637e47,roughness:1}),baseMat=new THREE.MeshStandardMaterial({color:0x938478,roughness:.93}),terr=new THREE.MeshStandardMaterial({color:0x778158,roughness:.94});
const treeGeo=new THREE.SphereGeometry(.5,12,8),woodGeo=new THREE.CylinderGeometry(.14,.2,2.2,7),woodMat=new THREE.MeshStandardMaterial({color:0x785834,roughness:1}),leavesMat=new THREE.MeshStandardMaterial({color:0x487442,roughness:1});
const H=communityGroundHeight;
const geoBox=new THREE.BoxGeometry(1,1,1);
function mesh(g,m,p,s){let o=new THREE.Mesh(g,m);o.position.set(...p);o.scale.set(...s);o.receiveShadow=true;return o}
function prep(src){src.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(src),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3());return {src,center:new THREE.Vector3(c.x,b.min.y,c.z),size:s}}
function place(gr,a,x,y,z,width,rot=0,shadow=false){const wrap=new THREE.Group(),m=a.src.clone(true),s=width/a.size.x;const off=a.center.clone().multiplyScalar(-1);m.position.add(off);wrap.add(m);wrap.scale.setScalar(s);wrap.position.set(x,y,z);wrap.rotation.y=rot;wrap.traverse(o=>{if(o.isMesh){o.castShadow=shadow;o.receiveShadow=true}});gr.add(wrap);return wrap}
function pushInstanced(gr,a,places){const tmp=new THREE.Object3D(),fix=new THREE.Matrix4().makeTranslation(-a.center.x,-a.center.y,-a.center.z),world=new THREE.Matrix4();a.src.updateMatrixWorld(true);a.src.traverse(o=>{if(!o.isMesh)return;let m=new THREE.InstancedMesh(o.geometry,o.material,places.length);for(let i=0;i<places.length;i++){let [x,y,z,width,angle]=places[i];tmp.position.set(x,y,z);tmp.rotation.set(0,angle,0);tmp.scale.setScalar(width/a.size.x);tmp.updateMatrix();world.copy(tmp.matrix).multiply(fix).multiply(o.matrixWorld);m.setMatrixAt(i,world)}m.castShadow=false;m.receiveShadow=false;m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();gr.add(m)})}
export function makeRioAssets(casaNear,casaFar,favelaNear,favelaFar){return {casaNear:prep(casaNear),casaFar:prep(casaFar),favelaNear:prep(favelaNear),favelaFar:prep(favelaFar)}}
export function addRioV11Tile(tile,index,a,{grass}={}){const group=new THREE.Group();group.name='RIO_V11';tile.add(group);const gZ=z=>z-index*32,treePositions=[];
for(let side of [-1,1]){let P=[],UV=[],J=[];const nx=12,nz=8;
 for(let iz=0;iz<=nz;iz++)for(let ix=0;ix<=nx;ix++){let x=side*(8+ix*3.4),z=-16+iz*4;P.push(x,H(x,gZ(z))-.04,z);UV.push(x*.07,gZ(z)*.04)}
 for(let j=0;j<nz;j++)for(let k=0;k<nx;k++){let A=j*(nx+1)+k,B=A+1,C=A+nx+1,D=C+1;if(side>0)J.push(A,C,B,B,C,D);else J.push(A,B,C,B,D,C)}
 let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));geo.setIndex(J);geo.computeVertexNormals();let t=new THREE.Mesh(geo,grass||terr);t.receiveShadow=true;t.userData.ownGeometry=true;t.userData.backgroundOnly=true;tile.add(t)
 // Street-facing facade with the actual exported Mint mesh. Its front is +Z in Three.
 for(let z of [-9,8]){const x=side*(14.0+.40*Math.sin(index+z)),y=H(x,gZ(z))+.08,rot=side<0?Math.PI/2:-Math.PI/2;const varied=(Math.abs(index)*2+(z>0?1:0)+(side>0?1:0))%4===0,near=varied?a.favelaNear:a.casaNear,width=varied?7.2:6.2+.65*((Math.abs(index+z)%3)/2);place(group,near,x,y,z,width,rot,true);group.add(mesh(geoBox,baseMat,[x, H(x,gZ(z))+.04,z],[7.5,.08,8.5]));}
 const x=side*24,z=(index%2)*4-3,y=H(x,gZ(z))-.18;place(group,a.favelaNear,x,y,z,12.0,side<0?Math.PI*.20:-Math.PI*.20,false);
 const farX=side*39,farZ=-6+(index%3)*3;place(group,a.favelaFar,farX,H(farX,gZ(farZ))-.25,farZ,14.5,side*.3,false);
 for(let z of [-14,2,14]){let x=side*17.3,y=H(x,gZ(z));group.add(mesh(woodGeo,woodMat,[x,y+1.1,z],[1,1,1]));group.add(mesh(treeGeo,leavesMat,[x,y+2.8,z],[2.8,2.2,2.3]));}
}
addV12Plaza(group,index,{community:true,ground:(x,z)=>H(x,gZ(z))});group.userData={nearGroup:group,assetType:'Mint CC0 GLB PBR',collision:false};return group}
export function buildRioV11Skyline(scene,a){const root=new THREE.Group();root.name='Comunidade distante, V11 GLBs';scene.add(root);let near=[],far=[];
for(let layer=0;layer<3;layer++){let z=-118-layer*17;for(let j=-4;j<=4;j++){let x=j*15+(layer%2)*6.8,base=7+layer*7+4*Math.sin(j*.8+layer),h=mesh(hillGeo,hillMat,[x,base-5,z-2],[14,base+1,13]);h.receiveShadow=false;root.add(h);let p=[x,base-2.1,z,13.1+2.0*Math.sin(j+layer),.14*Math.sin(j*2+layer)];(layer===0?near:far).push(p)}}
pushInstanced(root,a.favelaFar,near);pushInstanced(root,a.favelaFar,far);root.userData={housesClusters:27,levels:3,collision:false,backgroundOnly:true};return root}
export function updateRioV11Skyline(root,distance){root.position.x=Math.sin(distance*.0017)*1.35}
