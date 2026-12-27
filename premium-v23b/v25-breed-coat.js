// Texture-only coats; original PBR normal/roughness/skin geometry unaffected.
const PRESETS=Object.freeze({dachshund:['original','chocolate','dourado','creme'],golden:['original','creme','dourado-escuro'],chihuahua:['original','fulvo'],greyhound:['original','fulvo'],staffordshire:['original','vermelho'],chow:['original','creme'],poodle:['original','damasco'],shiba:['original','creme']});
const baseMaps=new WeakMap();
export const supportsBreedCoat=breed=>Object.hasOwn(PRESETS,breed);
function material(root){let m=null;root.traverse(o=>{if(o.isMesh)for(const x of Array.isArray(o.material)?o.material:[o.material])if(!m&&x?.name==='Material_0'&&x.map)m=x});return m}
export async function makeBreedCoatController(THREE,root,breed,requested=null){
 if(!supportsBreedCoat(breed))return null;
 const m=material(root);if(!m)throw Error('Material específico da raça ausente');
 if(!baseMaps.has(m))baseMaps.set(m,m.map);
 const original=baseMaps.get(m),maps={original},names=requested===null?PRESETS[breed]:['original',requested];
 try{await Promise.all([...new Set(names)].filter(n=>n!=='original').map(async name=>{
  if(!PRESETS[breed].includes(name))throw Error('Pelagem incompatível');
  const t=await new THREE.TextureLoader().loadAsync('assets/v25-coats/'+breed+'-'+name+'.jpg');
  t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.wrapS=original.wrapS;t.wrapT=original.wrapT;t.magFilter=original.magFilter;t.minFilter=original.minFilter;t.anisotropy=original.anisotropy;maps[name]=t;
 }))}catch(e){for(const [n,t] of Object.entries(maps))if(n!=='original')t.dispose();throw e}
 return {apply(name){if(!Object.hasOwn(maps,name))return false;m.map=maps[name];m.needsUpdate=true;return true},dispose(){m.map=original;m.needsUpdate=true;for(const [n,t] of Object.entries(maps))if(n!=='original')t.dispose()},textures:Object.values(maps).filter(t=>t!==original),presets:PRESETS[breed].slice(),affected:1}
}
