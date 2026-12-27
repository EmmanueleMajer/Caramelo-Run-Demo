import * as THREE from 'three';
/** Copacabana: anonymous hooded runner visibly pursuing Caramelo. Pursuit view tracks independent beach state; no wallet or outcome mutation in renderer. */
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
// Actual GLB shoe contacts measured across its supplied run animation, not guessed bone positions.
const SHOE_CONTACTS=Object.freeze([11,15,21,26,27,28,29,44,45,46,47,48,78,79,80,81,89,104,105,106,121,122,123,124,125,126,127,128,130,131,132,158,159,160,161,162,163,164,165,167,168,169,170,171,172,216,220,221,229,230,231,232,233,237,239,240,241,242,300,304,312,335,336,354,355,386,396,407,408,418,419,420,439,440,441,442,443,444,445,446,460,461,462,463,466,467,468,470,472,473,474,478,479,481,485,486,487,488,489,490,493,494,495,497,498,499,500,501,502,512,513,520,521,522,523,524,525,526,527,528,531,532,533,535,536,537,538,539,540,541,564,565,567,568,569,572,573,574,575,576,577,651,654,658,659,702,703,704,705,706,720,721,726,727,728,729,731,733,734,735,736,751,752,753,754,755,756,758,759,760,761,762,763,764,765,766,768]);
export function makeHoodedJogger(scene,{src='assets/v24/hooded-jogger.glb'}={}){
 const group=new THREE.Group();group.name='Copacabana: encapuzado em perseguição visual';group.visible=false;
 group.userData={cosmetic:true,collision:false};scene.add(group);
 let asset=null,mixer=null,loading=null,shoe=null,route=null;const pos=new THREE.Vector3();
 const hide=()=>{group.visible=false;route=null};
 async function loadAsset(loader){
  if(asset)return true;if(loading)return loading;
  loading=(async()=>{try{
   const dg=await loader.loadAsync(src);
   const run=dg.animations.find(c=>c.name.toLowerCase()==='run');if(!run)throw Error('Corrida ausente');
   const model=dg.scene;model.updateMatrixWorld(true);
   const box=new THREE.Box3().setFromObject(model,true),height=box.max.y-box.min.y;
   if(!Number.isFinite(height)||height<.5||height>3.5)throw Error('Escala inválida');
   const factor=1.65/height;model.scale.setScalar(factor);model.rotation.y=Math.PI;model.position.y=-box.min.y*factor;
   model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true}});
   group.add(model);shoe=model.getObjectByName('casual-man_3');if(!shoe?.isSkinnedMesh||shoe.geometry.attributes.position.count!==777){group.remove(model);throw Error('Contato do corredor indisponível')};mixer=new THREE.AnimationMixer(model);mixer.clipAction(run).play();asset=model;return true;
  }catch{hide();return false;}finally{loading=null;}})();return loading;
 }
 function update(g,dt,{narrow=false,cinematic=false}={}){
  const pursuit=g?.beachPursuit,show=!!asset&&!cinematic&&g?.mode==='running'&&g.stage?.().id==='orla'&&pursuit?.status==='active';group.visible=show;if(!show){if(g?.stage?.().id!=='orla'||g?.mode==='ready')route=null;return;}
  // Mirror the authoritative independent distance, gradually align lane on approach.
  const step=clamp(Number.isFinite(dt)?dt:0,0,.045),x=clamp((g.visualLane-1)*3.3,-3.3,3.3),speed=clamp(g.speed||.7,.4,1.15);
  const side=x>1.5?-1:1,spread=clamp((pursuit.gap-.75)/1.50,0,1),tx=clamp(x+side*(narrow?1.4:1.75)*spread,-3.55,3.55);
  if(!route)route={x:tx,z:pursuit.gap,yaw:0,age:0};route.age+=step;
  const goal=pursuit.gap,q=route;
  const dx=clamp(tx-q.x,-1.85*step,1.85*step);q.x+=dx;q.z+=clamp(goal-q.z,-.28*step,1.15*step);q.z=clamp(q.z,.75,5.25);
  q.yaw+=(clamp(-dx/Math.max(.0001,step)*.20,-.38,.38)-q.yaw)*Math.min(1,step*6);group.rotation.y=q.yaw;group.position.set(q.x,0,q.z);
  group.scale.setScalar(narrow?.8:.93);mixer.update(step*(.92+speed*.16));
  // Both the real E3 track (ORLA_visual_floor_32m) and fallback have y=0.
  group.updateMatrixWorld(true);shoe.skeleton.update();let floor=Infinity;for(const i of SHOE_CONTACTS){shoe.getVertexPosition(i,pos).applyMatrix4(shoe.matrixWorld);floor=Math.min(floor,pos.y)}
  if(Number.isFinite(floor)&&Math.abs(floor)<.35){group.position.y=.006-floor;group.updateMatrixWorld(true);}

 }
 function reset(){hide();if(mixer)mixer.setTime(0)}
 return {group,update,loadAsset,reset,get ready(){return !!asset}};
}
