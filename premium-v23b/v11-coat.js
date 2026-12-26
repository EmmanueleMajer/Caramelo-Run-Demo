const PRESETS={caramelo:{gain:[2.6,2.5,1.9],add:[.13,.08,.025],hi:[2.8,1.9,1]},chocolate:{gain:[1,1,1],add:[0,0,0],hi:[1,.87,.75]},preto:{gain:[.32,.36,.43],add:[.012,.012,.016],hi:[.22,.22,.25]},creme:{gain:[1.65,1.7,1.9],add:[.50,.42,.32],hi:[3.6,3.2,2.8]}};
export const COATS=Object.keys(PRESETS);
const originals=new WeakMap();
function remember(m){if(!originals.has(m))originals.set(m,{original:m.color.clone(),baseMap:m.map});return originals.get(m)}
// Shared texture route for both the shop preview and the actual running model.
export async function loadCoatMap(THREE,root,name,high=false){
 if(name==='chocolate')return null;
 if(!COATS.includes(name))throw Error('Pelagem desconhecida');
 let base=null;root.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material])if(!base&&m?.name==='Material_0'&&m.map)base=remember(m).baseMap});
 if(!base)throw Error('Material de pelagem não encontrado');
 const t=await new THREE.TextureLoader().loadAsync('../premium-v17b/assets/v13/coat-'+name+(high?'':'-mobile')+'.jpg');
 t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.wrapS=base.wrapS;t.wrapT=base.wrapT;t.magFilter=base.magFilter;t.minFilter=base.minFilter;t.anisotropy=base.anisotropy;return t;
}
export function makeCoatController(root,high=false,highMaps={}){const colors=[],materials=[];root.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;let ms=Array.isArray(o.material)?o.material:[o.material];for(let m of ms){if(m.name==='Collar_Red')m.color.set(0x1669bc);if(m.name==='Fur'){let a=o.geometry?.attributes?.color;if(a){let original=[];for(let i=0;i<a.count;i++)original.push(a.getX(i),a.getY(i),a.getZ(i));colors.push({a,original})}else if(m.map)materials.push({m,original:m.color.clone()})}else if(m.map&&m.name==='Material_0')materials.push({m,...remember(m)})}});
 return {apply(name){if(!PRESETS[name])return false;let p=PRESETS[name];for(let {a,original} of colors){for(let i=0;i<a.count;i++)a.setXYZ(i,...p.gain.map((v,k)=>Math.min(1,Math.max(0,original[3*i+k]*v+p.add[k]))));a.needsUpdate=true}for(let {m,original,baseMap} of materials){if(baseMap){m.map=name==='chocolate'?baseMap:(highMaps[name]||baseMap);m.color.copy(original);m.needsUpdate=true;if(name!=='chocolate'&&!highMaps[name])m.color.multiply(new m.color.constructor().setRGB(...p.hi))}else m.color.copy(original).multiply(new m.color.constructor().setRGB(...p.hi));}return true},affected:colors.length+materials.length,presets:COATS.slice()}}
