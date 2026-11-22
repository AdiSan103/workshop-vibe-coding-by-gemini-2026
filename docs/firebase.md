npm install firebase

Then, initialize Firebase and begin using the SDKs for the products you'd like to use.

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
apiKey: "AIzaSyAU2tkeHgztKpZe5udi9cm-72EHzBYJZ-w",
authDomain: "showcase-workshop-idc-2026.firebaseapp.com",
projectId: "showcase-workshop-idc-2026",
storageBucket: "showcase-workshop-idc-2026.firebasestorage.app",
messagingSenderId: "423891802294",
appId: "1:423891802294:web:b419ea1ddc8ba92a032e17",
measurementId: "G-C4ZL5STFF4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
