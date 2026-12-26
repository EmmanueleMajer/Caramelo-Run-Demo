(function(root,factory){const api=factory();if(typeof module!=='undefined')module.exports=api;else root.CR22Catalog=api})(this,function(){
'use strict';
const KEY='caramelo-run-v22-customization',PREFIX='breed:v22:';
const BREEDS=Object.freeze([
{id:'caramelo',name:'Caramelo',cost:0,status:'ready',description:'O mascote original. Aventura clássica.',legacy:'coat-caramelo'},
{id:'pipoca',name:'Pipoca',cost:300,status:'ready',description:'Filhote original de pelagem creme.',legacy:'dog-pipoca'},
{id:'american-bully',name:'American Bully',cost:450,status:'pending',description:'Porte compacto, peito largo e focinho curto.'},
{id:'staffordshire',name:'Staffordshire Bull Terrier',cost:450,status:'pending',description:'Musculoso, cabeça larga e corpo atlético.'},
{id:'doberman',name:'Doberman',cost:600,status:'pending',description:'Porte atlético, focinho longo e orelhas naturais.'},
{id:'labrador',name:'Labrador Retriever',cost:380,status:'pending',description:'Porte robusto, orelhas caídas e cauda forte.'},
{id:'golden',name:'Golden Retriever',cost:550,status:'pilot',description:'Golden · piloto 3D. Pelagem longa e dourada, cauda plumosa. Coleira do Mar validada; outros acessórios em preparação.',model:{"qa":"pilot-physical-r2","src":"assets/breeds/golden-r1.glb","sha256":"c2ae29877d49b6f06004cb3db53f5eddbdeac0e89e9f741c92e1bc86de88925d","scale":1.53,"yaw":3.141592653589793,"license":"CC0 — Grab3D Golden Retriever (AI-assisted; topology/root adapted)","source":"https://grab3d.com/models/animals/golden-retriever/","preserveFlight":true,"contacts":{"meshes":[{"index":0,"count":63510,"indices":[17080,21756,21757,21760,21779,23937,31690,31738,31739,31741,31742,31743,31744,31746,31747,31748,31852,46564,46566,46567,46576,46579,61544,62055,62059]}]}}},
{id:'chow',name:'Chow Chow',cost:650,status:'pending',description:'Juba densa, orelhas pequenas e língua azul-roxa.'},
{id:'chihuahua',name:'Chihuahua',cost:350,status:'pending',description:'Corpo pequeno e orelhas grandes.'},
{id:'poodle',name:'Poodle',cost:550,status:'pending',description:'Pelagem encaracolada e silhueta diferente.'},
{id:'doberman-red',name:'Doberman vermelho',cost:600,status:'pending',description:'Pelagem castanho-avermelhada; modelo original em preparação.'},
{id:'doberman-albino',name:'Doberman creme',cost:600,status:'pending',description:'Variação clara da raça; em preparação.'},
{id:'doberman-natural',name:'Doberman natural',cost:650,status:'pending',description:'Orelhas e cauda naturais; modelo em preparação.'},
{id:'shiba',name:'Shiba Inu',cost:650,status:'pending',description:'Orelhas triangulares e cauda enrolada; modelo em preparação.'},
{id:'greyhound',name:'Greyhound inglês',cost:650,status:'pending',description:'Galgo atlético, longo e esguio; modelo em preparação.'},
{id:'ibizan',name:'Podengo ibicenco',cost:650,status:'pending',description:'Orelhas grandes, patas longas e corpo esguio; modelo em preparação.'},
{id:'cat',name:'Gato',cost:500,status:'pending',description:'Outra espécie: gato de estimação; animação própria em preparação.'},
{id:'weasel',name:'Doninha',cost:500,status:'pending',description:'Outra espécie: corpo longo e ágil; modelo em preparação.'},
{id:'turtle',name:'Tartaruga',cost:500,status:'pending',description:'Outra espécie: casco e locomoção próprios; modelo em preparação.'},
{id:'alpaca',name:'Alpaca',cost:700,status:'pending',description:'Outra espécie: pelagem volumosa e pescoço longo; modelo em preparação.'},
{id:'goose',name:'Ganso',cost:500,status:'pending',description:'Aparição no cenário em desenvolvimento; personagem jogável futuro.'}
].map(Object.freeze));
const SLOT_IDS=Object.freeze({collar:['acc-blue-collar'],medal:['acc-medal'],accessory:['acc-bandana','acc-brasil','acc-sunglasses','acc-legend']});
const item=id=>BREEDS.find(x=>x.id===id);
const ready=x=>!!x&&((x.status==='ready'&&!!x.legacy)||(x.id==='golden'&&x.status==='pilot'&&x.model?.qa==='pilot-physical-r2'&&/^assets\/breeds\/[a-z0-9-]+\.glb$/.test(x.model.src)&&/^[a-f0-9]{64}$/.test(x.model.sha256)&&Number.isFinite(x.model.scale)&&x.model.scale>0&&x.model.contacts?.meshes?.length>0&&typeof x.model.license==='string'&&x.model.license.length>0));
const compatible=(breed,id)=>id==null||breed!=='golden'||id==='acc-blue-collar';
const slotOf=id=>Object.keys(SLOT_IDS).find(k=>SLOT_IDS[k].includes(id));
const fresh=()=>({version:1,breed:null,carameloSkin:'coat-caramelo',ownedBreeds:['caramelo'],slots:{collar:null,medal:null,accessory:null}});
function clean(raw,p,acc){const s=fresh();if(raw?.version===1){if(['coat-caramelo','coat-chocolate','coat-creme','coat-preto'].includes(raw.carameloSkin)&&p.owned.includes(raw.carameloSkin))s.carameloSkin=raw.carameloSkin;if(item(raw.breed))s.breed=raw.breed;for(const id of Array.isArray(raw.ownedBreeds)?raw.ownedBreeds:[])if(item(id)&&!s.ownedBreeds.includes(id))s.ownedBreeds.push(id);for(const slot of Object.keys(SLOT_IDS))if(SLOT_IDS[slot].includes(raw.slots?.[slot])&&acc.owned.includes(raw.slots[slot]))s.slots[slot]=raw.slots[slot]}
 else {const slot=slotOf(acc.equipped);if(slot)s.slots[slot]=acc.equipped}
 for(const b of BREEDS)if(p.claimed.includes(PREFIX+b.id)&&!s.ownedBreeds.includes(b.id))s.ownedBreeds.push(b.id);if(p.owned.includes('dog-pipoca')&&!s.ownedBreeds.includes('pipoca'))s.ownedBreeds.push('pipoca');if(['coat-caramelo','coat-chocolate','coat-creme','coat-preto'].includes(p.equipped.skin)&&p.owned.includes(p.equipped.skin))s.carameloSkin=p.equipped.skin;const owned=id=>s.ownedBreeds.includes(id);
 if(!s.breed||!owned(s.breed)||!ready(item(s.breed)))s.breed=p.equipped.skin==='dog-pipoca'?'pipoca':'caramelo';return s}
function create(storage,profile){let memory=null,failed=false;function read(){if(!failed)try{const raw=storage?.getItem(KEY);if(raw)memory=JSON.parse(raw)}catch{failed=true}return clean(memory,profile.state,profile.accessories)}
 function write(s){memory=clean(s,profile.state,profile.accessories);try{if(!storage)throw Error();storage.setItem(KEY,JSON.stringify(memory));failed=false}catch{failed=true}return memory}
 const owned=id=>read().ownedBreeds.includes(id);
 function select(id,previewReady=false){const prior=read(),x=item(id);if(!ready(x))return {ok:false,reason:'Modelo 3D em preparação; nenhuma moeda debitada'};if(!owned(id)){if(!previewReady)return{ok:false,reason:'A prévia 3D precisa carregar antes da compra'};const r=x.legacy?profile.buy(x.legacy):profile.buyBreed(id,x.cost);if(!r.ok)return r}
 if(x.legacy){const chosen=id==='caramelo'?read().carameloSkin:x.legacy;const r=profile.equip(chosen);if(!r.ok)return r;if(id==='pipoca')write(prior)}const s=read();s.breed=id;write(s);return{ok:true}}
 function setSlot(slot,id){if(!Object.hasOwn(SLOT_IDS,slot)||id!==null&&!SLOT_IDS[slot].includes(id))return{ok:false,reason:'Slot incompatível'};if(id!==null&&!compatible(read().breed,id))return{ok:false,reason:'Encaixe em homologação para esta raça; nenhuma moeda debitada'};if(id!==null){const r=profile.accessories.owned.includes(id)?profile.equipAccessory(id):profile.buyAccessory(id);if(!r.ok)return r}const s=read();s.slots[slot]=id;write(s);return{ok:true}}
 return {get state(){return read()},get persistent(){return !failed},owned,select,setSlot}}
return {KEY,PREFIX,BREEDS,SLOT_IDS,item,ready,compatible,slotOf,clean,create};
});
