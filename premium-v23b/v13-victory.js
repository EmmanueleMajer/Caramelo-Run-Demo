export function chooseDogQuality(value,{coarse=false,small=false,memory}={}){
 if(value==='high'||value==='mobile')return value;
 return coarse||small||(typeof memory==='number'&&memory<=4)?'mobile':'high';
}
export function makeVictoryGate({panel,stage,stats,again,end,restart,exit}){
 let open=false;
 const close=()=>{if(!open)return false;open=false;panel.hidden=true;stage.inert=false;return true};
 const show=g=>{if(open||g.mode!=='won'||g.scenario!=='tour'||!g.chaseCaptured||g.distance<5600)return false;open=true;stats.textContent='Pontos: '+g.score()+' · Alimentos: '+g.treats+' · Baús: '+g.chests;stage.inert=true;panel.hidden=false;again.focus();return true};
 again.onclick=()=>{if(!close())return;restart()};
 end.onclick=()=>{if(!close())return;exit()};
 return {show,close,get active(){return open}};
}
