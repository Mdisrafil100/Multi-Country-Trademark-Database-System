import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory dynamic database initialized with some high-tech initial entries
let trademarkDatabase = [
  {
    id: "db-01",
    brandName: "AegisCore",
    country: "United States",
    countryCode: "US",
    filingClass: "Class 9",
    className: "Scientific & Cryptographic Hardware",
    applicantName: "Aegis Cybernetics Corp",
    registrationNumber: "TM-US-2026-X839D",
    securityHash: "5ea6fbb2e805562dcc6398b1eeb36be9f2eeec8410714ea8f5a6b0dc12b694b8",
    status: "Active",
    dateFiled: "2026-01-15",
    dateApproved: "2026-03-22",
    digitalSignature: "SIG-AES-256:71aefb991cd4a0e",
    riskScore: 12,
    description: "Scope encompasses global hardware decryption shields, decentralized network credentials, and physical infrastructure firewalls protecting corporate registers.",
    recommendedAction: "Registry compliance validated across all 28 secure zone node checkpoints. No action required."
  },
  {
    id: "db-02",
    brandName: "NeoSync",
    country: "Japan",
    countryCode: "JP",
    filingClass: "Class 42",
    className: "SaaS & Neural Telemetry Protocols",
    applicantName: "NeoTek Neural Systems",
    registrationNumber: "TM-JP-2025-N551K",
    securityHash: "9fb8821cde0e356cf8af11b698abdbd652f440ea3186214ba8250c609fa88c1c",
    status: "Protected",
    dateFiled: "2025-11-02",
    dateApproved: "2026-02-10",
    digitalSignature: "SIG-JP-512:3bbde9910affcde",
    riskScore: 8,
    description: "Protection covers cloud-synchronized decentralized neural databases, real-time secure multi-user messaging relays, and digital authorization handshakes.",
    recommendedAction: "Secured under Japanese Neural Registry Authority. Continuous server scans active."
  },
  {
    id: "db-03",
    brandName: "CipherX",
    country: "Germany",
    countryCode: "DE",
    filingClass: "Class 38",
    className: "Telecommunications & Secure Encryption Channels",
    applicantName: "Cipher Encryption Labs GmbH",
    registrationNumber: "TM-DE-2026-C440Z",
    securityHash: "22ab0ffcde8d578eeefb2cc09db01bcf5a2de2cf901ebde334ba61bdafa9012a",
    status: "Active",
    dateFiled: "2026-02-20",
    dateApproved: "2026-05-18",
    digitalSignature: "SIG-EU-SHA3:210ffee2ca3dec8",
    riskScore: 15,
    description: "Scope includes high-speed peer-to-peer point-to-point encrypted telecommunication signals, packet routing protocols, and spectral wave security protections.",
    recommendedAction: "Dual-layer cryptographic binding complete. Status healthy. Multi-country database mirrors verified."
  }
];

// Security scanning event log
let securityScans = [
  { timestamp: new Date().toISOString(), event: "System Startup: Cryptographic Registry Engine Initialized", level: "info" },
  { timestamp: new Date(Date.now() - 3600000).toISOString(), event: "Automated scan of US Database: 28,491 records validated", level: "success" },
  { timestamp: new Date(Date.now() - 7200000).toISOString(), event: "Intrusion Prevention Active: Rate limiting checked for port 3000", level: "info" },
];

// Lazy initialisation helper for Gemini API
let aiClientInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClientInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClientInstance = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });
    }
  }
  return aiClientInstance;
}

// 1. API: Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    dbConnection: "secure_local_array_active",
    uptime: process.uptime(),
    encryptionType: "AES-GCM-256",
    geminiInitialized: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY",
    timestamp: new Date().toISOString()
  });
});

// 2. API: Get Trademark Database
app.get("/api/database", (req, res) => {
  res.json(trademarkDatabase);
});

// 3. API: Get Activity/Security Logs
app.get("/api/security/logs", (req, res) => {
  res.json(securityScans);
});

