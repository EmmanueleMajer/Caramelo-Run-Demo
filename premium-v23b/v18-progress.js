(function(root,factory){const api=factory();if(typeof module!=='undefined')module.exports=api;else root.CarameloProgress=api})(this,function(){
'use strict';
const KEY='caramelo-run-v18-profile',STAGE_IDS=Object.freeze(['colonial','praca','lapa','parque','orla','ipanema','leblon','subida','becos','vila']);
const CATALOG=Object.freeze([
{id:'coat-caramelo',kind:'skin',name:'Caramelo original',cost:0,coat:'caramelo',dog:'caramelo',swatch:'#e3a15e',detail:'A pelagem clássica.'},
{id:'coat-chocolate',kind:'skin',name:'Chocolate',cost:130,coat:'chocolate',dog:'caramelo',swatch:'#81502f',detail:'Uma pelagem cor de cacau.'},
{id:'coat-creme',kind:'skin',name:'Areia dourada',cost:180,coat:'creme',dog:'caramelo',swatch:'#fbe2aa',detail:'Pelo creme de fim de tarde.'},
{id:'coat-preto',kind:'skin',name:'Noite carioca',cost:230,coat:'preto',dog:'caramelo',swatch:'#333944',detail:'Pelagem escura e estilosa.'},
{id:'dog-pipoca',kind:'skin',name:'Pipoca',cost:300,coat:'creme',dog:'pipoca',swatch:'#f6dbc0',detail:'A cachorrinha fofinha, com coleira lilás.'},
{id:'coat-dachshund-original',kind:'skin',name:'Salsicha ruivo original',cost:0,coat:'original',dog:'dachshund',breedCoat:true,swatch:'#a66336',detail:'Pelagem ruiva original.'},
{id:'coat-dachshund-chocolate',kind:'skin',name:'Salsicha chocolate',cost:140,coat:'chocolate',dog:'dachshund',breedCoat:true,swatch:'#71452e',detail:'Castanho chocolate, textura original preservada.'},
{id:'coat-dachshund-dourado',kind:'skin',name:'Salsicha dourado',cost:160,coat:'dourado',dog:'dachshund',breedCoat:true,swatch:'#cc9859',detail:'Ruivo dourado natural.'},
{id:'coat-dachshund-creme',kind:'skin',name:'Salsicha creme',cost:180,coat:'creme',dog:'dachshund',breedCoat:true,swatch:'#ebcb96',detail:'Creme tonal suave.'},
{id:'coat-golden-original',kind:'skin',name:'Golden original',cost:0,coat:'original',dog:'golden',breedCoat:true,swatch:'#d8ad67',detail:'Dourado original.'},
{id:'coat-golden-creme',kind:'skin',name:'Golden creme',cost:160,coat:'creme',dog:'golden',breedCoat:true,swatch:'#f2e0bd',detail:'Creme de pelo longo.'},
{id:'coat-golden-dourado-escuro',kind:'skin',name:'Golden dourado escuro',cost:180,coat:'dourado-escuro',dog:'golden',breedCoat:true,swatch:'#a36d31',detail:'Dourado rico, textura de pelo preservada.'},
{id:"coat-chihuahua-original",kind:'skin',name:"Chihuahua branco original",cost:0,coat:"original",dog:"chihuahua",breedCoat:true,swatch:"#c9ad8b",detail:"Pelagem original da raça."},
{id:"coat-chihuahua-fulvo",kind:'skin',name:"Chihuahua fulvo",cost:130,coat:"fulvo",dog:"chihuahua",breedCoat:true,swatch:"#af7a41",detail:"Variação natural da pelagem; mantém malha, rig e animações."},
{id:"coat-greyhound-original",kind:'skin',name:"Galgo claro original",cost:0,coat:"original",dog:"greyhound",breedCoat:true,swatch:"#dfd1bd",detail:"Pelagem original da raça."},
{id:"coat-greyhound-fulvo",kind:'skin',name:"Galgo fulvo",cost:140,coat:"fulvo",dog:"greyhound",breedCoat:true,swatch:"#ba8d5f",detail:"Variação natural da pelagem; mantém malha, rig e animações."},
{id:"coat-staffordshire-original",kind:'skin',name:"Stafford canela original",cost:0,coat:"original",dog:"staffordshire",breedCoat:true,swatch:"#b78a62",detail:"Pelagem original da raça."},
{id:"coat-staffordshire-vermelho",kind:'skin',name:"Stafford vermelho",cost:140,coat:"vermelho",dog:"staffordshire",breedCoat:true,swatch:"#bd6e47",detail:"Variação natural da pelagem; mantém malha, rig e animações."},
{id:"coat-chow-original",kind:'skin',name:"Chow Chow ruivo original",cost:0,coat:"original",dog:"chow",breedCoat:true,swatch:"#b47538",detail:"Pelagem original da raça."},
{id:"coat-chow-creme",kind:'skin',name:"Chow Chow creme",cost:180,coat:"creme",dog:"chow",breedCoat:true,swatch:"#d9c7a6",detail:"Variação natural da pelagem; mantém malha, rig e animações."},
{id:"coat-poodle-original",kind:'skin',name:"Poodle branco original",cost:0,coat:"original",dog:"poodle",breedCoat:true,swatch:"#efeee4",detail:"Pelagem original da raça."},
{id:"coat-poodle-damasco",kind:'skin',name:"Poodle damasco",cost:150,coat:"damasco",dog:"poodle",breedCoat:true,swatch:"#dfa46b",detail:"Variação natural da pelagem; mantém malha, rig e animações."},
{id:"coat-shiba-original",kind:'skin',name:"Shiba ruivo original",cost:0,coat:"original",dog:"shiba",breedCoat:true,swatch:"#c89154",detail:"Pelagem original da raça."},
{id:"coat-shiba-creme",kind:'skin',name:"Shiba creme",cost:180,coat:"creme",dog:"shiba",breedCoat:true,swatch:"#e7d3b1",detail:"Variação natural da pelagem; mantém malha, rig e animações."},
{id:'tag-explorador',kind:'tag',name:'Explorador',cost:0,tag:'EXPLORADOR',swatch:'#287b88',detail:'O começo da aventura.'},
{id:'tag-campeao',kind:'tag',name:'Campeão',cost:100,tag:'CAMPEÃO',swatch:'#f3b43b',detail:'Medalha dourada de campeão.'},
{id:'tag-mvp',kind:'tag',name:'MVP',cost:240,tag:'MVP',swatch:'#b16df7',detail:'A tag violeta da estrela da pista.'},
{id:'tag-rei',kind:'tag',name:'Rei da pista',cost:400,tag:'REI DA PISTA',swatch:'#ef804d',detail:'A tag laranja do corredor lendário.'},
{id:'tag-carioca',kind:'tag',name:'Lenda carioca',cost:550,tag:'LENDA CARIOCA',swatch:'#48de98',detail:'Uma tag verde de quem conhece a cidade.'},
{id:'tag-cria',kind:'tag',name:'Cria',cost:150,tag:'CRIA',swatch:'#a93450',detail:'Título rubi de quem é cria da pista.'},
{id:'tag-carioca-gema',kind:'tag',name:'Carioca da Gema',cost:350,tag:'CARIOCA DA GEMA',swatch:'#1e6688',detail:'Título azul profundo de quem conhece cada rua.'}
].map(Object.freeze));
const item=id=>CATALOG.find(x=>x.id===id);
const ACCESSORY_KEY='caramelo-run-v21-accessories',PREFIX='accessory:v21:';
const ACCESSORIES=Object.freeze([
{id:'acc-none',kind:'accessory',name:'Sem acessório',cost:0,style:'none',rarity:'Padrão',swatch:'#657d84',emoji:'🐶',detail:'O Caramelo como sempre foi.'},
{id:'acc-bandana',kind:'accessory',name:'Lenço Carioca',cost:90,style:'bandana',rarity:'Comum',swatch:'#cb3345',emoji:'🧣',detail:'Lenço vermelho com acabamento dourado.'},
{id:'acc-blue-collar',kind:'accessory',name:'Coleira do Mar',cost:140,style:'collar',rarity:'Incomum',swatch:'#2f83a6',emoji:'🔵',detail:'Coleira azul e fivela prateada.'},
{id:'acc-red-collar',kind:'accessory',name:'Coleira Rubi',cost:140,style:'collar',rarity:'Incomum',swatch:'#c52d3e',emoji:'🔴',detail:'Tecido vermelho intenso com fivela prateada.'},
{id:'acc-green-collar',kind:'accessory',name:'Coleira Esmeralda',cost:140,style:'collar',rarity:'Incomum',swatch:'#23945d',emoji:'🟢',detail:'Tecido verde esmeralda com fivela prateada.'},
{id:'acc-purple-collar',kind:'accessory',name:'Coleira Ametista',cost:140,style:'collar',rarity:'Incomum',swatch:'#8550c7',emoji:'🟣',detail:'Tecido violeta com fivela prateada.'},
{id:'acc-black-collar',kind:'accessory',name:'Coleira Ônix',cost:140,style:'collar',rarity:'Incomum',swatch:'#212734',emoji:'⚫',detail:'Tecido grafite com fivela prateada.'},
{id:'acc-brasil',kind:'accessory',name:'Faixa Brasil',cost:220,style:'headband',rarity:'Raro',swatch:'#20834b',emoji:'🇧🇷',detail:'Faixa verde com detalhe amarelo.'},
{id:'acc-sunglasses',kind:'accessory',name:'Óculos da Orla',cost:310,style:'glasses',rarity:'Raro',swatch:'#364254',emoji:'🕶️',detail:'Armação dourada e lentes escuras.'},
{id:'acc-medal',kind:'accessory',name:'Medalha Campeão',cost:460,style:'medal',rarity:'Épico',swatch:'#d3a23a',emoji:'🏅',detail:'Coleira de campeão com medalhão dourado.'},
{id:'acc-bronze-medal',kind:'accessory',name:'Medalha Bronze',cost:250,style:'medal',rarity:'Raro',swatch:'#b77945',emoji:'🥉',detail:'Medalhão em bronze com patinha em relevo.'},
{id:'acc-silver-medal',kind:'accessory',name:'Medalha Prata',cost:350,style:'medal',rarity:'Raro',swatch:'#c4ced7',emoji:'🥈',detail:'Medalhão em prata com patinha em relevo.'},
{id:'acc-legend',kind:'accessory',name:'Lenço Lenda Carioca',cost:650,style:'legend',rarity:'Lendário',swatch:'#7b4fc7',emoji:'✨',detail:'Lenço violeta, borda dourada e estrela.'}
].map(Object.freeze));
const accItem=id=>ACCESSORIES.find(x=>x.id===id),freshAcc=()=>({version:1,owned:['acc-none'],equipped:'acc-none'});
function cleanAcc(raw,p){const a=freshAcc();if(raw?.version===1&&Array.isArray(raw.owned))for(const id of raw.owned)if(accItem(id)&&!a.owned.includes(id))a.owned.push(id);
 // Debit marker remains in the legacy compatible profile. Recover if sidecar write was interrupted.
 for(const claim of p?.claimed||[])if(claim.startsWith(PREFIX)){const id=claim.slice(PREFIX.length);if(accItem(id)&&!a.owned.includes(id))a.owned.push(id)}
 if(a.owned.includes(raw?.equipped))a.equipped=raw.equipped;return a}

const int=(n,max=1e9)=>Number.isFinite(n)?Math.min(max,Math.max(0,Math.floor(n))):0;
const fresh=()=>({version:1,coins:0,totalPoints:0,completed:[],best:{},owned:['coat-caramelo','tag-explorador','coat-dachshund-original','coat-golden-original','coat-chihuahua-original','coat-greyhound-original','coat-staffordshire-original','coat-chow-original','coat-poodle-original','coat-shiba-original'],breedCoats:{dachshund:'coat-dachshund-original',golden:'coat-golden-original',chihuahua:'coat-chihuahua-original',greyhound:'coat-greyhound-original',staffordshire:'coat-staffordshire-original',chow:'coat-chow-original',poodle:'coat-poodle-original',shiba:'coat-shiba-original'},equipped:{skin:'coat-caramelo',tag:'tag-explorador'},claimed:[]});
function clean(raw){const p=fresh();if(!raw||raw.version!==1)return p;p.coins=int(raw.coins);p.totalPoints=int(raw.totalPoints);for(const id of STAGE_IDS){if(Array.isArray(raw.completed)&&raw.completed.includes(id)){p.completed.push(id);p.best[id]=int(raw.best?.[id])}else break}if(Array.isArray(raw.owned))for(const id of raw.owned)if(item(id)&&!p.owned.includes(id))p.owned.push(id);for(const kind of ['skin','tag'])if(p.owned.includes(raw.equipped?.[kind])&&item(raw.equipped[kind])?.kind===kind&&!item(raw.equipped[kind])?.breedCoat)p.equipped[kind]=raw.equipped[kind];for(const breed of Object.keys(p.breedCoats)){const x=item(raw.breedCoats?.[breed]);if(x?.breedCoat&&x.dog===breed&&p.owned.includes(x.id))p.breedCoats[breed]=x.id}if(Array.isArray(raw.claimed))p.claimed=[...new Set(raw.claimed.filter(x=>typeof x==='string'&&x.length<=100))].slice(-256);return p}
function earnedCoins(stage,score,treats=0,first=false){const n=STAGE_IDS.indexOf(stage)+1;if(!n)return 0;return 30+n*10+Math.min(60,Math.floor(int(score)/35))+Math.min(15,int(treats,100000))+(first?65:0)}
function createProfile(storage){let memory=fresh(),accMemory=freshAcc(),persistent=true,failedWrite=false,accFailed=false;function read(){if(failedWrite)return memory;try{const x=storage?.getItem(KEY);if(x!==null&&x!==undefined)memory=clean(JSON.parse(x));if(!storage)persistent=false}catch{persistent=false}return memory}function write(p){memory=clean(p);try{if(!storage)throw Error('Storage unavailable');storage.setItem(KEY,JSON.stringify(memory));persistent=true;failedWrite=false}catch{persistent=false;failedWrite=true}return memory}read();const clone=()=>JSON.parse(JSON.stringify(read()));function accessories(){const p=read();if(!accFailed){try{const raw=storage?.getItem(ACCESSORY_KEY);if(raw)accMemory=cleanAcc(JSON.parse(raw),p)}catch{accFailed=true}}accMemory=cleanAcc(accMemory,p);return JSON.parse(JSON.stringify(accMemory))}function writeAcc(a){accMemory=cleanAcc(a,read());try{if(!storage||failedWrite)throw Error('Storage unavailable');storage.setItem(ACCESSORY_KEY,JSON.stringify(accMemory));accFailed=false}catch{accFailed=true}return accMemory}const unlocked=id=>{const p=read(),i=STAGE_IDS.indexOf(id);return i>=0&&i<=p.completed.length};
 return{get persistent(){return persistent},get state(){return clone()},unlocked,item,next(id){const i=STAGE_IDS.indexOf(id);return i>=0&&i<STAGE_IDS.length-1?STAGE_IDS[i+1]:null},
  win({stage,runId,score,treats,outcome}){const p=clone();if(outcome!=='won'||!unlocked(stage)||typeof runId!=='string'||!runId||runId.length>100||p.claimed.includes(runId))return {ok:false,coins:0};const first=!p.completed.includes(stage),earned=earnedCoins(stage,score,treats,first);if(first)p.completed.push(stage);p.best[stage]=Math.max(p.best[stage]||0,int(score));p.totalPoints=int(p.totalPoints+int(score));p.coins=int(p.coins+earned);p.claimed.push(runId);write(p);return {ok:true,coins:earned,first,score:int(score),complete:p.completed.length===STAGE_IDS.length,next:STAGE_IDS[STAGE_IDS.indexOf(stage)+1]||null}},
  buy(id){const p=clone(),x=item(id);if(!x||x.breedCoat)return {ok:false,reason:'Item inexistente ou específico de raça'};if(p.owned.includes(id))return{ok:false,reason:'Já comprado'};if(p.coins<x.cost)return{ok:false,reason:'Moedas insuficientes'};p.coins-=x.cost;p.owned.push(id);p.equipped[x.kind]=id;write(p);return{ok:true}},
  equip(id){const p=clone(),x=item(id);if(!x||x.breedCoat||!p.owned.includes(id))return{ok:false,reason:'Item ainda não comprado ou específico de raça'};p.equipped[x.kind]=id;write(p);return {ok:true}},
  setBreedCoat(breed,id){const p=clone(),x=item(id);if(!x?.breedCoat||x.dog!==breed||!Object.hasOwn(p.breedCoats,breed))return{ok:false,reason:'Pelagem incompatível'};if(!p.owned.includes(id)){if(p.coins<x.cost)return{ok:false,reason:'Moedas insuficientes'};p.coins-=x.cost;p.owned.push(id)}p.breedCoats[breed]=id;write(p);return{ok:true}},
  buyBreed(id,cost){const p=clone();const x=globalThis.CR22Catalog?.item(id);if(!globalThis.CR22Catalog?.ready(x)||x.legacy||x.cost!==cost)return{ok:false,reason:'Modelo 3D não homologado'};const claim='breed:v22:'+id;if(p.claimed.includes(claim))return{ok:false,reason:'Já comprado'};if(p.coins<cost)return{ok:false,reason:'Moedas insuficientes'};p.coins-=cost;p.claimed.push(claim);write(p);return{ok:true}},
  get accessories(){return accessories()},buyAccessory(id){const p=clone(),a=accessories(),x=accItem(id);if(!x)return{ok:false,reason:'Item inexistente'};if(a.owned.includes(id))return{ok:false,reason:'Já comprado'};if(p.coins<x.cost)return{ok:false,reason:'Moedas insuficientes'};p.coins-=x.cost;p.claimed.push(PREFIX+id);write(p);a.owned.push(id);a.equipped=id;writeAcc(a);return{ok:true}},equipAccessory(id){const a=accessories();if(!accItem(id)||!a.owned.includes(id))return{ok:false,reason:'Item ainda não comprado'};a.equipped=id;writeAcc(a);return{ok:true}},
  selected(){const p=read(),a=accessories();return{skin:item(p.equipped.skin),tag:item(p.equipped.tag),accessory:accItem(a.equipped)||accItem('acc-none')}}
 }
}
return {KEY,ACCESSORY_KEY,STAGE_IDS,CATALOG,ACCESSORIES,createProfile,earnedCoins,clean}
});
