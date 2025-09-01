import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBapobtT-HIDqAr-KWBsrsSp5EsoPYl_1E",
  authDomain: "dcp-tutorai.firebaseapp.com",
  projectId: "dcp-tutorai",
  storageBucket: "dcp-tutorai.firebasestorage.app",
  messagingSenderId: "568232639160",
  appId: "1:568232639160:web:63cb5116c9008c408ad24d",
  measurementId: ""
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
