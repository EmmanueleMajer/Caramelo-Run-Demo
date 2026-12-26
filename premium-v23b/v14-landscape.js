import * as THREE from 'three';
import {addOrlaRidge} from './v14-orla-r2.js';
function roofGeometry(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,-.5,.5,-.5,-.5,0,.5,-.5,-.5,-.5,.5,.5,-.5,.5,0,.5,.5],3));g.setIndex([0,2,1,3,4,5,0,1,3,1,4,3,0,3,2,2,3,5,1,2,4,2,5,4]);const out=g.toNonIndexed();out.computeVertexNormals();g.dispose();return out}
const geom={
 box:new THREE.BoxGeometry(1,1,1),sphere:new THREE.SphereGeometry(.5,12,8),cyl:new THREE.CylinderGeometry(.5,.5,1,12),cone:new THREE.ConeGeometry(.5,1,12),
 roof:roofGeometry()
};
const m=(c,rough=.9,metal=0)=>new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:metal});
const palette={
 ivory:m(0xf0d9ae),sandstone:m(0xb98955),brick:m(0x9a5737),terra:m(0x9d5037),roofDark:m(0x71443a),stone:m(0x887d70),dark:m(0x2d3b3d),window:m(0x324d52,.5),wood:m(0x80563b),gold:m(0xf3bd59,.75),cream:m(0xece1c3),sage:m(0x527966),leaf:m(0x466b39),leaf2:m(0x6b794b),leaf3:m(0x365a48),stem:m(0x64503a),red:m(0xc15a4b),blue:m(0x427f98),yellow:m(0xe4c06b),pink:m(0xc77f81),foam:m(0xbce0d4,.55),sea:m(0x3e9fa8,.42),sand:m(0xd6c197),hill:m(0x56766c),far:m(0x72979a),grey:m(0x9ca5a3),white:m(0xe5e8dc)
};
export const STYLES={
 colonial:{fog:0xc2b7a3,density:.0053,sun:0xffe6bf,hemi:0xe9f3ff,ground:0xa58c6c,sunPower:2.5,ambient:1.28,exposure:1.14},
 orla:{fog:0x9ad0e0,density:.0048,sun:0xffeed1,hemi:0xd9f4ff,ground:0xa99d79,sunPower:2.45,ambient:1.20,exposure:1.09},
 parque:{fog:0xa6c3a9,density:.0065,sun:0xffedcd,hemi:0xe1f2de,ground:0x807d4c,sunPower:2.15,ambient:1.45,exposure:1.18},
 vila:{fog:0xc3b9a2,density:.0058,sun:0xffdfbd,hemi:0xdde8f4,ground:0x947d61,sunPower:2.36,ambient:1.36,exposure:1.17}
};
export function communityGroundHeight(x,z){const d=Math.abs(x);if(d<=17.6)return .02;const wave=.18*Math.sin(z*.07);if(d<21.0)return .02+(d-17.6)/(21.0-17.6)*(5.45+wave);if(d<=30.3)return 5.47+wave;if(d<35.0)return 5.47+wave+(d-30.3)/(35-30.3)*(7.0+.12*Math.sin(z*.035));return 12.47+wave+.12*Math.sin(z*.035)+(d-35)*.12}
export function seededTile(index,phase){let s=(index*2654435761+phase.charCodeAt(0)*1597334677)>>>0;return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
function builder(root){
 const bins=new Map(),tmp=new THREE.Object3D();
 const add=(g,p,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0)=>{const key=g+'|'+p;if(!bins.has(key))bins.set(key,[]);bins.get(key).push([x,y,z,sx,sy,sz,ry,rx,rz])};
 const finish=()=>{let count=0;for(const [key,items] of bins){const [g,p]=key.split('|');const i=new THREE.InstancedMesh(geom[g],palette[p],items.length);for(let n=0;n<items.length;n++){const [x,y,z,sx,sy,sz,ry,rx,rz]=items[n];tmp.position.set(x,y,z);tmp.scale.set(sx,sy,sz);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();i.setMatrixAt(n,tmp.matrix)}i.computeBoundingSphere();i.castShadow=false;i.receiveShadow=true;i.instanceMatrix.needsUpdate=true;i.userData.backgroundOnly=true;root.add(i);count+=items.length}root.userData.instances=count;root.userData.drawBatches=bins.size;return root};return {add,finish}
}
function arch(b,x,y,z,side,p='stone'){// curbside ornamental lantern and raised planter only
 b('box',p,x,y+.27,z,1.3,.52,1.25);
 b('box','cream',x,y+.56,z,1.42,.09,1.37);
 b('cyl','stem',x,y+.84,z,.12,.66,.12);
 b('sphere','leaf',x,y+1.25,z,.85,.82,.85);
 b('sphere','leaf2',x+side*.24,y+1.16,z+.17,.52,.52,.54);
}
export function addV14TileDetail(tile,phase,index){
 const root=new THREE.Group();root.name='V14 '+phase+' details';root.userData.collision=false;root.userData.backgroundOnly=true;root.userData.detailGroup=true;tile.add(root);const {add:b,finish}=builder(root),r=seededTile(index,phase);
 if(phase==='colonial'){
  // Secondary roofline behind the already texturized historic façades; staggered depths.
  for(const s of [-1,1]){for(let k=0;k<4;k++){const x=s*(23+r()*5),z=-13+k*8,h=3.3+r()*5,w=4+r()*2;const walls=['ivory','sage','sandstone','cream','pink'];b('box',walls[(k+Math.abs(index)+Number(s>0))%walls.length],x,h/2,z,w,h,7.4);b('roof',k%2?'terra':'roofDark',x,h+.35,z,w*1.08,1.15,7.6);for(let q=0;q<2;q++){b('box','dark',x-s*(w*.5+.03),h*.63,z-1.6+q*3.2,.09,.92,.75);b('box','cream',x-s*(w*.5+.11),h*.63+.58,z-1.6+q*3.2,.16,.12,1.04)}}for(const z of [-14,-3,10])arch(b,s*7.5,.20,z,s,'sandstone');
   // Broken color sequence in pavement, side gutters, open doorway-like trims.
   for(let z=-14;z<16;z+=6){b('box','stone',s*5.61,.205,z,.22,.035,3.8);b('box','brick',s*6.11,.22,z,.44,.03,1.45)}}
 } else if(phase==='orla'){
  // Secondary urban frontage only; coastal promenade/sea are separate real PBR geometry.
  for(let k=0;k<4;k++){const z=-13+k*8,x=-17.0-r()*5,h=5+r()*14,w=4.8+r()*2.2;
   b('box',k%3===0?'ivory':k%3===1?'grey':'sandstone',x,h/2,z,w,h,7.5);
   b('box','cream',x,h+.12,z,w+.15,.23,7.6);
   for(let y=1.5;y<h-.2;y+=1.55){for(let q=0;q<3;q++){b('box','window',x+w*.5+.03,y,z-2.25+q*2.15,.06,.85,1.0);if((q+k)%2===0)b('box','cream',x+w*.5+.21,y-.53,z-2.25+q*2.15,.43,.12,1.2)}}
  }
  for(let z=-14;z<16;z+=7){b('cyl','dark',-6.1,.55,z,.11,.80,.11);b('cyl','cream',-6.1,1.0,z,.21,.10,.21);arch(b,-8.25,.20,z,-1,'sandstone')}
 } else if(phase==='parque'){
  for(const s of [-1,1]){for(let k=0;k<7;k++){const x=s*(18+r()*12),z=-14+k*4.5,h=2.7+r()*2.9;
    b('cyl','stem',x,h*.5,z,.23+r()*.16,h,.25);b('sphere',k%2?'leaf2':'leaf3',x,h+.55,z,2.4+r()*2,2.4+r()*1.1,2.7+r()*1.4);b('sphere','leaf',x+s*.9,h+.1,z+1,1.8,1.9,1.9)}
   for(let k=0;k<4;k++){const z=-13+k*8;const x=s*(11.2+r());b('box','stone',x,.17,z,1.22,.13,2.5);for(let j=0;j<4;j++){b('sphere',j%3?'leaf2':'pink',x+(r()-.5)*.8,.45,z-1+j*.68,.48,.42,.49)}}
   if(index%3===0){const x=s*13.8,z=6;for(let q of [-1,1])for(let w of [-1,1])b('box','wood',x+q*1.6,1.4,z+w*1.8,.12,2.75,.12);for(let j=0;j<6;j++)b('box','wood',x-1.8+j*.72,2.82,z,.09,.11,4.0);for(let w of [-1,1])b('box','wood',x,2.76,z+w*1.8,3.7,.15,.12)}
  }
 } else if(phase==='vila'){
  // Street-facing life and utility details, all beyond curb; existing Mint CC0 houses remain primary.
  for(const s of [-1,1]){for(let z of [-12,-1,10]){let x=s*7.7;b('box','stone',x,.42,z,1.1,.58,2.4);b('box','cream',x,.74,z,1.22,.10,2.54);for(let j=0;j<3;j++)b('sphere',j%2?'leaf':'leaf2',x,.98,z-.6+j*.6,.53,.45,.54);}
   for(let k=0;k<3;k++){let z=-11+k*11,x=s*(8.6+r()*.45),h=communityGroundHeight(x,z-index*32);b('cyl','dark',x,h+2.65,z,.14,5.3,.14);b('box','dark',x,h+4.98,z,1.3,.12,.12);b('box','grey',x,h+4.9,z+.08,.25,.25,.13)}
   // Small rooftop water tanks and guardrail-like retaining accents away from city track.
   for(let k=0;k<4;k++){let x=s*(21+r()*8),z=-14+k*8,h=communityGroundHeight(x,z-index*32);b('cyl',k%2?'blue':'grey',x,h+.65,z,.8,1.1,.8);b('cyl','dark',x,h+1.26,z,.94,.13,.94);b('box','stone',s*10.4,.15,z,2.3,.13,2.8);b('box','stone',s*18.0,communityGroundHeight(s*18.0,z-index*32)+.33,z,.42,.66,5.5)}
  }
 }
 return finish();
}
export function buildV14Horizon(scene){
 const groups={};for(const phase of ['colonial','orla','parque']){
  const root=new THREE.Group();root.name='V14 distant '+phase;root.userData.backgroundOnly=true;root.userData.collision=false;root.visible=false;scene.add(root);groups[phase]=root;const {add:b,finish}=builder(root);const r=seededTile(111,phase);
  if(phase==='orla')addOrlaRidge(root);else for(let k=0;k<13;k++){const x=-88+k*14,z=-155-r()*28,height=10+r()*15;let col=k%3===0?'far':'hill';b('sphere',col,x,height*.08,z,27+r()*9,height*2,22+r()*12)}
  if(phase==='colonial'){for(let k=-8;k<=8;k++){if(Math.abs(k)<=1)continue;let x=k*9,z=-120-r()*14,h=5+r()*9;b('box',k%3?'ivory':'sandstone',x,h/2,z,7.8,h,7.6);b('roof','terra',x,h+.6,z,8.4,1.35,7.9)}}
  if(phase==='orla'){for(let k=0;k<6;k++){let x=-58+k*9,z=-111-r()*12,h=8+r()*17;if(Math.abs(x)<12)continue;b('box','grey',x,h/2,z,9.5,h,7.4);for(let j=1;j<5;j++)b('box','window',x,j*h/5,z+3.74,7.4,.27,.11)}}
  if(phase==='parque'){for(let k=-10;k<=10;k++){const x=k*7,z=-119-r()*25,h=4+r()*9;if(Math.abs(x)<14)continue;b('cyl','stem',x,h/2,z,.33,h,.33);b('sphere',k%2?'leaf':'leaf3',x,h+.5,z,8,7,8)}}
  finish();
 }
 return groups;
}
export function setV14Horizon(groups,phase){for(const [k,v] of Object.entries(groups))v.visible=k===phase}
export function applyV14Style(phase,{scene,sun,hemi,renderer}){const p=STYLES[phase];if(!p)return false;scene.fog.color.setHex(p.fog);scene.fog.density=p.density;sun.color.setHex(p.sun);sun.intensity=p.sunPower;if(sun.position?.set)sun.position.set(...(phase==='orla'?[-22,19,8]:[-14,28,12]));hemi.color.setHex(p.hemi);hemi.groundColor.setHex(p.ground);hemi.intensity=p.ambient;renderer.toneMappingExposure=p.exposure;return true;}
export function makeV14Roads(road,stone,custom=null){
 const colonial=road.clone();colonial.name='Colonial · pedra';colonial.map=custom?.color||stone.map||road.map;colonial.normalMap=custom?.normal||stone.normalMap||road.normalMap;colonial.roughnessMap=custom?.rough||road.roughnessMap;colonial.color.setHex(custom?0xf9eee1:0xb6a08b);colonial.normalScale=new THREE.Vector2(.47,.47);colonial.roughness=.94;
 const orla=road.clone();orla.name='Orla · asfalto claro';orla.color.setHex(0xb4bab9);orla.roughness=.89;
 const parque=road.clone();parque.name='Parque · caminho escuro';parque.color.setHex(0x8d9990);parque.roughness=.99;
 const vila=road.clone();vila.name='Comunidade · asfalto quente';vila.color.setHex(0x9f9487);vila.roughness=.95;
 return {colonial,orla,parque,vila};
}
