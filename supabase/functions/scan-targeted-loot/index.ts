// Supabase Edge Function: scan-targeted-loot
// Accepts a base64 PNG/JPEG screenshot of The Division 2's Mega Map (Targeted Loot view)
// and uses Gemini Vision (server-side GEMINI_API_KEY secret) to extract zone -> targeted loot pairs.
//
// Deploy once:
//   supabase secrets set GEMINI_API_KEY=your_key_here
//   supabase functions deploy scan-targeted-loot

import { serve } from 'https://deno.land/std@0.208.0/http/server.ts';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const VALID_LOCATIONS = [
  'DZ East',
  'DZ South',
  'DZ West',
  'White House',
  'Downtown West',
  'Downtown East',
  'Federal Triangle',
  'Judiciary Square',
  'Foggy Bottom',
  'West End',
  'Constitution Hall',
  'West Potomac Park',
  'East Mall',
  'Southwest',
  'Civic Center',
  'Two Bridges',
  'Financial District',
  'Battery Park',
];

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  try {
    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: 'GEMINI_API_KEY secret is not configured on the scan-targeted-loot Edge Function.',
        }),
        { status: 503, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const { imageBase64, mimeType = 'image/jpeg' } = (await req.json()) as {
      imageBase64?: string;
      mimeType?: string;
    };
    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Missing imageBase64' }),
        { status: 400, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const prompt = [
      'You are reading a screenshot of Tom Clancy\'s The Division 2 Mega Map with Targeted Loot enabled.',
      `Only use location names from this exact list: ${VALID_LOCATIONS.join(', ')}.`,
      'For each visible zone/district/Dark Zone whose targeted loot icon is clearly visible, identify its exact targeted loot category (e.g. "Assault Rifles", "SMGs", "LMGs", "Rifles", "Marksman Rifles", "Shotguns", "Pistols", "Masks", "Backpacks", "Chest Pieces", "Gloves", "Holsters", "Kneepads", "Gear Mods", "Skill Mods", or the exact Brand Set / Gear Set name such as "Striker\'s Battlegear", "Providence Defense", "Grupo Sombra S.A.", "Ceska Vyroba s.r.o.", "Heartbreaker", "Hotshot", "Foundry Bulwark", etc.).',
      'Return ONLY valid JSON with shape: { "entries": [{ "locationName": string, "targetLoot": string }] }. Skip any zone you cannot read clearly.',
    ].join('\n');

    const gemRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: imageBase64 } },
              ],
            },
          ],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (!gemRes.ok) {
      const errText = await gemRes.text();
      return new Response(
        JSON.stringify({ error: `Vision API error (${gemRes.status}): ${errText.slice(0, 200)}` }),
        { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const gemData = await gemRes.json();
    const rawText = gemData?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{"entries":[]}';
    const parsed = JSON.parse(rawText);

    return new Response(
      JSON.stringify({ entries: Array.isArray(parsed?.entries) ? parsed.entries : [] }),
      { status: 200, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Scan failed' }),
      { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );
  }
});
