import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API routes
  app.post("/api/verify-license", async (req, res) => {
    try {
      const { imageBase64 } = req.body;
      
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const systemPrompt = `You are a Ragnarok Systems security agent. Analyze this image of a driver's license. 
      1. Check validity and original document status. 
      2. Extract { "isValid": boolean, "licenseNumber": string, "firstName": string, "lastName": string, "reason": string }. 
      If suspicious or fake, set isValid to false and provide reason. Respond ONLY in JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            role: "user",
            parts: [
              { text: systemPrompt },
              { inlineData: { mimeType: "image/png", data: imageBase64 } }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
        }
      });

      const textResponse = response.text;
      let data = {};
      if (textResponse) {
        data = JSON.parse(textResponse);
      }
      res.json(data);
    } catch (error) {
      console.error("Verification error:", error);
      res.status(500).json({ error: "Verification failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
