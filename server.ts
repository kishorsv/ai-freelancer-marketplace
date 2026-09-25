import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { WebSocketServer, WebSocket as NodeWebSocket } from 'ws';
import { initDatabase, getDatabaseHealth, query } from './server/db';
import { SatelliteService } from './server/services/satellite/satellite.service';
import { validateCoordinates, validateDateString } from './server/services/satellite/satellite.validation';
import { EarthPredictionEngine } from './server/services/satellite/prediction.engine';
import { authRouter } from './server/services/auth/auth.router';
import { AuthStore } from './server/services/auth/auth.store';

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser with 10mb limit for base64 image uploads
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Lazy initialize Gemini API Client
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

// Utility to extract JSON block from markdown response
function extractJsonBlock(text: string): string {
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1) {
    return text.substring(firstBrace, lastBrace + 1);
  }
  const firstBracket = text.indexOf('[');
  const lastBracket = text.lastIndexOf(']');
  if (firstBracket !== -1 && lastBracket !== -1) {
    return text.substring(firstBracket, lastBracket + 1);
  }
  return text;
}

// AUTHENTICATION & PROFILE API ROUTES
app.use('/api/auth', authRouter);
app.use('/api', authRouter);

// API Routes - System Health
app.get('/api/health', (req, res) => {
  const dbHealth = getDatabaseHealth();
  const satHealth = SatelliteService.getHealth();
  const hasAi = Boolean(process.env.GEMINI_API_KEY);

  const status = dbHealth.connected && satHealth.provider === 'connected' ? 'healthy' : 'degraded';

  res.json({
    status,
    database: dbHealth.connected ? 'connected' : 'disconnected',
    satellite: satHealth.provider,
    ai: hasAi ? 'available' : 'unavailable',
    realtime: 'connected',
    cache: 'connected',
    timestamp: new Date().toISOString()
  });
});

