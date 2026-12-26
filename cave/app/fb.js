import {initializeApp} from 'https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js';
import {getFirestore,collection,doc,onSnapshot,query,where,orderBy,limit,writeBatch,increment} from 'https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js';
// 웹 앱용 공개 식별값. 접근 통제는 Firestore 규칙과 로그인으로 한다.
const app=initializeApp({apiKey:'AIzaSyA9Vim9_3GxTbGSZeRmUU7xMk7qkAve61k',authDomain:'cave-lounge.firebaseapp.com',projectId:'cave-lounge',storageBucket:'cave-lounge.firebasestorage.app',messagingSenderId:'714458384212',appId:'1:714458384212:web:1bd36e673f8cfa63e32ac1'});
const au=getAuth(app),db=getFirestore(app);
const conv=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v&&typeof v=='object'?('$inc' in v?increment(v.$inc):conv(v)):v]));
window.B={
  onAuth:cb=>onAuthStateChanged(au,u=>cb(u&&{uid:u.uid,email:u.email})),
  login:(e,p)=>signInWithEmailAndPassword(au,e,p),signup:(e,p)=>createUserWithEmailAndPassword(au,e,p),logout:()=>signOut(au),
  sub(path,cb,o={}){const err=e=>{console.error(path,e.code);o.err&&o.err(e)};
    if(path.split('/').length%2==0)return onSnapshot(doc(db,path),s=>cb(s.exists()?{id:s.id,...s.data()}:null),err);
    const q=[];if(o.w)q.push(where(...o.w));if(o.o)q.push(orderBy(...o.o));if(o.l)q.push(limit(o.l));
    return onSnapshot(query(collection(db,path),...q),s=>cb(s.docs.map(d=>({id:d.id,...d.data()}))),err)},
  batch(ops){const b=writeBatch(db);for(const[k,p,d]of ops){const r=doc(db,p);k=='set'?b.set(r,conv(d)):k=='merge'?b.set(r,conv(d),{merge:true}):k=='up'?b.update(r,conv(d)):b.delete(r)}return b.commit()}
};
window.start();
