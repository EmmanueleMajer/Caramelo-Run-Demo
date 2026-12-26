import {LOSS_META} from './v18-clips.js';
const clip=id=>({src:'../premium-v21b/assets/cinema/v18/loss-'+id+'.mp4',poster:'../premium-v21b/assets/cinema/v18/loss-'+id+'.jpg'});
const approvedKennel={src:'../premium-v17b/assets/cinema/canil.mp4',poster:'../premium-v17b/assets/cinema/canil.jpg'};
export const RESCUE={title:'DEU SORTE, CARAMELO!',copy:'Caramelo foi salvo pela polícia.',src:'../premium-v21b/assets/cinema/v18/loss-becos-rescue.mp4',poster:'../premium-v21b/assets/cinema/v18/loss-becos-rescue.jpg'};
const freeEndings=Object.freeze({
 praca:{title:'BANHO DE CHAFARIZ!',copy:'Caramelo confundiu a fonte com a pista e tomou um banho na praça!'},
 lapa:{title:'CARAMELO CAIU NO BUEIRO!',copy:'Um buraco surgiu no caminho. Caramelo caiu dentro do bueiro!'},
 orla:{title:'ESCORREGOU NO CALÇADÃO!',copy:'Caramelo perdeu o equilíbrio no calçadão. Tente a próxima corrida!'},
 ipanema:{title:'CAMBALHOTA NA AREIA!',copy:'A aventura na areia terminou com uma cambalhota.'},
 leblon:{title:'TROPEÇO NA ORLA!',copy:'Um obstáculo na orla encerrou a corrida.'},
 subida:{title:'SURPRESA NA LADEIRA!',copy:'Uma surpresa junto ao comércio da ladeira encerrou a corrida.'}
});
export function lossOutcome(g){
 const id=g.stage().id;
 if(g.defeatKind==='police')return {...clip('colonial'),title:'A CASA CAIU!',copy:'Caramelo pra cadeia. Uma cena de desenho animado, sem machucados.'};
 if(g.defeatKind==='van')return {...approvedKennel,title:'CARAMELO RODOU!',copy:'A carrocinha alcançou Caramelo e o levou ao canil fictício.',follow:{src:'assets/cinema/kennel-second.mp4',poster:'assets/cinema/kennel-second.jpg'}};
 if(g.defeatKind==='bandit'||g.defeatKind==='duo')return {...clip(g.defeatKind==='duo'&&g.officerJoined?'becos':'vila'),title:'PERDEU, PLAYBOY!',copy:'Caramelo foi sequestrado. É uma aventura de desenho animado; tente outra vez.'};
 if(freeEndings[id])return {...clip(id),...freeEndings[id]};
 if(g.hit==='hole')return {...clip('lapa'),...freeEndings.lapa};
 // A failed run without a capture must never be reported as a capture.
 return {title:'TROPEÇOU NO CAMINHO!',copy:'Caramelo perdeu o ritmo. A aventura continua!',src:null,poster:null};
}
