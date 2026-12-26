import * as THREE from 'three';
// Clone skinned instance with fresh bone references, sharing immutable geometry/materials.
function clone(source){const target=source.clone(true),map=new Map();const walk=(a,b)=>{map.set(a,b);for(let i=0;i<a.children.length;i++)walk(a.children[i],b.children[i])};walk(source,target);for(const [a,b] of map){if(a.isSkinnedMesh){const newBones=a.skeleton.bones.map(bone=>map.get(bone));if(newBones.some(x=>!x))throw Error('Skeleton outside model');b.bindMode=a.bindMode;b.bind(new THREE.Skeleton(newBones,a.skeleton.boneInverses.map(m=>m.clone())),a.bindMatrix.clone())}}return target}

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Exclusivity is structural: each pursuit has its own group, and only one group can be visible.
function actorModel(gltf){const group=new THREE.Group(),o=gltf.scene;const b=new THREE.Box3().setFromObject(o,true),scale=1.65/(b.max.y-b.min.y||1.65);o.rotation.y=Math.PI;o.scale.setScalar(scale);o.position.y=-b.min.y*scale;group.add(o);o.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=true}});const mixer=new THREE.AnimationMixer(o),run=gltf.animations.find(c=>c.name.toLowerCase().includes('run'));if(!run)throw Error('Corrida humana ausente');const runAction=mixer.clipAction(run),walk=gltf.animations.find(c=>c.name.toLowerCase().includes('walk')),standAction=walk?mixer.clipAction(walk):runAction;let motion='run';runAction.play();return{group,mixer,setMotion(next){if(motion===next)return;motion=next;if(next==='stand'){runAction.stop();standAction.reset().play();standAction.time=.05;standAction.paused=true;mixer.update(0)}else{standAction.stop();runAction.paused=false;runAction.reset().play()}}}}
function arcadeSedan(){const group=new THREE.Group(),paint=new THREE.MeshStandardMaterial({color:0x566b7a,roughness:.36,metalness:.4}),glass=new THREE.MeshStandardMaterial({color:0x182b39,roughness:.2}),rubber=new THREE.MeshStandardMaterial({color:0x22262b,roughness:.9}),light=new THREE.MeshStandardMaterial({color:0xe8e5cf,roughness:.5});const box=(x,y,z,a,b,c,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),m);o.position.set(x,y,z);group.add(o);return o};box(0,.52,0,1.8,.58,3.8,paint);box(0,1.02,.08,1.51,.59,1.85,glass);box(0,1.29,.08,1.55,.14,1.95,paint);for(let x of [-.88,.88])for(let z of [-1.23,1.23]){let w=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.19,24),rubber);w.rotation.z=Math.PI/2;w.position.set(x,.34,z);group.add(w)}for(let x of [-.56,.56])box(x,.62,-1.92,.36,.15,.05,light);group.name='Sedan estilizado original — fallback';return group}
export function createAnimalTeam(scene,vehicle,civil,police,carAsset=null){
 const group=new THREE.Group(),van=vehicle.clone(true),car=carAsset?carAsset.clone(true):arcadeSedan(),duo=new THREE.Group(),rival=civil?actorModel(civil):null,officer=police?actorModel(police):null;group.name='Perseguições fictícias separadas';scene.add(group);group.add(van,car,duo);if(rival)duo.add(rival.group);if(officer)duo.add(officer.group);let enabled=true,last=0,activeKind=null;
 const wheels=(o)=>{let r=[];o.traverse(x=>{if(/^wheel_[LR]_(front|rear)$/i.test(x.name))r.push(x)});return r},vanWheels=wheels(van),carWheels=wheels(car);
 function spin(arr,dt,speed){for(let w of arr)w.rotation.x-=dt*speed*12}
 function hideAll(){group.visible=false;van.visible=false;car.visible=false;duo.visible=false;if(rival)rival.group.visible=false;if(officer)officer.group.visible=false;activeKind=null}hideAll();
 function updateChase(ms,g){const t=g.elapsed||0,dt=clamp(t-last,0,.05);last=t;const kind=g.stage?.().pursuer,visible=enabled&&['van','car','duo','police','bandit'].includes(kind)&&kind===g.chaseKind&&g.chaseActive&&g.mode==='running';hideAll();if(!visible)return;group.visible=true;activeKind=kind;van.visible=kind==='van';car.visible=kind==='car';duo.visible=kind==='duo'||kind==='police'||kind==='bandit';if(rival)rival.group.visible=kind==='duo'||kind==='bandit';if(officer)officer.group.visible=kind==='duo'||kind==='police';
 const x=(g.visualLane-1)*3.3,side=x>1.5?-1:1,narrow=typeof window!=='undefined'&&window.innerWidth/window.innerHeight<.8;
 if(kind==='van'){spin(vanWheels,dt,g.speed);van.scale.setScalar(narrow?.48:.66);van.position.set(clamp(x+side*(narrow?1.9:2.55),-3.15,3.15),0,.9+g.rivalGap*.035)}
 if(kind==='car'){spin(carWheels,dt,g.speed);car.scale.setScalar(narrow?.48:.62);car.position.set(clamp(x+side*(narrow?1.85:2.55),-3.15,3.15),0,1.05+g.rivalGap*.035)}
 if(rival&&rival.group.visible){rival.setMotion('run');rival.group.scale.setScalar(narrow?.83:.95);rival.group.position.set(clamp(x+side*(narrow?1.25:1.75),-3.55,3.55),0,.78+g.rivalGap*.05);rival.mixer.update(dt)}
 if(officer&&officer.group.visible){officer.group.scale.setScalar(narrow?.83:.95);const sx=-5.85,sz=-15+Math.min(11,Math.max(0,g.chaseElapsed)*3.2);
  if(kind==='duo'&&!g.officerJoined){officer.setMotion('stand');officer.group.position.set(sx,.16,sz);officer.group.rotation.y=.40}
  else {officer.setMotion('run');const ox=clamp(x-side*(narrow?1.10:1.65),-3.6,3.6),oz=kind==='duo'?1.5+g.policeGap*.14:1.1+g.rivalGap*.065,p=kind==='duo'?clamp((g.chaseElapsed-g.officerJoinAt)/1.2,0,1):1;const smooth=p*p*(3-2*p);officer.group.rotation.y=.4*(1-smooth);officer.group.position.set(sx+(ox-sx)*smooth,.16*(1-smooth),-4+(oz+4)*smooth);officer.mixer.update(dt)}
 }
 }
  return {group,van,car,duo,rival:rival?.group,officer:officer?.group,updateChase,setEnabled(v){enabled=!!v;if(!enabled)hideAll()},get activeKind(){return activeKind},get enabled(){return enabled}};
}
export function makeKennelScene(vehicle,shelter){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bc5d6);scene.fog=new THREE.Fog(0x9bc5d6,20,45);
 scene.add(new THREE.HemisphereLight(0xfff8ec,0x7d8b64,2));const sun=new THREE.DirectionalLight(0xffdec0,2.4);sun.position.set(-5,9,7);scene.add(sun);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(42,40),new THREE.MeshStandardMaterial({color:0xb9a892,roughness:.92}));floor.rotation.x=-Math.PI/2;scene.add(floor);
 const van=vehicle.clone(true),kennel=shelter.clone(true);van.position.set(-3.2,0,1.3);van.rotation.y=.5;kennel.position.set(1.7,0,-1.7);kennel.rotation.y=Math.PI;scene.add(van,kennel);
 const camera=new THREE.PerspectiveCamera(42,1,.1,80);let pet=null,animator=null,start=0;
 function reset(dog,scale,animations=[]){if(pet)pet.removeFromParent();pet=clone(dog);pet.position.set(1.5,0,-.8);pet.rotation.y=Math.PI;pet.scale.setScalar(scale);scene.add(pet);const idle=animations.find(a=>a.name.toLowerCase()==='idle');if(idle){animator=new THREE.AnimationMixer(pet);animator.clipAction(idle).play()}else animator=null;start=0}
 function draw(renderer,ms,dt,aspect,reduced){if(!start)start=ms;const t=reduced?0:Math.min(2.4,Math.max(0,(ms-start)/1000)),a=.28-t*.05;camera.aspect=aspect;camera.updateProjectionMatrix();camera.position.set(5+Math.sin(a)*2,3.7,8.5);camera.lookAt(-.2,.9,0);if(!reduced)animator?.update(dt);renderer.render(scene,camera)}
 return {scene,reset,draw};
}
