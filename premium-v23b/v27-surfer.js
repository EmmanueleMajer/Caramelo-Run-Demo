import * as THREE from 'three';
// Clone skinned instance with fresh bone references, sharing immutable geometry/materials.
function clone(source){const target=source.clone(true),map=new Map();const walk=(a,b)=>{map.set(a,b);for(let i=0;i<a.children.length;i++)walk(a.children[i],b.children[i])};walk(source,target);for(const [a,b] of map){if(a.isSkinnedMesh){const newBones=a.skeleton.bones.map(bone=>map.get(bone));if(newBones.some(x=>!x))throw Error('Skeleton outside model');b.bindMode=a.bindMode;b.bind(new THREE.Skeleton(newBones,a.skeleton.boneInverses.map(m=>m.clone())),a.bindMatrix.clone())}}return target}

const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
export function makeSurfer(scene,civil){
 const group=new THREE.Group(),body=clone(civil.scene),b=new THREE.Box3().setFromObject(body,true),f=1.65/(b.max.y-b.min.y||1.65);
 body.scale.setScalar(f);body.rotation.y=Math.PI;body.position.y=-b.min.y*f;group.add(body);scene.add(group);group.name='Surfista fictício';
 const mix=new THREE.AnimationMixer(body),run=civil.animations.find(c=>c.name.toLowerCase().includes('run'));if(!run)throw Error('Corrida do surfista ausente');mix.clipAction(run).play();
 const arm=[];body.traverse(o=>{if(o.isBone&&/RightHand$/i.test(o.name))arm.push(o);if(o.isMesh){o.castShadow=false;o.receiveShadow=true}});
 const board=new THREE.Group();const shape=new THREE.Shape();shape.moveTo(-.11,-.90);shape.bezierCurveTo(-.36,-.65,-.33,.56,0,.98);shape.bezierCurveTo(.33,.56,.36,-.65,.11,-.9);shape.quadraticCurveTo(0,-.96,-.11,-.90);
 const rail=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.07,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.04,bevelThickness:.022,curveSegments:16}),new THREE.MeshStandardMaterial({color:0xe4dcaf,roughness:.45}));board.add(rail);
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(.075,1.45,.014),new THREE.MeshStandardMaterial({color:0x26a6a4,roughness:.46}));stripe.position.z=.087;board.add(stripe);group.add(board);board.rotation.set(0,.18,Math.PI*.42);group.visible=false;
 let px=0,last=0;
 return{group,reset(){last=0;px=0;group.visible=false},update(g,{enabled=true,narrow=false}={}){
  const t=g.elapsed||0,dt=clamp(t-last,0,.05);last=t;
  group.visible=enabled&&g.stage?.().id==='leblon'&&g.surferActive&&g.mode==='running';if(!group.visible)return;
  const x=(g.visualLane-1)*3.3,side=x>1.5?-1:1,goal=clamp(x+side*(narrow?1.7:2.1),-3.7,3.7);px+=(goal-px)*Math.min(1,dt*4);group.position.set(px,0,.8+g.surferGap*.11);group.scale.setScalar(narrow?.84:1);mix.update(dt);
  // Board follows the existing skinned hand every frame. Lightweight mesh, no collision.
  if(arm[0]){arm[0].getWorldPosition(board.position);group.worldToLocal(board.position);board.position.x+=.12;board.position.z+=.02}else board.position.set(.35,.8,.06);
  board.rotation.z=Math.PI*.42+.035*Math.sin(t*7);
 }};
}