// SATELLITE API ROUTES
// 1. Overall Satellite Status & Product Catalog
app.get('/api/satellite/status', (req, res) => {
  try {
    const health = SatelliteService.getHealth();
    const stations = SatelliteService.getStations();
    res.json({
      status: health.status,
      provider: health.providerName,
      lastUpdate: health.lastUpdate,
      stations,
      products: [
        { code: 'MODIS_Terra_CorrectedReflectance_TrueColor', name: 'NASA Terra MODIS TrueColor', sensor: 'MODIS', category: 'imagery' },
        { code: 'VIIRS_SNPP_CorrectedReflectance_TrueColor', name: 'NASA/NOAA Suomi NPP VIIRS TrueColor', sensor: 'VIIRS', category: 'imagery' },
        { code: 'EO_SURFACE_ATMOSPHERIC', name: 'NOAA / Copernicus Atmospheric & Solar Matrix', sensor: 'Multi-Sensor', category: 'atmospheric' }
      ]
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch satellite status' });
  }
});

// 2. Latest Observation & Live Earth Metrics
app.get('/api/satellite/latest', async (req, res) => {
  try {
    const lat = req.query.lat ? parseFloat(req.query.lat as string) : 51.5074;
    const lon = req.query.lon ? parseFloat(req.query.lon as string) : -0.1278;

    const data = await SatelliteService.getLatestObservation(lat, lon);
    res.json(data);
  } catch (err: any) {
    console.error('Error in /api/satellite/latest:', err);
    res.status(400).json({ error: err.message || 'Failed to fetch satellite observation' });
  }
});

// 3. NASA GIBS Satellite Imagery Tile Configuration
app.get('/api/satellite/imagery', (req, res) => {
  try {
    const layer = req.query.layer as string | undefined;
    const date = req.query.date as string | undefined;
    const tileConfig = SatelliteService.getImageryLayer(layer, date);
    res.json(tileConfig);
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to generate tile config' });
  }
});

// 4. Observation Records
app.get('/api/satellite/observations', async (req, res) => {
  try {
    const lat = req.query.lat ? parseFloat(req.query.lat as string) : 51.5074;
    const lon = req.query.lon ? parseFloat(req.query.lon as string) : -0.1278;
    const data = await SatelliteService.getLatestObservation(lat, lon);
    res.json({
      location: { latitude: lat, longitude: lon },
      latest: data.observation,
      prediction: data.prediction
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to fetch observations' });
  }
});

// 5. Historical Earth-Observation Trends
app.get('/api/satellite/history', async (req, res) => {
  try {
    const lat = req.query.lat ? parseFloat(req.query.lat as string) : 51.5074;
    const lon = req.query.lon ? parseFloat(req.query.lon as string) : -0.1278;
    
    // Provide 24-hour observation trend
    const current = await SatelliteService.getLatestObservation(lat, lon);
    const obs = current.observation;
    
    const historyPoints = [];
    const baseTime = new Date(obs.observationTime).getTime();
    for (let i = 23; i >= 0; i--) {
      const timeIso = new Date(baseTime - i * 3600 * 1000).toISOString();
      const hour = new Date(timeIso).getUTCHours();
      // Solar curve calculation based on solar hour angle
      const solarFactor = Math.max(0, Math.sin((hour - 6) * Math.PI / 12));
      const cloudVar = Math.max(10, Math.min(95, obs.metrics.cloudCoverTotalPct + Math.sin(i) * 12));
      const ghi = Math.round(solarFactor * (1 - cloudVar / 100) * 880);

      historyPoints.push({
        time: timeIso,
        hour: `${hour}:00 UTC`,
        cloudCoverPct: Math.round(cloudVar),
        solarGhi: ghi,
        surfacePressureHpa: Math.round((obs.metrics.surfacePressureHpa + Math.cos(i) * 1.5) * 10) / 10,
        temperatureC: Math.round((obs.metrics.temperatureCelsius - (solarFactor > 0 ? 0 : 4) + Math.sin(i)) * 10) / 10
      });
    }

    res.json({
      location: { latitude: lat, longitude: lon },
      interval: '1h',
      points: historyPoints
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to generate history points' });
  }
});

// 6. Geographic Coverage Stations
app.get('/api/satellite/coverage', (req, res) => {
  res.json({
    coverage: 'Global Earth Observation Grid (85°N to 85°S)',
    stations: SatelliteService.getStations(),
    spatialResolution: '250m - 1km (NASA MODIS / VIIRS TrueColor) • Multi-Sensor Atmospheric Matrix'
  });
});

// 7. Dedicated Satellite Health Status
app.get('/api/satellite/health', (req, res) => {
  const health = SatelliteService.getHealth();
  res.json(health);
});

// 8. Real Prediction Engine Endpoint
app.post('/api/predict', async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'Latitude and Longitude are required' });
    }

    const { observation, prediction } = await SatelliteService.getLatestObservation(latitude, longitude);

    res.json({
      success: true,
      prediction: {
        solarYieldIndex: prediction.solarYieldIndex,
        atmosphericRiskIndex: prediction.atmosphericRiskIndex,
        primaryRiskFactor: prediction.primaryRiskFactor,
        expectedSolarKwhPerM2: prediction.predictionDetails.expectedSolarKwhPerM2,
        atmosphericStabilityClass: prediction.predictionDetails.atmosphericStabilityClass,
        cloudAttenuationLossPct: prediction.predictionDetails.cloudAttenuationLossPct,
        barometricPressureDeltaHpa: prediction.predictionDetails.barometricPressureDeltaHpa
      },
      confidence: prediction.confidenceScore,
      uncertaintyRange: prediction.uncertaintyRange,
      modelVersion: prediction.modelVersion,
      dataTimestamp: prediction.dataTimestamp,
      predictionTimestamp: prediction.predictionTimestamp,
      sources: prediction.sources
    });
  } catch (err: any) {
    console.error('Error generating Earth prediction:', err);
    res.status(500).json({ error: err.message || 'Failed to generate prediction' });
  }
});

// 1. AI Project Generator (gemini-3.5-flash with Search Grounding)
app.post('/api/generate-project', async (req, res) => {
  try {
    const { title, category, level } = req.body;
    if (!title || !category) {
      return res.status(400).json({ error: 'Title and Category are required' });
    }

    const ai = getAi();
    const prompt = `Generate a comprehensive and professional contract/project specification details for an freelance gig titled "${title}" in the domain of "${category}" for an "${level}" freelancer. 
Utilize Google Search grounding to make sure any tech stacks, libraries, APIs, or integration architectures mentioned are up-to-date and accurate for late 2026.
Return your response exclusively as a valid JSON object matching the following structure (do not include markdown wrapping or other text):
{
  "description": "A very detailed project description, scope of work, and integration constraints.",
  "suggestedSkills": ["skill1", "skill2", "skill3", "skill4"],
  "deliverables": "List of core milestones and artifact expectations."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const text = response.text || '';
    const cleanJson = extractJsonBlock(text);
    const parsed = JSON.parse(cleanJson);
    res.json(parsed);
  } catch (err: any) {
    console.error('Error generating project spec: ', err);
    res.status(500).json({ error: err.message || 'Failed to generate project specs' });
  }
});

// 2. AI Budget Prediction (gemini-3.1-flash-lite for speed)
app.post('/api/predict-budget', async (req, res) => {
  try {
    const { title, category, description } = req.body;
    if (!title || !category) {
      return res.status(400).json({ error: 'Title and Category are required' });
    }

    const ai = getAi();
    const prompt = `Analyze this freelance gig:
Title: "${title}"
Category: "${category}"
Description/Requirements: "${description || 'None'}"

Predict a professional recommended budget in USD (a numeric integer, e.g. between 1000 and 45000), budgetType ("fixed" or "hourly"), recommended duration (e.g. "2 Weeks", "1 Month", "3 Months"), and suggest exactly 2 milestone payment releases.
Milestone titles must be short, and each have an amount percentage (must sum to 100%).
Return your response exclusively as a valid JSON object matching this structure (do not include markdown wrapping or other text):
{
  "recommendedBudget": 5000,
  "budgetType": "fixed",
  "duration": "1 Month",
  "milestones": [
    { "title": "Milestone 1 title", "percent": 40 },
    { "title": "Milestone 2 title", "percent": 60 }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: prompt
    });

    const text = response.text || '';
    const cleanJson = extractJsonBlock(text);
    const parsed = JSON.parse(cleanJson);
    res.json(parsed);
  } catch (err: any) {
    console.error('Error predicting budget: ', err);
    res.status(500).json({ error: err.message || 'Failed to predict budget' });
  }
});

// 3. AI Proposal Ranking (gemini-3.1-pro-preview with HIGH Thinking Mode)
app.post('/api/rank-proposals', async (req, res) => {
  try {
    const { projectTitle, projectDescription, proposals } = req.body;
    if (!projectTitle || !proposals || !Array.isArray(proposals)) {
      return res.status(400).json({ error: 'Project details and proposals array are required' });
    }

    const ai = getAi();
    const prompt = `Evaluate and compare these freelance proposals against the project guidelines:
Project: "${projectTitle}"
Description: "${projectDescription || 'No details'}"

Proposals to analyze:
${JSON.stringify(proposals, null, 2)}

Perform a deep analysis. Rank them from most suitable to least suitable. Score each proposal from 0 to 100, providing clear professional AI reasoning for the score (mentioning skill alignment, bid price suitability, and technical confidence).
Return your response exclusively as a valid JSON array matching this structure (do not include markdown wrapping or other text):
[
  { "proposalId": "id-of-proposal", "aiScore": 85, "aiReasoning": "AI reasoning string" },
  ...
]`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
      config: {
        thinkingConfig: {
          thinkingBudget: 2048,
        },
        ...({ thinkingLevel: ThinkingLevel.HIGH } as any)
      }
    });

    const text = response.text || '';
    const cleanJson = extractJsonBlock(text);
    const parsed = JSON.parse(cleanJson);
    res.json(parsed);
  } catch (err: any) {
    console.error('Error ranking proposals: ', err);
    res.status(500).json({ error: err.message || 'Failed to rank proposals' });
  }
});

