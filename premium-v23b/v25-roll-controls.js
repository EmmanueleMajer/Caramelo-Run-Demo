// CR025.2 — no visual arrows or gesture overlays; keyboard and canvas input only.
export function pointerGesture(dx,dy){
 if(!Number.isFinite(dx)||!Number.isFinite(dy))return null;
 const x=Math.abs(dx),y=Math.abs(dy);
 if(x<12&&y<12)return 'jump';
 if(x>24&&x>=y*1.14)return dx>0?'right':'left';
 if(y>20&&y>=x*1.14)return dy>0?'roll':'jump';
 return null;
}
export function keyboardGesture(key,repeat=false){
 if(key==='ArrowLeft')return 'left';
 if(key==='ArrowRight')return 'right';
 if(repeat)return null;
 if(key==='ArrowUp'||key===' ')return 'jump';
 if(key==='ArrowDown'||String(key).toLowerCase()==='s')return 'roll';
 return null;
}
export function applyGesture(game,gesture){
 if(gesture==='left')return game.move(-1);
 if(gesture==='right')return game.move(1);
 if(gesture==='jump')return game.leap();
 if(gesture==='roll')return game.roll();
 return false;
}
const smooth=t=>t*t*(3-2*t);
export function rollPose(progress,{reduced=false}={}){
 if(progress===null||!Number.isFinite(progress)||progress<0||progress>=1)return{active:false,amount:0,angle:0,scaleX:1,scaleY:1};
 const p=Math.max(0,Math.min(1,progress)),amount=smooth(Math.max(0,Math.min(1,p/.12,(1-p)/.13)));
 // Compact the dog's cross section while rolling around the longitudinal axis.
 // Reduced-motion uses a crouch instead of a spinning camera/body.
 return{active:true,amount,angle:reduced?0:Math.PI*2*smooth(p),scaleX:1-.27*amount,scaleY:1-.53*amount};
}
