import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,setPersistence,browserSessionPersistence,signInWithEmailAndPassword,sendPasswordResetEmail,onAuthStateChanged,signOut} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
const config={apiKey:'AIzaSyDH5WoE-RSAPEh4PXU8i9Ka9yDRJe9-j6c',authDomain:'cs-gappy.firebaseapp.com',projectId:'cs-gappy',appId:'1:262272766612:web:c0ec5bfa0ffdc74fec1a81'};
const $=id=>document.getElementById(id),form=$('login'),status=$('status'),submit=form.querySelector('button[type=submit]');
try{
 const auth=getAuth(initializeApp(config));auth.languageCode='pt-PT';await setPersistence(auth,browserSessionPersistence);
 onAuthStateChanged(auth,user=>{form.hidden=!!user;$('session').hidden=!user;status.textContent='';submit.disabled=false;$('reset').disabled=false;});
 form.addEventListener('submit',async e=>{e.preventDefault();submit.disabled=true;try{await signInWithEmailAndPassword(auth,$('email').value.trim(),$('password').value);}catch{status.textContent='Não foi possível iniciar sessão. Confirma os dados ou recupera a palavra-passe.';}finally{$('password').value='';submit.disabled=false;}});
 $('reset').addEventListener('click',async()=>{if(!$('email').reportValidity()||!$('email').value)return; $('reset').disabled=true;try{await sendPasswordResetEmail(auth,$('email').value.trim());}catch{}finally{status.textContent='Se existir uma conta elegível, receberás um email de recuperação.';$('reset').disabled=false;}});
 $('logout').addEventListener('click',async()=>{try{await signOut(auth);}catch{status.textContent='Não foi possível terminar sessão. Tenta novamente.';}});
}catch{status.textContent='Autenticação indisponível. Tenta novamente mais tarde.';}
