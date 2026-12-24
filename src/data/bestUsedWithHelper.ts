import type { DivisionCatalogItem } from '../types/lootwatch';

export interface BestUsedWithResult {
  summary: string;
  items: Array<{ name: string; role: string }>;
}

const SYNERGY_RULES: Array<{
  match: RegExp;
  summary: string;
  items: Array<{ name: string; role: string }>;
}> = [
  {
    match: /striker/i,
    summary: 'Highest sustained DPS meta — pair fast-RPM weapons with crit pieces.',
    items: [
      { name: "St. Elmo's Engine", role: 'Exotic AR · Shock CC & crit' },
      { name: 'Ouroboros', role: 'Exotic SMG · Extreme stack speed' },
      { name: "Coyote's Mask", role: 'Exotic Mask · Team CHC/CHD' },
      { name: 'ACS-12 / Lefty', role: 'Stack builder (fast pellets)' },
      { name: 'Ceska Vyroba s.r.o.', role: '1pc +10% Crit Chance' },
      { name: 'Grupo Sombra S.A.', role: '1pc +15% Crit Damage' },
    ],
  },
  {
    match: /heartbreaker/i,
    summary: 'Pulse-driven Bruiser DPS — stack bonus armor and amplified weapon damage.',
    items: [
      { name: 'Kingbreaker', role: 'Perfect Flatline (Pulsed DMG)' },
      { name: 'ACS-12 (Flatline)', role: 'Fast bonus armor stack builder' },
      { name: 'Technician', role: 'Linked Laser Pointer (auto-Pulse)' },
      { name: 'Memento', role: 'Exotic Backpack · Solo hybrid' },
      { name: 'Ceska Vyroba s.r.o.', role: 'Crit Chance cap' },
    ],
  },
  {
    match: /hunter.?s fury/i,
    summary: 'Aggressive close-quarters run-and-gun with Armor on Kill & disorient.',
    items: [
      { name: 'Scorpio', role: 'Exotic Shotgun · Stun-lock CC' },
      { name: 'Ouroboros', role: 'Exotic SMG · Burst DPS' },
      { name: 'Dark Winter', role: 'Named SMG · Perfect Killer' },
      { name: 'Memento', role: 'Exotic Backpack · Trophies & regen' },
      { name: 'Sokolov Concern', role: '1pc +10% SMG Damage' },
      { name: 'Badger Tuff', role: '1pc +10% Shotgun Damage' },
    ],
  },
  {
    match: /negotiator/i,
    summary: 'Crit-spreading crowd control — melt multiple enemies simultaneously.',
    items: [
      { name: "St. Elmo's Engine", role: 'High crit AR & shock rounds' },
      { name: "Coyote's Mask", role: 'Exotic Mask · Crit cap boost' },
      { name: 'Grupo Sombra S.A.', role: '1pc +15% Crit Damage' },
      { name: 'Ceska Vyroba s.r.o.', role: '1pc +10% Crit Chance' },
    ],
  },
  {
    match: /aces|hotshot|airaldi|habsburg|white death|nemesis|mantis/i,
    summary: 'One-shot Marksman Rifle precision build powered by Headhunter chains.',
    items: [
      { name: 'The White Death', role: 'Highest single-shot MMR HSD' },
      { name: 'Hotshot', role: '4pc Determined auto-reload synergy' },
      { name: 'Chainkiller', role: 'Perfect Headhunter Chest' },
      { name: 'The Gift / Vigilance', role: 'Backpack +25% Weapon DMG' },
      { name: 'Airaldi Holdings', role: 'MMR & Headshot DMG' },
      { name: 'Habsburg Guard', role: 'Headshot & MMR bonuses' },
    ],
  },
  {
    match: /eclipse|vile|status|golan/i,
    summary: 'Chain-spreading elemental status control for Heroic & Legendary rooms.',
    items: [
      { name: 'Vile', role: 'Exotic Mask · Status DoT tick' },
      { name: 'Scorpio', role: 'Instant Poison/Disorient/Shock' },
      { name: 'The Courier', role: 'Perfect Creeping Death' },
      { name: 'Everlasting Gaze', role: 'Perfect Perpetuation' },
      { name: 'Golan Gear Ltd.', role: '1pc +10% Status Effects' },
    ],
  },
  {
    match: /future initiative|alps|healer|measured assembly/i,
    summary: 'Dedicated team healer keeping full-armor damage amplification active.',
    items: [
      { name: 'BTSU Datagloves', role: 'Hive overcharge & team reset' },
      { name: 'The Setup', role: 'Perfect Opportunistic debuff' },
      { name: 'Scorpio', role: 'Boss debuff & crowd control' },
      { name: 'Alps Summit Armament', role: '1pc +20% Repair Skills' },
    ],
  },
  {
    match: /empress|hana.?u|wyvern|capacitor|harmony/i,
    summary: 'AFK/Active Skill Damage powerhouse scaling turret & drone output.',
    items: [
      { name: 'Capacitor', role: 'Exotic AR · +60% Skill DMG stacks' },
      { name: 'Harmony', role: 'Named Rifle · Perfectly In Sync' },
      { name: 'Waveform', role: 'Exotic Holster · Rotating Skill DMG' },
      { name: 'Empress International', role: '3pc Skill Efficiency staple' },
      { name: 'Hana-U Corporation', role: '2pc Skill Damage + Haste' },
    ],
  },
  {
    match: /foundry|aegis|gila|belstone|bulwark|tank/i,
    summary: 'High-survivability shield & armor regen frontline anchor.',
    items: [
      { name: 'Catharsis', role: 'Exotic Mask · Vicious Cycle heal' },
      { name: 'Liberty', role: 'Exotic Pistol · Shield repair' },
      { name: 'Belstone Armory', role: '1pc Armor Regen & 2pc AoK' },
      { name: 'Gila Guard', role: '1pc +5% Total Armor' },
    ],
  },
  {
    match: /st\.?\s*elmo|eagle bearer|famas|police m4|carbine 7|kingbreaker|lexington|f2000/i,
    summary: 'Top-tier Assault Rifle DPS platform — shine with Crit & DTTOC.',
    items: [
      { name: "Striker's Battlegear", role: 'Best sustained AR DPS set' },
      { name: 'Fenris Group AB', role: '1pc +10% Assault Rifle DMG' },
      { name: "Coyote's Mask", role: 'Exotic Mask · Crit boost' },
      { name: 'Grupo Sombra S.A.', role: '1pc +15% Crit Damage' },
      { name: 'Ceska Vyroba s.r.o.', role: '1pc +10% Crit Chance' },
    ],
  },
  {
    match: /ouroboros|lady death|dark winter|chatterbox|backfire|sokolov/i,
    summary: 'Close-range high-burst SMG setup — stack Crit Damage fast.',
    items: [
      { name: "Hunter's Fury", role: 'Best CQC SMG gear set' },
      { name: "Striker's Battlegear", role: 'Boss melt high-RPM stacks' },
      { name: 'Sokolov Concern', role: '1pc +10% SMG Damage' },
      { name: 'Memento', role: 'Solo survivability & trophies' },
    ],
  },
  {
    match: /pestilence|bullet king|iron lung|bluescreen|petrov|lengmo/i,
    summary: 'Suppressive LMG powerhouse — boost Weapon Handling & Damage to Armor.',
    items: [
      { name: "Contractor's Gloves", role: 'Named Petrov · +8% DTA' },
      { name: 'Lengmo', role: '3pc +30% LMG Damage' },
      { name: "Fox's Prayer", role: 'Named Overlord · +8% DTTOC' },
      { name: 'Gunner', role: 'Spec · Free ammo & Armor on Kill' },
    ],
  },
];