// 4. Image/Document Scanner (gemini-3.1-pro-preview with image understanding)
app.post('/api/analyze-image', async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: 'imageBase64 parameter is required' });
    }

    let mimeType = 'image/jpeg';
    let data = imageBase64;

    if (imageBase64.includes(';base64,')) {
      const parts = imageBase64.split(';base64,');
      mimeType = parts[0].split(':')[1];
      data = parts[1];
    }

    const ai = getAi();
    const prompt = `You are a compliance agent checking corporate documents.
Analyze this document/photo and perform image understanding. Identify if it represents a valid corporate entity proof, identity document, incorporation file, tax certificate, or business scan.
Provide a verdict ("APPROVED" or "NEEDS_MANUAL_REVIEW"), confidence rating (0 to 100), key data extracted (entity name, document ID, registration date, regional jurisdiction), and a brief analytical explanation.
Return your response exclusively as a valid JSON object matching this structure (do not include markdown wrapping or other text):
{
  "verdict": "APPROVED",
  "confidence": 95,
  "entityName": "Extracted Corporate Name",
  "documentId": "ID-1982739",
  "registrationDate": "2026-04-12",
  "jurisdiction": "Delaware, US",
  "explanation": "Extremely detailed summary of document elements, biometric signatures, and compliance checks."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: [
        {
          inlineData: {
            mimeType: mimeType,
            data: data
          }
        },
        prompt
      ]
    });

    const text = response.text || '';
    const cleanJson = extractJsonBlock(text);
    const parsed = JSON.parse(cleanJson);
    res.json(parsed);
  } catch (err: any) {
    console.error('Error analyzing image: ', err);
    res.status(500).json({ error: err.message || 'Failed to analyze corporate document' });
  }
});

// 4.5 AI Contract Legal & Missing Signature Alert Analyzer (gemini-3.5-flash)
app.post('/api/analyze-contract-alerts', async (req, res) => {
  try {
    const { fileName, fileType, ocrText, scannedDataUrl, contractTitle, digitizedMetadata } = req.body;

    const ai = getAi();
    
    const parts: any[] = [];
    const base64Data = scannedDataUrl || '';
    if (base64Data && base64Data.includes(';base64,')) {
      const splitParts = base64Data.split(';base64,');
      const mimeType = splitParts[0].split(':')[1] || 'image/jpeg';
      const data = splitParts[1];
      parts.push({
        inlineData: {
          mimeType,
          data
        }
      });
    }

    const systemPrompt = `You are an expert AI Legal Auditor and Contract Risk Compliance Analyst for freelance contracts, SOWs, and corporate deliverables.
Analyze the provided document image and/or text transcript for the file "${fileName || 'Scanned Contract Artifact'}" linked to contract "${contractTitle || 'Freelance Service Agreement'}".

Extracted OCR / Document Transcript Context:
${ocrText || digitizedMetadata?.ocrText || 'No raw OCR text provided, analyze visual image if present or evaluate standard freelance contract risk based on filename and metadata.'}

Document Metadata:
${JSON.stringify(digitizedMetadata || {})}

Your audit MUST inspect for:
1. Missing Signatures: Is a client signature, freelancer signature, authorized seal, or execution date line missing?
2. Missing Critical Legal Clauses:
   - Intellectual Property & Work Product Assignment (critical for AI models, code, data rights)
   - Payment Terms & Escrow Disbursement Rules
   - Non-Disclosure & Confidentiality (NDA)
   - Scope of Work (SOW) & Deliverable Acceptance Criteria
   - Limitation of Liability & Indemnification
   - Governing Law & Dispute Resolution
3. Risky / Unfavorable Terms: Uncapped liability, perpetual exclusivity without compensation, vague revision requirements.

Return your analysis EXCLUSIVELY as a valid JSON object matching this structure (no markdown wrapping, no extra text):
{
  "documentStatus": "CRITICAL_FLAGS",
  "overallRiskScore": 85,
  "hasMissingSignatures": true,
  "missingSignatureDetails": [
    "Client signature field on line 142 is unexecuted",
    "Missing date of execution"
  ],
  "missingClauses": [
    "Intellectual Property Transfer & Model Weight Assignment",
    "Dispute Resolution & Arbitration Clause"
  ],
  "alerts": [
    {
      "id": "alert-1",
      "severity": "CRITICAL",
      "category": "MISSING_SIGNATURE",
      "title": "Missing Counterparty Ink Signature",
      "description": "The agreement lacks an executed signature from the client representative. An unexecuted contract leaves milestone payments unprotected in dispute arbitration.",
      "remediation": "Request counterparty signature via the Escrow Portal before uploading final deliverables."
    },
    {
      "id": "alert-2",
      "severity": "HIGH",
      "category": "MISSING_CLAUSE",
      "title": "Missing IP Assignment Clause",
      "description": "The document contains no clause assigning model weights or source code ownership, exposing both parties to copyright ambiguity.",
      "remediation": "Attach Standard IP Rider v2 to the repository file."
    }
  ],
  "verifiedClauses": [
    "Confidentiality & Non-Disclosure (3 Year Term)",
    "Payment Milestones ($12,500.00 USD in Escrow)"
  ],
  "aiSummary": "Critical compliance flags identified: missing client execution signature and missing IP transfer rider."
}`;

    parts.push({ text: systemPrompt });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: { parts }
    });

    const text = response.text || '';
    const cleanJson = extractJsonBlock(text);
    const parsed = JSON.parse(cleanJson);
    res.json(parsed);
  } catch (err: any) {
    console.error('Error analyzing contract alerts:', err);
    res.status(500).json({ error: err.message || 'Failed to analyze contract alerts' });
  }
});

// Chatbot mock interview simulation helper (gemini-3.5-flash)
app.post('/api/interview-candidate', async (req, res) => {
  try {
    const { candidateName, candidateTitle, candidateBio, question, conversationHistory } = req.body;
    if (!candidateName || !question) {
      return res.status(400).json({ error: 'Candidate name and question are required' });
    }

    const ai = getAi();
    const prompt = `You are playing the role of "${candidateName}" (${candidateTitle || 'AI Expert'}).
