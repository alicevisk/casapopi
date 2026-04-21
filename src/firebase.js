import { initializeApp } from "firebase/app"
import { getFirestore } from "firebase/firestore"
import { getAuth } from "firebase/auth"


const firebaseConfig = {
  apiKey: "AIzaSyBeXJQ060qQilkwVyhkq4Rd0Mf4eaFyETg",
  authDomain: "casapopi.firebaseapp.com",
  projectId: "casapopi",
  storageBucket: "casapopi.firebasestorage.app",
  messagingSenderId: "650436327208",
  appId: "1:650436327208:web:89290fc2612e583133c21d"
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
export const auth = getAuth(app)