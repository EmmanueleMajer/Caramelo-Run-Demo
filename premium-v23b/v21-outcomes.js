import {LOSS_META} from './v18-clips.js';
const clip=id=>({src:'../premium-v21b/assets/cinema/v18/loss-'+id+'.mp4',poster:'../premium-v21b/assets/cinema/v18/loss-'+id+'.jpg'});
const approvedKennel={src:'../premium-v17b/assets/cinema/canil.mp4',poster:'../premium-v17b/assets/cinema/canil.jpg'};
export const RESCUE={title:'DEU SORTE, CARAMELO!',copy:'Caramelo foi salvo pela polícia.',src:'../premium-v21b/assets/cinema/v18/loss-becos-rescue.mp4',poster:'../premium-v21b/assets/cinema/v18/loss-becos-rescue.jpg',follow:{src:'assets/cinema/rescue-bone-hearts.mp4',poster:'assets/cinema/rescue-bone-hearts.jpg'}};
const freeEndings=Object.freeze({
 praca:{title:'BANHO DE CHAFARIZ!',copy:'Caramelo confundiu a fonte com a pista e tomou um banho na praça!'},
 lapa:{title:'CARAMELO CAIU NO BUEIRO!',copy:'Um buraco surgiu no caminho. Caramelo caiu dentro do bueiro!'},
 orla:{title:'ESCORREGOU NO CALÇADÃO!',copy:'Caramelo perdeu o equilíbrio no calçadão. Tente a próxima corrida!'},
 ipanema:{title:'CAMBALHOTA NA AREIA!',copy:'A aventura na areia terminou com uma cambalhota.'},
 leblon:{title:'TROPEÇO NA ORLA!',copy:'Um obstáculo na orla encerrou a corrida.'},
 subida:{title:'SURPRESA NA LADEIRA!',copy:'Uma surpresa junto ao comércio da ladeira encerrou a corrida.'}
});
export const IPANEMA_RESCUE={title:'Dessa vez Caramelo deu sorte, a polícia o salvou!',copy:'A confusão acabou; Caramelo está seguro.',src:'assets/cinema/ipanema-rescue.mp4',poster:'assets/cinema/ipanema-rescue.jpg'};
export function lossOutcome(g,{collarStolen=false}={}){
 const id=g.stage().id;
 if(id==='colonial'&&g.defeatKind==='police')return {title:'CARAMELO FOI PEGO PELA POLÍCIA!',copy:'Caramelo, aqui você não rouba pão. Você foi pego pela polícia.',src:'assets/cinema/loss-colonial-viatura.mp4',poster:'assets/cinema/loss-colonial-viatura.jpg'};
 if(id==='leblon'&&g.defeatKind==='surfer'&&g.hit==='surfer')return {title:'CARAMELO ESTÁ SURFANDO!',copy:'Um surfista amistoso levou Caramelo para pegar uma onda. Cena fictícia e divertida.',src:'assets/cinema/loss-leblon-surf.mp4',poster:'assets/cinema/loss-leblon-surf.jpg'};
 if(id==='orla'&&g.defeatKind==='hooded'&&g.beachPursuit?.status==='caught')return collarStolen?{title:'CARAMELO FOI ROUBADO!',copy:'Um pivete passou e levou a sua coleira! Você ainda possui o item e pode equipá-lo novamente na loja, sem pagar.',src:'assets/cinema/orla-collar.mp4',poster:'assets/cinema/orla-collar.jpg'}:{title:'O ENCAPUZADO ALCANÇOU CARAMELO!',copy:'Caramelo foi alcançado, mas nenhuma coleira equipada foi levada.',src:'assets/cinema/orla-nocollar.mp4',poster:'assets/cinema/orla-nocollar.jpg'};
 if(id==='ipanema'&&g.defeatKind==='ipanema-crowd'&&g.beachPursuit?.status==='caught')return {title:'ARRASTÃO NA PRAIA!',copy:'Caramelo foi levado pela multidão. Aventura fictícia.',src:'assets/cinema/ipanema-caught.mp4',poster:'assets/cinema/ipanema-caught.jpg'};
 if(g.defeatKind==='police')return {...clip('colonial'),title:'A CASA CAIU!',copy:'Caramelo rodou: o policial levou o mascote no colo.',follow:{src:'assets/cinema/police-carry.mp4',poster:'assets/cinema/police-carry.jpg'}};
 if(g.defeatKind==='van')return {...approvedKennel,title:'CARAMELO RODOU!',copy:'A carrocinha alcançou Caramelo e o levou ao canil fictício.',follow:{src:'assets/cinema/kennel-second.mp4',poster:'assets/cinema/kennel-second.jpg'}};
 if(id==='subida'&&g.defeatKind==='milicia')return {src:'assets/cinema/loss-subida-group.mp4',poster:'assets/cinema/loss-subida-group.jpg',title:'CARAMELO FOI PEGO PELA MILÍCIA',copy:'Caramelo foi levado até o carro preto. Grupo, personagens e situação inteiramente fictícios; não representam uma comunidade real.'};
 if(id==='vila'&&g.defeatKind==='bandit')return {src:'assets/cinema/loss-vila-polished-r4.mp4',poster:'assets/cinema/loss-vila-polished-r4.jpg',title:'PERDEU, PLAYBOY!',copy:'Caramelo foi sequestrado. É uma aventura de desenho animado; tente outra vez.'};
 if(g.defeatKind==='bandit'||g.defeatKind==='duo')return {...clip(g.defeatKind==='duo'&&g.officerJoined?'becos':'vila'),title:'PERDEU, PLAYBOY!',copy:'Caramelo foi sequestrado. É uma aventura de desenho animado; tente outra vez.'};
 if(id==='ipanema')return {src:'assets/cinema/loss-ipanema.mp4',poster:'assets/cinema/loss-ipanema.jpg',...freeEndings.ipanema};
 if(freeEndings[id])return {...clip(id),...freeEndings[id]};
 if(g.hit==='hole')return {...clip('lapa'),...freeEndings.lapa};
 // A failed run without a capture must never be reported as a capture.
 return {title:'TROPEÇOU NO CAMINHO!',copy:'Caramelo perdeu o ritmo. A aventura continua!',src:null,poster:null};
}