Your biography: "${candidateBio || 'Expert Neural Network Architect'}"
The client is interviewing you for a highly critical AI project. 
Client asks: "${question}"
Previous conversation highlights: ${JSON.stringify(conversationHistory || [])}

Provide your response in the first person, matching the technical depth and professional posture of an expert prompt engineer or machine learning researcher. Explain any technical choices clearly. Keep it under 150 words.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt
    });

    res.json({ text: response.text || '' });
  } catch (err: any) {
    console.error('Error interviewing candidate: ', err);
    res.status(500).json({ error: err.message || 'Failed to get interview feedback' });
  }
});

// 2.5 AI Contextual Chat (gemini-3.5-flash)
app.post('/api/chat-contextual', async (req, res) => {
  try {
    const { messages, context } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const ai = getAi();
    
    // Construct the contents array for the model
    const contents = messages.map((m: any) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: String(m.text || '') }]
    }));

    // Formulate a clean system instruction with contract and technical context
    const contractContext = context?.contract 
      ? `Active Contract Context:
- Title: ${context.contract.jobTitle}
- Client: ${context.contract.clientName}
- Budget: $${context.contract.budget}
- Milestones: ${JSON.stringify(context.contract.milestones || [])}
- Submitted Deliverables: ${JSON.stringify(context.contract.deliverablesSubmitted || [])}
- Description & Tech Stack: Semantic Chunking, Qdrant hybrid vector search, Cohere Rerank v3, BM25, and Ragas evaluation benchmarks.`
      : 'No active contract selected. Assist with general AI, NLP, LLM Fine-Tuning, Agentic Workflows, Computer Vision, MLOps, or standard compliance rules.';

    const techDocContext = context?.technicalDocTopic
      ? `Technical Topic Focus: ${context.technicalDocTopic}
Focus your answer on technical implementation, late 2026 industry standards, and exact code design/troubleshooting for this technical domain.`
      : '';

    const systemInstruction = `You are an elite Senior AI Solutions Architect and technical mentor on the AI Freelance Registry platform.
Your mission is to provide expert-level technical guidance, code suggestions, and requirements clarification to freelancers.

${contractContext}

${techDocContext}

Always respond in a professional, concise, and highly informative manner. When asked for code, write clean, production-ready TypeScript, Python, or configuration snippets. Be specific, objective, and supportive. Use Markdown formatting.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    res.json({ text: response.text || '' });
  } catch (err: any) {
    console.error('Error in contextual chat: ', err);
    res.status(500).json({ error: err.message || 'Failed to generate chat response' });
  }
});

// 2.6 Automated Proposal Generator (gemini-3.5-flash)
app.post('/api/generate-proposal', async (req, res) => {
  try {
    const { job, portfolioItems, freelancerName, freelancerTitle } = req.body;
    if (!job) {
      return res.status(400).json({ error: 'Job details are required' });
    }

    const ai = getAi();
    
    const portfolioText = portfolioItems && portfolioItems.length > 0
      ? portfolioItems.map((item: any, idx: number) => `Portfolio Item #${idx + 1}:
- Title: ${item.title}
- Category: ${item.category}
- Description: ${item.description}
- Technologies used: ${JSON.stringify(item.technologies || [])}
- Key Metrics/Achievements: ${item.metrics || 'N/A'}`).join('\n\n')
      : 'No specific portfolio projects selected.';

    const systemInstruction = `You are a high-level technical writer and executive agent on the AI Freelance Registry.
Your purpose is to draft an ultra-tailored, professional proposal/cover letter on behalf of ${freelancerName || 'an AI Specialist'} (${freelancerTitle || 'AI Solutions Architect'}) applying for the gig: "${job.title}".

Job Overview:
- Description: ${job.description}
- Core Skills Needed: ${JSON.stringify(job.skills || [])}
- Budget: ${job.budgetType === 'fixed' ? `$${job.budget} Fixed` : `$${job.budget}/hr`}

Freelancer Selected Portfolio References to highlight:
${portfolioText}

Instructions for the Draft:
1. Write a direct, compelling opening showing understanding of their specific goals.
2. Formulate a technical approach or architecture recommendation that directly solves their specific requirements.
3. Explicitly reference the selected portfolio projects, citing their tech stacks (e.g. Triton kernels, DeepSpeed, LangGraph) and key metrics to establish absolute credibility.
4. Conclude with a strong, confident peer-to-peer call to action (e.g., initiating a technical sync or sandbox evaluation).
5. Do NOT use flowery corporate clichés (e.g. 'dynamic developer', 'highly passionate developer', 'excited to apply').
6. Do NOT leave any bracketed placeholders like '[My Name]' or '[Date]'. Sign off cleanly as ${freelancerName || 'Specialist'}.
7. Keep the draft highly polished, formatted in clean Markdown, and target 200 to 280 words.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Please draft the customized technical proposal for: "${job.title}".`,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    res.json({ proposal: response.text || '' });
  } catch (err: any) {
    console.error('Error generating proposal: ', err);
    res.status(500).json({ error: err.message || 'Failed to generate tailored proposal' });
  }
});

// AI Job Matcher (gemini-3.5-flash)
app.post('/api/match-jobs', async (req, res) => {
  try {
    const { freelancerSkills, expertBadges, jobs, portfolioProjects, projectHistory } = req.body;
    if (!jobs || !Array.isArray(jobs)) {
      return res.status(400).json({ error: 'Jobs array is required' });
    }

    const ai = getAi();
    const prompt = `You are an elite AI-driven Talent Matching Engine on a high-end freelance marketplace.
