export const CAMERA_MODES=Object.freeze(['chase','classic','first']);
export const CAMERA_LABELS=Object.freeze({chase:'Traseira próxima',classic:'Clássica',first:'Primeira pessoa'});
export function readCamera(storage){try{const m=storage.getItem('caramelo-v18-camera');return CAMERA_MODES.includes(m)?m:'chase'}catch{return 'chase'}}
export function saveCamera(storage,mode){if(!CAMERA_MODES.includes(mode))return false;try{storage.setItem('caramelo-v18-camera',mode);return true}catch{return false}}
export function nextCamera(mode){return CAMERA_MODES[(CAMERA_MODES.indexOf(mode)+1)%CAMERA_MODES.length]}
const CR027_CAMERAS=Object.freeze({
 chihuahua:{classic:[.51,3.8,7.20,.40,.37,-8.5,63,51],chase:[.73,2.01,5.48,.40,.43,-10,79,64]},
 greyhound:{classic:[.45,4.4,8.35,.36,.5,-8.5,66,54],chase:[.66,2.43,6.45,.32,.64,-10.4,82,67]},
 staffordshire:{classic:[.48,4.05,7.75,.38,.45,-8.5,64,52],chase:[.69,2.22,5.98,.36,.54,-10.2,80,65]},
 chow:{classic:[.48,4.15,7.85,.38,.46,-8.5,65,53],chase:[.68,2.30,6.08,.35,.57,-10.3,81,66]},
 poodle:{classic:[.48,4.05,7.75,.38,.45,-8.5,64,52],chase:[.69,2.22,5.98,.36,.54,-10.2,80,65]}
});
export function cameraPose(g,mode,aspect=1,eye=1.04,breed=null){
 const mobile=aspect<.8,x=(g.visualLane-1)*3.3,jump=g.height()*2.2;
 if(mode==='first')return{position:[x,Math.max(.66,eye)+jump*.92,-.55],target:[x,Math.max(.55,eye-.18)+jump*.30,-13],fov:mobile?92:80,showDog:false};
 if(Object.hasOwn(CR027_CAMERAS,breed)){const a=CR027_CAMERAS[breed][mode==='classic'?'classic':'chase'];return{position:[x*a[0],a[1]+jump*(mode==='classic'?.15:.22),a[2]],target:[x*a[3],a[4],a[5]],fov:mobile?a[6]:a[7],showDog:true}}
 // The smaller Dachshund alone gets a lower, closer third-person camera.
 // Offset only projection/view; no physical scale, movement or collision changes.
 if(breed==='dachshund'){
  if(mode==='classic')return{position:[x*.51,3.8+jump*.15,7.20],target:[x*.40,.37,-8.5],fov:mobile?63:51,showDog:true};
  return{position:[x*.73,2.01+jump*.22,5.48],target:[x*.40,.43,-10.0],fov:mobile?79:64,showDog:true};
 }
 if(mode==='classic')return{position:[x*.45,4.4+jump*.15,8.35],target:[x*.36,.5,-8.5],fov:mobile?66:54,showDog:true};
 return{position:[x*.66,2.43+jump*.22,6.45],target:[x*.32,.64,-10.4],fov:mobile?82:67,showDog:true};
}
export function applyCamera(camera,g,mode,aspect,eye=1.04,breed=null){let p=cameraPose(g,mode,aspect,eye,breed);if(camera.fov!==p.fov){camera.fov=p.fov;camera.updateProjectionMatrix()}camera.position.set(...p.position);camera.lookAt(...p.target);camera.updateMatrixWorld(true);return p}
