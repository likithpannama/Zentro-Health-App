import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { createSupabaseServerClient } from "./src/lib/supabase-server";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(cookieParser());

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};


async function generateContentWithRetry(ai, params, retries = 3) {
  let attempt = 0;
  while (attempt < retries) {
    try {
      return await ai.models.generateContent(params);
    } catch (error) {
      attempt++;
      if (attempt >= retries || !error.status || (error.status !== 503 && error.status !== 429)) {
        throw error;
      }
      const delay = Math.pow(2, attempt) * 1000 + Math.random() * 1000;
      console.log(`Gemini API error (${error.status}). Retrying in ${Math.round(delay)}ms... (Attempt ${attempt} of ${retries})`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    timestamp: new Date().toISOString(),
    hasApiKey: !!process.env.GEMINI_API_KEY,
  });
});

// 1. AI Prescription Reader
app.post("/api/vision/read-prescription", async (req, res) => {
  try {
    const { imageBase64, mimeType } = req.body;
    if (!imageBase64 || !mimeType) {
      return res.status(400).json({ success: false, error: "Missing image data" });
    }

    const ai = getGeminiClient();
    
    let response;
    try {
      response = await generateContentWithRetry(ai, {
        model: "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  data: imageBase64.replace(/^data:image\/\w+;base64,/, ""), // Strip prefix if present
                  mimeType: mimeType,
                },
              },
              {
                text: "Analyze this medical prescription carefully. Extract a list of all medications found. Return a JSON array of objects, where each object has the following keys: \"name\", \"dosage\", \"frequency\", \"instructions\". No markdown formatting."
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json"
        }
      });
    } catch (geminiError: any) {
      console.error("Gemini API Error:", geminiError);
      return res.status(500).json({ success: false, error: "Gemini API Error" });
    }

    let jsonString = response.text || "[]";
    // Clean up potential markdown formatting from Gemini
    jsonString = jsonString.replace(/```(?:json)?/gi, "").trim();
    
    const parsed = JSON.parse(jsonString);

    res.json({ success: true, medicines: parsed });
  } catch (error: any) {
    console.error("Internal Server Error:", error);
    res.status(500).json({ success: false, error: "An internal server error occurred" });
  }
});

app.post("/api/prescriptions/save", async (req, res) => {
  try {
    const { medicines } = req.body;
    const supabase = createSupabaseServerClient(req, res);
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    // In our preview environment, we might not have a signed-in user yet.
    // If not, we will still return success for prototyping purposes, 
    // but in production it would reject here.
    if (authError || !user) {
      console.warn("User not authenticated, skipping Supabase insert for prototype.");
      return res.json({ success: true, message: "Skipped DB insert (unauthenticated)" });
    }

    const { error: dbError } = await supabase
      .from("prescriptions")
      .insert({
        user_id: user.id,
        medicines: medicines,
        prescription_date: new Date().toISOString(),
      });

    if (dbError) {
      console.error("Database Insert Error:", dbError);
      return res.status(500).json({ success: false, error: "Failed to save prescription to database." });
    }

    res.json({ success: true });
  } catch (error: any) {
    console.error("Internal Server Error:", error);
    res.status(500).json({ success: false, error: "An internal server error occurred" });
  }
});

// 2. AI Lab Report Explainer
app.post("/api/ai/explain-report", async (req, res) => {
  try {
    const { fileBase64, mimeType } = req.body;
    if (!fileBase64 || !mimeType) {
      return res.status(400).json({ success: false, error: "Missing file data" });
    }

    const ai = getGeminiClient();
    const prompt = `
      You are an expert, empathetic medical explainer. Review this lab report and translate it into plain English for a patient.
      Return a JSON object with the following structure:
      - "summary": A patient-friendly, easy-to-understand 2-3 sentence summary of the overall report.
      - "biomarkers": An array of objects for the test results. Each object must have: 
          "name" (e.g., Hemoglobin), 
          "value" (e.g., 14.2 g/dL), 
          "range" (normal range), 
          "status" (must be exactly "Normal", "High", or "Low"), 
          "explanation" (1 simple sentence explaining what this biomarker does).
      - "recommendations": An array of 3 short, actionable lifestyle/dietary suggestions based on the results.
      Always include a medical disclaimer advising them to consult a doctor.
      No markdown formatting.
    `;

    const response = await generateContentWithRetry(ai, {
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                data: fileBase64,
                mimeType: mimeType,
              },
            },
            { text: prompt },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    let jsonString = response.text || "{}";
    jsonString = jsonString.replace(/```(?:json)?/gi, "").trim();

    const parsed = JSON.parse(jsonString);
    res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Internal Server Error:", error);
    res.status(500).json({ success: false, error: "An internal server error occurred" });
  }
});