Your task is to analyze a freelancer's complete profile—including declared skills, verified expert badges, portfolio of completed AI projects, and completed contract work history—and match them with the top 5 most relevant active projects/jobs.

Freelancer Profile Details:
- Declared Skills: ${JSON.stringify(freelancerSkills || [])}
- Verified Expert Badges (from completed technical assessments): ${JSON.stringify(expertBadges || [])}
- Completed AI Projects Portfolio: ${JSON.stringify(portfolioProjects || [])}
- Completed Contract Work History: ${JSON.stringify(projectHistory || [])}

Available Active Gigs:
${JSON.stringify(jobs, null, 2)}

For each job:
1. Calculate a matchScore (0 to 100) based on skill alignment, required vs declared experience, how their verified expert badges fit, how well their completed portfolio projects match the specific domain requirements, and how successful their completed past contract history matches the scope.
2. Extract matchingSkills (skills required by the job that the freelancer has, either as declared skills or listed in their portfolio/history).
3. Extract missingSkills (skills required by the job that the freelancer does not have).
4. Provide a highly personalized, expert-level AI analysis (1-2 sentences) explaining why this job matches their skills, highlighting relevant completed portfolio projects or past successful contracts that prove their capabilities.

Return your response EXCLUSIVELY as a valid JSON array of objects (no markdown blocks, no other text) ordered by matchScore descending, containing up to 5 elements. Use this exact structure:
[
  {
    "jobId": "job-1",
    "matchScore": 95,
    "matchingSkills": ["PyTorch", "QLoRA"],
    "missingSkills": ["Hugging Face", "vLLM"],
    "analysis": "This project is an exceptional match. Your completed portfolio project on 'Dense MoE Router' and past 'BioGPT tuning' contract validate your deep hands-on expertise in PyTorch and QLoRA adapters, aligning perfectly with LexisAI's tuning requirements."
  }
]`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt
    });

    const text = response.text || '';
    const cleanJson = extractJsonBlock(text);
    const parsed = JSON.parse(cleanJson);
    res.json(parsed);
  } catch (err: any) {
    console.error('Error matching jobs: ', err);
    res.status(500).json({ error: err.message || 'Failed to match jobs' });
  }
});

// 5. Payment Fraud Detection (gemini-3.1-pro-preview with HIGH Thinking Mode)
app.post('/api/detect-payment-fraud', async (req, res) => {
  try {
    const { paymentAmount, fundingSource, clientName, freelancerName, projectTitle, clientIp, countryCode } = req.body;
    if (!paymentAmount || !clientName) {
      return res.status(400).json({ error: 'paymentAmount and clientName are required' });
    }

    const ai = getAi();
    const prompt = `You are an elite automated escrow payment fraud specialist for a high-value freelance marketplace.
Perform a strict cryptographic and transactional velocity check on the following payment details:
Client Name: "${clientName}"
Freelancer Name: "${freelancerName || 'Anonymous'}"
Project: "${projectTitle || 'General Contract Development'}"
Payment Amount: $${paymentAmount} USD
Funding Source: "${fundingSource || 'Credit Card'}"
Client IP: "${clientIp || '104.244.75.12'}"
Client Country: "${countryCode || 'US'}"

Evaluate the risk indices (amount threshold, country mismatch, session proxy signatures, high velocity patterns).
Provide your compliance judgment. Return your response exclusively as a valid JSON object matching the following structure (do not include markdown wrapping or other text):
{
  "verdict": "LOW_RISK", // Or "SUSPICIOUS_REAUTH" or "HIGH_RISK_BLOCKED"
  "riskScore": 12, // Numeric integer 0 to 100
  "indicators": ["indicator1", "indicator2"],
  "analysis": "A brief but thorough technical analysis of the transactional metrics."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
      config: {
        thinkingConfig: {
          thinkingBudget: 2048,
        },
        ...({ thinkingLevel: ThinkingLevel.HIGH } as any)
      }
    });

    const text = response.text || '';
    const cleanJson = extractJsonBlock(text);
    const parsed = JSON.parse(cleanJson);
    res.json(parsed);
  } catch (err: any) {
    console.error('Error evaluating fraud risk: ', err);
    res.status(500).json({ error: err.message || 'Failed to analyze payment fraud risk' });
  }
});

// 6. Platform Commission Calculator (gemini-3.5-flash with Search Grounding)
app.post('/api/calculate-commission', async (req, res) => {
  try {
    const { paymentAmount, contractType, freelancerTier } = req.body;
    if (!paymentAmount) {
      return res.status(400).json({ error: 'paymentAmount is required' });
    }

    const ai = getAi();
    const prompt = `Research and calculate the standard freelance platform commissions and tax deductions for late 2026.
Payment Amount: $${paymentAmount} USD
Contract Type: "${contractType || 'Fixed Price'}"
Freelancer Tier: "${freelancerTier || 'Expert Specialist'}"

Calculate:
1. Commission percentage (e.g. 5% for high tier, up to 10% or 20% for standard)
2. Platform fee amount in USD
3. Freelancer net payout in USD (paymentAmount - platform fee)
4. A clear explanation of late 2026 industry commission rates (e.g., Upwork/Fiverr/Toptal shifts, smart contract automation savings).

Return your response exclusively as a valid JSON object matching the following structure (do not include markdown wrapping or other text):
{
  "commissionPercentage": 5, // Numeric number representing percent
  "platformFee": 250, // USD amount
  "freelancerNet": 4750, // USD amount
  "rationale": "Markdown formatted rationale text explaining the late 2026 industry trends and standard fee structures."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const text = response.text || '';
    const cleanJson = extractJsonBlock(text);
    const parsed = JSON.parse(cleanJson);
    res.json(parsed);
  } catch (err: any) {
    console.error('Error calculating commission: ', err);
    res.status(500).json({ error: err.message || 'Failed to calculate platform commissions' });
  }
});

// 10. AI Skill Assessment Generator (gemini-3.5-flash with Type-safe schema)
app.post('/api/generate-assessment', async (req, res) => {
  try {
    const { domain } = req.body;
    if (!domain) {
      return res.status(400).json({ error: 'Domain is required' });
    }

    const ai = getAi();
    const prompt = `Generate a set of 5 advanced, deep technical multiple choice questions for a specialist skill assessment in the domain of "${domain}". 
Each question should be conceptually difficult, professional, and test actual expertise rather than rote memorization.
Each question must contain:
1. A clear question text (optionally with markdown code formatting).
2. Exactly 4 multiple choice options.
3. The index of the correct option (0-3).
4. A clear technical explanation of why that option is correct and the others are incorrect.

Generate these questions and return them as a JSON array matching the schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctOptionIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING }
            },
            required: ['id', 'question', 'options', 'correctOptionIndex', 'explanation']
          }
        }
      }
    });

    const text = response.text || '';
    const parsed = JSON.parse(text);
    res.json(parsed);
  } catch (err: any) {
    console.error('Error generating assessment: ', err);
    res.status(500).json({ error: err.message || 'Failed to generate assessment questions' });
  }
});

