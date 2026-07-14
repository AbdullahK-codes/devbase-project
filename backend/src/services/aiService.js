const Incident = require("../models/Incident");
const ActivityLog = require("../models/ActivityLog");

const AI_API_KEY = process.env.AI_API_KEY;
const AI_MODEL = process.env.AI_MODEL || "llama-3.1-8b-instant";
const AI_API_URL = "https://api.groq.com/openai/v1/chat/completions";

const cache = new Map();
const CACHE_TTL = 15 * 60 * 1000;

function getStartOfToday() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function buildMessages(incidents, activities) {
  const incidentBlock = incidents.length
    ? incidents
        .map(
          (i) =>
            `- [${i.severity}] "${i.title}" (status: ${i.status}) — ${i.description?.slice(0, 200)}`,
        )
        .join("\n")
    : "No incidents created today.";

  const activityBlock = activities.length
    ? activities
        .map(
          (a) =>
            `- ${a.action} on ${a.resourceType || "N/A"} by ${a.userId?.name || "unknown"}${a.details?.title ? ` ("${a.details.title}")` : ""}`,
        )
        .join("\n")
    : "No activity logged today.";

  return [
    {
      role: "system",
      content: "You are a helpful analytics assistant for a team workspace. The app supports: creating/updating incidents, knowledge base articles, team member management, comments, notifications, and chat. Only recommend actions the team can take within these existing features (e.g., assign incidents, update statuses, create articles, review comments). Do NOT suggest external tools, automated systems, or features that don't exist. Return ONLY valid JSON with no markdown or code fences.",
    },
    {
      role: "user",
      content: `Analyze today's data and return a JSON object with these exact keys:
- "summary": string (2-3 sentence executive summary)
- "incidentAnalysis": string (breakdown by severity, status, notable incidents)
- "activityHighlights": string (key patterns from activity logs)
- "recommendations": array of strings (1-3 actionable suggestions)

=== Today's Incidents ===
${incidentBlock}

=== Today's Activity Log ===
${activityBlock}`,
    },
  ];
}

async function callAI(messages, retries = 1) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(AI_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${AI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages,
        max_tokens: 400,
        temperature: 0.3,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || "";
    }

    const errText = await res.text().catch(() => "");

    if (res.status === 429 && attempt < retries) {
      await new Promise((r) => setTimeout(r, 5000));
      continue;
    }

    if (res.status === 503 && attempt < retries) {
      await new Promise((r) => setTimeout(r, 3000));
      continue;
    }

    throw new Error(`AI API error ${res.status}: ${errText}`);
  }

  throw new Error("AI API unavailable after retries");
}

function parseJSON(text) {
  const cleaned = text.replace(/```(?:json)?/gi, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error("Failed to parse LLM response as JSON");
  }
}

async function generateDailySummary(organizationId) {
  const todayStart = getStartOfToday();

  const [incidents, activities] = await Promise.all([
    Incident.find({
      organizationId,
      createdAt: { $gte: todayStart },
    }).lean(),
    ActivityLog.find({
      organizationId,
      createdAt: { $gte: todayStart },
    })
      .populate("userId", "name")
      .lean(),
  ]);

  if (!incidents.length && !activities.length) {
    return {
      available: false,
      message: "No incidents or activity logged today.",
    };
  }

  const messages = buildMessages(incidents, activities);
  const raw = await callAI(messages);

  const parsed = parseJSON(raw);

  return {
    available: true,
    summary: parsed.summary || "",
    incidentAnalysis: parsed.incidentAnalysis || "",
    activityHighlights: parsed.activityHighlights || "",
    recommendations: parsed.recommendations || [],
    generatedAt: new Date().toISOString(),
    meta: {
      incidentCount: incidents.length,
      activityCount: activities.length,
      model: AI_MODEL,
    },
  };
}

async function getDailySummary(organizationId, bypassCache = false) {
  if (!bypassCache) {
    const cached = cache.get(organizationId);
    if (cached && Date.now() - cached.ts < CACHE_TTL) {
      return cached.data;
    }
  }

  const data = await generateDailySummary(organizationId);
  cache.set(organizationId, { data, ts: Date.now() });
  return data;
}

function invalidateCache(organizationId) {
  cache.delete(organizationId);
}

module.exports = { getDailySummary, invalidateCache };
