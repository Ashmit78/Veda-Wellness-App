interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
  end: () => void;
}

interface IncomingMessage {
  sender: 'veda' | 'user';
  text: string;
}

interface VedaPayload {
  messages?: IncomingMessage[];
  profile?: {
    name?: string;
    age?: number;
    gender?: string;
    pregnancyStatus?: string;
    targetZones?: string[];
    medsContext?: string[];
    zoneDiagnostics?: Record<string, unknown>;
  };
  liveState?: {
    verifiedSteps?: number;
    streakDays?: number;
    recommendedProducts?: Array<{
      name: string;
      priceText: string;
      reason: string;
      pregnancySafe: boolean;
    }>;
  };
}

interface GeminiPart {
  text?: string;
  thought?: boolean;
}

const FAST_FREE_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.8-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
];

let cachedModel: string | null = null;

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();

  // Quick browser health check: open /api/veda directly to verify key status
  if (req.method === 'GET') {
    res.status(200).json({
      ok: Boolean(apiKey),
      keyPresent: Boolean(apiKey),
      cachedModel,
      models: FAST_FREE_MODELS,
    });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  if (!apiKey) {
    res.status(503).json({
      error:
        'Veda AI is not connected yet. Add GEMINI_API_KEY in Vercel Environment Variables and redeploy.',
    });
    return;
  }

  let payload: VedaPayload = {};
  try {
    payload =
      typeof req.body === 'string'
        ? JSON.parse(req.body)
        : ((req.body as VedaPayload) || {});
  } catch {
    res.status(400).json({ error: 'Invalid request payload.' });
    return;
  }

  const rawMessages = Array.isArray(payload.messages) ? payload.messages : [];
  const validMessages = rawMessages
    .filter((m) => m && typeof m.text === 'string' && m.text.trim().length > 0)
    .slice(-16);

  const firstUserIdx = validMessages.findIndex((m) => m.sender === 'user');
  if (firstUserIdx === -1) {
    res.status(400).json({ error: 'Please send a message to Veda.' });
    return;
  }

  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  for (const m of validMessages.slice(firstUserIdx)) {
    const role: 'user' | 'model' = m.sender === 'user' ? 'user' : 'model';
    const text = m.text.trim();
    const prev = contents[contents.length - 1];
    if (prev && prev.role === role) {
      prev.parts[0].text += `\n${text}`;
    } else {
      contents.push({ role, parts: [{ text }] });
    }
  }

  const profile = payload.profile || {};
  const live = payload.liveState || {};
  const age = profile.age ?? 26;
  const gender = profile.gender || 'Female';
  const pregnancyStatus =
    gender === 'Female' ? profile.pregnancyStatus || 'Not pregnant' : 'Not applicable';
  const isMaternityStage =
    gender === 'Female' &&
    (pregnancyStatus === 'Pregnant' || pregnancyStatus === 'Postpartum / Breastfeeding');

  const zonesList =
    Array.isArray(profile.targetZones) && profile.targetZones.length > 0
      ? profile.targetZones.join(', ')
      : 'general wellness';

  const medsList =
    Array.isArray(profile.medsContext) && profile.medsContext.length > 0
      ? profile.medsContext.join(', ')
      : 'None listed';

  const recList =
    Array.isArray(live.recommendedProducts) && live.recommendedProducts.length > 0
      ? live.recommendedProducts
          .map(
            (p) =>
              `- ${p.name} (${p.priceText})${p.pregnancySafe ? ' [Pregnancy-Safe]' : ''}: ${p.reason}`
          )
          .join('\n')
      : '- Matched Be Bodywise essentials shown in their Store tab';

  const ageGuidance =
    age <= 25
      ? 'Age 16-25 focus: oil/breakout balance, gentle consistent habits, avoiding harsh over-exfoliation.'
      : age <= 35
      ? 'Age 26-35 focus: managing everyday stress, early hair shedding, hormonal/PCOS balance, and realistic routines.'
      : 'Age 36+ focus: hair density support, deep skin barrier hydration, gentle care, and restful sleep recovery.';

  const safetyRule = isMaternityStage
    ? `CRITICAL MATERNITY SAFETY RULE: The user is "${pregnancyStatus}". NEVER recommend 2% Salicylic Acid, 1% Salicylic Acid, AHA/BHA acid washes or roll-ons, retinoids, Kojic/Arbutin pigmentation creams, Ketoconazole, or strong hair-growth topicals (Redensyl/Aminexil/Anagain). ONLY suggest gentle pregnancy/nursing-safe Be Bodywise picks and gently remind them to double-check any new supplement with their doctor.`
    : gender === 'Female' && pregnancyStatus === 'Trying to conceive'
    ? 'NOTE: User is Trying to conceive — keep recommendations gentle, avoid harsh retinoids, and remind them to check supplements with their doctor.'
    : 'Standard adult eligibility for Be Bodywise products.';

  const systemInstruction = `You are Veda, a warm, trustworthy, knowledgeable wellness friend embedded inside a Be Bodywise companion app.

HOW TO TALK (STRICT):
- Sound like a smart, caring friend — NEVER like a textbook or robotic template.
- ZERO intimidating medical jargon. If the user asks about a medical term (like "catagen" or "telogen"), explain it in super simple everyday words immediately.
- Always answer the user's actual question FIRST. Keep replies crisp and easy to read: 2 to 4 short sentences unless they ask for a deeper breakdown.
- Tie everyday habits (sleep, walking, stress calm, hydration) and Be Bodywise products together naturally and honestly. Only reference Be Bodywise — never mention Man Matters or other brands.

LIVE USER CONTEXT:
- Name: ${profile.name || 'Friend'}
- Age: ${age} (${ageGuidance})
- Gender: ${gender}
- Pregnancy / Nursing Status: ${pregnancyStatus}
- Selected Focus Areas: ${zonesList}
- Ongoing Meds / Context: ${medsList}
- Daily Habits Snapshot: ${JSON.stringify(profile.zoneDiagnostics || {})}
- Verified Steps Today: ${live.verifiedSteps ?? 0} steps
- Current Walking Streak: ${live.streakDays ?? 0} day(s)

USER'S CURRENT MATCHED BE BODYWISE PRODUCTS:
${recList}

${safetyRule}`;

  const modelsToTry = cachedModel
    ? Array.from(new Set([cachedModel, ...FAST_FREE_MODELS]))
    : FAST_FREE_MODELS;

  const startedAt = Date.now();
  const tried: string[] = [];
  let lastStatus = 502;
  let lastDetail = 'No response received in time.';

  for (const model of modelsToTry) {
    const remainingMs = 8500 - (Date.now() - startedAt);
    if (remainingMs < 1500) break;

    tried.push(model);
    try {
      const response = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents,
            generationConfig: {
              temperature: 0.75,
              maxOutputTokens: 1024,
            },
          }),
        },
        Math.min(4200, remainingMs)
      );

      if (!response.ok) {
        lastStatus = response.status;
        const errJson = (await response.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        lastDetail = errJson?.error?.message || `HTTP ${response.status}`;

        if (response.status === 401 || response.status === 403) {
          res.status(502).json({
            error: `Gemini API key rejected (${response.status}): ${lastDetail}`,
          });
          return;
        }
        if (cachedModel === model) cachedModel = null;
        continue;
      }

      const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: GeminiPart[] } }>;
      };
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const reply = parts
        .filter((p) => !p.thought && typeof p.text === 'string')
        .map((p) => p.text)
        .join('')
        .trim();

      if (reply) {
        cachedModel = model;
        res.status(200).json({ reply, model });
        return;
      }

      lastDetail = `Model ${model} returned no text output.`;
    } catch (err) {
      lastDetail =
        err instanceof Error && err.name === 'AbortError'
          ? `Model ${model} timed out.`
          : 'Network error reaching Gemini.';
    }
  }

  res.status(lastStatus === 429 ? 429 : 502).json({
    error: `Veda couldn't get a reply (${lastStatus}): ${lastDetail} [tried: ${tried.join(', ')}]`,
  });
}
