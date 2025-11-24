// backend/firebaseAdmin.js
import admin from "firebase-admin";
import { readFileSync } from "fs";
import path from "path";

const keyPath = path.join(process.cwd(), "serviceAccountKey.json"); // adjust if placed elsewhere
const serviceAccount = JSON.parse(readFileSync(keyPath, "utf8"));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

export const db = admin.firestore();
