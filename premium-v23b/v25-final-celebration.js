/** Final-stage presentation only — never writes wallet or progress. */
export function isFinalVictory(g,result){return g?.mode==='won'&&g.stage?.()?.id==='vila'&&result?.ok===true&&result?.complete===true}
export function makeFinalCelebration({panel,root,heading,title,confetti,doc=document,reduced=()=>false}){
 const colors=['#ffd269','#f4f1c8','#49c9bf','#eb8b68','#69b9e8','#f4b1d0'];
 let active=false;const originalLabel=panel.getAttribute('aria-label')||'Vitória da fase';
 function hide(){active=false;root.hidden=true;panel.classList.remove('is-final-victory');panel.setAttribute('aria-label',originalLabel);confetti.replaceChildren();delete root.dataset.motion}
 function show(g,result){hide();if(!isFinalVictory(g,result))return false;active=true;root.hidden=false;panel.classList.add('is-final-victory');panel.setAttribute('aria-label','Caramelo venceu todas as dez fases');title.textContent='Parabéns, Caramelo venceu!';heading.textContent='CAMPEÃO DO RIO · 10 FASES CONCLUÍDAS';const calm=!!reduced();root.dataset.motion=calm?'static':'animated';
  // Deterministic decorative pieces: finite CSS motion, no audio or new network calls.
  for(let i=0;i<24;i++){const e=doc.createElement('span');e.className='final-confetti-piece';e.style.setProperty('--x',((i*37+11)%100)+'%');e.style.setProperty('--y',((i*29+17)%78)+'%');e.style.setProperty('--rot',((i*67)%360)+'deg');e.style.setProperty('--drift',((i%5)-2)*18+'px');e.style.setProperty('--delay',((i%7)*.07)+'s');e.style.setProperty('--tone',colors[i%colors.length]);confetti.append(e)}return true
 }
 return {show,hide,get active(){return active}};
}
