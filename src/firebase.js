import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// ▼▼▼ ここに、Firebaseコンソールでコピーした firebaseConfig の中身を貼り付けてください ▼▼▼
const firebaseConfig = {
  apiKey: "AIzaSyCQ06FtqbQXmbW4GVMODRDCr8pvHXgEzKs",
  authDomain: "toyama0801-221f6.firebaseapp.com",
  projectId: "toyama0801-221f6",
  storageBucket: "toyama0801-221f6.firebasestorage.app",
  messagingSenderId: "678897930090",
  appId: "1:678897930090:web:9d7ee8908a17b4ff39df13",
};
// ▲▲▲ ここまで ▲▲▲

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
