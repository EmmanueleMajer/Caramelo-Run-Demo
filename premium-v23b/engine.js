(function(root,factory){const e=factory();if(typeof module!=='undefined')module.exports=e;else root.Caramelo=e})(this,function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), CONTACT=.93,JUMP=.84,ROLL=.76,ROLL_COOLDOWN=.98,FINISH_DISTANCE=68040;
const OBJECTS=Object.freeze({cone:.30,post:.48,puddle:.27,barrier:.45,crate:Infinity,can:.23,cart:Infinity,hole:.37,stoneblock:.39,bollard:.53,fallenbranch:.35,parkbench:Infinity,cooler:.38,surfboard:Infinity,beachbasket:.46,litterbag:.39,produce:.45,stairblock:.45,lowbeam:Infinity});
const REWARDS=new Set(['treat','kibble','magnet','shield','chest','bone','bolt']);
// Visual pickup clearance only. Measurements come from the deployed GLBs and
// exact objectShape procedural fallback meshes; pickup rotation/torus radius .6534 m.
// This does not change collision thresholds, lane choice, timing, RNG, rewards or lives.
const PICKUP_RADIUS=.67,PICKUP_GAP=1.0,LANE_WIDTH=3.3,WORLD_Z_PER_UNIT=48/CONTACT,PICKUP_EPS=1e-6;
const OBSTACLE_FOOTPRINTS=Object.freeze(Object.fromEntries(Object.entries({"cone":[0.37,0.37],"post":[0.32,0.32],"puddle":[0.81,0.68],"barrier":[0.96,0.31],"crate":[0.84,0.74],"can":[0.38,0.38],"cart":[0.87,0.69],"hole":[0.96,0.96],"stoneblock":[0.74,0.53],"bollard":[0.36,0.36],"fallenbranch":[0.84,0.17],"parkbench":[0.89,0.32],"cooler":[0.6,0.54],"surfboard":[0.39,0.14],"beachbasket":[0.45,0.45],"litterbag":[0.46,0.41],"produce":[0.69,0.45],"stairblock":[0.74,0.62],"lowbeam":[1.38,0.29]}).map(([k,v])=>[k,Object.freeze(v)])));
function pickupBlockedSpan(lane,other){
 if(!other||!Number.isFinite(other.z)||!Number.isFinite(other.lane))return null;
 const isReward=REWARDS.has(other.type);if(isReward&&other.done)return null;
 const dim=isReward?[PICKUP_RADIUS,PICKUP_RADIUS]:OBSTACLE_FOOTPRINTS[other.type];if(!dim)return null;
 const dx=Math.abs(lane-other.lane)*LANE_WIDTH,requiredX=PICKUP_RADIUS+dim[0]+PICKUP_GAP;
 if(dx>=requiredX)return null;
 const dz=(PICKUP_RADIUS+dim[1]+PICKUP_GAP)/WORLD_Z_PER_UNIT;
 return [other.z-dz,other.z+dz];
}
function pickupPairClear(lane,z,other){const span=pickupBlockedSpan(lane,other);return !span||z<=span[0]+PICKUP_EPS/2||z>=span[1]-PICKUP_EPS/2}
function safePickupZ(lane,z,objects,exclude=null){
 // The nearest free point at or behind requested z. Since all footprints are finite,
 // a clear rear interval always exists even when all three lanes are obstructed.
 const spans=[];for(const other of objects){if(other===exclude)continue;const span=pickupBlockedSpan(lane,other);if(span)spans.push(span)}
 spans.sort((a,b)=>b[1]-a[1]);let at=z;for(const [lo,hi] of spans){if(at>lo-PICKUP_EPS/2&&at<hi+PICKUP_EPS/2)at=lo-PICKUP_EPS;}return at;
}

