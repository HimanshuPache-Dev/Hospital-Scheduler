// src/firebase/config.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// 🔴 PASTE YOUR ACTUAL FIREBASE CONFIG HERE (from Step 2)
const firebaseConfig = {
  apiKey: "AIzaSyATaxck5tx8R4dTHrb0kGFFjDaQXnuNrgM",
  authDomain: "innovatex-hospital.firebaseapp.com",
  projectId: "innovatex-hospital",
  storageBucket: "innovatex-hospital.firebasestorage.app",
  messagingSenderId: "370124649786",
  appId: "1:370124649786:web:6add03f5fe784b24750c03"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

console.log("🔥 Firebase initialized successfully!");