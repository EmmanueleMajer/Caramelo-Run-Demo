export const DEFAULT_DOG='caramelo';
export const DOG_NAMES=Object.freeze(['caramelo','pipoca']);
export function dogProfile(id,high=false){
 const approved=globalThis.CR22Catalog?.item(id);if(globalThis.CR22Catalog?.ready(approved)&&approved.model){const m=approved.model;if(m.qa==='pilot-physical-r2'&&/^assets\/breeds\/[a-z0-9-]+\.glb$/.test(m.src)&&Number.isFinite(m.scale)&&m.scale>0&&m.contacts?.meshes?.length)return{id,label:approved.name,src:m.src,scale:m.scale,yaw:m.yaw||0,contacts:m.contacts,preserveFlight:m.preserveFlight===true,coats:false,quality:'Golden · piloto 3D'}}
 if(id==='pipoca')return{id:'pipoca',label:'Pipoca · fofinha',src:'../premium-v17b/assets/puppy/pipoca-original.glb',scale:1.16,coats:false,quality:'Pipoca · rig original · 3D leve'};
 return{id:'caramelo',label:'Caramelo bolado',src:high?'../premium/assets/grab3d-labrador-rigged.glb':'../premium-v17b/assets/v13/grab3d-labrador-mobile.glb',scale:1.90,coats:true,quality:high?'PBR detalhado · Grab3D CC0':'PBR leve · Grab3D LOD · corrida animada'};
}
export function readDogChoice(storage){try{const id=storage.getItem('caramelo-v14-dog-profile');return DOG_NAMES.includes(id)?id:DEFAULT_DOG}catch{return DEFAULT_DOG}}
export function saveDogChoice(storage,id){if(!DOG_NAMES.includes(id))return false;try{storage.setItem('caramelo-v14-dog-profile',id);return true}catch{return false}}
export function validateDogModel(gltf){if(!gltf?.scene||!Array.isArray(gltf.animations))return false;const names=new Set(gltf.animations.map(a=>String(a.name).toLowerCase()));return names.has('idle')&&names.has('run')}
export function dogSelectState(active,selected){return {changed:active!==dogProfile(selected).id,coats:dogProfile(selected).coats}}