const STAGES=[
 {id:'colonial',family:'colonial',name:'Centro colonial',at:0,types:['cone','post','can','barrier'],theme:'Centro histórico · padaria e ruas de pedra',pursuer:'police'},
 {id:'praca',family:'colonial',name:'Praça histórica',at:3300,types:['stoneblock','parkbench','crate','cone','puddle','hole'],theme:'Praça · fontes, ruínas e jardins'},
 {id:'lapa',family:'colonial',name:'Lapa',at:7260,types:['bollard','cart','barrier','stoneblock','hole'],theme:'Arcos e ruas de pedra'},
 {id:'parque',family:'parque',name:'Parque e lagoa',at:11880,types:['fallenbranch','parkbench','hole','cart','cone'],theme:'Lagoa · árvores e trilhas',pursuer:'van'},
 {id:'orla',family:'orla',name:'Copacabana',at:17340,types:['cooler','puddle','surfboard','cone','hole'],theme:'Calçadão ondulado e quiosques'},
 {id:'ipanema',family:'orla',name:'Ipanema',at:23460,types:['beachbasket','surfboard','cooler','litterbag','hole'],theme:'Praia · redes, guarda-sóis e areia'},
 {id:'leblon',family:'orla',name:'Leblon',at:30300,types:['cart','litterbag','bollard','cooler','barrier','hole'],theme:'Avenida à beira-mar',surfChase:true},
 {id:'subida',family:'vila',name:'Subida da comunidade',at:37920,types:['produce','crate','post','stoneblock','cone','hole'],theme:'Ladeiras, comércio e morro',pursuer:'milicia'},
 {id:'becos',family:'vila',name:'Becos e escadarias',at:46680,types:['stairblock','crate','can','barrier','fallenbranch'],theme:'Vielas, escadas e lajes',pursuer:'duo'},
 {id:'vila',family:'vila',name:'Rocinha',at:56700,types:['crate','cart','hole','stairblock','produce','barrier','post','can'],theme:'Comunidade ficcional inspirada na Rocinha',pursuer:'bandit'}
].map((s,i)=>Object.freeze({...s,number:i+1,label:'Fase '+(i+1)+'/10 · '+s.name,end:i===9?FINISH_DISTANCE:([0,3300,7260,11880,17340,23460,30300,37920,46680,56700][i+1])}));
const LEVELS={easy:{label:'Fácil',initial:.40,max:.84,ramp:5200,row:1.48,minRow:.78,extra:.28},medium:{label:'Médio',initial:.49,max:.98,ramp:4300,row:1.12,minRow:.60,extra:.49},hard:{label:'Difícil',initial:.59,max:1.11,ramp:3500,row:.96,minRow:.49,extra:.73}};
function estimatedSeconds(stage,difficulty='medium'){const l=LEVELS[difficulty]||LEVELS.medium,n=stage.number,v0=l.initial+(l.max-l.initial)*(n-1)/STAGES.length,v1=l.initial+(l.max-l.initial)*n/STAGES.length;return Math.round((stage.end-stage.at)*Math.log(v1/v0)/(135*(v1-v0))+.10)}
// Rhythmic six-beat phrases. Obstacles use the existing stage-specific asset set.
const PHRASES=Object.freeze({
 easy:Object.freeze(['open','hold','weave','open','gate','recovery']),
 medium:Object.freeze(['open','weave','gate','weave','gate','recovery']),
 hard:Object.freeze(['weave','gate','weave','gate','switchback','recovery'])
});
// A small narrative arc inside every existing phase. Independent of speed,
// stage distances, pursuit, outcomes and reward economy.
const RHYTHM_SECTIONS=Object.freeze([
 Object.freeze({id:'warmup',end:.16,extra:-.14,spacing:1.04}),
 Object.freeze({id:'challenge',end:.40,extra:.05,spacing:1}),
 Object.freeze({id:'respiro',end:.55,extra:-.32,spacing:1.08}),
 Object.freeze({id:'apice',end:.88,extra:.15,spacing:.97}),
 Object.freeze({id:'chegada',end:1,extra:-.18,spacing:1.03})
]);
function rhythmSection(progress){const p=clamp(Number.isFinite(progress)?progress:0,0,1);return RHYTHM_SECTIONS.find(s=>p<s.end)||RHYTHM_SECTIONS[RHYTHM_SECTIONS.length-1]}
const NARRATIVE_PATTERNS=Object.freeze({
 warmup:Object.freeze(['open','hold','weave','open']),
 respiro:Object.freeze(['recovery','hold','open','hold']),
 apice:Object.freeze({
  easy:Object.freeze(['weave','gate','open','gate','recovery']),
  medium:Object.freeze(['weave','gate','switchback','gate','weave','recovery']),
  hard:Object.freeze(['gate','switchback','gate','weave','gate','switchback','recovery'])
 }),
 chegada:Object.freeze(['hold','gate','recovery','open','hold'])
});
const MISSIONS=[{key:'treats',target:12,label:'12 alimentos',points:300},{key:'jumpsCleared',target:5,label:'5 saltos perfeitos',points:400},{key:'chests',target:2,label:'2 baús',points:500}];
const isFood=t=>t==='treat'||t==='kibble'||t==='bone';
class Runner{
 constructor(random=Math.random){this.random=random;this.difficulty='medium';this.scenario='tour';this.beachPursuitReady={orla:false,ipanema:false};this.reset()}
 setDifficulty(level){if(this.mode==='running'||!Object.prototype.hasOwnProperty.call(LEVELS,level))return false;this.difficulty=level;return true}
 setScenario(value){if(this.mode==='running'||!(value==='tour'||STAGES.some(s=>s.id===value)))return false;this.scenario=value;return true}
 reset(){Object.assign(this,{mode:'ready',distance:0,treats:0,foodCount:0,bones:0,energy:100,boneBoost:0,speed:LEVELS[this.difficulty].initial,lane:1,visualLane:1,jump:0,rolling:0,rollCooldown:0,rollsCleared:0,actionRows:0,lastActionRow:0,lastActionKind:null,preparingAction:false,actionPrepared:false,objects:[],cooldown:.65,hit:null,elapsed:0,jumpsCleared:0,combo:0,bestCombo:0,magnet:0,shield:0,powerCooldown:0,bonus:0,chests:0,completedMissions:0,missionClaims:[],safeLane:1,row:0,phraseRow:0,sectionRow:0,lastRhythm:'warmup',lastPattern:'open',lastObstacleType:null,weaveDirection:1,seenObstacleTypes:new Set(),lastReward:null,chestCooldown:0,chaseActive:false,chaseCaptured:false,chaseStarted:false,chaseKind:null,chasePhase:0,chaseElapsed:0,officerJoined:false,officerJoinAt:0,rescued:false,rescueAt:null,dialogue:'',dialogueUntil:0,dialogueSerial:0,vanRetreated:false,vanStarted:false,defeatKind:null,rivalGap:0,policeGap:0,crashes:0,slowTime:0,rivalSlow:0,policeBoost:0,bolts:0,dashTime:0,boltCooldown:0,specialCooldown:0,phaseReached:0,phaseSerial:0,phaseChangedAt:0,surferActive:false,surferMet:false,surferGap:9,surferElapsed:0,beachPursuit:{stage:null,status:'idle',gap:null,startedAt:null,elapsed:0,policeJoined:false,joinElapsed:null}})}
 start(){this.reset();this.mode='running';this.speed=this.baseSpeed();const types=this.stage().types;for(const [lane,z,type] of [[0,.48,types[0]],[2,.32,types[1]],[1,.52,'bone'],[1,.37,'kibble'],[1,.22,'kibble']])this.spawn(lane,z,type);this.cooldown=1.05;this.syncPhase();this.seenObstacleTypes.add(types[0]);this.seenObstacleTypes.add(types[1]);this.syncChase();this.syncSurfer()}
 spawn(lane,z,type){
  const reward=REWARDS.has(type),entry={lane,z:reward?safePickupZ(lane,z,this.objects):z,type,done:false,row:this.row};this.objects.push(entry);
  // Obstacles always keep their original lane and z. A late obstacle insertion may
  // overlap an earlier pickup only in an exceptional crowded queue; relocate that
  // pickup, preserving every item, rather than deleting it or changing the hazard.
  if(!reward&&Object.hasOwn(OBJECTS,type)){
   const affected=this.objects.filter(o=>o!==entry&&!o.done&&REWARDS.has(o.type)&&!pickupPairClear(o.lane,o.z,entry)).sort((a,b)=>b.z-a.z);
   for(const o of affected)o.z=safePickupZ(o.lane,o.z,this.objects,o);
  }
 }
 move(n){if(this.mode==='running')this.lane=clamp(this.lane+Math.sign(n),0,2)}
 leap(){if(this.mode!=='running'||this.jump>0||this.rolling>0)return false;this.jump=JUMP;return true}
 roll(){if(this.mode!=='running'||this.jump>0||this.rolling>0||this.rollCooldown>0)return false;this.rolling=ROLL;this.rollCooldown=ROLL_COOLDOWN;return true}
 rollProgress(){return this.rolling>0?clamp(1-this.rolling/ROLL,0,1):null}
 rollActiveAt(remaining=this.rolling){return remaining>0&&ROLL-remaining>=.09&&remaining>=.10}
 actionHint(){const solid=this.objects.filter(o=>!o.done&&o.z>.16&&o.z<CONTACT&&(o.type==='lowbeam'||o.actionKind));if(!solid.length)return '';const nearest=solid.reduce((a,b)=>a.z>=b.z?a:b);if(nearest.actionKind==='jump')return 'SALTE A BARREIRA · deslize para cima ou use Espaço';if(nearest.actionKind==='mixed')return 'Escolha uma passagem: salte ou role';return 'ROLE POR BAIXO · deslize para baixo ou use S'}
 pause(){if(this.mode==='running')this.mode='paused';else if(this.mode==='paused')this.mode='running'}
 stageIndex(distance=this.distance){if(this.scenario!=='tour')return Math.max(0,STAGES.findIndex(s=>s.id===this.scenario));for(let i=STAGES.length-1;i>=0;i--)if(distance>=STAGES[i].at)return i;return 0}
 stage(){return STAGES[this.stageIndex()]}
 phaseProgress(){const s=this.stage(),d=this.scenario==='tour'?this.distance-s.at:this.distance;return clamp(d/(s.end-s.at),0,1)}
 campaignProgress(){return this.scenario==='tour'?clamp(this.distance/FINISH_DISTANCE,0,1):this.phaseProgress()}
 syncPhase(){const n=this.stage().number;if(n!==this.phaseReached){this.phaseReached=n;this.phaseSerial++;this.phaseChangedAt=this.elapsed;this.seenObstacleTypes.clear();this.phraseRow=0;this.sectionRow=0;this.lastRhythm='warmup';this.lastPattern='open';this.lastObstacleType=null;this.actionRows=0;this.lastActionRow=this.row;this.lastActionKind=null;this.preparingAction=false;this.actionPrepared=false;this.lastReward='Fase '+this.stage().number+' · '+this.stage().name;return true}return false}
 pursuitLabel(){return ({police:'Policial',duo:'Rival a pé',bandit:'Ladrão a pé',milicia:'Grupo fictício',van:'Carrocinha',car:'Carro'})[this.chaseKind]||'Perseguidor'}
 pursuitMaxStamina(){return this.stage().number===10?12:this.chaseKind==='police'?9:this.chaseKind==='duo'?8:9}
 staminaFloor(){const min=this.chaseKind==='duo'?.62:.82;return this.pursuitMaxStamina()*Math.max(0,min-this.phaseProgress())/min*.6}
 syncChase(){const phase=this.stage(),kind=phase.pursuer;if(!kind){if(phase.number!==this.chasePhase){this.chaseActive=false;this.chaseStarted=false;this.chaseCaptured=false;this.vanRetreated=false;this.chaseKind=null;this.crashes=0;this.chasePhase=phase.number;this.officerJoined=false;this.rescued=false;this.dialogue='';this.dialogueUntil=0}return;}const changed=phase.number!==this.chasePhase;if(!this.chaseStarted||changed){this.chaseStarted=true;this.crashes=0;this.chaseCaptured=false;this.vanStarted=kind==='van';this.chaseKind=kind;this.chaseActive=true;this.vanRetreated=false;this.rivalGap=11;this.policeGap=this.pursuitMaxStamina();this.rivalSlow=0;this.policeBoost=0;this.chaseElapsed=0;this.officerJoined=false;this.officerJoinAt=0;this.rescued=false;this.rescueAt=null;this.dialogue='';this.dialogueUntil=0;this.lastReward=this.pursuitLabel()+' em perseguição · evite três batidas!';if(kind==='milicia'){this.dialogue='Para aí, cidadão!';this.dialogueUntil=this.elapsed+4;this.dialogueSerial++}}this.chasePhase=phase.number}
 syncSurfer(){if(this.stage().id!=='leblon'){this.surferActive=false;this.surferMet=false;this.surferGap=9;this.surferElapsed=0;return}if(!this.surferMet&&this.mode==='running'){this.surferMet=true;this.surferActive=true;this.lastReward='Surfista: bora pegar uma onda! Mantenha a energia.'}}
 tickSurfer(dt){if(!this.surferActive||this.mode!=='running'||this.stage().id!=='leblon')return;this.surferElapsed+=dt;const effort=this.dashTime>0||this.boneBoost>0?1.3:this.energy>=45?.42:-(.22+(45-this.energy)*.046);this.surferGap=clamp(this.surferGap+dt*effort,0,12);if(this.surferElapsed>=10&&this.surferGap<=0){this.surferActive=false;this.defeatKind='surfer';this.hit='surfer';this.mode='over';this.lastReward='CARAMELO ESTÁ SURFANDO!'}}
 // Independent beach pursuits. Existing chaseKind/crash logic remains intact.
 beachChaseActive(){return this.beachPursuit.stage===this.stage().id&&this.beachPursuit.status==='active'}
 syncBeachChase(){const id=this.stage().id,b=this.beachPursuit;if(b.stage!==id)this.beachPursuit={stage:id,status:'idle',gap:null,startedAt:null,elapsed:0,policeJoined:false,joinElapsed:null};const q=this.beachPursuit;if(!['orla','ipanema'].includes(id)||this.mode!=='running')return;if(!this.beachPursuitReady[id]){if(q.status==='active')q.status='ended';return}const threshold=id==='orla'?.50:.35;if(q.status!=='idle'||this.phaseProgress()<threshold)return;const cfg=id==='orla'?{easy:3.5,medium:3.25,hard:3.0}:{easy:3.3,medium:3.05,hard:2.8};q.status='active';q.gap=cfg[this.difficulty]||cfg.medium;q.startedAt=this.elapsed;this.lastReward=id==='orla'?'Encapuzado atrás! Pegue ossos e raios.':'Grupo fictício em perseguição! Pegue ossos e raios.';this.dialogue=this.lastReward;this.dialogueUntil=this.elapsed+3;this.dialogueSerial++}
 tickBeachChase(dt){const q=this.beachPursuit,id=this.stage().id;if(q.stage!==id||q.status!=='active')return;if(this.mode==='paused')return;if(this.mode!=='running'||!this.beachPursuitReady[id]){q.status='ended';return}const step=clamp(dt,0,.05),orla=id==='orla',drains=orla?{easy:.088,medium:.119,hard:.154}:{easy:.105,medium:.145,hard:.184},gain=this.dashTime>0?(orla?.96:.90):this.boneBoost>0?(orla?.74:.66):-(drains[this.difficulty]||drains.medium);q.elapsed+=step;
 if(!orla&&!q.policeJoined&&this.phaseProgress()>=.68&&q.elapsed>=6){q.policeJoined=true;q.joinElapsed=q.elapsed;this.dialogue='Ei, pare! Polícia!';this.dialogueUntil=this.elapsed+3;this.dialogueSerial++}q.gap=clamp(q.gap+step*gain,.75,5.25);
 if(q.gap<=.75){q.status='caught';this.defeatKind=orla?'hooded':'ipanema-crowd';this.hit=this.defeatKind;this.mode='over';this.lastReward=orla?'O ENCAPUZADO ALCANÇOU CARAMELO!':'ARRASTÃO NA PRAIA!';return}
 if(orla&&q.gap>=5.15){q.status='escaped';this.lastReward='Escapou do encapuzado! Corrida livre.';return}
 if(!orla&&q.policeJoined&&q.elapsed-q.joinElapsed>=1.8&&(q.gap>=4.8||(this.phaseProgress()>=.94&&q.gap>=1.15))){q.status='rescued';this.lastReward='A polícia chegou! Corrida livre até a chegada.';return}
 }
  useBolt(){if(this.mode!=='running'||this.bolts<1||this.boltCooldown>0)return false;this.bolts--;this.boltCooldown=2.6;this.dashTime=1.8;if(this.chaseActive){this.rivalSlow=Math.max(this.rivalSlow,3);this.rivalGap=Math.min(14,this.rivalGap+1.5);this.lastReward='Raio: impulso e distância do perseguidor!'}else this.lastReward='Raio: impulso de velocidade!';return true}
 capture(){if(!this.chaseActive)return false;
 const duo=this.chaseKind==='duo',eligible=duo?this.officerJoined&&this.chaseElapsed-this.officerJoinAt>=5&&this.chaseElapsed>=10&&this.phaseProgress()>=.62:this.chaseElapsed>=10&&this.phaseProgress()>=.82;
 if(!eligible){this.policeGap=Math.max(.15,this.policeGap);return false}
 this.chaseActive=false;this.policeGap=0;this.vanRetreated=true;this.chaseCaptured=true;this.bonus+=200;
 if(duo){this.rescued=true;this.rescueAt=this.chaseElapsed;this.dialogue='';this.dialogueUntil=0;this.dialogueSerial++;this.lastReward='Corra até a chegada!'}else{this.lastReward=this.pursuitLabel()+' ficou para trás! Continue.'}return true}
 tickChase(dt){if(!this.chaseActive)return;this.chaseElapsed+=dt;this.rivalGap=clamp(this.rivalGap+dt*(this.dashTime>0?1.6:this.slowTime>0?-1.5:this.boneBoost>0?1.1:this.rivalSlow>0?1.3:.10),.65,14);
 if(this.chaseKind==='duo'){if(!this.officerJoined&&this.chaseElapsed>=4&&this.phaseProgress()>=.08){this.officerJoined=true;this.officerJoinAt=this.chaseElapsed;this.dialogue='Ei, para aí! Polícia!';this.dialogueUntil=this.elapsed+3;this.dialogueSerial++;this.lastReward=this.dialogue}
 if(this.officerJoined){const dp=dt*this.speed*135/(this.stage().end-this.stage().at),drain=this.pursuitMaxStamina()*dp/.54*(.72+(this.rivalSlow>0?.64:0)+(this.policeBoost>0?.45:0));this.policeGap=Math.max(this.staminaFloor(),this.policeGap-drain)}}else{const dp=dt*this.speed*135/(this.stage().end-this.stage().at),drain=this.pursuitMaxStamina()*dp/.82*(.32+(this.rivalSlow>0?.45:0)+(this.policeBoost>0?.30:0));this.policeGap=Math.max(this.staminaFloor(),this.policeGap-drain)};
 if(this.policeGap<=0)this.capture()}
  crash(type){this.combo=0;this.energy=Math.max(0,this.energy-14);if(!this.stage().pursuer){this.hit=type;this.mode='over';this.surferActive=false;this.lastReward=({praca:'BANHO DE CHAFARIZ!',lapa:'CARAMELO CAIU NO BUEIRO!',orla:'ESCORREGOU NO CALÇADÃO!',ipanema:'CAMBALHOTA NA AREIA!',leblon:'TROPEÇO NA ORLA!',subida:'SURPRESA NA LADEIRA!'})[this.stage().id]||'TROPEÇOU NO CAMINHO!';return}this.slowTime=2.2;if(!this.chaseActive){this.lastReward='Obstáculo: Caramelo desacelerou.';return}this.crashes++;this.rivalGap=Math.max(.65,this.rivalGap-3.2);if(this.crashes>=3){this.rivalGap=0;this.chaseActive=false;this.defeatKind=this.chaseKind;this.hit=this.chaseKind;this.mode='over';this.lastReward=this.chaseKind==='milicia'?'CARAMELO FOI PEGO PELA MILÍCIA':(this.chaseKind==='bandit'||this.chaseKind==='duo')?'CARAMELO FOI SEQUESTRADO':'CARAMELO RODOU · perseguição encerrada.'}else this.lastReward='Batida '+this.crashes+'/3 · '+this.pursuitLabel()+' se aproximando!'}
 pick(a){return a[Math.min(a.length-1,Math.floor(this.random()*a.length))]}
 addRow(){
  this.row++;const phase=this.stage(),progress=this.phaseProgress(),phrase=PHRASES[this.difficulty]||PHRASES.medium;
  const beat=this.phraseRow++,rhythm=rhythmSection(progress);
  if(this.lastRhythm!==rhythm.id){this.lastRhythm=rhythm.id;this.sectionRow=0}
  const sectionBeat=this.sectionRow++,sequence=rhythm.id==='challenge'?phrase:rhythm.id==='apice'?NARRATIVE_PATTERNS.apice[this.difficulty]||NARRATIVE_PATTERNS.apice.medium:NARRATIVE_PATTERNS[rhythm.id];
  const pattern=beat<2?'open':sequence[(sectionBeat+(rhythm.id==='challenge'?phase.number-1:0))%sequence.length];this.lastPattern=pattern;
  const previous=this.safeLane,reachable=[0,1,2].filter(i=>Math.abs(i-previous)<=1);
  // A route changes by no more than one lane per beat. A recovery and hold beat
  // deliberately prevent constant zig-zagging, while hard switchbacks add cadence.
  if(pattern==='hold'||pattern==='recovery')this.safeLane=previous;
  else if(pattern==='weave'||pattern==='switchback'){
   const next=previous+this.weaveDirection;
   if(next<0||next>2)this.weaveDirection*=-1;
   this.safeLane=clamp(previous+this.weaveDirection,0,2);
   if(pattern==='switchback')this.weaveDirection*=-1;
  }else if(pattern==='gate'&&this.random()<.57){this.safeLane=this.pick(reachable.filter(i=>i!==previous))}
  else this.safeLane=this.pick(reachable);
  const unsafe=[0,1,2].filter(i=>i!==this.safeLane),blocked=this.pick(unsafe),other=unsafe.find(i=>i!==blocked);
  // Teach the overhead obstacle alone on a non-route lane before any required action.
  // Action rows appear only within challenge/apice; cooldown is much larger than
  // a jump/roll duration. Every lane is independently passable by one action.
  this.lastActionKind=null;this.preparingAction=false;
  const gap=this.difficulty==='easy'?15:this.difficulty==='medium'?12:10;
  const taught=this.seenObstacleTypes.has('lowbeam');
  const candidate=taught&&progress>.20&&progress<.86&&(rhythm.id==='challenge'||rhythm.id==='apice')&&this.row-this.lastActionRow>=gap-1;
  const required=candidate&&progress>.23&&this.row-this.lastActionRow>=gap&&this.actionPrepared;this.actionPrepared=candidate&&!required;this.preparingAction=this.actionPrepared;
  if(required){
   this.actionRows++;this.lastActionRow=this.row;this.safeLane=previous;
   const sequence=phase.number%2===0?['roll','jump','mixed']:['jump','roll','mixed'];
   const kind=sequence[(this.actionRows-1)%sequence.length];this.lastActionKind=kind;
   const jumpable=phase.types.filter(t=>Object.hasOwn(OBJECTS,t)&&Number.isFinite(OBJECTS[t])&&OBJECTS[t]<=.55);
   for(let lane=0;lane<3;lane++){
    const roll=kind==='roll'||kind==='mixed'&&lane!==this.safeLane;
    this.spawn(lane,0,roll?'lowbeam':this.pick(jumpable.length?jumpable:['cone']));this.objects[this.objects.length-1].actionKind=kind;
   }
  }else if(!taught&&progress>.10){
   this.spawn(blocked,0,'lowbeam');this.seenObstacleTypes.add('lowbeam');this.lastObstacleType='lowbeam';
  }else{
   // Introduce stage-specific types in isolated rows before combining familiar types.
   const unseen=phase.types.filter(t=>!this.seenObstacleTypes.has(t)),choice=unseen.length?unseen:phase.types.filter(t=>t!==this.lastObstacleType);
   const primary=this.pick(choice.length?choice:phase.types),known=this.seenObstacleTypes.has(primary);
   this.spawn(blocked,0,primary);this.seenObstacleTypes.add(primary);this.lastObstacleType=primary;
   const familiar=phase.types.filter(t=>this.seenObstacleTypes.has(t)&&t!==primary);
   const base=this.extraObstacleChance(),gateBoost=pattern==='gate'?(this.difficulty==='easy'?.12:this.difficulty==='medium'?.19:.14):pattern==='switchback'?.12:pattern==='recovery'?-.36:pattern==='hold'?-.18:0;
   if(beat>=2&&known&&familiar.length&&progress>.13&&this.random()<clamp(base+gateBoost+rhythm.extra,.05,.96))this.spawn(other,0,this.pick(familiar));
  }
  // Existing reward economy and cooldowns, unchanged.
  const food=this.random()<.30?'bone':'kibble';this.spawn(this.safeLane,0,food);let reward=this.energy<35?'kibble':this.pick(['kibble','kibble','bone']);
  if(this.specialCooldown<=0&&this.distance>120&&this.random()<(this.chaseActive?.38:.20)){reward=this.chaseActive&&this.random()<.62?'bone':'bolt';this.specialCooldown=3.8}else if(this.distance>350&&this.chestCooldown<=0&&this.random()<.14){reward='chest';this.chestCooldown=9}else if(this.distance>170&&this.powerCooldown<=0&&this.random()<.22){reward=this.random()<.5?'magnet':'shield';this.powerCooldown=12}
  this.spawn(this.safeLane,-.13,reward);return this.safeLane
 }
 height(){return this.jump>0?Math.sin(Math.PI*(1-this.jump/JUMP)):0}
 score(){return Math.floor(this.distance)+this.treats*35+this.bonus}
 countFood(){this.treats++;this.combo++;this.bestCombo=Math.max(this.bestCombo,this.combo);if(this.combo%5===0)this.bonus+=100}
 award(type){if(type==='treat'||type==='kibble'){this.countFood();this.foodCount++;this.energy=Math.min(100,this.energy+20);this.lastReward='Ração: +20 de energia'+(this.combo%5===0?' · Combo ×'+this.combo:'')}else if(type==='bone'){this.countFood();this.bones++;this.boneBoost=Math.max(this.boneBoost,2.4);this.energy=Math.min(100,this.energy+8);this.lastReward='Osso: energia e vantagem por 2,4s';if(this.chaseActive){this.rivalSlow=4;this.policeBoost=5;if(this.chaseKind!=='duo'||this.officerJoined)this.policeGap=Math.max(this.staminaFloor(),this.policeGap-.55);this.rivalGap=Math.min(14,this.rivalGap+1);this.lastReward='Osso: '+this.pursuitLabel()+' perde terreno!';if(this.policeGap<=0)this.capture()}}else if(type==='chest'){this.chests++;this.treats+=5;this.foodCount+=5;this.energy=Math.min(100,this.energy+30);this.bonus+=150;this.lastReward='Baú: +5 alimentos, +30 energia, +150 pontos'}else if(type==='magnet'){this.magnet=7;this.lastReward='Ímã ativado'}else if(type==='shield'){this.shield=1;this.lastReward='Escudo ativado'}else if(type==='bolt'){this.bolts=Math.min(3,this.bolts+1);this.lastReward='Raio guardado! Ative o impulso quando quiser.'}}
 claimMissions(){for(const m of MISSIONS)if(!this.missionClaims.includes(m.key)&&this[m.key]>=m.target){this.missionClaims.push(m.key);this.completedMissions++;this.bonus+=m.points;this.lastReward='Missão: '+m.label+' +'+m.points}}
 speedFactor(){return (this.dashTime>0?1.35:1)*(this.slowTime>0?.72:1)}
 difficultyProgress(){return clamp((this.stage().number-1+this.phaseProgress())/STAGES.length,0,1)}
 baseSpeed(){const l=LEVELS[this.difficulty];return l.initial+(l.max-l.initial)*this.difficultyProgress()}
 rowInterval(){const l=LEVELS[this.difficulty],p=this.difficultyProgress();const nominal=l.row-(l.row-l.minRow)*p;const accent=this.lastPattern==='recovery'?1.10:this.lastPattern==='switchback'?.97:this.lastPattern==='gate'?.99:1;const section=RHYTHM_SECTIONS.find(s=>s.id===this.lastRhythm)||RHYTHM_SECTIONS[0];const interval=nominal*accent*section.spacing;const beachScale=this.beachChaseActive()&&this.stage().id==='ipanema'?({easy:.94,medium:.91,hard:.88}[this.difficulty]||.91):1;return Math.max(l.minRow,interval*beachScale*(this.lastActionKind?1.18:1),this.preparingAction?.88:this.lastActionKind?.80:0)}
 extraObstacleChance(){const l=LEVELS[this.difficulty];return Math.min(.86,l.extra+(.86-l.extra)*this.difficultyProgress()*.85)}
 update(dt){if(this.mode!=='running')return;dt=clamp(dt,0,.05);this.elapsed+=dt;this.energy=clamp(this.energy-dt*(1.15+this.stage().number*.07),0,100);this.magnet=Math.max(0,this.magnet-dt);this.powerCooldown=Math.max(0,this.powerCooldown-dt);this.chestCooldown=Math.max(0,this.chestCooldown-dt);for(const timer of ['slowTime','rivalSlow','policeBoost','dashTime','boltCooldown','specialCooldown','boneBoost'])this[timer]=Math.max(0,this[timer]-dt);this.distance+=dt*this.speed*135;this.syncPhase();this.syncChase();this.syncSurfer();this.syncBeachChase();let level=LEVELS[this.difficulty];const targetSpeed=this.baseSpeed()*this.speedFactor();this.speed+=(targetSpeed-this.speed)*(1-Math.exp(-dt*3.2));this.tickChase(dt);this.cooldown-=dt;let previousJump=this.jump,previousRoll=this.rolling;this.jump=Math.max(0,this.jump-dt);this.rolling=Math.max(0,this.rolling-dt);this.rollCooldown=Math.max(0,this.rollCooldown-dt);let previousLane=this.visualLane;this.visualLane+=(this.lane-this.visualLane)*Math.min(1,dt*18);if(this.cooldown<=0){this.addRow();this.cooldown+=this.rowInterval()}
 for(const o of this.objects){const before=o.z;o.z+=dt*this.speed;if(o.done||before>=CONTACT||o.z<CONTACT)continue;o.done=true;const fraction=clamp((CONTACT-before)/(o.z-before||1),0,1),lane=previousLane+(this.visualLane-previousLane)*fraction,near=Math.abs(o.lane-lane)<.43,remaining=Math.max(0,previousJump-dt*fraction),height=remaining>0?Math.sin(Math.PI*(1-remaining/JUMP)):0;
 if(REWARDS.has(o.type)){const collect=near||(isFood(o.type)&&this.magnet>0);if(collect)this.award(o.type);else if(isFood(o.type))this.combo=0;continue}
 if(near&&Object.prototype.hasOwnProperty.call(OBJECTS,o.type)){if(o.type==='lowbeam'&&this.rollActiveAt(Math.max(0,previousRoll-dt*fraction)))this.rollsCleared++;else if(o.type!=='lowbeam'&&height>=OBJECTS[o.type])this.jumpsCleared++;else if(this.shield){this.shield=0;this.combo=0;this.lastReward='Escudo protegeu!'}else{this.crash(o.type);if(this.mode==='over')break}}}
 this.objects=this.objects.filter(o=>o.z<1.13&&!(REWARDS.has(o.type)&&o.done));this.claimMissions();this.tickBeachChase(dt);if(this.mode==='running'&&this.distance>=(this.scenario==='tour'?FINISH_DISTANCE:this.stage().end-this.stage().at)){this.distance=this.scenario==='tour'?FINISH_DISTANCE:this.stage().end-this.stage().at;this.mode='won';this.chaseActive=false;this.surferActive=false;if(this.beachChaseActive()&&this.stage().id==='ipanema'&&this.beachPursuit.policeJoined)this.beachPursuit.status='rescued';else if(this.beachChaseActive())this.beachPursuit.status='ended';this.lastReward='CARAMELO VENCEU'}this.tickSurfer(dt)}
}
return {Runner,clamp,OBJECTS,REWARDS,STAGES,MISSIONS,CONTACT,ROLL,ROLL_COOLDOWN,LEVELS,FINISH_DISTANCE,isFood,estimatedSeconds,rhythmSection,RHYTHM_SECTIONS,PICKUP_RADIUS,PICKUP_GAP,LANE_WIDTH,WORLD_Z_PER_UNIT,OBSTACLE_FOOTPRINTS,pickupPairClear,safePickupZ}
});