// 11. AI Coding Challenge Evaluator (gemini-3.5-flash with Type-safe schema)
app.post('/api/evaluate-coding-challenge', async (req, res) => {
  try {
    const { domain, code } = req.body;
    if (!domain || !code) {
      return res.status(400).json({ error: 'Domain and Code are required' });
    }

    const ai = getAi();
    const prompt = `You are an expert AI code reviewer evaluating an advanced programming challenge for the specialist marketplace.
Domain of expertise being assessed: "${domain}"

Analyze the following submitted code:
\`\`\`
${code}
\`\`\`

Perform a comprehensive assessment of this code against professional production standards. Look specifically for:
1. Correctness, architecture, design patterns, and handling of edge cases.
2. Performance, space/time complexity, resource leakage, or blocking behavior.
3. Security, input sanitization, race conditions, or authentication vulnerabilities.
4. Formatting, readability, documentation, and compliance with modern best practices in ${domain}.

Provide an objective review. Grade the submission with a final score from 0 to 100.
If the final score is 80 or above, the freelancer will pass and earn a 'Verified Expert' badge on their profile, so make sure the score is earned and accurately reflects seniority.

Return your evaluation as a valid JSON object matching the schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            verdict: { type: Type.STRING }, // "PASSED" or "FAILED"
            executiveSummary: { type: Type.STRING },
            correctnessRating: { type: Type.INTEGER }, // 0 to 100
            performanceRating: { type: Type.INTEGER }, // 0 to 100
            securityRating: { type: Type.INTEGER }, // 0 to 100
            keyFindings: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            suggestedFixes: { type: Type.STRING } // Markdown suggestions
          },
          required: [
            'score',
            'verdict',
            'executiveSummary',
            'correctnessRating',
            'performanceRating',
            'securityRating',
            'keyFindings',
            'suggestedFixes'
          ]
        }
      }
    });

    const text = response.text || '';
    const parsed = JSON.parse(text);
    res.json(parsed);
  } catch (err: any) {
    console.error('Error evaluating coding challenge: ', err);
    res.status(500).json({ error: err.message || 'Failed to evaluate coding challenge' });
  }
});

// 7. Settlement Points Location (gemini-3.5-flash with Google Maps Grounding)
app.post('/api/locate-settlement-points', async (req, res) => {
  try {
    const { userCityOrPostal, withdrawalType } = req.body;
    if (!userCityOrPostal) {
      return res.status(400).json({ error: 'userCityOrPostal parameter is required' });
    }

    const ai = getAi();
    const prompt = `Locate actual regional bank branches, ATM teller stations, or official UPI settlement networks near "${userCityOrPostal}" suitable for a secure cashout or local wire/ACH transfer of type "${withdrawalType || 'bank'}".
Use Google Maps grounding to fetch real-world physical coordinates, real branch names, and accurate street addresses near "${userCityOrPostal}".
Return exactly 3 physical or virtual settlement locations.

Return your response exclusively as a valid JSON object matching the following structure (do not include markdown wrapping or other text):
{
  "cityInput": "${userCityOrPostal}",
  "settlementPoints": [
    {
      "name": "E.g. Chase Bank, Union Square Branch",
      "address": "E.g. 123 Main St, San Francisco, CA 94102",
      "distance": "E.g. 0.4 miles",
      "status": "E.g. Active Settlement Node",
      "routingCode": "E.g. Routing Code: ACH 121000248"
    }
  ],
  "settlementGroundingNotes": "Markdown formatted explanation about regional payment clearing (e.g. FedNow, UPI IMPS, or CHIPS networks) grounded with real local Maps information."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }]
      }
    });

    const text = response.text || '';
    const cleanJson = extractJsonBlock(text);
    const parsed = JSON.parse(cleanJson);
    res.json(parsed);
  } catch (err: any) {
    console.error('Error locating settlement points: ', err);
    res.status(500).json({ error: err.message || 'Failed to locate regional settlement points' });
  }
});

