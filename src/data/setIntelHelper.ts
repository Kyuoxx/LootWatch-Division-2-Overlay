import { findVerifiedGearStats } from './verifiedGearStats';
import type { DivisionCatalogItem } from '../types/lootwatch';

export type PopularityGrade = 'S' | 'A' | 'B' | 'C' | 'D';

export interface SetBonusIntel {
  kind: 'brand' | 'gear_set';
  coreLabel: string;
  coreTone: 'red' | 'blue' | 'yellow' | 'omni';
  weaponSynergy: string;
  pieceBonuses: Array<{ label: string; text: string }>;
  popularityGrade?: PopularityGrade;
  popularityNote?: string;
}

interface BrandGradeInfo {
  grade: PopularityGrade;
  note: string;
  weapon?: string;
}

const BRAND_POPULARITY: Record<string, BrandGradeInfo> = {
  'grupo sombra': { grade: 'S', note: 'Best-in-slot 1pc Crit Damage for nearly every DPS build.', weapon: 'All Weapons' },
  'ceska vyroba': { grade: 'S', note: 'Staple 1pc Crit Chance piece used across Red & Hybrid DPS.', weapon: 'All Weapons' },
  'providence defense': { grade: 'S', note: 'Classic all-purpose headshot & crit DPS 3-piece core.', weapon: 'All Weapons' },
  'overlord armaments': { grade: 'S', note: 'S-tier mainly for Fox’s Prayer kneepads & Rifle builds.', weapon: 'Rifles & All Weapons' },
  'petrov defense': { grade: 'S', note: 'S-tier mainly for Contractor’s Gloves & LMG builds.', weapon: 'LMGs & All Weapons' },
  'empress international': { grade: 'S', note: 'King of skill damage & turret/drone builds (3pc Skill Efficiency).', weapon: 'Skill Builds (Capacitor / Harmony)' },
  'fenris group': { grade: 'A', note: 'Go-to 1pc Assault Rifle damage bonus for AR DPS.', weapon: 'Assault Rifles' },
  'sokolov concern': { grade: 'A', note: 'Top 1pc SMG damage + Crit Damage/Chance bonuses.', weapon: 'Submachine Guns (SMG)' },
  'hana u': { grade: 'A', note: 'Strong skill/hybrid staple with 1pc Skill Haste & 2pc Skill Damage.', weapon: 'Skill & Hybrid Builds' },
  'airaldi holdings': { grade: 'A', note: 'Best brand for Marksman Rifle & Headshot one-shot builds.', weapon: 'Marksman Rifles' },
  'brazos de arcabuz': { grade: 'A', note: 'Meta hybrid brand (2pc gives +1 Skill Tier; Picaro’s Holster).', weapon: 'Hybrid & Skill Builds' },
  'walker harris': { grade: 'A', note: 'Clean 1pc Weapon Damage & 2pc Damage to Armor.', weapon: 'All Weapons' },
  'belstone armory': { grade: 'A', note: 'Top survivability splash (1pc Armor Regen, 2pc Armor on Kill).', weapon: 'All Weapons' },
  'golan gear': { grade: 'A', note: 'Core Status Effects & Armor Regen piece (Eclipse/Vile/Tank).', weapon: 'Status & Tank Builds' },
  'alps summit': { grade: 'A', note: 'Best-in-slot healer brand (1pc Repair Skills).', weapon: 'Healer / Support Builds' },
  'lengmo': { grade: 'A', note: 'Strong explosive resistance & 3pc LMG Damage powerhouse.', weapon: 'Light Machine Guns (LMG)' },
  'badger tuff': { grade: 'B', note: 'Solid Shotgun damage & Armor on Kill (Ammo Dump / Zero F’s).', weapon: 'Shotguns' },
  'china light': { grade: 'B', note: 'Explosive Damage staple for mortar/seeker/sticky skill builds.', weapon: 'Explosive Skill Builds' },
  'douglas and harding': { grade: 'B', note: 'Top Pistol damage brand (Punch Drunk mask for Headhunter).', weapon: 'Pistols & Sidearms' },
  'gila guard': { grade: 'B', note: 'Classic Tank/Armor brand (1pc Total Armor & 3pc Armor Regen).', weapon: 'Tank / Shield Builds' },
  'habsburg guard': { grade: 'B', note: 'Strong Headshot + MMR bonus for sniper builds.', weapon: 'Marksman Rifles' },
  'murakami industries': { grade: 'B', note: 'Good Skill Duration & Repair Skills utility.', weapon: 'Skill / Healer Builds' },
  'richter and kaiser': { grade: 'B', note: 'Solid Incoming Repairs for shield/tank sustain.', weapon: 'Tank & Healer Builds' },
  'wyvern wear': { grade: 'B', note: 'Clean 1pc Skill Damage splash for turret/drone builds.', weapon: 'Skill Builds' },
  'yaahl gear': { grade: 'B', note: 'Dark Zone/PvP Pulse Resistance & Hazard Protection staple.', weapon: 'PvP / Hazard Builds' },
  'palisade steelworks': { grade: 'B', note: 'Strong 1pc Armor on Kill for solo sustain.', weapon: 'All Weapons' },
  'zwiadowka': { grade: 'B', note: 'Great Magazine Size & Rifle damage bonus (Eagle’s Grasp).', weapon: 'Rifles & High-ROF Weapons' },
  'imminence armaments': { grade: 'B', note: 'Threat & Weapon Damage brand for shield/aggressive play.', weapon: 'SMGs & Shotguns' },
  'electrique': { grade: 'C', note: 'Niche Status Effects & SMG damage option.', weapon: 'SMGs & Status Builds' },
  'legatus': { grade: 'C', note: 'Specialty Swap Speed & Weapon Damage brand.', weapon: 'Versatile / Weapon-Swap Builds' },
  'shiny monkey': { grade: 'C', note: 'Niche Skill Duration / Status niche brand.', weapon: 'Skill Builds' },
  '5 11 tactical': { grade: 'C', note: 'Situational Health/Hazard Protection tank piece.', weapon: 'Tank / Hazard Builds' },
};

