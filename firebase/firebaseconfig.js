import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
const firebaseConfig = {
  apiKey: "AIzaSyA9fZPxkS0OtvaduMoOD6gyO0mXgVqSIhg",
  authDomain: "start-75d93.firebaseapp.com",
  projectId: "start-75d93",
  storageBucket: "start-75d93.firebasestorage.app",
  messagingSenderId: "850274188856",
  appId: "1:850274188856:web:ff13be404c796bf9f530cd"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
export { auth, db };