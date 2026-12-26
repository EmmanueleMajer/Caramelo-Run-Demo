// Clip paths are relative to the V18 entry point; no external media or music.
export const OPENING={src:'../premium-v21b/assets/cinema/v18/opening-bakery.mp4',poster:'../premium-v21b/assets/cinema/v18/opening-bakery.jpg'};
const text={
 colonial:['CARAMELO RODOU','O policial alcançou Caramelo nesta corrida. Ele vai tentar novamente.'],
 praca:['CARAMELO RODOU','Uma surpresa na praça encerrou a corrida. A aventura continua!'],
 lapa:['CARAMELO RODOU','Caramelo encontrou uma surpresa nos Arcos da Lapa. Use os saltos para escapar.'],
 parque:['CARAMELO RODOU','A carrocinha alcançou Caramelo e o levou ao abrigo fictício.'],
 orla:['CARAMELO RODOU','Caramelo perdeu o equilíbrio no calçadão. Tente a próxima corrida!'],
 ipanema:['CARAMELO RODOU','A aventura na areia terminou com uma cambalhota.'],
 leblon:['CARAMELO RODOU','Um obstáculo na orla encerrou a corrida.'],
 subida:['CARAMELO RODOU','Uma surpresa junto ao comércio da ladeira encerrou a corrida.'],
 becos:['CARAMELO FOI SEQUESTRADO','O rival capturou Caramelo e a van partiu, em uma cena fictícia.'],
 vila:['CARAMELO FOI SEQUESTRADO','A van fictícia do rival alcançou Caramelo. Vamos resgatá-lo na próxima corrida!']
};
export const LOSS_META=Object.freeze(Object.fromEntries(Object.entries(text).map(([id,[title,copy]])=>[id,{title,copy,src:`../premium-v21b/assets/cinema/v18/loss-${id}.mp4`,poster:`../premium-v21b/assets/cinema/v18/loss-${id}.jpg`}])));