function norm(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function detectWeaponSynergy(text: string): string {
  const s = text.toLowerCase();
  const hits: string[] = [];
  if (s.includes('assault rifle')) hits.push('Assault Rifles');
  if (s.includes('marksman rifle') || s.includes('mmr')) hits.push('Marksman Rifles');
  if (s.includes('submachine') || /\bsmg\b/.test(s)) hits.push('SMGs');
  if (s.includes('light machine') || /\blmg\b/.test(s)) hits.push('LMGs');
  if (s.includes('shotgun')) hits.push('Shotguns');
  if (/\brifle\b/.test(s) && !s.includes('assault rifle') && !s.includes('marksman rifle')) hits.push('Rifles');
  if (s.includes('pistol') || s.includes('sidearm')) hits.push('Pistols');
  if (hits.length > 0) return hits.join(' · ');
  if (s.includes('skill damage') || s.includes('repair skill') || s.includes('skill tier') || s.includes('status effect')) {
    return 'Skill / Hybrid Builds (Capacitor, Harmony, Test Subject)';
  }
  if (s.includes('headshot')) return 'Precision Weapons (MMR / Rifle / Pistol)';
  if (s.includes('crit') || s.includes('weapon damage') || s.includes('rate of fire') || s.includes('weapon handling')) {
    return 'All Weapons';
  }
  return 'All Weapons (Flexible)';
}

function findBrandGrade(name: string): BrandGradeInfo {
  const key = norm(name);
  for (const [k, info] of Object.entries(BRAND_POPULARITY)) {
    if (key.includes(k)) return info;
  }
  return { grade: 'C', note: 'Situational or niche brand used in specialized builds.' };
}

/** Builds complete piece-by-piece bonus intel, weapon synergy, core fit & popularity grade. */
export function getSetBonusIntel(item: DivisionCatalogItem): SetBonusIntel | null {
  if (item.category !== 'brand' && item.category !== 'gear_set') return null;

  const isBrand = item.category === 'brand';
  const verified = findVerifiedGearStats(item.name);

  // Determine Core Type (stat name only — no color word or truncation)
  let coreTone: SetBonusIntel['coreTone'] = 'red';
  let coreLabel = 'Weapon Damage';
  const coreHint = `${verified?.defaultCore ?? ''} ${item.coreType ?? ''}`.toLowerCase();
  if (coreHint.includes('blue') || coreHint.includes('armor')) {
    coreTone = 'blue';
    coreLabel = 'Armor';
  } else if (coreHint.includes('yellow') || coreHint.includes('skill')) {
    coreTone = 'yellow';
    coreLabel = 'Skill Tier';
  } else if (coreHint.includes('tri') || coreHint.includes('omni')) {
    coreTone = 'omni';
    coreLabel = 'Mixed Core';
  }

  // Piece-by-piece bonuses (1pc/2pc/3pc for Brands, 2pc/3pc/4pc for Gear Sets)
  const bonusesRaw = verified?.bonuses ?? [];
  const pieceBonuses: Array<{ label: string; text: string }> = [];

  if (isBrand) {
    for (let i = 0; i < bonusesRaw.length; i++) {
      pieceBonuses.push({ label: `${i + 1}-Piece`, text: bonusesRaw[i] });
    }
    if (pieceBonuses.length === 0 && item.description) {
      pieceBonuses.push({ label: 'Bonuses', text: item.description });
    }
  } else {
    // Gear sets: bonuses[0] = 2pc, bonuses[1] = 3pc, bonuses[2] = 4pc talent name
    if (bonusesRaw[0]) pieceBonuses.push({ label: '2-Piece', text: bonusesRaw[0] });
    if (bonusesRaw[1]) pieceBonuses.push({ label: '3-Piece', text: bonusesRaw[1] });
    const descTrim = (item.description ?? '').trim();
    const talentName = (bonusesRaw[2] ?? '').trim();
    const alreadyStartsWithTalent =
      Boolean(talentName) &&
      descTrim.toLowerCase().startsWith(talentName.toLowerCase());
    const fourPcText = talentName
      ? descTrim
        ? alreadyStartsWithTalent
          ? descTrim
          : `${talentName} — ${descTrim}`
        : talentName
      : descTrim || 'Unique 4-piece gear set talent.';
    pieceBonuses.push({ label: '4-Piece', text: fourPcText });
  }

  const combinedText = `${item.name} ${bonusesRaw.join(' ')} ${item.description ?? ''}`;
  const gradeInfo = isBrand ? findBrandGrade(item.name) : undefined;

  return {
    kind: isBrand ? 'brand' : 'gear_set',
    coreLabel,
    coreTone,
    weaponSynergy: gradeInfo?.weapon || detectWeaponSynergy(combinedText),
    pieceBonuses,
    popularityGrade: gradeInfo?.grade,
    popularityNote: gradeInfo?.note,
  };
}
