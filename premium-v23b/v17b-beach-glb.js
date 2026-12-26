import * as THREE from 'three';
export const BEACH_CONTRACT=Object.freeze({chunkLength:32,laneProtected:5.4,floorY:0,maxTriangles:140000,maxMeshBatches:24,freeHeight:6.8});
/** Validate supplied static E3 chunk; no protected-track objects or fake proxy substitution. */
export function validateBeachChunk(scene,limits=BEACH_CONTRACT){
 if(!scene)return{ok:false,reason:'GLB ausente'};
 scene.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(scene,true),size=box.getSize(new THREE.Vector3()),meshes=[];let triangles=0;
 scene.traverse(o=>{if(o.isMesh){meshes.push(o);const geo=o.geometry,c=geo.index?.count||geo.attributes.position.count;triangles+=c/3*(o.isInstancedMesh?o.count:1)}});
 if(!meshes.length||!Number.isFinite(size.x+size.y+size.z))return{ok:false,reason:'geometria ausente ou inválida'};
 if(box.min.z> -15.75||box.max.z<15.75||box.min.z< -16.35||box.max.z>16.35||box.min.x> -5.15||box.max.x<5.15)return{ok:false,reason:'chunk desalinhado',bounds:{min:box.min.toArray(),max:box.max.toArray()},triangles,meshes:meshes.length};
 if(triangles>limits.maxTriangles||meshes.length>limits.maxMeshBatches)return{ok:false,reason:'orçamento excedido',triangles,meshes:meshes.length};
 const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0),samples=[];
 for(const x of [-4.95,-3.30,-1.65,0,1.65,3.30,4.95])for(const z of [-15,-8,0,8,15]){ray.set(new THREE.Vector3(x,limits.freeHeight-.02,z),down);const hit=ray.intersectObjects(meshes,false)[0];if(!hit||hit.point.y<-.10||hit.point.y>.08)return{ok:false,reason:'piso ou obstáculo na faixa',sample:[x,z,hit?.point.y??null],triangles,meshes:meshes.length};samples.push([x,z,hit.point.y])}
 return{ok:true,triangles,meshes:meshes.length,bounds:{min:box.min.toArray(),max:box.max.toArray()},samples};
}
export function makeRealBeachTile(source,fallback){
 if(!source)return fallback();
 const tile=new THREE.Group(),model=source.clone(true);model.name='E3 real Blender export';model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});tile.add(model);tile.userData.actualBlenderBeach=true;tile.userData.collision=false;return tile;
}
