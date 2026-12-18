// File: supabase/functions/scan-attendance/index.ts

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

function stripMarkdownFences(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenced && fenced[1]) return fenced[1].trim();
  return trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

const PROMPT = `You are reading a handwritten college class attendance register note for hours 1 through 5.
Extract:
1. "date": ISO date string "YYYY-MM-DD" if written on the note, otherwise null.
2. "dayOrder": integer 1..6 if written on the note (e.g. "DO 3" or "Day Order 3"), otherwise null.
3. "hours": array of 5 objects for hours 1..5:
   { "hour": 1..5, "absentees": string[] of roll numbers (digits only, e.g. "04", "42", "255113442"), "isBlank": boolean }
   Set "isBlank": true if the row has no writing or is crossed out / not held; set "isBlank": false if the hour was conducted (even if absentees is [] because nobody was absent).

Return ONLY valid JSON with no markdown fences or commentary.`;

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const apiKey = Deno.env.get('GEMINI_API_KEY') || Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) {
    console.error('scan-attendance: missing GEMINI_API_KEY secret');
    return jsonResponse(
      { error: 'Edge Function misconfigured: missing GEMINI_API_KEY secret' },
      500
    );
  }

  let requestPayload: string;
  try {
    const body = await req.json();
    const imageBase64 = body?.imageBase64;
    if (typeof imageBase64 !== 'string' || imageBase64.length === 0) {
      return jsonResponse({ error: 'Missing imageBase64 in request body' }, 400);
    }
    const mimeType =
      typeof body?.mimeType === 'string' && body.mimeType.length > 0
        ? body.mimeType
        : 'image/jpeg';

    // Serialize once and let the parsed body be GC-eligible immediately.
    requestPayload = JSON.stringify({
      contents: [
        {
          parts: [
            { text: PROMPT },
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
      },
    });
  } catch (err) {
    console.error('scan-attendance: invalid request JSON', err);
    return jsonResponse({ error: 'Invalid JSON request body' }, 400);
  }

  const model = Deno.env.get('GEMINI_MODEL') || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 25000);

  try {
    const aiRes = await fetch(endpoint, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: requestPayload,
    });
    requestPayload = '';

    if (!aiRes.ok) {
      const upstreamRaw = await aiRes.text().catch(() => '');
      let upstreamMsg = `Upstream AI error (${aiRes.status})`;
      if (upstreamRaw) {
        try {
          const parsedErr = JSON.parse(upstreamRaw);
          upstreamMsg = parsedErr?.error?.message || upstreamRaw.slice(0, 220);
        } catch {
          upstreamMsg = upstreamRaw.slice(0, 220);
        }
      }
      console.error('scan-attendance upstream failure:', aiRes.status, upstreamMsg);
      return jsonResponse(
        { error: upstreamMsg },
        aiRes.status >= 400 && aiRes.status < 600 ? aiRes.status : 502
      );
    }

    const aiJson = await aiRes.json();
    const rawText = aiJson?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawText !== 'string' || !rawText.trim()) {
      console.error('scan-attendance: empty AI candidate response', aiJson);
      return jsonResponse({ error: 'AI returned an empty response' }, 502);
    }

    const cleaned = stripMarkdownFences(rawText);
    let parsed: { date?: unknown; dayOrder?: unknown; hours?: unknown };
    try {
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error('scan-attendance: JSON.parse failed', parseErr, cleaned.slice(0, 300));
      return jsonResponse({ error: 'AI response was not valid JSON' }, 502);
    }

    const rawHours = Array.isArray(parsed?.hours) ? parsed.hours : [];
    const normalizedHours = [1, 2, 3, 4, 5].map((h) => {
      const match = rawHours.find((item: Record<string, unknown>) => Number(item?.hour) === h) as Record<string, unknown> | undefined;
      const absentees = Array.isArray(match?.absentees)
        ? match.absentees.map((x) => String(x))
        : [];
      return {
        hour: h,
        absentees,
        isBlank: match ? Boolean(match.isBlank) : true,
      };
    });

    const dayOrderNum = Number(parsed?.dayOrder);
    const dayOrder = Number.isInteger(dayOrderNum) && dayOrderNum >= 1 && dayOrderNum <= 6
      ? dayOrderNum
      : null;

    const dateStr = typeof parsed?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date.trim())
      ? parsed.date.trim()
      : null;

    return jsonResponse({
      date: dateStr,
      dayOrder,
      hours: normalizedHours,
    });
  } catch (err) {
    const isTimeout = err instanceof DOMException && err.name === 'AbortError';
    const message = isTimeout
      ? 'AI request timed out — please try again with a smaller/clearer photo'
      : (err instanceof Error ? err.message : 'Unexpected Edge Function error');
    console.error('scan-attendance exception:', err);
    return jsonResponse({ error: message }, isTimeout ? 504 : 500);
  } finally {
    clearTimeout(timeoutId);
  }
});
