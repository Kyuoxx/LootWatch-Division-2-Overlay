import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const VALID_LOCATIONS = [
  "DZ East",
  "DZ South",
  "DZ West",
  "White House",
  "Downtown West",
  "Downtown East",
  "Federal Triangle",
  "Judiciary Square",
  "Foggy Bottom",
  "West End",
  "Constitution Hall",
  "West Potomac Park",
  "East Mall",
  "Southwest",
  "Civic Center",
  "Two Bridges",
  "Financial District",
  "Battery Park",
  "DUMBO",
  "Brooklyn Heights",
  "Downtown Brooklyn",
  "Red Hook",
  "Central Park South",
  "Central Park Mid (The Mall)",
  "Central Park Reservoir",
  "Central Park North",
];

const GEAR_SETS = [
  "Striker's Battlegear",
  "Heartbreaker",
  "Hotshot",
  "Foundry Bulwark",
  "Future Initiative",
  "Eclipse Protocol",
  "Hunters Fury",
  "Negotiators Dilemma",
  "Aces & Eights",
  "Ongoing Directive",
  "Refactor",
  "Tipping Scales",
  "True Patriot",
  "Tip of the Spear",
  "Umbra Initiative",
  "Rigger",
  "Cavalier",
  "Aegis",
  "System Corruption",
  "Breaking Point",
  "Virtuoso",
  "Ortiz: Exuro",
];

const GREY_LOOT = [
  // Weapon Types
  "Assault Rifles",
  "SMGs",
  "LMGs",
  "Rifles",
  "Marksman Rifles",
  "Shotguns",
  "Pistols",
  // Gear Slots & Mods
  "Masks",
  "Backpacks",
  "Chest Pieces",
  "Gloves",
  "Holsters",
  "Kneepads",
  "Gear Mods",
  "Skill Mods",
  // Brand Sets (grey/white/silver icons)
  "Providence Defense",
  "Grupo Sombra S.A.",
  "Ceska Vyroba s.r.o.",
  "Fenris Group AB",
  "Sokolov Concern",
  "Petrov Defense Group",
  "Overlord Armaments",
  "Gila Guard",
  "Belstone Armory",
  "Brazos de Arcabuz",
  "Empress International",
  "Hana-U Corporation",
  "China Light Industries",
  "Wyvern Wear",
  "Lengmo",
  "Palisade Steelworks",
  "Habsburg Guard",
  "Uzina Getica",
  "Murakami Industries",
  "Alps Summit Armament",
  "Airaldi Holdings",
  "Badger Tuff",
  "5.11 Tactical",
  "Douglas & Harding",
  "Richter & Kaiser GmbH",
  "Yaahl Gear",
  "Walker, Harris & Co.",
  "Electrique",
  "Shiny Monkey Gear",
  "Zwiadowka Sp. z o.o.",
  "Imminence Armaments",
  "Unit Alloys",
  "Golan Gear Ltd",
];

const GEAR_SET_LOOKUP = new Map(GEAR_SETS.map((name) => [name.toLowerCase(), name]));
const GREY_LOOT_LOOKUP = new Map(GREY_LOOT.map((name) => [name.toLowerCase(), name]));
const LOCATION_LOOKUP = new Map(VALID_LOCATIONS.map((name) => [name.toLowerCase(), name]));

