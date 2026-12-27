// Optional cloud feature for the authorized stable demo address only.
// No credentials, account identifiers or tokens are manually persisted by the game.
import {validateBackup} from './v32-player-profiles.js';
export const FIREBASE_VERSION='13.5.1';
export const PUBLIC_FIREBASE_CONFIG=Object.freeze({
 apiKey:'AIzaSyDJp_oyjEX_vC0V8ms4WvtgNCEQ7TEYsik',
 authDomain:'caramelo-run-f7c6c.firebaseapp.com',
 projectId:'caramelo-run-f7c6c',
 messagingSenderId:'150323956057',
 appId:'1:150323956057:web:1e176fe880e5c73261e448'
});
export const cloudAllowed=(location)=>location?.protocol==='https:'&&location.hostname==='emmanuelemajer.github.io'&&/^\/Caramelo-Run-Demo\/premium-v23b\/(index\.html)?$/.test(location.pathname);
export const MAX_REVISION=1000000000;
export function prepareCheckpoint(backupText,expectedRevision){
 if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0||expectedRevision>=MAX_REVISION)throw Error('Revisao invalida.');
 const clean=validateBackup(backupText),payload=JSON.stringify({format:'CarameloRunPlayerBackup',version:1,name:'Jogador',data:clean.data});
 if(new TextEncoder().encode(payload).length>65536)throw Error('Checkpoint demasiado grande.');
 return Object.freeze({schema:1,revision:expectedRevision+1,payload});
}
export function checkRevision(current,expected){const actual=current===null?0:current?.revision;if(!Number.isSafeInteger(actual)||actual<0||actual>MAX_REVISION||actual!==expected)throw Object.assign(Error('Conflito: o progresso mudou em outro dispositivo; nao foi sobrescrito.'),{code:'caramelo/conflict'});return actual;}
export function decodeCloudCheckpoint(snapshot){if(!snapshot||snapshot.schema!==1||!Number.isSafeInteger(snapshot.revision)||snapshot.revision<1||snapshot.revision>MAX_REVISION)throw Error('Checkpoint invalido.');return {revision:snapshot.revision,payload:snapshot.payload,backup:validateBackup(snapshot.payload)};}
export function createGoogleCheckpointClient({appSdk,authSdk,dbSdk,config,allowExternalSignIn=false,onAccountChange=()=>{}}){
 if(!allowExternalSignIn||!config?.projectId||!config?.authDomain||!config?.apiKey||!config?.appId)throw Error('Login Google ainda indisponivel.');
 const app=appSdk.initializeApp(config,'caramelo-checkpoints');
 const auth=authSdk.initializeAuth(app,{persistence:authSdk.inMemoryPersistence,popupRedirectResolver:authSdk.browserPopupRedirectResolver});
 const db=dbSdk.getFirestore(app),provider=new authSdk.GoogleAuthProvider();
 let epoch=0,lastUID=null,closed=false;
 // Keep UID private in this closure. UI receives only an opaque, in-memory session epoch.
 function observeUser(user,force=false){const uid=user?.uid||null;if(force||uid!==lastUID){lastUID=uid;epoch++;onAccountChange({signedIn:!!uid,epoch});}}
 const stop=authSdk.onAuthStateChanged(auth,user=>observeUser(user));
 function googleUser(){const user=auth.currentUser;observeUser(user);if(closed||!user?.uid||user.isAnonymous||!user.providerData.some(p=>p.providerId==='google.com'))throw Error('Entre com sua conta Google.');return user;}
 function sessionEpoch(){googleUser();return epoch;}
 function binding(){const uid=googleUser().uid;return {uid,epoch,ref:dbSdk.doc(db,'carameloPlayers',uid,'checkpoint','current')};}
 function assertBinding(b){if(closed||epoch!==b.epoch||googleUser().uid!==b.uid)throw Object.assign(Error('A conta mudou. Nenhum dado deve ser utilizado.'),{code:'caramelo/session-change'});}
 const read=async()=>{const b=binding(),snap=await dbSdk.getDocFromServer(b.ref);assertBinding(b);return snap.exists()?decodeCloudCheckpoint(snap.data()):null;};
 return Object.freeze({
  ready:()=>auth.authStateReady?auth.authStateReady():Promise.resolve(),
  async signIn(){if(closed)throw Error('Sessao encerrada.');const r=await authSdk.signInWithPopup(auth,provider),u=googleUser();if(r.user.uid!==u.uid)throw Error('Conta mudou.');observeUser(u,true);return {displayName:u.displayName||'Jogador',sessionEpoch:epoch};},
  async signOut(){observeUser(null,true);await authSdk.signOut(auth);},
  sessionEpoch,
  read,
  async save(backupText,expectedRevision){
    const record=prepareCheckpoint(backupText,expectedRevision),b=binding();
    try{await dbSdk.runTransaction(db,async txn=>{assertBinding(b);const snapshot=await txn.get(b.ref);assertBinding(b);checkRevision(snapshot.exists()?snapshot.data():null,expectedRevision);txn.set(b.ref,{...record,updatedAt:dbSdk.serverTimestamp()});});assertBinding(b);return record.revision;}
    catch(e){
      if(['permission-denied','aborted','caramelo/conflict'].includes(e?.code)){try{assertBinding(b);const current=await read();if((current?.revision||0)!==expectedRevision)throw Object.assign(Error('Conflito: outro aparelho salvou progresso. Nada foi sobrescrito.'),{code:'caramelo/conflict',current});}catch(re){if(re?.code==='caramelo/conflict')throw re;}}
      throw e;
    }
  },
  dispose(){closed=true;stop();epoch++;}
 });
}
let loadPromise;
export function loadGoogleCheckpointClient({onAccountChange}={}){
 if(!cloudAllowed(globalThis.location))return Promise.reject(Error('Google indisponivel neste endereco.'));
 if(!loadPromise){const base='https://www.gstatic.com/firebasejs/'+FIREBASE_VERSION+'/';loadPromise=(async()=>{
  const [appSdk,authSdk,dbSdk]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
  const c=createGoogleCheckpointClient({appSdk,authSdk,dbSdk,config:PUBLIC_FIREBASE_CONFIG,allowExternalSignIn:true,onAccountChange});await c.ready();return c;
 })().catch(e=>{loadPromise=undefined;throw e;});}
 return loadPromise;
}
