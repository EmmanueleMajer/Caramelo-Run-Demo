export const CAMERA_MODES=Object.freeze(['chase','classic','first']);
export const CAMERA_LABELS=Object.freeze({chase:'Traseira próxima',classic:'Clássica',first:'Primeira pessoa'});
export function readCamera(storage){try{const m=storage.getItem('caramelo-v18-camera');return CAMERA_MODES.includes(m)?m:'chase'}catch{return 'chase'}}
export function saveCamera(storage,mode){if(!CAMERA_MODES.includes(mode))return false;try{storage.setItem('caramelo-v18-camera',mode);return true}catch{return false}}
export function nextCamera(mode){return CAMERA_MODES[(CAMERA_MODES.indexOf(mode)+1)%CAMERA_MODES.length]}
export function cameraPose(g,mode,aspect=1,eye=1.04){
 const mobile=aspect<.8,x=(g.visualLane-1)*3.3,jump=g.height()*2.2;
 if(mode==='first')return{position:[x,Math.max(.66,eye)+jump*.92,-.55],target:[x,Math.max(.55,eye-.18)+jump*.30,-13],fov:mobile?92:80,showDog:false};
 if(mode==='classic')return{position:[x*.45,4.4+jump*.15,8.35],target:[x*.36,.5,-8.5],fov:mobile?66:54,showDog:true};
 return{position:[x*.66,2.43+jump*.22,6.45],target:[x*.32,.64,-10.4],fov:mobile?82:67,showDog:true};
}
export function applyCamera(camera,g,mode,aspect,eye=1.04){let p=cameraPose(g,mode,aspect,eye);if(camera.fov!==p.fov){camera.fov=p.fov;camera.updateProjectionMatrix()}camera.position.set(...p.position);camera.lookAt(...p.target);camera.updateMatrixWorld(true);return p}
