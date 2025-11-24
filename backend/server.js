import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import admin from "firebase-admin";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { readFileSync } from "fs";
import path from "path";

dotenv.config();

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// ========= FIREBASE INIT =========
const serviceAccountPath = path.resolve("./config/serviceAccountKey.json");
const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, "utf8"));

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

// ========= GEMINI INIT =========
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ========= API ROUTE (Modified) =========
app.post("/api/message", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message required" });
    }

    const normalizedQuery = message.trim().toLowerCase();

    // ---- STEP 1: Check Database First ----
    const querySnapshot = await db
      .collection("chatResponses")
      .where("query", "==", normalizedQuery)
      .limit(1)
      .get();

    if (!querySnapshot.empty) {
      const savedData = querySnapshot.docs[0].data();
      return res.json({
        reply: savedData.reply,
        source: "database",
      });
    }

    // ---- STEP 2: Not Found → Call Gemini ----
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const result = await model.generateContent(message);
    const reply = result.response.text();

    // ---- STEP 3: Save Response to DB ----
    await db.collection("chatResponses").add({
      query: normalizedQuery,
      reply,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // ---- STEP 4: Return Response ----
    res.json({
      reply,
      source: "gemini",
    });
  } catch (err) {
    console.error("❌ Error:", err);
    return res.status(500).json({ error: err.message });
  }
});

// Extras
app.get("/", (req, res) => res.send("🔥 AI Server Running with Hybrid Mode!"));

app.listen(process.env.PORT, () =>
  console.log(`🚀 Server Live: http://localhost:${process.env.PORT}`)
);
