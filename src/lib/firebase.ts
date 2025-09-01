import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  "projectId": "dcp-tutorai",
  "appId": "1:568232639160:web:63cb5116c9008c408ad24d",
  "storageBucket": "dcp-tutorai.firebasestorage.app",
  "apiKey": "AIzaSyBapobtT-HIDqAr-KWBsrsSp5EsoPYl_1E",
  "authDomain": "dcp-tutorai.firebaseapp.com",
  "messagingSenderId": "568232639160",
  "measurementId": "G-5Y3B09N5P1"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
