/* V20 geometric contracts. All new terrain is scenery only, below the track. */
(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;else root.CarameloTerrain=v})(globalThis,()=>{
 const ROAD_HALF=5.28,CURB_INNER=5.26,CURB_OUTER=5.54,WALK_INNER=5.53,TILE=32,TRACK_HALF=5.2;
 const IDs=['colonial','praca','lapa','parque','orla','ipanema','leblon','subida','becos','vila'];
 const styles={
 colonial:{family:'colonial',land:0xa69b85,road:0xf9eee1,edge:0x93806c,accent:0xbba68c},
 praca:{family:'colonial',land:0xbba88d,road:0xe3c9a9,edge:0xa89173,accent:0xc9bb9f},
 lapa:{family:'colonial',land:0xa79c8c,road:0xd3c4b8,edge:0x8e8071,accent:0xc4baa7},
 parque:{family:'parque',land:0x718b54,road:0x8d9990,edge:0x75876a,accent:0xaab08c},
 orla:{family:'orla',land:0xa89b87,sea:0x3a8797,road:0xb4bab9,edge:0x8b9b9e,accent:0xd9c69f},
 ipanema:{family:'orla',land:0xb6ab95,sea:0x4b95a1,road:0xb1b5b4,edge:0x929e9d,accent:0xd9c69f},
 leblon:{family:'orla',land:0x969b95,sea:0x3b7d93,road:0x8d9ba4,edge:0x77868b,accent:0xbfc4b7},
 subida:{family:'vila',land:0x83866a,road:0xa69b85,edge:0x8d806e,accent:0xc1aa91},
 becos:{family:'vila',land:0x7b8465,road:0xa38c79,edge:0x88796c,accent:0xb79a80},
 vila:{family:'vila',land:0x7c855d,road:0x9f9487,edge:0x8b8073,accent:0xb29980}
 };
 // These strips are contiguous at their boundaries, below visible legacy ground, never collision geometry.
 function strips(id,realBeach=false){let s=styles[id];if(!s)throw Error('fase inválida');
  if(s.family==='orla')return [
   {x0:-80,x1:12.0,y:realBeach?-.56:-.22,kind:'land',nx:1,nz:1},
   {x0:12.0,x1:165,y:realBeach?-.57:-.44,kind:'sea',nx:1,nz:1}
  ];
  if(s.family==='vila')return [{x0:-65,x1:-48.8,y:-.13,kind:'land',nx:4,nz:8,slope:true},{x0:-48.8,x1:48.8,y:-.085,kind:'land',nx:1,nz:1},{x0:48.8,x1:65,y:-.13,kind:'land',nx:4,nz:8,slope:true}];
  return [{x0:-65,x1:65,y:-.085,kind:'land',nx:1,nz:1}];
 }
 function groundHeight(id,strip,x,z,communityHeight){return strip.slope?communityHeight(x,z)-.12:strip.y}
 function worldZ(index,z){return z-index*TILE}
 function tileZRange(index,travel){const center=16-index*TILE+travel;return [center-TILE/2,center+TILE/2]}
 function visibleFarRange(){return [-215,-118]}
 function shoulder(id,index){const s=styles[id];if(s.family==='orla')return [];
  // understated, narrow roadside surface inlays; all outside three playable lanes
  const p=[];for(let side of [-1,1])for(let j=0;j<4;j++){const h=Math.abs((Math.imul(index+19,15823)+j*113+side*7)%23)/23;const z=-13+j*8+h*1.6;
   p.push({x:side*(8.28+h*.20),z,y:.03,w:.32+h*.18,l:.70+h*.55,color:j%2?s.edge:s.accent})}return p}
 return Object.freeze({ROAD_HALF,CURB_INNER,CURB_OUTER,WALK_INNER,TILE,TRACK_HALF,IDs:Object.freeze(IDs),styles:Object.freeze(styles),strips,groundHeight,worldZ,tileZRange,visibleFarRange,shoulder})
});
