/** Runtime phase→asset-pack graph. Common startup assets are loaded beforehand. */
const stagePacks={colonial:[],praca:[],lapa:[],parque:[],orla:['coast'],ipanema:['coast'],leblon:['coast'],subida:['rio'],becos:['rio'],vila:['rio'],tour:['coast','rio']};
export const STAGE_PACKS=Object.freeze(Object.fromEntries(Object.entries(stagePacks).map(([id,packs])=>[id,Object.freeze(packs)])));
export const stageRequires=(id,pack)=>STAGE_PACKS[id]?.includes(pack)===true;