/** Returns recommended synergistic items/sets to pair with the currently viewed item. */
export function getBestUsedWith(item: DivisionCatalogItem): BestUsedWithResult {
  const ctx = `${item.name} ${item.subtype ?? ''} ${item.description ?? ''}`;
  for (const rule of SYNERGY_RULES) {
    if (rule.match.test(ctx)) {
      return {
        summary: rule.summary,
        items: rule.items.filter(
          (i) => i.name.toLowerCase() !== item.name.toLowerCase()
        ),
      };
    }
  }

  // Fallback by core type
  const core = (item.coreType ?? '').toLowerCase();
  if (core.includes('blue')) {
    return {
      summary: 'Pairs well with shield, armor regen, and bruiser DPS pieces.',
      items: [
        { name: 'Memento', role: 'Exotic Backpack · Hybrid armor/DPS' },
        { name: 'Belstone Armory', role: '1pc Armor Regen & 2pc AoK' },
        { name: 'Scorpio', role: 'Exotic Shotgun · CC & debuff' },
      ],
    };
  }
  if (core.includes('yellow')) {
    return {
      summary: 'Pairs well with skill-tier weapons and Skill Damage/Haste brands.',
      items: [
        { name: 'Capacitor', role: 'Exotic AR · Scales off Skill Tiers' },
        { name: 'Empress International', role: '3pc Skill Efficiency staple' },
        { name: 'Waveform', role: 'Exotic Holster · Skill DMG' },
      ],
    };
  }
  return {
    summary: 'Pairs well with standard Red DPS crit & multiplicative damage staples.',
    items: [
      { name: "Fox's Prayer", role: 'Named Kneepads · +8% DTTOC' },
      { name: "Contractor's Gloves", role: 'Named Gloves · +8% DTA' },
      { name: "Coyote's Mask", role: 'Exotic Mask · Team CHC/CHD' },
      { name: 'Grupo Sombra S.A.', role: '1pc +15% Crit Damage' },
    ],
  };
}
