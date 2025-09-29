import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
   apiKey: "AIzaSyAtYK5nFwm7uV0iKR93gKOgL7ePSs9Sek0",
  authDomain: "ecommerce-d3088.firebaseapp.com",
  projectId: "ecommerce-d3088",
  storageBucket: "ecommerce-d3088.firebasestorage.app",
  messagingSenderId: "1067474391023",
  appId: "1:1067474391023:web:cbf9c9cf095abbca15701a"
};

const app = initializeApp(firebaseConfig);

// Export Storage and Firestore
export const storage = getStorage(app);
export const db = getFirestore(app);

