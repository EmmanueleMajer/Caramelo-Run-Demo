import {PACKED_GLB} from './v32-packed-map.js';
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
export async function decodePackedGLB(buffer,metadata,{Decompress=globalThis.DecompressionStream,cryptoImpl=globalThis.crypto}={}){
 let bytes=buffer;const head=new Uint8Array(bytes,0,Math.min(4,bytes.byteLength));
 if(head[0]===0x1f&&head[1]===0x8b){if(!Decompress)throw new Error('gzip indisponível');bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new Decompress('gzip'))).arrayBuffer()}
 if(bytes.byteLength!==metadata.rawBytes||bytes.byteLength<12)throw new Error('tamanho GLB inesperado');const v=new DataView(bytes);if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==bytes.byteLength)throw new Error('GLB inválido');
 if(!cryptoImpl?.subtle)throw new Error('verificação de integridade indisponível');if(hex(await cryptoImpl.subtle.digest('SHA-256',bytes))!==metadata.sha256)throw new Error('SHA-256 diferente');return bytes;
}
export function installPackedGLB(loader,{baseURL=document.baseURI,fetchImpl=globalThis.fetch,decode=decodePackedGLB,onFallback=()=>{}}={}){
 const raw=loader.loadAsync.bind(loader),inFlight=new Map(),table=new Map(Object.entries(PACKED_GLB).map(([k,v])=>[new URL(k,baseURL).href,v]));
 loader.loadAsync=async function(url,onProgress){let key;try{key=new URL(url,baseURL).href}catch{return raw(url,onProgress)}const metadata=table.get(key);if(!metadata||!globalThis.DecompressionStream||!globalThis.crypto?.subtle||!loader.parseAsync)return raw(url,onProgress);
  try{let promise=inFlight.get(key);if(!promise){promise=(async()=>{const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),30000);try{const response=await fetchImpl(new URL(metadata.packed,baseURL).href,{signal:ctrl.signal,credentials:'same-origin'});if(!response.ok)throw new Error('HTTP '+response.status);return await decode(await response.arrayBuffer(),metadata)}finally{clearTimeout(timer)}})();inFlight.set(key,promise);promise.then(()=>inFlight.delete(key),()=>inFlight.delete(key))}
   const bytes=await promise;return await loader.parseAsync(bytes.slice(0),new URL('.',key).href);
  }catch(e){try{onFallback(url,e)}catch{}return raw(url,onProgress)}
 };return loader;
}
