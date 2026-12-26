import * as THREE from 'three';
export const ORLA_METRICS={promenadeStart:5.58,promenadeEnd:11.98,textureWidth:6.4,textureLength:8,stoneCols:96,stoneRows:128,segments:64};
const G={cube:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.5,.5,1,16),sphere:new THREE.SphereGeometry(.5,16,10),cone:new THREE.ConeGeometry(.5,1,24),grassBlade:new THREE.ConeGeometry(.5,1,3),umbrella:new THREE.LatheGeometry([new THREE.Vector2(.03,.18),new THREE.Vector2(.23,.145),new THREE.Vector2(.40,.04),new THREE.Vector2(.50,-.13),new THREE.Vector2(.50,-.18)],32)};
const mat=(c,r=.85,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
export const shoreline=z=>23.4+.68*Math.sin(z*.038)+.19*Math.sin(z*.115+.5);
function own(g,material,group){let o=new THREE.Mesh(g,material);o.receiveShadow=true;o.userData.ownGeometry=true;group.add(o);return o}
export function makeOrlaBand(index,{left,right,height,uv,cols=8,rows=ORLA_METRICS.segments,color=null}){
 const P=[],T=[],C=[],I=[];const zWorld=z=>z-index*32;
 for(let j=0;j<=rows;j++){let z=-16+j*32/rows,wz=zWorld(z),lo=left(wz),hi=right(wz);for(let i=0;i<=cols;i++){let f=i/cols,x=lo+(hi-lo)*f;P.push(x,height(x,wz,f),z);T.push(...uv(x,wz,f));if(color){const c=color(f,wz);C.push(c.r,c.g,c.b)}}}
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;I.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));if(color)g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g
}
export function makeOrlaMaterials(maps){
 const mosaic=new THREE.MeshStandardMaterial({color:0xffffff,map:maps.mosaicColor,normalMap:maps.mosaicNormal,roughnessMap:maps.mosaicRough,normalScale:new THREE.Vector2(.78,.78),roughness:.96,metalness:0});
 const sand=new THREE.MeshStandardMaterial({color:0xffffff,map:maps.sand,normalMap:maps.sandNormal,normalScale:new THREE.Vector2(.36,.36),roughness:.98});
 const wet=new THREE.MeshStandardMaterial({color:0xbba88f,map:maps.sand,normalMap:maps.sandNormal,normalScale:new THREE.Vector2(.25,.25),roughness:.68,metalness:.015});
 const water=new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,normalMap:maps.waterNormal,normalScale:new THREE.Vector2(.75,.75),roughness:.26,metalness:.05,clearcoat:.32,clearcoatRoughness:.22,envMapIntensity:1.04});
 const foam=new THREE.MeshStandardMaterial({color:0xe9f9ee,roughness:.73,transparent:true,alphaMap:maps.foamAlpha,opacity:.78,depthWrite:false,side:THREE.DoubleSide});
 return {mosaic,sand,wet,water,foam,granite:mat(0x897e70,.87),border:mat(0xc9c2ad,.82),metal:mat(0x657377,.55,.3),white:mat(0xece7d7,.76),wood:mat(0x967253,.81),teal:mat(0x397d82,.7),orange:mat(0xb8674d,.7),blue:mat(0x426e89,.7),canvas:mat(0xdfca9f,.93),grass:mat(0x537745,.95),grass2:mat(0x789354,.98),stem:mat(0x826a47),glass:mat(0x6da6a7,.4,.12)}
}
function box(gr,m,x,y,z,sx,sy,sz,shadow=false){let o=new THREE.Mesh(G.cube,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=shadow;o.receiveShadow=true;gr.add(o);return o}
function cyl(gr,m,x,y,z,sx,sy,sz,shadow=false){let o=new THREE.Mesh(G.cyl,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=shadow;o.receiveShadow=true;gr.add(o);return o}
function sphere(gr,m,x,y,z,sx,sy,sz){let o=new THREE.Mesh(G.sphere,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.receiveShadow=true;gr.add(o);return o}
function clone(gr,source,x,y,z,scale,rot=0){if(!source)return null;const m=source.clone(true);m.position.set(x,y,z);m.scale.setScalar(scale);m.rotation.y=rot;m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});gr.add(m);return m}
function random(index){let n=(Math.imul(index+19,2246822507)>>>0);return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
function kiosk(t,m,x,z,i){const a=new THREE.Group();a.position.set(x,.22,z);a.rotation.y=x>0?Math.PI/2:-Math.PI/2;t.add(a);const wall=i%3===0?m.teal:i%3===1?m.blue:m.wood;
 // Rounded visual hierarchy through several setback trim layers, open serving front facing the promenade.
 box(a,m.granite,0,.07,0,2.50,.14,2.18);
 box(a,wall,0,.59,0,2.22,.92,1.70,true);box(a,m.wood,.0,1.08,-.89,2.45,.16,.40,true);
 box(a,m.wood,0,.93,.87,2.30,.16,.075,true);
 for(const q of [-1,1]){box(a,m.white,q*1.04,1.83,-.82,.12,1.54,.12);box(a,m.white,q*1.04,1.83,.81,.12,1.54,.12);box(a,m.glass,q*1.05,1.63,.18,.035,1.03,1.25);box(a,m.white,q*1.08,1.32,.18,.06,.08,1.25);}
 box(a,m.glass,0,1.72,.83,1.82,1.22,.035);box(a,m.dark||m.metal,0,1.64,.42,1.82,.08,.28,true);
 for(let q=0;q<10;q++)box(a,m.wood,-.97+q*.215,.60,-.864,.13,.69,.038);
 box(a,m.white,0,2.57,0,2.86,.19,2.45,true);box(a,m.granite,0,2.70,0,2.75,.11,2.36,true);
 for(let q=0;q<9;q++)box(a,m.metal,-1.18+q*.295,2.767,0,.026,.025,2.15);
 box(a,m.orange,0,2.41,-1.25,2.85,.13,.07,true);box(a,m.canvas,0,2.37,-1.0,2.76,.10,.65,true);box(a,m.white,0,2.27,-1.31,2.78,.11,.08);
 for(const q of [-.78,.78]){cyl(a,m.metal,q,.38,-1.48,.28,.7,.28);cyl(a,m.wood,q,.75,-1.48,.45,.10,.45)}
 for(let q of [-.55,0,.55]){box(a,m.white,q,1.24,.39,.18,.20,.14);box(a,m.canvas,q,1.36,.39,.15,.07,.12)}
 return a
}
function shade(t,m,x,z,i){const a=new THREE.Group();a.position.set(x,.02,z);t.add(a);cyl(a,m.wood,0,1.05,0,.055,2.10,.055,true);const canopy=new THREE.Mesh(G.umbrella,i%3===0?m.blue:i%3===1?m.canvas:m.orange);canopy.position.y=2.12;canopy.scale.set(2.15,1.28,2.15);canopy.castShadow=true;canopy.receiveShadow=true;a.add(canopy);for(const q of [-.54,.54]){box(a,m.white,q,.25,.25,.44,.10,1.12,true);box(a,m.wood,q,.16,.25,.38,.16,1.06,true)}return a}
function batchPrimitives(root){const primitive=new Set(Object.values(G)),bins=new Map(),inv=new THREE.Matrix4();root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert();root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!primitive.has(o.geometry))return;const key=o.geometry.uuid+'|'+o.material.uuid+'|'+o.castShadow;let bin=bins.get(key);if(!bin){bin={geometry:o.geometry,material:o.material,shadow:o.castShadow,meshes:[]};bins.set(key,bin)}bin.meshes.push({object:o,matrix:inv.clone().multiply(o.matrixWorld)})});let total=0,batches=0;for(const b of bins.values()){total+=b.meshes.length;if(b.meshes.length===1){batches++;continue}const m=new THREE.InstancedMesh(b.geometry,b.material,b.meshes.length);b.meshes.forEach(({object,matrix},i)=>{m.setMatrixAt(i,matrix);object.removeFromParent()});m.castShadow=b.shadow;m.receiveShadow=true;m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.computeBoundingBox();root.add(m);batches++}root.userData.primitiveCount=total;root.userData.primitiveBatches=batches;return root}
export function addOrlaR2(tile,index,{materials:m,assets,props,cityMaterial=m.granite}){
 const root=new THREE.Group();root.name='Orla R2 · pavimento e costa';root.userData.collision=false;tile.add(root);const r=random(index),uv=(x,z)=>[x*.22,z*.22];
 // Continuous paved urban foundation behind the city-side curb; no exposed background gap.
 box(root,cityMaterial,-21.5,.04,0,27,.16,32);
 // Promenade continuous at the same elevation as existing street curb, with a granite edge and shallow camber.
 own(makeOrlaBand(index,{left:()=>ORLA_METRICS.promenadeStart,right:()=>ORLA_METRICS.promenadeEnd,height:(x,z,f)=>.224-.012*f,uv:(x,z)=>[(x-ORLA_METRICS.promenadeStart)/ORLA_METRICS.textureWidth,z/ORLA_METRICS.textureLength],cols:2,rows:4}),m.mosaic,root);
 box(root,m.granite,5.63,.18,0,.09,.19,32);box(root,m.border,11.98,.14,0,.16,.25,32);box(root,m.granite,12.07,.08,0,.13,.18,32);
 // Gentle dry sand gradient, darker wet sand subsequently met by a shallow turquoise strip.
 own(makeOrlaBand(index,{left:()=>12.06,right:z=>shoreline(z)-1.75,height:(x,z,f)=>.055-.11*f+.014*Math.sin(z*.23)*(1-f),uv,cols:10}),m.sand,root);
 own(makeOrlaBand(index,{left:z=>shoreline(z)-1.75,right:z=>shoreline(z)+.34,height:(x,z,f)=>-.055-.045*f,uv,cols:3}),m.wet,root);
 const shallow=new THREE.Color(0x7bc2b3),mid=new THREE.Color(0x388e9f),deep=new THREE.Color(0x1e586f);
 own(makeOrlaBand(index,{left:z=>shoreline(z)-.12,right:()=>82,height:(x,z,f)=>-.106+.014*Math.sin(z*.16+x*.31)*Math.min(1,f*12),uv:(x,z)=>[x*.12,z*.12],color:f=>f<.12?shallow.clone().lerp(mid,f/.12):mid.clone().lerp(deep,(f-.12)/.88),cols:24}),m.water,root);
 for(let k=0;k<3;k++){const shift=k*.7;const foam=own(makeOrlaBand(index,{left:z=>shoreline(z)+shift+.12*Math.sin(z*.46+k),right:z=>shoreline(z)+shift+.12*Math.sin(z*.46+k)+.11+.15*(.5+.5*Math.sin(z*.72+k*2)),height:()=>-.083+k*.002,uv:(x,z,f)=>[f,z*.45],cols:2}),m.foam,root);foam.userData.orlaFoam={phase:index*.31+k*1.8};foam.renderOrder=2+k}
 // Beach vegetation and outdoor life, leaving the view across sand open.
 for(let k=0;k<4;k++){const z=-13+k*8.2+(r()-.5)*2.8,x=12.55+r()*1.95;clone(root,(k+index)%3===0?assets.palm:assets.royal,x,.04,z,.50+r()*.29,r()*Math.PI*2);if(k%2===0){clone(root,props.bench,9.9,.215,z+2,.88,Math.PI/2);clone(root,props.park_bin,10.8,.215,z+2.7,.85,0)}for(let i=0;i<3;i++){const gx=13.2+r()*1.1,gz=z+1.3+r()*1.7;for(let j=0;j<5;j++){const blade=new THREE.Mesh(G.grassBlade,j%2?m.grass:m.grass2);let h=.15+r()*.21;blade.position.set(gx+(r()-.5)*.24,.05+h*.5,gz+(r()-.5)*.27);blade.scale.set(.055+r()*.04,h,.045+r()*.05);blade.rotation.set((r()-.5)*.9,r()*6.28,(r()-.5)*.8);blade.receiveShadow=true;root.add(blade)}}}
 if(Math.abs(index)%2===0)kiosk(root,m,10.55,3,index);else kiosk(root,m,10.35,-8,index);
 for(let k=0;k<3;k++){let x=15.3+r()*3.6,z=-11+k*11+(r()-.5)*2;shade(root,m,x,z,index+k)}
 // Urban side: alternate real existing café with open plaza and varied promenade frontage.
 if(Math.abs(index)%3!==1)clone(root,assets.cafe,-13.1,.15,-4+(r()-.5)*3,.72+r()*.17,Math.PI/2);else{box(root,m.granite,-12,.055,-4,9,.17,12);kiosk(root,m,-8.7,-3,index)}
 for(let z of [-10,8]){clone(root,assets.palm,-8.65,.18,z,.64+r()*.1,r()*6.28);clone(root,props.bench,-7.65,.20,z+3,.86,-Math.PI/2)}
 root.userData.metrics={promenadeWidth:6.4,meanStoneWidthCm:6.4/96*100,meanStoneLengthCm:8/128*100,shoreline:true,collision:false};return batchPrimitives(root)
}
export function updateOrlaR2(root,m,ms){if(m?.water?.normalMap){m.water.normalMap.offset.set((ms*.000009)%1,(ms*.000014)%1)}if(root)root.traverse(o=>{if(o.userData.orlaFoam){o.position.x=.13*Math.sin(ms*.00085+o.userData.orlaFoam.phase);o.position.y=.008*Math.sin(ms*.0013+o.userData.orlaFoam.phase)}})}

export function addOrlaRidge(root){const nx=56,nz=15,P=[],C=[],I=[];const a=new THREE.Color(0x608890),b=new THREE.Color(0x436d73),c=new THREE.Color(0x88aaae);for(let j=0;j<=nz;j++){let v=j/nz,z=-215+v*54;for(let i=0;i<=nx;i++){let x=-115+i/nx*230;const peak=(Math.exp(-(((x+44)/30)**2))*14+Math.exp(-(((x-30)/22)**2))*7.5+Math.exp(-(((x-75)/27)**2))*5.5);const rough=(Math.sin(x*.17+v*4)+.48*Math.sin(x*.43+v*8)+.22*Math.sin(x*.89-v*6));const taper=Math.sin(v*Math.PI)**.85;const y=-.35+Math.max(0,peak*taper+rough*taper*1.18);P.push(x,y,z);const color=a.clone().lerp(b,Math.min(.6,y/25)).lerp(c,(1-v)*.32);C.push(color.r,color.g,color.b)}}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;I.push(a,c,b,b,c,d)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const m=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.97});m.name='Coastal ridge';const o=new THREE.Mesh(g,m);o.userData.ownGeometry=true;o.userData.backgroundOnly=true;root.add(o);return o}