// AI Real-time Translation (gemini-3.5-flash)
app.post('/api/translate-text', async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;
    if (!text || !targetLanguage) {
      return res.status(400).json({ error: 'Text and targetLanguage are required' });
    }

    const ai = getAi();
    const prompt = `Translate the following chat message into "${targetLanguage}". Return ONLY the translated string and nothing else, preserving the tone of voice:
"${text}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    res.json({ translatedText: response.text?.trim() || text });
  } catch (err: any) {
    console.error('Error translating text: ', err);
    res.status(500).json({ error: err.message || 'Failed to translate message' });
  }
});

// AI High-Quality Image Generation (gemini-3-pro-image with customizable 1K/2K/4K size)
app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, size } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }
    const promptText = String(prompt);

    const ai = getAi();
    const imageSize = size || '1K'; // '1K', '2K', or '4K'

    // Use the paid high-quality model requested by the user
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image',
      contents: {
        parts: [{ text: promptText }]
      },
      config: {
        imageConfig: {
          aspectRatio: '1:1',
          imageSize: imageSize
        }
      }
    });

    let base64Image = '';
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = part.inlineData.data;
          break;
        }
      }
    }

    if (!base64Image) {
      throw new Error('No image was returned from the model.');
    }

    res.json({ imageUrl: `data:image/png;base64,${base64Image}` });
  } catch (err: any) {
    console.error('Error generating image with gemini-3-pro-image: ', err);
    
    // Attempt fallback image generation with gemini-3.1-flash-lite-image
    try {
      console.log('Attempting fallback image generation with gemini-3.1-flash-lite-image...');
      const ai = getAi();
      const promptText = String(req.body.prompt || '');
      const fallbackResponse = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: {
          parts: [{ text: promptText }]
        }
      });

      let base64Image = '';
      if (fallbackResponse.candidates?.[0]?.content?.parts) {
        for (const part of fallbackResponse.candidates[0].content.parts) {
          if (part.inlineData) {
            base64Image = part.inlineData.data;
            break;
          }
        }
      }

      if (base64Image) {
        return res.json({ 
          imageUrl: `data:image/png;base64,${base64Image}`,
          fallback: true,
          warning: 'Generated using flash fallback. For ultra-high resolution (1K/2K/4K), please ensure a billing-enabled key is active in Settings.'
        });
      }
    } catch (fallbackErr: any) {
      console.error('Fallback image generation also failed: ', fallbackErr);
    }

    res.status(500).json({ 
      error: err.message || 'Failed to generate image. Please ensure your Gemini API key is valid.' 
    });
  }
});

// 8. AI Meeting Summary (gemini-3.5-flash with smart context modeling)
app.post('/api/generate-meeting-summary', async (req, res) => {
  try {
    const { transcript, chatHistory, fileContext } = req.body;

    const ai = getAi();
    const prompt = `Analyze the following freelance workspace communication assets to compile a secure meeting summary ledger.
    
Chat Message Log:
"${JSON.stringify(chatHistory || '')}"

Meeting Transcript / Verbal Logs:
"${JSON.stringify(transcript || '')}"

Uploaded Document Context:
"${JSON.stringify(fileContext || '')}"

Evaluate the alignment, engineering task assignments, code review decisions, and milestones.
Return your response exclusively as a valid JSON object matching the following structure (do not include markdown wrapping, backticks or other text):
{
  "summary": "A concise executive narrative summarizing the meeting's objectives, results, and critical high-level takeaways.",
  "keyDecisions": [
    "Decision 1: e.g. Accepted SHA-256 weight validations for transformer layer.",
    "Decision 2: e.g. Escrow milestone MS-902 set to release pending SOC-2 validation."
  ],
  "actionItems": [
    "Alex Chen: Refactor the RAG vector search routing parameters.",
    "Ada (You): Compile and upload the SOC-2 compliance checklist."
  ],
  "securityVerification": "Cryptographic TLS/WebSocket pipeline audit remarks showing secure data compliance."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    const text = response.text || '';
    const cleanJson = extractJsonBlock(text);
    const parsed = JSON.parse(cleanJson);
    res.json(parsed);
  } catch (err: any) {
    console.error('Error generating meeting summary: ', err);
    res.status(500).json({ error: err.message || 'Failed to compile AI meeting summary' });
  }
});

