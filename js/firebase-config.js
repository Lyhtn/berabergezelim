// js/firebase-config.js — Denizli'yi Geziyoruz Firebase Modular Web SDK v11 yapılandırması
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

export const firebaseConfig = {
  apiKey: "AIzaSyCLIxp-Ylgd_xbfWriDKB4MjFLlS9xJlOc",
  authDomain: "denizliyi-geziyoruz.firebaseapp.com",
  projectId: "denizliyi-geziyoruz",
  storageBucket: "denizliyi-geziyoruz.firebasestorage.app",
  messagingSenderId: "112940496511",
  appId: "1:112940496511:web:734db19bc965952656f14a"
};

export const ADMIN_EMAIL = "bugraakbugra@hotmail.com";

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
