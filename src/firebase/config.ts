import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyBWoi-YpFYbXR4gl7PD7l6v53XETj6nNHo",
  authDomain: "email-aloud.firebaseapp.com",
  projectId: "email-aloud",
  storageBucket: "email-aloud.firebasestorage.app",
  messagingSenderId: "700782941587",
  appId: "1:700782941587:web:a4c795b2a6b38556d58466"
};

const app = initializeApp(firebaseConfig);

export { app };