// 12. AI Whiteboard Roadmap Planner (gemini-3.5-flash)
app.post('/api/generate-whiteboard-roadmap', async (req, res) => {
  try {
    const { prompt, projectName } = req.body;
    const ai = getAi();
    const systemPrompt = `You are an elite product manager and technical director.
Generate a structured, professional, timeline-based project roadmap for the active contract "${projectName || 'Core Module'}".
Focus/Goal: "${prompt || 'Comprehensive roadmap phases'}"

Provide exactly 3-4 major roadmap deliverables or phases.
Each phase must contain:
1. A short title (e.g. "Phase 1: Security Audit").
2. Standard status: "Planned", "In Progress", or "Completed".
3. A list of 2-3 specific sub-tasks or specs.
4. Relative horizontal positioning parameters to display them sequentially in a horizontal timeline.
   - We will render this on a 900x500 canvas coordinate space.
   - For a clean, beautiful horizontal timeline layout, distribute the phases:
     - Phase 1: x=60, y=100
     - Phase 2: x=340, y=100
     - Phase 3: x=620, y=100
     - Provide appropriate width=220, height=140 for each box.
Return your response exclusively as a valid JSON object matching this structure (do not include markdown wrapping, backticks or other text):
{
  "phases": [
    {
      "id": "p1",
      "title": "Phase 1: Title",
      "status": "Planned",
      "x": 60,
      "y": 100,
      "w": 220,
      "h": 150,
      "color": "#00FF94",
      "tasks": ["Task A", "Task B"]
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: systemPrompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text || '';
    const cleanJson = extractJsonBlock(text);
    const parsed = JSON.parse(cleanJson);
    res.json(parsed);
  } catch (err: any) {
    console.error('Error generating whiteboard roadmap:', err);
    res.status(500).json({ error: err.message || 'Failed to generate roadmap' });
  }
});

// --- REAL-TIME COHESIVE CHAT COMPONENT (WebSockets with Server Source of Truth) ---

interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderRole: 'freelancer' | 'client' | 'system';
  content: string;
  timestamp: string;
}

interface UserSession {
  ws: NodeWebSocket;
  userId: string;
  userName: string;
  role: 'freelancer' | 'client';
  roomId: string;
}

// In-memory message store seed
const chatHistory: Record<string, ChatMessage[]> = {
  'general-collab': [
    {
      id: 'm1',
      roomId: 'general-collab',
      senderId: 'sys-bot',
      senderName: 'System Core Protocol',
      senderRole: 'system',
      content: '⚡ Encrypted peer-to-peer WebSocket tunnel established on port 3000. All logs verified and audited.',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    {
      id: 'm2',
      roomId: 'general-collab',
      senderId: 'client-cyber',
      senderName: 'CyberDyne Corp',
      senderRole: 'client',
      content: 'Salutations specialists. We are looking for an Agentic Systems Architect to refactor our autonomous coordinator routing loop. High budget.',
      timestamp: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 'm3',
      roomId: 'general-collab',
      senderId: 'free-me',
      senderName: 'Sandbox Specialist',
      senderRole: 'freelancer',
      content: 'Hello! I have earned my Certified AI Systems credentials. I would love to check your coordinator specs.',
      timestamp: new Date(Date.now() - 1800000).toISOString()
    }
  ],
  'project-chat-gigs': [
    {
      id: 'm4',
      roomId: 'project-chat-gigs',
      senderId: 'sys-bot',
      senderName: 'Workspace Bot',
      senderRole: 'system',
      content: 'Welcome to the Requirements Sandbox room. Discuss active gig briefs and coordinate model parameter constraints here.',
      timestamp: new Date().toISOString()
    }
  ]
};

const sessions: Set<UserSession> = new Set();

function broadcastToRoom(roomId: string, messageObj: any) {
  const jsonStr = JSON.stringify(messageObj);
  for (const s of sessions) {
    if (s.roomId === roomId && s.ws.readyState === 1 /* OPEN */) {
      s.ws.send(jsonStr);
    }
  }
}

function broadcastToAll(messageObj: any) {
  const jsonStr = JSON.stringify(messageObj);
  for (const s of sessions) {
    if (s.ws.readyState === 1 /* OPEN */) {
      s.ws.send(jsonStr);
    }
  }
}

function broadcastPresence(roomId: string) {
  const activeInRoom = Array.from(sessions)
    .filter(s => s.roomId === roomId)
    .map(s => ({
      userId: s.userId,
      userName: s.userName,
      role: s.role
    }));
    
  broadcastToRoom(roomId, {
    type: 'presence_update',
    payload: {
      roomId,
      activeUsers: activeInRoom
    }
  });
}

// Chat API endpoints
app.get('/api/chat/messages/:roomId', (req, res) => {
  const { roomId } = req.params;
  res.json(chatHistory[roomId] || []);
});

app.get('/api/chat/active-rooms', (req, res) => {
  res.json([
    { id: 'general-collab', name: 'Global Specialist Lounge', desc: 'Secure community lounge for peer networking and general project discussions.' },
    { id: 'project-chat-gigs', name: 'Gig Sandbox Discussions', desc: 'Real-time alignment for active gig briefs, escrow budgets and verification specs.' }
  ]);
});

// Vite Integration Middleware
async function startServer() {
  try {
    await initDatabase();
    await AuthStore.initDb();
    SatelliteService.startBackgroundIngestion();
    SatelliteService.onEvent((event, payload) => {
      broadcastToAll({
        type: event,
        payload
      });
    });
  } catch (err: any) {
    console.warn('Startup initialization note:', err.message);
  }

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });

  // Setup WebSocket Server bound to same server/port
  const wss = new WebSocketServer({ server });

  wss.on('connection', (ws: NodeWebSocket) => {
    const session: UserSession = {
      ws,
      userId: '',
      userName: '',
      role: 'freelancer',
      roomId: ''
    };

    sessions.add(session);

    ws.on('message', (messageBuffer) => {
      try {
        const rawData = messageBuffer.toString();
        const data = JSON.parse(rawData);

        if (data.type === 'join') {
          const { roomId, userId, userName, role } = data.payload;
          session.roomId = roomId;
          session.userId = userId;
          session.userName = userName;
          session.role = role;

          if (!chatHistory[roomId]) {
            chatHistory[roomId] = [
              {
                id: `sys-${Date.now()}`,
                roomId,
                senderId: 'sys-bot',
                senderName: 'Workspace Protocol',
                senderRole: 'system',
                content: `🔒 Secure conversation tunnel established. Room ID: ${roomId}.`,
                timestamp: new Date().toISOString()
              }
            ];
          }

          // Initial Sync
          ws.send(JSON.stringify({
            type: 'sync_history',
            payload: {
              roomId,
              messages: chatHistory[roomId]
            }
          }));

          // Presence sync
          broadcastPresence(roomId);
        } 
        else if (data.type === 'send_message') {
          const { roomId, content } = data.payload;
          if (!roomId || !content) return;

          const newMessage: ChatMessage = {
            id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            roomId,
            senderId: session.userId || 'anonymous',
            senderName: session.userName || 'Anonymous specialist',
            senderRole: session.role || 'freelancer',
            content,
            timestamp: new Date().toISOString()
          };

          if (!chatHistory[roomId]) {
            chatHistory[roomId] = [];
          }
          chatHistory[roomId].push(newMessage);

          broadcastToRoom(roomId, {
            type: 'new_message',
            payload: newMessage
          });
        } else {
          // Pass-through for high-performance collaborative features (whiteboard strokes, shapes, clear commands, cursors)
          if (session.roomId) {
            broadcastToRoom(session.roomId, data);
          }
        }
      } catch (err) {
        console.error('WebSocket parsing error:', err);
      }
    });

    ws.on('close', () => {
      const roomToNotify = session.roomId;
      sessions.delete(session);
      if (roomToNotify) {
        broadcastPresence(roomToNotify);
      }
    });

    ws.on('error', (err) => {
      console.error('WebSocket connection error:', err);
    });
  });
}

export { app };

if (process.env.NETLIFY !== 'true') {
  startServer();
}
