import * as THREE from 'three';
const smooth=q=>q*q*(3-2*q),lerp=(a,b,q)=>a+(b-a)*q,hash=s=>{let h=37;for(const c of String(s))h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;return h};
export function pigeonPoses(stage,travel,elapsed,{reduced=false,mobile=false,tier='balanced'}={}){
 if(reduced||!Number.isFinite(travel)||!Number.isFinite(elapsed)||travel<0)return [];
 const h=hash(stage),period=330+h%67,first=182+h%31;if(travel<first)return [];
 const event=Math.floor((travel-first)/period),base=travel-first-event*period,side=((h+event)&1)?1:-1,count=tier==='low'?1:mobile?2:3,out=[];
 for(let i=0;i<count;i++){
  const p=base-i*5;if(p<0||p>=86)continue;
  const offset=i*.36;let x,y,z,yaw,bank=0,state,time;
  if(p<15){x=side*(5.9+offset);y=.30;z=-43+p*.61+i*1.35;yaw=side*.8;state='Standing Idle';time=(elapsed+i*.27)%4.97}
  else if(p<41){const q=(p-15)/26,e=smooth(q);x=side*(5.9+offset-2.1*e);y=lerp(.30,2.4+i*.14,e);z=-33.85+.22*(p-15)+i*1.35;yaw=side*.63;state='Takeoff';time=q*1.96}
  else if(p<73){const q=(p-41)/32;x=side*lerp(3.8+offset,-5.7-offset,q);y=lerp(2.4+i*.14,3.8+i*.18,q);z=-28.13+.16*(p-41)+i*1.35;yaw=side*.85;bank=-side*.08;state='Flapping';time=(elapsed+i*.11)%.4333}
  else{const q=(p-73)/13;x=side*lerp(-5.7-offset,-9.6-offset,q);y=lerp(3.8+i*.18,5.6+i*.18,q);z=-23.01+.12*(p-73)+i*1.35;yaw=side*.85;bank=-side*.05;state='Gliding';time=q*3.4}
  out.push({event,i,p,x,y,z,yaw,bank,state,time});
 }
 return out;
}
// GLTF skeleton clones: independent bones/mixers, shared immutable mesh/texture.
function cloneSkinned(source){
 const target=source.clone(true),original=[],clones=[],maps=new Map();source.traverse(o=>original.push(o));target.traverse(o=>clones.push(o));original.forEach((o,i)=>maps.set(o,clones[i]));
 original.forEach((o,i)=>{if(o.isSkinnedMesh){const m=clones[i],s=o.skeleton.clone();s.bones=o.skeleton.bones.map(b=>maps.get(b));m.bind(s,o.bindMatrix);m.castShadow=false;m.receiveShadow=false;m.frustumCulled=false}});
 return target;
}
export function makePigeonScene(scene){
 const root=new THREE.Group();root.name='CR023 · pombos decorativos';root.visible=false;root.userData.cosmetic=true;root.userData.collision=false;scene.add(root);
 let slots=[],source=null,loading=null,disposed=false,suppressedEvent=null;
 function reset(){root.visible=false;slots.forEach(s=>s.group.visible=false)}
 async function loadAsset(loader,url='assets/scene/pigeon-ready-r2.glb'){
  if(loading||disposed)return loading??false;
  loading=(async()=>{try{const gltf=await loader.loadAsync(url),clips=new Map(gltf.animations.map(a=>[a.name,a]));if(disposed||!['Standing Idle','Takeoff','Flapping','Gliding','Landing'].every(k=>clips.has(k)))return false;source=gltf.scene;for(let i=0;i<3;i++){const model=cloneSkinned(source),group=new THREE.Group();group.add(model);model.rotation.y=Math.PI;group.visible=false;root.add(group);const mixer=new THREE.AnimationMixer(model),actions={};for(const [k,v] of clips)actions[k]=mixer.clipAction(v);slots.push({group,mixer,actions,current:null,model})}return true}catch{return false}})();return loading;
 }
 function update(g,{worldScale=48/(.93*135),reduced=false,introActive=false,kennelActive=false,gooseActive=false,mobile=false,tier='balanced'}={}){
  if(!g||introActive||kennelActive||!['running','paused'].includes(g.mode)||reduced||slots.length!==3){reset();suppressedEvent=null;return []}
  const stage=g.stage(),travel=(g.scenario==='tour'?g.distance-stage.at:g.distance)*worldScale,poses=pigeonPoses(stage.id,travel,g.elapsed,{reduced,mobile,tier});if(!poses.length){reset();suppressedEvent=null;return []}
  const eventKey=String(stage.id)+':'+poses[0].event;if(gooseActive)suppressedEvent=eventKey;
  if(suppressedEvent===eventKey){reset();return []}
  reset();root.visible=true;
  for(const p of poses){
   const s=slots[p.i];s.group.visible=true;s.group.position.set(p.x,p.y,p.z);s.group.rotation.set(0,p.yaw,p.bank,'YXZ');
   if(s.current!==p.state){if(s.current)s.actions[s.current].stop();s.current=p.state;s.actions[p.state].reset().play()}
   const a=s.actions[p.state];a.time=Math.min(a.getClip().duration-.00001,p.time);s.mixer.update(0)
  }
  return poses;
 }
 function dispose(){disposed=true;scene.remove(root);for(const s of slots){s.mixer.stopAllAction();s.mixer.uncacheRoot(s.model);s.model.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()})}const geo=new Set(),mats=new Set(),tex=new Set();source?.traverse(o=>{if(o.isMesh){geo.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){mats.add(m);for(const t of Object.values(m))if(t?.isTexture)tex.add(t)}}});tex.forEach(t=>t.dispose());mats.forEach(m=>m.dispose());geo.forEach(g=>g.dispose());slots=[]}
 return{root,loadAsset,update,reset,dispose,budget:Object.freeze({maxVisible:3,mobileVisible:2,lowVisible:1,maxDrawCalls:3,triangles:4260,texture:'512 px',shadowCasters:0,animatedSkins:3})};
}