interface RawEntry {
  locationName?: string;
  iconSize?: string;
  iconColor?: string;
  targetLoot?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: "GEMINI_API_KEY secret is not set yet in Supabase Edge Function secrets.",
        }),
        { status: 503, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const { imageBase64, mimeType = "image/jpeg" } = (await req.json()) as {
      imageBase64?: string;
      mimeType?: string;
    };
    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: "Missing imageBase64" }),
        { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const prompt = [
      "You are an expert on Tom Clancy's The Division 2 reading a Mega Map screenshot with Targeted Loot enabled.",
      "",
      "CRITICAL RULE — READ ONLY THE LARGE, SEMI-TRANSPARENT, FADED ZONE ICONS. IGNORE ALL SMALL BRIGHT MISSION ICONS.",
      "- ZONE / DISTRICT ICONS: VERY LARGE (2x-3x bigger than mission pins), semi-transparent, softly faded into the map ground. Each district polygon and each red-outlined Dark Zone contains exactly ONE large faded icon.",
      "- MISSION ICONS (IGNORE): SMALL, BRIGHT, SOLID opaque white, bright neon green, or orange icons sitting on mission pins. Often they sit right next to or overlap a large faded zone icon — DO NOT read them!",
      "- COLOR RULE (STRICT):",
      "  * If the large faded icon is GREEN / TEAL -> it MUST be a Gear Set from the GREEN list below.",
      "  * If the large faded icon is GREY / SILVER -> it MUST be a Weapon, Gear Slot, Mod, or Brand Set from the GREY list below.",
      "- IGNORE orange archway/gate DZ checkpoints and any icons in dark water or out-of-bounds areas (Pentagon, DARPA, Manning Zoo, Camp White Oak, Tidal Basin).",
      "",
      "Washington D.C. zone positions:",
      "- DZ West: far top-left dark shaded area with red outline",
      "- West End: upper-left, east of DZ West",
      "- Foggy Bottom: mid-left, south of West End",
      "- Downtown West: north-center-left, east of West End",
      "- Downtown East: north-center, above the White House / Ellipse area",
      "- White House: center-left, west of the Ellipse circle",
      "- Constitution Hall: south-west of White House, north of the reflecting pool",
      "- West Potomac Park: south-west around the reflecting pool / Lincoln Memorial",
      "- Judiciary Square: north-center-right, east of Downtown East",
      "- Federal Triangle: center, between the Ellipse and East Mall",
      "- East Mall: east-center, west of DZ East",
      "- Southwest: south-east, south of East Mall & east of DZ South",
      "- DZ South: bottom-center dark shaded area with red outline",
      "- DZ East: far right dark shaded area with red outline",
      "",
      "If the screenshot shows NYC, Brooklyn, or Central Park instead, match its large faded zone icons to those zone names.",
      "",
      `VALID locationName: ${VALID_LOCATIONS.join(", ")}.`,
      `GREEN targetLoot (Gear Sets only): ${GEAR_SETS.join(", ")}.`,
      `GREY targetLoot (Weapons, Slots, Mods, Brand Sets only): ${GREY_LOOT.join(", ")}.`,
      "",
      "For EACH zone's large faded icon, FIRST report iconSize (must be \"large\"), iconColor (\"green\" or \"grey\"), and shape (brief description of the large faded emblem), THEN targetLoot.",
      'Return ONLY valid JSON: { "entries": [{ "locationName": string, "iconSize": "large", "iconColor": "green"|"grey", "shape": string, "targetLoot": string }] }.',
    ].join("\n");

    const gemRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: imageBase64 } },
              ],
            },
          ],
          generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
        }),
      }
    );

    if (!gemRes.ok) {
      const errText = await gemRes.text();
      return new Response(
        JSON.stringify({ error: `Vision API error (${gemRes.status}): ${errText.slice(0, 200)}` }),
        { status: 502, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const gemData = await gemRes.json();
    const rawText = gemData?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{"entries":[]}';
    const parsed = JSON.parse(rawText);
    const rawEntries: RawEntry[] = Array.isArray(parsed?.entries) ? parsed.entries : [];

    // Enforce server-side validation: large faded zone icons only, valid names, color-consistent loot.
    const seenLocations = new Set<string>();
    const entries: Array<{ locationName: string; targetLoot: string }> = [];

    for (const item of rawEntries) {
      const locKey = (item.locationName ?? "").trim().toLowerCase();
      const canonicalLoc = LOCATION_LOOKUP.get(locKey);
      if (!canonicalLoc || seenLocations.has(canonicalLoc)) continue;

      const size = (item.iconSize ?? "large").trim().toLowerCase();
      if (size !== "large") continue;

      const color = (item.iconColor ?? "").trim().toLowerCase();
      const lootKey = (item.targetLoot ?? "").trim().toLowerCase();

      let canonicalLoot: string | undefined;
      if (color === "green" || color === "teal") {
        canonicalLoot = GEAR_SET_LOOKUP.get(lootKey);
      } else if (color === "grey" || color === "gray" || color === "silver" || color === "white") {
        canonicalLoot = GREY_LOOT_LOOKUP.get(lootKey);
      } else {
        canonicalLoot = GEAR_SET_LOOKUP.get(lootKey) ?? GREY_LOOT_LOOKUP.get(lootKey);
      }

      if (!canonicalLoot) continue;

      seenLocations.add(canonicalLoc);
      entries.push({ locationName: canonicalLoc, targetLoot: canonicalLoot });
    }

    return new Response(
      JSON.stringify({ entries }),
      { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Scan failed" }),
      { status: 500, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  }
});
