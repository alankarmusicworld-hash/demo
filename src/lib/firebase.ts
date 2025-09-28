// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getMessaging } from "firebase/messaging";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  "projectId": "bibliotech-pro-l68ji",
  "appId": "1:639691101810:web:9734a1d0778dec536494eb",
  "storageBucket": "bibliotech-pro-l68ji.firebasestorage.app",
  "apiKey": "AIzaSyCdO0j-PpmhKX5MXU_jcpeBLdaKhMnRqMQ",
  "authDomain": "bibliotech-pro-l68ji.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "639691101810"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
const db = getFirestore(app);

// Initialize Firebase Cloud Messaging and get a reference to the service
const messaging = (typeof window !== 'undefined') ? getMessaging(app) : null;


export { db, messaging, app };