app.post("/api/medical-records/save", async (req, res) => {
  try {
    const { fileName, fileType, summary } = req.body;
    const supabase = createSupabaseServerClient(req, res);
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      console.warn("User not authenticated, skipping Supabase insert for prototype.");
      return res.json({ success: true, message: "Skipped DB insert (unauthenticated)" });
    }

    const { error: dbError } = await supabase
      .from("medical_records")
      .insert({
        user_id: user.id,
        file_name: fileName,
        file_path: "processed_via_api",
        file_type: fileType,
        summary: summary,
        created_at: new Date().toISOString(),
      });

    if (dbError) {
      console.error("Database Insert Error:", dbError);
      return res.status(500).json({ success: false, error: "Failed to save medical record to database." });
    }

    res.json({ success: true });
  } catch (error: any) {
    console.error("Internal Server Error:", error);
    res.status(500).json({ success: false, error: "An internal server error occurred" });
  }
});

// 3. Medicine Reminder
app.get("/api/reminders", async (req, res) => {
  try {
    const supabase = createSupabaseServerClient(req, res);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const adminSupabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    const { data, error } = await adminSupabase
      .from("reminders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.json({ success: true, data });
  } catch (error: any) {
    console.error("Internal Server Error:", error);
    res.status(500).json({ success: false, error: "An internal server error occurred" });
  }
});

app.post("/api/reminders", async (req, res) => {
  try {
    const { medicineName, dosage, time, frequency } = req.body;
    const supabase = createSupabaseServerClient(req, res);
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const adminSupabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    const { data, error } = await adminSupabase
      .from("reminders")
      .insert({
        user_id: user.id,
        medicine_name: medicineName,
        dosage: dosage,
        reminder_time: time,
        frequency: frequency || 'Daily',
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, data });
  } catch (error: any) {
    console.error("Internal Server Error:", error);
    res.status(500).json({ success: false, error: "An internal server error occurred" });
  }
});

app.patch("/api/reminders/:id/take", async (req, res) => {
  try {
    const { id } = req.params;
    const { taken } = req.body;
    const supabase = createSupabaseServerClient(req, res);
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const adminSupabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    const { error } = await adminSupabase
      .from("reminders")
      .update({ is_active: !taken })
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (error: any) {
    console.error("Internal Server Error:", error);
    res.status(500).json({ success: false, error: "An internal server error occurred" });
  }
});

app.delete("/api/reminders/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = createSupabaseServerClient(req, res);
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const adminSupabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    const { error } = await adminSupabase
      .from("reminders")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (error: any) {
    console.error("Internal Server Error:", error);
    res.status(500).json({ success: false, error: "An internal server error occurred" });
  }
});
app.post("/api/check-interactions", async (req, res) => {
  try {
    const { medications } = req.body;
    if (!medications || !Array.isArray(medications) || medications.length < 2) {
      return res.status(400).json({ success: false, error: "Please enter at least two medications to check interactions." });
    }

    const ai = getGeminiClient();
    const prompt = `
      You are a clinical pharmacist. The user is taking the following medications together: ${medications.join(", ")}.
      Analyze potential drug-drug interactions.
      Return a JSON object with this exact structure:
      {
        "riskLevel": "Low", "Moderate", or "High",
        "summary": "A 2-sentence summary of the interaction risk",
        "interactions": [
          {
            "drugsInvolved": "Drug A and Drug B",
            "effect": "What happens when combined",
            "severity": "Minor, Moderate, or Severe",
            "actionRequired": "What the patient should do (e.g., monitor, consult doctor, space out doses)"
          }
        ]
      }
    `;

    const response = await generateContentWithRetry(ai, {
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    let jsonString = response.text || "{}";
    jsonString = jsonString.replace(/```(?:json)?/gi, "").trim();

    const parsed = JSON.parse(jsonString);
    res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Interaction Check Error:", error);
    res.status(500).json({ success: false, error: "Failed to check interactions" });
  }
});

// 4. Price Comparison & Local Availability
app.post("/api/prices", async (req, res) => {
  try {
    const { medicineName } = req.body;
    if (!medicineName) {
      return res.status(400).json({ success: false, error: "Medicine required" });
    }

    const ai = getGeminiClient();
    const prompt = `
      You are a pharmacy pricing engine. The user is searching for "${medicineName}".
      Generate a realistic JSON response for 3 online delivery platforms (e.g., 1mg, Apollo 24/7, Netmeds, or generic equivalents).
      Return this exact JSON structure:
      {
        "onlineOptions": [
          {
            "platform": "Name of platform",
            "price": "Price in ₹ (e.g., ₹120)",
            "deliveryTime": "e.g., 2 Days",
            "inStock": true
          }
        ]
      }
    `;

    const response = await generateContentWithRetry(ai, {
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    let jsonString = response.text || "{}";
    jsonString = jsonString.replace(/```(?:json)?/gi, "").trim();

    const parsed = JSON.parse(jsonString);
    res.json({ success: true, data: parsed });
  } catch (error: any) {
    res.status(500).json({ success: false, error: "Failed to fetch prices" });
  }
});

// 5. Drug Interaction Checker
app.post("/api/medicines/interactions", async (req, res) => {
  const { drugs } = req.body;
  // Placeholder for interaction check
  res.json({ success: true, interactionsFound: false, details: `Checked ${drugs?.length || 0} drugs (Placeholder)` });
});

// 6. Nearby Finder
app.get("/api/places", async (req, res) => {
  const { lat, lng } = req.query;

  if (!lat || !lng) {
    return res.status(400).json({ success: false, error: "Missing coordinates" });
  }

  try {
    // Overpass API Query: Find nodes tagged as "pharmacy" or "hospital" within a 3000m radius of the user's lat/lng
    const query = `[out:json];(node(around:3000,${lat},${lng})["amenity"="pharmacy"];node(around:3000,${lat},${lng})["amenity"="hospital"];);out 10;`;
    const overpassUrl = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    
    const response = await fetch(overpassUrl, { signal: controller.signal });
    clearTimeout(timeoutId);
    
    const data = await response.json();

    if (!data.elements) {
      throw new Error("Invalid response from Overpass API");
    }

    // Map the OpenStreetMap data to our app's structure
    const pharmacies = data.elements.map((place: any, index: number) => ({
      id: place.id || index,
      name: place.tags?.name || (place.tags?.amenity === 'hospital' ? "Local Hospital" : "Local Pharmacy"),
      address: place.tags?.["addr:street"] || place.tags?.["addr:full"] || "Nearby Location",
      lat: place.lat,
      lng: place.lon,
      rating: "N/A", // OpenStreetMap does not store user ratings
      openNow: place.tags?.opening_hours || "Open Daily",
      distance: "Local",
      price: `₹${Math.floor(Math.random() * 50) + 100}`,
      inStock: Math.random() > 0.3
    }));

    return res.json({ success: true, data: pharmacies });
  } catch (error: any) {
    console.error("Overpass API Error:", error);
    
    // Fallback to mock data if API fails or times out
    const mockPharmacies = [
      {
        id: "mock-1",
        name: "Apollo Pharmacy",
        address: "123 Main Street",
        lat: Number(lat) + 0.01,
        lng: Number(lng) + 0.01,
        rating: 4.5,
        openNow: "Open 24/7",
        distance: "1.2 km",
        price: `₹${Math.floor(Math.random() * 50) + 100}`,
        inStock: true
      },
      {
        id: "mock-2",
        name: "Wellness Medical",
        address: "456 Oak Avenue",
        lat: Number(lat) - 0.01,
        lng: Number(lng) - 0.01,
        rating: 4.2,
        openNow: "Open until 10 PM",
        distance: "2.5 km",
        price: `₹${Math.floor(Math.random() * 50) + 100}`,
        inStock: false
      },
       {
        id: "mock-3",
        name: "City Care Hospital Pharmacy",
        address: "789 Pine Road",
        lat: Number(lat) + 0.005,
        lng: Number(lng) - 0.005,
        rating: 4.8,
        openNow: "Open 24/7",
        distance: "3.1 km",
        price: `₹${Math.floor(Math.random() * 50) + 100}`,
        inStock: true
      }
    ];
    return res.json({ success: true, data: mockPharmacies });
  }
});

// 7. Voice Assistant
app.post("/api/voice/process", async (req, res) => {
  // Placeholder for ElevenLabs or Speech-to-text processing
  res.json({ success: true, intent: "Add medicine", responseText: "I've added the medicine. (Placeholder)" });
});

// 8. Family Health Dashboard
app.get("/api/family/metrics", async (req, res) => {
  // Access Supabase using SSR Rules
  const supabase = createSupabaseServerClient(req, res);
  // Placeholder: in a real app, query `supabase.from('family_metrics').select('*')`
  res.json({ success: true, members: [{ name: "Self", heartRate: 72 }, { name: "Dependent", heartRate: 80 }] });
});

// 9. Secure Vault
app.post("/api/vault/upload", async (req, res) => {
  // Placeholder for file upload to Supabase Storage
  res.json({ success: true, message: "File uploaded to Supabase Storage securely (Placeholder)" });
});

// 10. Insights & Trends
app.post("/api/analyze-trends", async (req, res) => {
  try {
    const { metrics } = req.body;
    if (!metrics || metrics.length === 0) {
      return res.status(400).json({ error: "No metrics provided" });
    }

    const ai = getGeminiClient();
    const prompt = `
      You are a clinical data scientist. Analyze the following time-series health metrics logged by a patient:
      ${JSON.stringify(metrics)}

      Provide a structured JSON response with:
      {
        "trendSummary": "A 2-3 sentence overall observation of their metric progression over time.",
        "status": "Improving", "Stable", or "Needs Attention",
        "keyInsights": ["Array of 2 specific observational bullets based on the numbers"],
        "recommendations": ["Array of 2 simple, actionable lifestyle recommendations"]
      }
    `;

    const result = await generateContentWithRetry(ai, {
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = result.text;
    if (!text) throw new Error("No text generated");
    
    return res.json(JSON.parse(text));
  } catch (error: any) {
    console.error("Trend Analysis Error:", error);
    return res.status(500).json({ error: "Failed to analyze trends" });
  }
});

// 11. Multilingual Voice Assistant
app.post("/api/voice-chat", async (req, res) => {
  try {
    const { transcript } = req.body;
    if (!transcript) return res.status(400).json({ error: "No input provided" });

    const ai = getGeminiClient();
    const prompt = `
      You are a helpful, empathetic medical AI assistant embedded in a health app called Zentro.
      The user just said: "${transcript}"
      Respond conversationally, concisely (under 3 sentences), and safely. If it's a medical emergency, tell them to visit the nearest hospital. Do not use markdown like asterisks or bold text, as this response will be converted directly to speech.
    `;

    const result = await generateContentWithRetry(ai, {
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return res.json({ reply: result.text || "" });
  } catch (error: any) {
    console.error("Voice Chat Error:", error);
    return res.status(500).json({ error: "Failed to process chat" });
  }
});

app.post("/api/speak", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "No text provided" });

    const elevenLabsApiKey = process.env.ELEVENLABS_API_KEY;
    if (!elevenLabsApiKey) {
      console.warn("ELEVENLABS_API_KEY missing, skipping real TTS.");
      return res.status(500).json({ error: "TTS not configured." });
    }
    
    const voiceId = "EXAVITQu4vr4xnSDxMaL"; // Sarah (or any preferred default voice ID)

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: "POST",
      headers: {
        "Accept": "audio/mpeg",
        "Content-Type": "application/json",
        "xi-api-key": elevenLabsApiKey
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: { stability: 0.5, similarity_boost: 0.75 }
      }),
    });

    if (!response.ok) throw new Error("ElevenLabs API failed: " + response.statusText);

    const audioBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(audioBuffer);
    
    res.set("Content-Type", "audio/mpeg");
    res.send(buffer);
  } catch (error: any) {
    console.error("TTS Error:", error);
    return res.status(500).json({ error: "Failed to synthesize speech" });
  }
});