// 4. API: Secure Dynamic Trademark Generation (Uses Google GenAI if available)
app.post("/api/generate-trademark", async (req, res) => {
  const { brandName, country, countryCode, filingClass, applicantName, industry } = req.body;

  if (!brandName || !country || !filingClass || !applicantName) {
    return res.status(400).json({ error: "Missing required core parameters (brandName, country, filingClass, applicantName)" });
  }

  // Record generation event in security logs
  securityScans.unshift({
    timestamp: new Date().toISOString(),
    event: `Certificate Request generated for "${brandName}" inside target network [${countryCode || country}]`,
    level: "info"
  });

  const aiClient = getGeminiClient();

  if (aiClient) {
    try {
      const prompt = `You are an automated premium intellectual property database agent and forensic attorney tool.
Generate a structured, authentic-looking trademark classification profile for:
- Brand Name: ${brandName}
- Target Country: ${country} (${countryCode || "Global"})
- Applied Class: ${filingClass}
- Applicant Entities: ${applicantName}
- Core Scope/Keywords: ${industry || "Technology / Software SaaS / Cyber Security"}

Generate an advanced enterprise-style output. It is crucial that the response is strictly structured parsing JSON with these EXACT properties:
- registrationNumber: string (futuristic registration ID, e.g., TM-${countryCode || 'GC'}-2026-[A-Z0-9]{5})
- securityHash: string (SHA-256 looking hash for verification, 64 hex characters)
- className: string (detailed legal/technical description of ${filingClass}, e.g. "Scientific, Cybernetic, and Digital Defense Systems")
- description: string (a precise, robust 3-sentence legal and technological outline defining the protection scope and system limitations under sovereign code laws)
- status: string ("Active", "Protected", or "Verified")
- dateFiled: string (YYYY-MM-DD format, recently in 2026/2025)
- dateApproved: string (YYYY-MM-DD format, recently in 2026)
- digitalSignature: string (cryptographic signing signature, e.g., SIG-${countryCode || 'GC'}-SHA256:[a-f0-9]{15})
- riskScore: number (overall trademark collision/risk rating between 1 and 100, where low is safe and high is severe collision risk)
- recommendedAction: string (short, authoritative cyber-legal recommendation based on the risk score)

Respond with ONLY raw, valid JSON. No markdown ticks, no explanations outside of the JSON block.`;

      const response = await aiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text || "";
      let parsedData;
      try {
        parsedData = JSON.parse(responseText.trim());
      } catch (jsonErr) {
        // Fallback parse if there were markdown formatting ticks
        const regex = /\{[\s\S]*\}/;
        const match = responseText.match(regex);
        if (match) {
          parsedData = JSON.parse(match[0]);
        } else {
          throw jsonErr;
        }
      }

      const verifiedRegistrationObj = {
        id: `db-${Date.now()}`,
        brandName,
        country,
        countryCode: countryCode || "GL",
        filingClass,
        applicantName,
        ...parsedData
      };

      // Append to server database
      trademarkDatabase.unshift(verifiedRegistrationObj);
      securityScans.unshift({
        timestamp: new Date().toISOString(),
        event: `AI Verification completed: "${brandName}" safely committed to ${country} ledger. Hash registered.`,
        level: "success"
      });

      return res.json(verifiedRegistrationObj);

    } catch (e: any) {
      console.error("Gemini Generation failed, falling back to local cryptographic simulation:", e);
      // Fallback response if Gemini fails or is rate-limited
      securityScans.unshift({
        timestamp: new Date().toISOString(),
        event: `Gemini API failover. Triggering local backup cryptographic generator for "${brandName}"`,
        level: "warning"
      });
    }
  }

  // Fallback / Procedural Mock generation if Gemini is not authorized or fails
  const randomHex = (len: number) => Array.from({ length: len }, () => Math.floor(Math.random() * 16).toString(16)).join("");
  const yearNow = 2026;
  const daysGo = Math.floor(Math.random() * 90) + 10;
  const dateFiled = new Date(Date.now() - daysGo * 24 * 3600 * 1000).toISOString().split('T')[0];
  const dateApproved = new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString().split('T')[0];
  const secureHash = randomHex(64);
  const serialNo = Math.floor(Math.random() * 90000) + 10000;
  const regId = `TM-${countryCode || 'GL'}-${yearNow}-E${serialNo}`;
  const risk = Math.floor(Math.random() * 25) + 5; // Low infringement risk normally

  let subclassName = "Digital Assets & Cyber Protocol Structures";
  let fallbackDescription = `Comprehensive protection established for '${brandName}' encompassing specialized decentralized security parameters, network communication assets, and associated commercial trademarks inside ${country}. All database structures are encrypted and bound.`;

  if (filingClass === "Class 9") {
    subclassName = "Digital, Electronic & Automated Cryptographic Systems";
    fallbackDescription = `Sovereign legal shield for brand trademark '${brandName}' applied to Class 9 assets. Covers cryptographic token architectures, automated digital certificates, neural network client layers, and automated cloud validation software packages.`;
  } else if (filingClass === "Class 42") {
    subclassName = "SaaS Platform & High-Speed Cyber Solutions";
    fallbackDescription = `Proprietary cloud trademark license for '${brandName}' providing structural immunity and automated registration database tracking for Cloud SaaS solutions, automated server configurations, and intellectual shield processes.`;
  }

  const generatedTrademarkObj = {
    id: `db-${Date.now()}`,
    brandName,
    country,
    countryCode: countryCode || "GL",
    filingClass,
    className: subclassName,
    applicantName,
    registrationNumber: regId,
    securityHash: secureHash,
    status: "Verified",
    dateFiled,
    dateApproved,
    digitalSignature: `SIG-${countryCode || 'GL'}-SHA256:${randomHex(15)}`,
    riskScore: risk,
    description: fallbackDescription,
    recommendedAction: "Cryptographic signature validated. Brand registration clears 28-country databases. Commit to state ledger completed successfully."
  };

  trademarkDatabase.unshift(generatedTrademarkObj);
  securityScans.unshift({
    timestamp: new Date().toISOString(),
    event: `Cryptographic record for "${brandName}" successfully registered to local secured ledger.`,
    level: "success"
  });

  return res.json(generatedTrademarkObj);
});

// 5. API: Dynamic Firewall Scan (Fills a neat progress effect on frontend)
app.post("/api/security/scan", (req, res) => {
  const { targetName } = req.body;
  const logEvent = {
    timestamp: new Date().toISOString(),
    event: `Cryptographic verification run on trademark dataset matching: "${targetName || "ALL"}". Port integrity checked.`,
    level: "info"
  };
  securityScans.unshift(logEvent);

  res.json({
    scannedLedgers: 28,
    recordsProcessed: trademarkDatabase.length + 42350,
    encryptionStrength: "ECDSA 384-bit Multi-signature Active",
    collisionRisk: "0.0041%",
    firewallStatus: "Healthy - Threat level Alpha-Green",
    incidentLog: "None",
    trustedCerts: trademarkDatabase.length
  });
});

// Start dev server with Vite integration, or serve static dist in production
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
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
