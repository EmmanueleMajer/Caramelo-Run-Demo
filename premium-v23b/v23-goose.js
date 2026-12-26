import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Original lightweight domestic goose, world-space scenery only. No physics, score,
// collision, loader, random gameplay call, network asset, or audio dependency.
const smooth=t=>t*t*(3-2*t),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const W=0xf5f2e7,PEARL=0xe5e2d6,GRAY=0xb9b8af,DARK=0x8e9293,ORANGE=0xf19739;
const hashStage=s=>{let h=17;for(const c of String(s))h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;return h};
// Pure, distance-driven choreography: sidewalk approach, takeoff, distant crossing,
// and exit above the far curb. One bird, never a gameplay object. Stage resets deterministic.
export function goosePose(stage,worldDistance,elapsed,{reduced=false}={}){
 if(reduced||!Number.isFinite(worldDistance)||!Number.isFinite(elapsed)||worldDistance<0)return null;
 const h=hashStage(stage),period=260+h%59,first=74+h%31;
 if(worldDistance<first)return null;
 const n=Math.floor((worldDistance-first)/period),p=(worldDistance-first)-period*n;
 if(p>=92)return null;
 const side=((h+n)&1)?1:-1;let x,y,z,air,flight,walk,dx,dz;
 if(p<16){const q=p/16;x=side*lerp(6.40,5.75,q);y=.21+.022*Math.sin(elapsed*13);z=-48+.68*p;air=0;flight=0;walk=elapsed*8.6;dx=side*(-.65/16);dz=.68-1;}
 else if(p<38){const q=(p-16)/22,e=smooth(q);x=side*lerp(5.75,3.35,e);y=lerp(.21,2.85,e);z=-37.12+.20*(p-16);air=e;flight=e;walk=elapsed*8.6;dx=side*(-2.4*6*q*(1-q)/22);dz=.20-1;}
 else if(p<70){const q=(p-38)/32;x=side*lerp(3.35,-6.10,q);y=lerp(2.85,4.0,q);z=-32.72+.18*(p-38);air=1;flight=1;walk=0;dx=side*(-9.45/32);dz=.18-1;}
 else{const q=(p-70)/22;x=side*lerp(-6.10,-11.5,smooth(q));y=lerp(4.0,5.9,q);z=-26.96+.16*(p-70);air=1;flight=1;walk=0;dx=side*(-5.4*6*q*(1-q)/22);dz=.16-1;}
 // Goose always remains at least 23 m ahead. The low-to-ground portion remains
 // outside the playable lanes. Mid-road crossings are already several metres up.
 const beat=Math.sin(elapsed*(Math.PI*2*3.15)+n*.7),beat2=Math.sin(elapsed*Math.PI*2*3.15-.45+n*.7);
 return{event:n,side,progress:p,x,y:y+.045*air*beat2,z,yaw:Math.atan2(-dx,-dz),pitch:.08*air+.06*air*beat2,bank:side*(-.055)*air,air,flight,walk,flap:beat};
}
function painted(g,c){if(g.index){const n=g.toNonIndexed();g.dispose();g=n}g.deleteAttribute('uv');if(!g.attributes.normal)g.computeVertexNormals();const col=new THREE.Color(c),a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=col.r;a[i+1]=col.g;a[i+2]=col.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
function ball(x,y,z,sx,sy,sz,color,segments=12,rings=8){const g=new THREE.SphereGeometry(1,segments,rings);g.scale(sx,sy,sz);g.translate(x,y,z);return painted(g,color)}
function cylinder(x,y,z,r0,r1,h,color){let g=new THREE.CylinderGeometry(r0,r1,h,8);g.translate(x,y,z);return painted(g,color)}
function triangles(pts,faces,colors){const pos=[],col=[];for(let i=0;i<faces.length;i++){const c=new THREE.Color(colors[i]??colors[0]);for(const k of faces[i]){pos.push(...pts[k]);col.push(c.r,c.g,c.b)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
function merged(parts){const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());return g}
function bodyGeometry(){const body=[ball(0,.35,.035,.275,.25,.40,W,14,9),ball(0,.36,-.22,.215,.22,.23,PEARL,10,7),ball(0,.29,.28,.22,.15,.23,PEARL,10,7)];
 const tail=[[0,.40,.25],[-.17,.34,.33],[-.18,.40,.59],[-.08,.42,.65],[.08,.42,.65],[.18,.40,.59],[.17,.34,.33],[0,.32,.49]];
 body.push(triangles(tail,[[0,1,2],[0,2,3],[0,3,4],[0,4,5],[0,5,6],[1,7,2],[2,7,3],[3,7,4],[4,7,5],[5,7,6]],[GRAY,PEARL,PEARL,PEARL,GRAY,DARK,GRAY,PEARL,GRAY,DARK]));return merged(body)}
function curvedNeck(){const pts=[[0,0,0,.114],[0,.11,-.01,.102],[0,.23,.015,.083],[0,.34,-.012,.077],[0,.43,-.075,.086],[0,.47,-.116,.091]];const coords=[],faces=[],colors=[],N=10;for(let i=0;i<pts.length;i++){const a=pts[i],before=pts[Math.max(0,i-1)],after=pts[Math.min(pts.length-1,i+1)],dy=after[1]-before[1],dz=after[2]-before[2],l=Math.hypot(dy,dz)||1;for(let j=0;j<N;j++){const t=2*Math.PI*j/N;coords.push([a[0]+a[3]*Math.cos(t),a[1]-dz/l*a[3]*Math.sin(t),a[2]+dy/l*a[3]*Math.sin(t)])}}for(let i=0;i<pts.length-1;i++)for(let j=0;j<N;j++){const k=i*N+j,k2=i*N+(j+1)%N;faces.push([k,k2,k+N],[k2,k2+N,k+N]);colors.push(i<2?PEARL:W,i<2?PEARL:W)}return triangles(coords,faces,colors)}
function neckGeometry(){const parts=[curvedNeck(),ball(0,.486,-.135,.112,.118,.145,W,12,8),ball(0,.465,-.263,.08,.048,.118,ORANGE,10,5),ball(0,.427,-.25,.070,.020,.10,0xdb7428,8,4)];for(const s of [-1,1]){parts.push(ball(s*.101,.518,-.203,.014,.021,.022,0x231e19,8,5),ball(s*.109,.526,-.211,.004,.006,.006,0xffffff,6,4),ball(s*.061,.479,-.298,.009,.006,.012,0x8f4e21,6,4))}return merged(parts)}
function wingGeometry(side){const p=[[0,0,-.08],[.17,.028,-.16],[.40,.035,-.065],[.62,.015,.045],[.69,-.02,.16],[.59,-.035,.25],[.48,-.035,.26],[.38,-.035,.245],[.27,-.025,.22],[.12,-.015,.15],[0,0,.09],[.19,.07,.045],[.40,.045,.112],[.58,.015,.145],[.26,.025,.17]];for(let i=0;i<p.length;i++)p[i][0]*=side;const f=[[0,1,11],[1,2,11],[2,12,11],[2,3,12],[3,13,12],[3,4,13],[4,5,13],[5,6,12],[5,12,13],[6,7,12],[7,14,12],[7,8,14],[8,9,14],[9,10,11],[9,11,14],[10,0,11],[11,12,14]];if(side<0)f.forEach(v=>v.reverse());return triangles(p,f,[W,W,W,PEARL,PEARL,GRAY,DARK,GRAY,DARK,GRAY,PEARL,GRAY,PEARL,W,PEARL,PEARL,PEARL])}
function legGeometry(){let parts=[cylinder(0,-.056,0,.019,.016,.112,ORANGE),ball(0,-.114,-.01,.024,.024,.031,ORANGE,7,5)];let p=[[0,-.123,.015],[-.066,-.13,-.081],[-.026,-.13,-.129],[.029,-.13,-.129],[.066,-.13,-.081],[0,-.109,-.044]];parts.push(triangles(p,[[0,1,5],[1,2,5],[2,3,5],[3,4,5],[4,0,5]],[ORANGE,ORANGE,0xeb8830,ORANGE,ORANGE]));return merged(parts)}
export function makeGooseScene(scene){
 const root=new THREE.Group();root.name='CR023 · ganso decorativo';root.visible=false;root.userData.cosmetic=true;root.userData.collision=false;scene.add(root);
 const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0,side:THREE.DoubleSide});
 const meshes=[],add=(geo,name,pos)=>{const a=new THREE.Mesh(geo,material);a.name=name;a.position.set(...pos);a.castShadow=false;a.receiveShadow=false;root.add(a);meshes.push(a);return a};
 add(bodyGeometry(),'corpo e cauda',[0,0,0]);const neck=add(neckGeometry(),'pescoço curvo e cabeça',[0,.38,-.24]);const wl=add(wingGeometry(-1),'asa esquerda',[-.19,.39,.015]),wr=add(wingGeometry(1),'asa direita',[.19,.39,.015]);
 const legs=new THREE.InstancedMesh(legGeometry(),material,2);legs.name='patas com membranas';legs.castShadow=false;legs.receiveShadow=false;legs.frustumCulled=false;root.add(legs);meshes.push(legs);
 const matrix=new THREE.Matrix4(),v=new THREE.Vector3(),q=new THREE.Quaternion(),scale=new THREE.Vector3(1,1,1),euler=new THREE.Euler();
 let pendingAsset=null,realMesh=null,realScene=null,loading=null,disposed=false;
 const commit=()=>{if(!pendingAsset||root.visible||disposed)return;realScene=pendingAsset.scene;realMesh=pendingAsset.mesh;pendingAsset=null;for(const m of meshes)m.visible=false;root.add(realScene)};
 const reset=()=>{root.visible=false;commit()};
 async function loadAsset(loader,url='assets/scene/snow-goose-ready-r2.glb'){
  if(loading||disposed)return loading??false;
  loading=(async()=>{try{const gltf=await loader.loadAsync(url);let mesh=null,n=0;gltf.scene.traverse(o=>{if(o.isMesh){mesh=o;n++;o.castShadow=false;o.receiveShadow=false}});if(disposed||n!==1||!mesh||!['WingUp','WingDown','Folded','NeckFlight','FeetFlight'].every(k=>Number.isInteger(mesh.morphTargetDictionary?.[k])))return false;pendingAsset={scene:gltf.scene,mesh};commit();return true}catch{return false}})();return loading;
 }
 function update(g,{worldScale=48/(.93*135),reduced=false,introActive=false,kennelActive=false}={}){
  if(!g||introActive||kennelActive||!['running','paused'].includes(g.mode)){reset();return null}
  const stage=g.stage(),travel=(g.scenario==='tour'?g.distance-stage.at:g.distance)*worldScale,p=goosePose(stage.id,travel,g.elapsed,{reduced});if(!p){reset();return null}
  root.visible=true;root.position.set(p.x,p.y,p.z);root.rotation.set(p.pitch,p.yaw,p.bank,'YXZ');neck.rotation.x=lerp(0,-1.03,p.air);const tilt=lerp(-.22,.14+p.flap*.87,p.air);for(const [wing,s] of [[wl,-1],[wr,1]]){wing.rotation.set(0,-s*lerp(1.33,.025,p.air),s*tilt,'YXZ')}
  for(let i=0;i<2;i++){const s=i===0?-1:1,step=Math.sin(p.walk+i*Math.PI);v.set(s*.115,lerp(.14,.25,p.air),lerp(.02,.13,p.air));euler.set(lerp(step*.43,-1.35,p.air),0,s*p.air*.06);q.setFromEuler(euler);matrix.compose(v,q,scale);legs.setMatrixAt(i,matrix)}legs.instanceMatrix.needsUpdate=true;
  if(realMesh){const values={WingUp:Math.max(0,p.flap)*p.air,WingDown:Math.max(0,-p.flap)*p.air,Folded:.15*(1-p.air),NeckFlight:.65*p.air,FeetFlight:.8*p.air};for(const [name,value] of Object.entries(values))realMesh.morphTargetInfluences[realMesh.morphTargetDictionary[name]]=value}
  return p;
 }
 function disposeAsset(o){const tex=new Set(),mats=new Set();o?.traverse(x=>{if(x.isMesh){x.geometry?.dispose();for(const m of Array.isArray(x.material)?x.material:[x.material]){if(!m)continue;mats.add(m);for(const v of Object.values(m))if(v?.isTexture)tex.add(v)}}});tex.forEach(t=>t.dispose());mats.forEach(m=>m.dispose())}
 function dispose(){disposed=true;scene.remove(root);for(const m of meshes)m.geometry.dispose();legs.dispose();material.dispose();disposeAsset(realScene||pendingAsset?.scene)}
 const triangles=meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3*(m.isInstancedMesh?m.count:1),0);
 return{root,update,reset,dispose,loadAsset,get usingAsset(){return !!realMesh},budget:Object.freeze({maxVisible:1,maxDrawCalls:meshes.length,triangles,externalAssets:0,shadowCasters:0}),assetBudget:Object.freeze({maxVisible:1,maxDrawCalls:1,triangles:9214,texture:'512 px',shadowCasters:0,morphTargets:5})};
}