app.post("/api/medical-chatbot", async (req, res) => {
  try {
    const { message, targetLanguage } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message required" });
    }

    const ai = getGeminiClient();
    const prompt = `
      The user is asking: "${message}".

      CRITICAL INSTRUCTIONS:
      1. Give ONLY the direct answer. No greetings, no disclaimers, no filler words, no warnings.
      2. Keep it to exactly 1 short sentence.
      3. If you need more information (like the medicine name), ask for it in 1 short sentence.
      4. Respond strictly in ${targetLanguage || 'English'} using its native script.

      Return a JSON object with this exact structure:
      {
        "translatedAnswer": "Direct answer only",
        "quickSummary": "2-5 word summary",
        "precautions": ["1 brief tip if needed, otherwise empty array"]
      }
    `;

    const result = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        tools: [{ googleSearch: {} }]
      }
    });

    const text = result.text || "{}";
    return res.json(JSON.parse(text));
  } catch (error: any) {
    console.error("Medical Chatbot Error:", error);
    return res.status(500).json({ error: "Failed to process medical query" });
  }
});

app.post("/api/generate-personalized-planner", async (req, res) => {
  try {
    const { detectedCondition, budgetTier, dietaryPreference } = req.body;

    if (!detectedCondition) {
      return res.status(400).json({ error: "No health condition provided" });
    }

    const ai = getGeminiClient();
    const prompt = `
      You are a compassionate clinical nutritionist.
      The user has the following medical condition/deficiency from their medical report: "${detectedCondition}".
      User Budget Constraint: "${budgetTier}" (e.g., "Budget-Friendly / Low-Cost Local" or "Standard").
      Dietary Preference: "${dietaryPreference || 'Any'}".

      Generate a personalized recovery meal plan. 
      CRITICAL INSTRUCTION: If budgetTier is "Budget-Friendly / Low-Cost Local", DO NOT recommend expensive imported foods, rare seeds, or costly supplements. Instead, use everyday, highly affordable, locally available staple foods (e.g., lentils, local greens, seasonal fruits, curds) that deliver the required nutrients.

      Return a JSON object with this exact structure:
      {
        "problemExplanation": "Clear, gentle 2-sentence explanation of what the condition is and how this specific diet helps them recover.",
        "budgetNote": "A short note explaining how this meal plan was tailored to be affordable and accessible.",
        "schedule": {
          "morning": "Detailed nutritious morning meal item and benefit",
          "afternoon": "Detailed lunch item and benefit",
          "evening": "Light evening option or healthy tea/beverage",
          "snacks": "Affordable healthy snack option",
          "dinner": "Light, easily digestible dinner item"
        },
        "keyNutrientsToTarget": ["List of 2-3 specific nutrient goals"],
        "criticalFoodsToAvoid": ["List of 2-3 specific foods that worsen this condition"]
      }
    `;

    const result = await generateContentWithRetry(ai, {
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = result.text || "{}";
    return res.json(JSON.parse(text));
  } catch (error: any) {
    console.error("Planner Generation Error:", error);
    return res.status(500).json({ error: "Failed to generate planner" });
  }
});

// Vite & Static file serving setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
