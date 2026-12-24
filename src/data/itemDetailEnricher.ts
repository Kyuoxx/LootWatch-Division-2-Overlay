import { TALENTS_SKILLS_SPECS_CATALOG } from './talentsSkillsSpecs';
import { findVerifiedWeaponStats } from './verifiedWeaponStats';
import { findVerifiedGearStats } from './verifiedGearStats';
import type { DivisionCatalogItem } from '../types/lootwatch';

export type StatBarColor = 'accent' | 'red' | 'blue' | 'yellow' | 'emerald' | 'sky';

export type WeaponClassKey = 'AR' | 'SMG' | 'LMG' | 'Rifle' | 'MMR' | 'Shotgun' | 'Pistol';

export interface ItemStatBar {
  key: string;
  label: string;
  value: string;
  percent: number;
  numericValue?: number;
  unit?: string;
  higherIsBetter?: boolean;
  color: StatBarColor;
  sublabel?: string;
}

export interface AvailableTalentEntry {
  name: string;
  description: string;
  locked?: boolean;
  rerollable?: boolean;
  slotLabel?: string;
  perfectLabel?: string;
}

export interface RollableAttributeEntry {
  group: 'Core' | 'Fixed' | 'Minor' | '3rd Attribute';
  name: string;
  maxRoll: string;
  color: 'red' | 'blue' | 'yellow' | 'neutral';
  native?: boolean;
  rerollable: boolean;
}

export interface BaseStatTile {
  label: string;
  value: string;
  accent?: 'red' | 'blue' | 'yellow' | 'emerald' | 'sky' | 'neutral';
}

export interface RecommendedBuildSpec {
  title: string;
  role: 'DPS' | 'Tank' | 'Skill' | 'Hybrid' | 'Healer';
  specialization: string;
  gearPairing: string;
  chestTalent: string;
  backpackTalent: string;
  skills: [string, string];
  coreRed: number;
  coreBlue: number;
  coreYellow: number;
  synergyTip: string;
}

export interface ItemDetailBlueprint {
  kind: 'weapon' | 'armor' | 'mod' | 'talent' | 'other';
  sectionTitle: string;
  coreType: 'Red' | 'Blue' | 'Yellow' | 'Omni' | null;
  coreLabel: string;
  coreBannerText: string;
  baseStatsGrid: BaseStatTile[];
  statBars: ItemStatBar[];
  coreSummary: string;
  modCompatibility: string;
  availableTalents: AvailableTalentEntry[];
  availableTalentsNote?: string;
  rollableAttributes: RollableAttributeEntry[];
  sources: string[];
  showRecommendedBuild: boolean;
  recommendedBuild: RecommendedBuildSpec;
}

export function isWeaponItem(item: DivisionCatalogItem): boolean {
  if (item.category === 'weapon') return true;
  if (item.category === 'exotic') {
    const slotLower = (item.slot ?? '').toLowerCase();
    if (slotLower === 'weapon') return true;
    return /rifle|smg|submachine|lmg|light machine|shotgun|marksman|mmr|pistol|sidearm|carbine|vector/i.test(
      `${item.subtype} ${item.tags.join(' ')}`
    );
  }
  return false;
}

export function isArmorItem(item: DivisionCatalogItem): boolean {
  if (
    item.category === 'named_gear' ||
    item.category === 'gear_set' ||
    item.category === 'brand'
  ) {
    return true;
  }
  if (item.category === 'exotic' && !isWeaponItem(item)) {
    return true;
  }
  return false;
}

export function getWeaponClassKey(item: DivisionCatalogItem): WeaponClassKey {
  const sub = `${item.subtype} ${item.name} ${item.tags.join(' ')}`.toLowerCase();
  if (
    sub.includes('submachine') ||
    /\bsmg\b/.test(sub) ||
    sub.includes('vector') ||
    sub.includes('ouroboros') ||
    sub.includes('lady death') ||
    sub.includes('dark winter') ||
    sub.includes('chatterbox') ||
    sub.includes('backfire') ||
    sub.includes('mp5') ||
    sub.includes('mp7') ||
    sub.includes('p90')
  ) {
    return 'SMG';
  }
  if (
    sub.includes('light machine') ||
    /\blmg\b/.test(sub) ||
    sub.includes('bullet king') ||
    sub.includes('pestilence') ||
    sub.includes('iron lung') ||
    sub.includes('bluescreen') ||
    sub.includes('carnage') ||
    sub.includes('gr9') ||
    sub.includes('negev') ||
    sub.includes('m249') ||
    sub.includes('rpk') ||
    sub.includes('stoner')
  ) {
    return 'LMG';
  }
  if (
    sub.includes('shotgun') ||
    sub.includes('scorpio') ||
    sub.includes('rock n') ||
    sub.includes('lefty') ||
    sub.includes('mop') ||
    sub.includes('acs-12') ||
    sub.includes('sweet dreams') ||
    sub.includes('m870') ||
    sub.includes('super 90') ||
    sub.includes('spas') ||
    sub.includes('six12')
  ) {
    return 'Shotgun';
  }
  if (
    sub.includes('marksman') ||
    /\bmmr\b/.test(sub) ||
    sub.includes('nemesis') ||
    sub.includes('mantis') ||
    sub.includes('dread edict') ||
    sub.includes('white death') ||
    sub.includes('sr-1') ||
    sub.includes('model 700') ||
    sub.includes('m44') ||
    sub.includes('svd')
  ) {
    return 'MMR';
  }
  if (
    sub.includes('pistol') ||
    sub.includes('sidearm') ||
    sub.includes('revolver') ||
    sub.includes('regulus') ||
    sub.includes('busy little bee') ||
    sub.includes('liberty') ||
    sub.includes('orbit') ||
    sub.includes('kard') ||
    sub.includes('d50')
  ) {
    return 'Pistol';
  }
  if (sub.includes('rifle') && !sub.includes('assault')) {
    return 'Rifle';
  }
  return 'AR';
}

function clampPct(n: number): number {
  return Math.max(6, Math.min(100, Math.round(n)));
}

function parseFirstNumber(raw?: string): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/,/g, '');
  const match = cleaned.match(/(\d+(?:\.\d+)?)/);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) ? n : null;
}

interface WeaponStatsProfile {
  baseDmgK: number;
  rpm: number;
  mag: number;
  reloadSec: number;
  rangeM: number;
  chc: number;
  chd: number;
  hsd: number;
  core1: string;
  core2: string;
}

// Specific iconic weapon Lv.40 base profiles so side-by-side comparisons show true Division 2 differentiation
const SPECIFIC_WEAPON_OVERRIDES: Array<{ match: string; stats: Partial<WeaponStatsProfile> }> = [
  { match: "st. elmo's engine", stats: { baseDmgK: 49.4, rpm: 850, mag: 70, reloadSec: 2.0, rangeM: 32, chc: 20, chd: 45, hsd: 55 } },
  { match: 'eagle bearer', stats: { baseDmgK: 56.4, rpm: 750, mag: 60, reloadSec: 2.2, rangeM: 35, chc: 10, chd: 40, hsd: 65 } },
  { match: 'capacitor', stats: { baseDmgK: 46.8, rpm: 700, mag: 40, reloadSec: 2.1, rangeM: 32, chc: 10, chd: 55, hsd: 55 } },
  { match: 'chameleon', stats: { baseDmgK: 41.2, rpm: 900, mag: 50, reloadSec: 1.9, rangeM: 22, chc: 15, chd: 25, hsd: 55 } },
  { match: 'bighorn', stats: { baseDmgK: 59.8, rpm: 800, mag: 40, reloadSec: 2.3, rangeM: 35, chc: 10, chd: 25, hsd: 85 } },
  { match: 'famas', stats: { baseDmgK: 44.6, rpm: 900, mag: 30, reloadSec: 2.2, rangeM: 28, chc: 10, chd: 25, hsd: 55 } },
  { match: 'police m4', stats: { baseDmgK: 46.5, rpm: 850, mag: 30, reloadSec: 2.0, rangeM: 32, chc: 10, chd: 25, hsd: 55 } },
  { match: 'carbine 7', stats: { baseDmgK: 48.2, rpm: 790, mag: 30, reloadSec: 1.9, rangeM: 34, chc: 10, chd: 25, hsd: 55 } },
  { match: 'kingbreaker', stats: { baseDmgK: 61.1, rpm: 650, mag: 30, reloadSec: 2.3, rangeM: 34, chc: 10, chd: 25, hsd: 55 } },
  { match: 'f2000', stats: { baseDmgK: 47.4, rpm: 850, mag: 30, reloadSec: 2.0, rangeM: 28, chc: 10, chd: 25, hsd: 55 } },
  { match: 'lexington', stats: { baseDmgK: 49.0, rpm: 850, mag: 30, reloadSec: 1.9, rangeM: 32, chc: 10, chd: 25, hsd: 55 } },
  { match: 'ouroboros', stats: { baseDmgK: 44.7, rpm: 1485, mag: 50, reloadSec: 1.6, rangeM: 14, chc: 21, chd: 40, hsd: 50 } },
  { match: 'lady death', stats: { baseDmgK: 50.8, rpm: 900, mag: 32, reloadSec: 1.8, rangeM: 15, chc: 21, chd: 35, hsd: 50 } },
  { match: 'dark winter', stats: { baseDmgK: 41.8, rpm: 1200, mag: 25, reloadSec: 1.6, rangeM: 15, chc: 21, chd: 25, hsd: 50 } },
  { match: 'backfire', stats: { baseDmgK: 48.4, rpm: 850, mag: 45, reloadSec: 1.9, rangeM: 16, chc: 21, chd: 35, hsd: 50 } },
  { match: 'chatterbox', stats: { baseDmgK: 45.6, rpm: 700, mag: 60, reloadSec: 2.1, rangeM: 16, chc: 21, chd: 35, hsd: 50 } },
  { match: 'scorpio', stats: { baseDmgK: 461.0, rpm: 165, mag: 7, reloadSec: 2.1, rangeM: 16, chc: 10, chd: 25, hsd: 45 } },
  { match: "rock n' roll", stats: { baseDmgK: 268.0, rpm: 300, mag: 30, reloadSec: 2.5, rangeM: 12, chc: 10, chd: 25, hsd: 45 } },
  { match: 'lefty', stats: { baseDmgK: 268.0, rpm: 300, mag: 20, reloadSec: 2.4, rangeM: 12, chc: 10, chd: 25, hsd: 45 } },
  { match: 'acs-12', stats: { baseDmgK: 268.0, rpm: 300, mag: 20, reloadSec: 2.4, rangeM: 12, chc: 10, chd: 25, hsd: 45 } },
  { match: 'pestilence', stats: { baseDmgK: 52.8, rpm: 550, mag: 100, reloadSec: 4.5, rangeM: 36, chc: 10, chd: 25, hsd: 65 } },
  { match: 'bullet king', stats: { baseDmgK: 44.2, rpm: 850, mag: 1000, reloadSec: 0.5, rangeM: 35, chc: 10, chd: 25, hsd: 65 } },
  { match: 'iron lung', stats: { baseDmgK: 48.9, rpm: 850, mag: 85, reloadSec: 3.7, rangeM: 34, chc: 10, chd: 25, hsd: 65 } },
  { match: 'bluescreen', stats: { baseDmgK: 50.1, rpm: 650, mag: 200, reloadSec: 4.3, rangeM: 38, chc: 10, chd: 25, hsd: 65 } },
  { match: 'nemesis', stats: { baseDmgK: 678.0, rpm: 50, mag: 5, reloadSec: 2.8, rangeM: 65, chc: 10, chd: 25, hsd: 137 } },
  { match: 'mantis', stats: { baseDmgK: 447.0, rpm: 55, mag: 7, reloadSec: 2.4, rangeM: 60, chc: 10, chd: 25, hsd: 111 } },
  { match: 'white death', stats: { baseDmgK: 472.0, rpm: 55, mag: 5, reloadSec: 2.7, rangeM: 60, chc: 10, chd: 25, hsd: 137 } },
  { match: 'the ravenous', stats: { baseDmgK: 162.0, rpm: 240, mag: 30, reloadSec: 2.3, rangeM: 45, chc: 10, chd: 42, hsd: 60 } },
  { match: 'regulus', stats: { baseDmgK: 398.0, rpm: 180, mag: 6, reloadSec: 2.2, rangeM: 22, chc: 10, chd: 25, hsd: 115 } },
  { match: 'busy little bee', stats: { baseDmgK: 138.0, rpm: 360, mag: 15, reloadSec: 1.5, rangeM: 18, chc: 15, chd: 25, hsd: 100 } },
];

function getWeaponClassDefaults(item: DivisionCatalogItem): WeaponStatsProfile {
  const cls = getWeaponClassKey(item);
  let base: WeaponStatsProfile;

  switch (cls) {
    case 'SMG':
      base = {
        baseDmgK: 46.8,
        rpm: 950,
        mag: 40,
        reloadSec: 1.7,
        rangeM: 16,
        chc: 21,
        chd: 25,
        hsd: 50,
        core1: '+15.0% SMG Damage',
        core2: '+21.0% Critical Hit Chance',
      };
      break;
    case 'LMG':
      base = {
        baseDmgK: 54.2,
        rpm: 750,
        mag: 100,
        reloadSec: 4.1,
        rangeM: 35,
        chc: 10,
        chd: 25,
        hsd: 65,
        core1: '+15.0% LMG Damage',
        core2: '+12.0% Damage to Targets Out of Cover',
      };
      break;
    case 'Shotgun':
      base = {
        baseDmgK: 542.0,
        rpm: 165,
        mag: 8,
        reloadSec: 2.3,
        rangeM: 12,
        chc: 10,
        chd: 25,
        hsd: 45,
        core1: '+15.0% Shotgun Damage',
        core2: '+12.0% Damage to Armor',
      };
      break;
    case 'MMR':
      base = {
        baseDmgK: 455.0,
        rpm: 55,
        mag: 5,
        reloadSec: 2.6,
        rangeM: 60,
        chc: 10,
        chd: 25,
        hsd: 111,
        core1: '+15.0% Marksman Rifle Damage',
        core2: '+111.0% Headshot Damage',
      };
      break;
    case 'Rifle':
      base = {
        baseDmgK: 138.0,
        rpm: 320,
        mag: 20,
        reloadSec: 2.1,
        rangeM: 48,
        chc: 10,
        chd: 42,
        hsd: 60,
        core1: '+15.0% Rifle Damage',
        core2: '+17.0% Critical Hit Damage',
      };
      break;
    case 'Pistol':
      base = {
        baseDmgK: 165.0,
        rpm: 280,
        mag: 12,
        reloadSec: 1.7,
        rangeM: 18,
        chc: 10,
        chd: 25,
        hsd: 100,
        core1: '+15.0% Pistol Damage',
        core2: '+10.0% Damage to Targets Out of Cover',
      };
      break;
    default:
      base = {
        baseDmgK: 49.6,
        rpm: 800,
        mag: 30,
        reloadSec: 2.0,
        rangeM: 32,
        chc: 10,
        chd: 25,
        hsd: 55,
        core1: '+15.0% Assault Rifle Damage',
        core2: '+21.0% Health Damage',
      };
      break;
  }

  const lowerName = item.name.toLowerCase();
  const specific = SPECIFIC_WEAPON_OVERRIDES.find((o) => lowerName.includes(o.match));
  if (specific) {
    return { ...base, ...specific.stats };
  }
  return base;
}

function buildWeaponStatBars(item: DivisionCatalogItem): ItemStatBar[] {
  const defaults = getWeaponClassDefaults(item);
  const verified = findVerifiedWeaponStats(item.name);
  const stats = item.stats ?? [];

  const findStat = (patterns: string[]): string | undefined =>
    stats.find((s) =>
      patterns.some((p) => s.label.toLowerCase().includes(p.toLowerCase()))
    )?.value;

  const rpmRaw = findStat(['rpm', 'rate']);
  const magRaw = findStat(['mag', 'clip']);
  const dmgRaw = findStat(['base dmg', 'base damage', 'dmg']);
  const reloadRaw = findStat(['reload']);
  const rangeRaw = findStat(['range', 'optimal']);
  const hsdRaw = findStat(['headshot', 'hsd']);

  const rpmNum = verified?.rpm ?? parseFirstNumber(rpmRaw) ?? defaults.rpm;
  const magNum = verified?.magSize ?? parseFirstNumber(magRaw) ?? defaults.mag;
  const reloadNum = verified?.reloadTime ?? parseFirstNumber(reloadRaw) ?? defaults.reloadSec;
  const rangeNum = verified?.optimalRange ?? parseFirstNumber(rangeRaw) ?? defaults.rangeM;
  const hsdNum = verified?.hsd ?? parseFirstNumber(hsdRaw) ?? defaults.hsd;

  let baseDmgK = verified?.baseDamage ? verified.baseDamage / 1000 : defaults.baseDmgK;
  if (!verified?.baseDamage && dmgRaw) {
    const parsed = parseFirstNumber(dmgRaw);
    if (parsed !== null && parsed > 15) {
      baseDmgK = dmgRaw.toLowerCase().includes('k')
        ? parsed
        : parsed > 1000
          ? parsed / 1000
          : parsed;
    }
  }

  const dmgPct =
    baseDmgK > 240
      ? clampPct((baseDmgK / 680) * 100)
      : clampPct((baseDmgK / 180) * 100);

  // Faster reload = higher bar fill; lower reload seconds is better
  const reloadPct = clampPct(((5.0 - reloadNum) / 4.2) * 100);

  const exactDmgDisplay = verified?.baseDamage
    ? Math.round(verified.baseDamage).toLocaleString('en-US')
    : `${baseDmgK.toFixed(1)}k`;
  const reloadDisplay = verified?.reloadTime
    ? `${reloadNum.toFixed(2)}s`
    : `${reloadNum.toFixed(1)}s`;

  const bars: ItemStatBar[] = [
    {
      key: 'base_dmg',
      label: 'Base Damage',
      value: exactDmgDisplay,
      numericValue: baseDmgK,
      unit: 'k',
      higherIsBetter: true,
      percent: dmgPct,
      color: 'red',
    },
    {
      key: 'rpm',
      label: 'Rate of Fire (RPM)',
      value: `${Math.round(rpmNum)} RPM`,
      numericValue: Math.round(rpmNum),
      unit: 'RPM',
      higherIsBetter: true,
      percent: clampPct((rpmNum / 1485) * 100),
      color: 'red',
    },
    {
      key: 'mag',
      label: 'Magazine Size',
      value: magNum >= 500 ? 'Belt (∞)' : `${Math.round(magNum)} rds`,
      numericValue: Math.min(magNum, 250),
      unit: 'rds',
      higherIsBetter: true,
      percent: clampPct((Math.min(magNum, 150) / 150) * 100),
      color: 'red',
    },
    {
      key: 'reload',
      label: 'Reload Speed',
      value: reloadDisplay,
      numericValue: reloadNum,
      unit: 's',
      higherIsBetter: false,
      percent: reloadPct,
      color: 'emerald',
    },
    {
      key: 'range',
      label: 'Optimal Range',
      value: `${Math.round(rangeNum)}m`,
      numericValue: Math.round(rangeNum),
      unit: 'm',
      higherIsBetter: true,
      percent: clampPct((rangeNum / 65) * 100),
      color: 'sky',
    },
    {
      key: 'chc',
      label: 'Crit Hit Chance (CHC)',
      value: `${defaults.chc}%`,
      numericValue: defaults.chc,
      unit: '%',
      higherIsBetter: true,
      percent: clampPct((defaults.chc / 25) * 100),
      color: 'red',
    },
    {
      key: 'chd',
      label: 'Crit Hit Damage (CHD)',
      value: `${defaults.chd}%`,
      numericValue: defaults.chd,
      unit: '%',
      higherIsBetter: true,
      percent: clampPct((defaults.chd / 60) * 100),
      color: 'red',
    },
    {
      key: 'hsd',
      label: 'Headshot Damage (HSD)',
      value: `${Number.isInteger(hsdNum) ? hsdNum : hsdNum.toFixed(1)}%`,
      numericValue: hsdNum,
      unit: '%',
      higherIsBetter: true,
      percent: clampPct((hsdNum / 140) * 100),
      color: 'red',
    },
  ];

  if (verified?.accuracy !== undefined) {
    bars.push({
      key: 'accuracy',
      label: 'Accuracy',
      value: `${Math.round(verified.accuracy)}%`,
      numericValue: Math.round(verified.accuracy),
      unit: '%',
      higherIsBetter: true,
      percent: clampPct(verified.accuracy),
      color: 'sky',
    });
  }
  if (verified?.stability !== undefined) {
    bars.push({
      key: 'stability',
      label: 'Stability',
      value: `${Math.round(verified.stability)}%`,
      numericValue: Math.round(verified.stability),
      unit: '%',
      higherIsBetter: true,
      percent: clampPct(verified.stability),
      color: 'sky',
    });
  }
  if (verified?.fireMode) {
    bars.push({
      key: 'fire_mode',
      label: 'Fire Mode',
      value: verified.fireMode,
      percent: 100,
      color: 'sky',
    });
  }
  if (verified?.burstDps) {
    bars.push({
      key: 'burst_dps',
      label: 'Burst DPS',
      value: `${(verified.burstDps / 1000).toFixed(0)}k`,
      numericValue: verified.burstDps / 1000,
      unit: 'k',
      higherIsBetter: true,
      percent: clampPct((verified.burstDps / 1_200_000) * 100),
      color: 'red',
    });
  }
  if (verified?.sustainDps) {
    bars.push({
      key: 'sustain_dps',
      label: 'Sustain DPS',
      value: `${(verified.sustainDps / 1000).toFixed(0)}k`,
      numericValue: verified.sustainDps / 1000,
      unit: 'k',
      higherIsBetter: true,
      percent: clampPct((verified.sustainDps / 800_000) * 100),
      color: 'red',
    });
  }

  return bars;
}

function detectArmorCoreType(item: DivisionCatalogItem): 'red' | 'blue' | 'yellow' | 'tri' {
  const verified = findVerifiedGearStats(item.name);
  if (verified?.defaultCore) return verified.defaultCore;
  if (item.coreType === 'Omni') return 'tri';
  if (item.coreType === 'Red') return 'red';
  if (item.coreType === 'Blue') return 'blue';
  if (item.coreType === 'Yellow') return 'yellow';

  const lowerName = item.name.toLowerCase();
  if (lowerName.includes('memento') || lowerName.includes('ninjabike')) return 'tri';

  const coreStat = item.stats?.find((s) => s.label.toLowerCase().includes('core'))?.value.toLowerCase() ?? '';
  if (coreStat.includes('skill tier') || coreStat.includes('yellow')) return 'yellow';
  if (coreStat.includes('armor') || coreStat.includes('blue')) return 'blue';
  if (coreStat.includes('weapon') || coreStat.includes('red')) return 'red';

  const combined = `${item.name} ${item.subtype} ${item.maxLv40Roll ?? ''} ${item.description}`.toLowerCase();
  if (
    combined.includes('skill tier') ||
    combined.includes('eclipse') ||
    combined.includes('empress') ||
    combined.includes('hana-u') ||
    combined.includes('future initiative') ||
    combined.includes('waveform') ||
    combined.includes('vile') ||
    combined.includes('acosta') ||
    combined.includes('btsu') ||
    combined.includes('wyvern') ||
    combined.includes('china light') ||
    combined.includes('alps') ||
    combined.includes('murakami') ||
    combined.includes('hard wired') ||
    combined.includes('refactor') ||
    combined.includes('rigger')
  ) {
    return 'yellow';
  }
  if (
    combined.includes('170,000 armor') ||
    combined.includes('foundry') ||
    combined.includes('heartbreaker') ||
    combined.includes('gila') ||
    combined.includes('belstone') ||
    combined.includes('catharsis') ||
    combined.includes('tardigrade') ||
    combined.includes('uzina') ||
    combined.includes('golan') ||
    combined.includes('badger') ||
    combined.includes('yaahl') ||
    combined.includes('palisade') ||
    combined.includes('true patriot') ||
    combined.includes('cavalier')
  ) {
    return 'blue';
  }
  return 'red';
}

function buildGearStatBars(item: DivisionCatalogItem): ItemStatBar[] {
  const verified = findVerifiedGearStats(item.name);
  const coreType = detectArmorCoreType(item);
  const slotLower = `${verified?.slot ?? ''} ${item.slot ?? ''} ${item.subtype}`.toLowerCase();
  const modSlotCount = verified
    ? verified.modSlots
    : slotLower.includes('mask') ||
        slotLower.includes('chest') ||
        slotLower.includes('body') ||
        slotLower.includes('backpack') ||
        item.category === 'gear_set' ||
        item.category === 'brand'
      ? 1
      : 0;
  const hasModSlot = modSlotCount > 0;

  const coreWd = coreType === 'red' || coreType === 'tri' ? 15 : 0;
  const coreArmor = coreType === 'blue' || coreType === 'tri' ? 170 : 0; // in K
  const coreSkill = coreType === 'yellow' || coreType === 'tri' ? 1 : 0;

  // Determine base slot armor (Lv.40 standard armor values per slot)
  let baseArmorK = 105;
  if (slotLower.includes('chest') || slotLower.includes('body')) baseArmorK = 158;
  else if (slotLower.includes('backpack')) baseArmorK = 132;
  else if (slotLower.includes('holster')) baseArmorK = 112;
  else if (slotLower.includes('kneepad')) baseArmorK = 99;
  else if (slotLower.includes('mask') || slotLower.includes('glove')) baseArmorK = 80;

  const minorCount = verified ? verified.minorSlots : item.category === 'gear_set' ? 1 : 2;
  const hasNativeChc = /crit(?:ical)?\s*hit\s*chance|chc/i.test(
    `${item.maxLv40Roll ?? ''} ${item.description} ${(verified?.fixedAttributes ?? []).join(' ')}`
  );
  const hasNativeChd = /crit(?:ical)?\s*hit\s*damage|chd/i.test(
    `${item.maxLv40Roll ?? ''} ${item.description} ${(verified?.fixedAttributes ?? []).join(' ')}`
  );

  const bars: ItemStatBar[] = [
    {
      key: 'base_armor',
      label: 'Lv.40 Base Armor',
      value: `${baseArmorK}.0k`,
      numericValue: baseArmorK,
      unit: 'k',
      higherIsBetter: true,
      percent: clampPct((baseArmorK / 170) * 100),
      color: 'blue',
    },
    {
      key: 'core_wd',
      label: 'Core · Weapon Damage',
      value: coreWd > 0 ? '+15.0%' : '0% (Recalibratable)',
      numericValue: coreWd,
      unit: '%',
      higherIsBetter: true,
      percent: coreWd > 0 ? 100 : 12,
      color: 'red',
    },
    {
      key: 'core_armor',
      label: 'Core · Bonus Armor',
      value: coreArmor > 0 ? '+170,000' : '0 (Recalibratable)',
      numericValue: coreArmor,
      unit: 'k',
      higherIsBetter: true,
      percent: coreArmor > 0 ? 100 : 12,
      color: 'blue',
    },
    {
      key: 'core_skill',
      label: 'Core · Skill Tier',
      value: coreSkill > 0 ? '+1 Tier' : '0 (Recalibratable)',
      numericValue: coreSkill,
      unit: '',
      higherIsBetter: true,
      percent: coreSkill > 0 ? 100 : 12,
      color: 'yellow',
    },
    {
      key: 'minor_slots',
      label: 'Minor Attribute Slots',
      value: `${minorCount}× Max Roll${minorCount > 1 ? 's' : ''}`,
      numericValue: minorCount,
      unit: '',
      higherIsBetter: true,
      percent: minorCount >= 2 ? 100 : 55,
      color: 'accent',
    },
    {
      key: 'crit_cap',
      label: 'Max Minor Crit Roll',
      value: hasNativeChd ? '12.0% CHD' : hasNativeChc ? '6.0% CHC' : '6% CHC / 12% CHD',
      numericValue: hasNativeChd ? 12 : 6,
      unit: '%',
      higherIsBetter: true,
      percent: 90,
      color: 'red',
    },
    {
      key: 'mod_slots',
      label: 'Gear Mod Slots',
      value: hasModSlot
        ? `${modSlotCount}× Universal Mod${modSlotCount > 1 ? 's' : ''}`
        : 'None (Gloves/Holster/Knees)',
      numericValue: modSlotCount,
      unit: '',
      higherIsBetter: true,
      percent: hasModSlot ? 100 : 15,
      color: hasModSlot ? 'emerald' : 'sky',
    },
  ];

  // Append verified fixed attributes from div2hub/game-data (e.g. Contractor's Gloves, Fox's Prayer)
  if (verified?.fixedAttributes?.length) {
    verified.fixedAttributes.forEach((attr, idx) => {
      bars.push({
        key: `fixed_attr_${idx}`,
        label: idx === 0 ? 'Unique Attribute' : `Fixed Attribute ${idx + 1}`,
        value: attr,
        percent: 100,
        color: 'accent',
      });
    });
  }

  return bars;
}

function buildModStatBars(item: DivisionCatalogItem): ItemStatBar[] {
  const color: StatBarColor =
    item.modColor === 'red'
      ? 'red'
      : item.modColor === 'blue'
        ? 'blue'
        : item.modColor === 'yellow'
          ? 'yellow'
          : 'accent';

  const maxNum = parseFirstNumber(item.maxLv40Roll);
  const bars: ItemStatBar[] = [
    {
      key: 'mod_max',
      label: 'Lv.40 God-Roll Ceiling',
      value: item.maxLv40Roll ?? 'Max Tier Roll',
      numericValue: maxNum ?? undefined,
      percent: 100,
      color,
    },
  ];

  if (item.stats && item.stats.length > 0) {
    item.stats.forEach((st, idx) => {
      const n = parseFirstNumber(st.value);
      const pct = n !== null ? clampPct(n <= 20 ? (n / 20) * 100 : n) : 80;
      bars.push({
        key: `mod_stat_${idx}`,
        label: st.label,
        value: st.value,
        numericValue: n ?? undefined,
        percent: pct,
        color,
      });
    });
  }
  return bars;
}

function buildTalentStatBars(item: DivisionCatalogItem): ItemStatBar[] {
  const bars: ItemStatBar[] = [];
  if (item.stats && item.stats.length > 0) {
    item.stats.forEach((st, idx) => {
      bars.push({
        key: `talent_stat_${idx}`,
        label: st.label,
        value: st.value,
        percent: idx === 0 ? 100 : 88,
        color: st.label.toLowerCase().includes('perfect') ? 'accent' : 'sky',
      });
    });
  }
  return bars;
}

// =========================================================================
// AVAILABLE TALENTS RESOLVER (Pulls directly from ported 77-talent catalog)
// =========================================================================

const ALL_CATALOG_TALENTS = TALENTS_SKILLS_SPECS_CATALOG.filter(
  (i) => i.category === 'talent'
);

function getAvailableTalentsForItem(
  item: DivisionCatalogItem,
  kind: ItemDetailBlueprint['kind']
): { talents: AvailableTalentEntry[]; note?: string } {
  if (kind === 'weapon') {
    // Exotic weapons always have a locked Exotic talent
    if (item.rarity === 'Exotic') {
      return {
        talents: [
          {
            name: item.talentName ?? `${item.name} Exotic Talent`,
            description: item.description,
            locked: true,
            rerollable: false,
            slotLabel: 'Exotic Talent',
          },
        ],
      };
    }

    // Named weapons with a locked Perfect talent
    if (item.rarity === 'Named' && item.talentName) {
      const matchedCatalog = ALL_CATALOG_TALENTS.find(
        (t) =>
          t.perfectName?.toLowerCase() === item.talentName?.toLowerCase() ||
          t.name.toLowerCase() === item.talentName?.replace(/^perfect(?:ly)?\s+/i, '').toLowerCase()
      );
      return {
        talents: [
          {
            name: item.talentName,
            description: matchedCatalog?.description ?? item.description,
            locked: true,
            rerollable: false,
            slotLabel: 'Perfect Talent',
          },
        ],
      };
    }

    // High-End Weapons: return every compatible weapon talent from the ported catalog!
    const weaponClass = getWeaponClassKey(item);
    const compatible = ALL_CATALOG_TALENTS.filter((t) => {
      if (!t.subtype.toLowerCase().includes('weapon')) return false;
      const compatStat = t.stats?.find((s) => s.label.toLowerCase().includes('compat'))?.value ?? '';
      const tokens = compatStat
        .toUpperCase()
        .split(/[,/\s]+/)
        .filter(Boolean);
      if (tokens.length === 0) return true;
      return tokens.includes(weaponClass.toUpperCase());
    });

    return {
      talents: compatible.map((t) => ({
        name: t.name,
        description: t.description.split('• Perfect')[0].trim(),
        perfectLabel: t.perfectName,
        rerollable: true,
        slotLabel: `${weaponClass} Talent`,
      })),
      note: `${compatible.length} rerollable ${weaponClass} talents at the Tinkering Station`,
    };
  }

  if (kind === 'armor') {
    // Exotic armor always has its locked Exotic talent
    if (item.rarity === 'Exotic') {
      return {
        talents: [
          {
            name: item.talentName ?? `${item.name} Exotic Talent`,
            description: item.description,
            locked: true,
            rerollable: false,
            slotLabel: `Exotic ${item.slot ?? 'Armor'} Talent`,
          },
        ],
      };
    }

    // Gear Sets have their 4pc + dedicated Chest / Backpack set talents
    if (item.category === 'gear_set') {
      const entries: AvailableTalentEntry[] = [];
      if (item.bonusTiers && item.bonusTiers.length > 0) {
        item.bonusTiers.forEach((tier) => {
          entries.push({
            name: `${item.name} · ${tier.label}`,
            description: tier.value,
            locked: true,
            rerollable: false,
            slotLabel: 'Gear Set Bonus',
          });
        });
      } else {
        entries.push({
          name: item.talentName ?? `${item.name} Set Talent`,
          description: item.description,
          locked: true,
          rerollable: false,
          slotLabel: 'Gear Set Talent',
        });
      }
      return {
        talents: entries,
        note: 'Gear Set Chest & Backpack slots carry fixed Set Talents',
      };
    }

    const slotLower = `${item.slot ?? ''} ${item.subtype}`.toLowerCase();

    // Named Chest or Backpack with locked Perfect talent
    if (item.rarity === 'Named' && item.talentName) {
      const matchedCatalog = ALL_CATALOG_TALENTS.find(
        (t) =>
          t.perfectName?.toLowerCase() === item.talentName?.toLowerCase() ||
          t.name.toLowerCase() === item.talentName?.replace(/^perfect(?:ly)?\s+/i, '').toLowerCase()
      );
      return {
        talents: [
          {
            name: item.talentName,
            description: matchedCatalog?.description ?? item.description,
            locked: true,
            rerollable: false,
            slotLabel: `Perfect ${item.slot ?? 'Armor'} Talent`,
          },
        ],
      };
    }

    // Chest armor piece -> all Chest Talents
    if (slotLower.includes('chest') || slotLower.includes('body')) {
      const chestTalents = ALL_CATALOG_TALENTS.filter((t) =>
        t.subtype.toLowerCase().includes('chest')
      );
      return {
        talents: chestTalents.map((t) => ({
          name: t.name,
          description: t.description.split('• Perfect')[0].trim(),
          perfectLabel: t.perfectName,
          rerollable: true,
          slotLabel: 'Chest Talent',
        })),
        note: `${chestTalents.length} rerollable Chest talents`,
      };
    }

    // Backpack armor piece -> all Backpack Talents
    if (slotLower.includes('backpack') || slotLower.includes('pack')) {
      const bpTalents = ALL_CATALOG_TALENTS.filter((t) =>
        t.subtype.toLowerCase().includes('backpack')
      );
      return {
        talents: bpTalents.map((t) => ({
          name: t.name,
          description: t.description.split('• Perfect')[0].trim(),
          perfectLabel: t.perfectName,
          rerollable: true,
          slotLabel: 'Backpack Talent',
        })),
        note: `${bpTalents.length} rerollable Backpack talents`,
      };
    }

    // Brand Sets cover all 6 slots -> list both Chest & Backpack rollable talent pools
    if (item.category === 'brand') {
      const armorTalents = ALL_CATALOG_TALENTS.filter(
        (t) =>
          t.subtype.toLowerCase().includes('chest') ||
          t.subtype.toLowerCase().includes('backpack')
      );
      return {
        talents: armorTalents.map((t) => ({
          name: t.name,
          description: t.description.split('• Perfect')[0].trim(),
          perfectLabel: t.perfectName,
          rerollable: true,
          slotLabel: t.subtype,
        })),
        note: `Chest & Backpack pieces from ${item.name} can recalibrate any of these ${armorTalents.length} talents`,
      };
    }

    // Mask / Gloves / Holster / Kneepads (non-exotic, non-talent named pieces like Fox's Prayer, Contractor's Gloves)
    return {
      talents: [],
      note: `${item.slot ?? 'This armor slot'} does not roll a Gear Talent (Mask, Gloves, Holster & Kneepads carry Core + Attributes only).`,
    };
  }

  return { talents: [] };
}

// =========================================================================
// ROLLABLE ATTRIBUTES RESOLVER (Exact Lv.40 Max Roll Percentages)
// =========================================================================

const WEAPON_THIRD_ATTRIBUTES: RollableAttributeEntry[] = [
  { group: '3rd Attribute', name: 'Damage to Targets Out of Cover', maxRoll: '+10.0%', color: 'red', native: true, rerollable: true },
  { group: '3rd Attribute', name: 'Damage to Armor', maxRoll: '+6.0%', color: 'red', rerollable: true },
  { group: '3rd Attribute', name: 'Critical Hit Chance', maxRoll: '+9.5%', color: 'red', rerollable: true },
  { group: '3rd Attribute', name: 'Critical Hit Damage', maxRoll: '+10.0%', color: 'red', rerollable: true },
  { group: '3rd Attribute', name: 'Headshot Damage', maxRoll: '+10.0%', color: 'red', rerollable: true },
  { group: '3rd Attribute', name: 'Health Damage', maxRoll: '+9.5%', color: 'red', rerollable: true },
  { group: '3rd Attribute', name: 'Rate of Fire', maxRoll: '+5.0%', color: 'neutral', rerollable: true },
  { group: '3rd Attribute', name: 'Magazine Size', maxRoll: '+12.5%', color: 'neutral', rerollable: true },
  { group: '3rd Attribute', name: 'Reload Speed', maxRoll: '+12.0%', color: 'neutral', rerollable: true },
  { group: '3rd Attribute', name: 'Stability / Accuracy', maxRoll: '+12.0%', color: 'neutral', rerollable: true },
  { group: '3rd Attribute', name: 'Optimal Range', maxRoll: '+24.0%', color: 'neutral', rerollable: true },
  { group: '3rd Attribute', name: 'Swap Speed', maxRoll: '+15.0%', color: 'neutral', rerollable: true },
];

const ARMOR_MINOR_ATTRIBUTES: RollableAttributeEntry[] = [
  { group: 'Minor', name: 'Critical Hit Chance', maxRoll: '+6.0%', color: 'red', rerollable: true },
  { group: 'Minor', name: 'Critical Hit Damage', maxRoll: '+12.0%', color: 'red', rerollable: true },
  { group: 'Minor', name: 'Headshot Damage', maxRoll: '+10.0%', color: 'red', rerollable: true },
  { group: 'Minor', name: 'Weapon Handling', maxRoll: '+8.0%', color: 'red', rerollable: true },
  { group: 'Minor', name: 'Hazard Protection', maxRoll: '+10.0%', color: 'blue', rerollable: true },
  { group: 'Minor', name: 'Explosive Resistance', maxRoll: '+10.0%', color: 'blue', rerollable: true },
  { group: 'Minor', name: 'Armor Regeneration', maxRoll: '+4,925/s', color: 'blue', rerollable: true },
  { group: 'Minor', name: 'Health', maxRoll: '+18,935', color: 'blue', rerollable: true },
  { group: 'Minor', name: 'Skill Damage', maxRoll: '+10.0%', color: 'yellow', rerollable: true },
  { group: 'Minor', name: 'Skill Haste', maxRoll: '+12.0%', color: 'yellow', rerollable: true },
  { group: 'Minor', name: 'Repair Skills', maxRoll: '+20.0%', color: 'yellow', rerollable: true },
  { group: 'Minor', name: 'Status Effects', maxRoll: '+10.0%', color: 'yellow', rerollable: true },
];

function getRollableAttributesForItem(
  item: DivisionCatalogItem,
  kind: ItemDetailBlueprint['kind']
): RollableAttributeEntry[] {
  if (kind === 'weapon') {
    const defaults = getWeaponClassDefaults(item);
    const core1Parts = defaults.core1.split(' ');
    const core1Roll = core1Parts[0];
    const core1Name = core1Parts.slice(1).join(' ');

    const core2Parts = defaults.core2.split(' ');
    const core2Roll = core2Parts[0];
    const core2Name = core2Parts.slice(1).join(' ');

    // Filter out duplicate 3rd attribute that is already the fixed 2nd attribute
    const thirdPool = WEAPON_THIRD_ATTRIBUTES.filter(
      (attr) => !core2Name.toLowerCase().includes(attr.name.toLowerCase())
    );

    return [
      { group: 'Core', name: core1Name, maxRoll: core1Roll, color: 'red', native: true, rerollable: false },
      { group: 'Fixed', name: core2Name, maxRoll: core2Roll, color: 'red', native: true, rerollable: false },
      ...thirdPool,
    ];
  }

  if (kind === 'armor') {
    const isExotic = item.rarity === 'Exotic';
    const nativeCore = detectArmorCoreType(item);
    const cores: RollableAttributeEntry[] = [
      {
        group: 'Core',
        name: 'Weapon Damage',
        maxRoll: '+15.0%',
        color: 'red',
        native: nativeCore === 'red' || nativeCore === 'tri',
        rerollable: !isExotic,
      },
      {
        group: 'Core',
        name: 'Armor',
        maxRoll: '+170,000',
        color: 'blue',
        native: nativeCore === 'blue' || nativeCore === 'tri',
        rerollable: !isExotic,
      },
      {
        group: 'Core',
        name: 'Skill Tier',
        maxRoll: '+1 Tier',
        color: 'yellow',
        native: nativeCore === 'yellow' || nativeCore === 'tri',
        rerollable: !isExotic,
      },
    ];

    // Exotic armor has fixed core & fixed attribute rolls (locked at Tinkering Station)
    if (isExotic) {
      const fixedStats = (item.stats ?? [])
        .filter((s) => s.label.toLowerCase() === 'fixed')
        .map((s): RollableAttributeEntry => {
          const matchedMinor = ARMOR_MINOR_ATTRIBUTES.find((m) =>
            s.value.toLowerCase().includes(m.name.toLowerCase())
          );
          const inferredColor =
            s.value.toLowerCase().includes('armor')
              ? 'blue'
              : s.value.toLowerCase().includes('skill tier')
                ? 'yellow'
                : s.value.toLowerCase().includes('weapon')
                  ? 'red'
                  : matchedMinor?.color ?? 'neutral';
          return {
            group: 'Fixed',
            name: s.value,
            maxRoll:
              s.value.toLowerCase().includes('armor (blue)')
                ? '+170,000'
                : s.value.toLowerCase().includes('skill tier')
                  ? '+1 Tier'
                  : matchedMinor?.maxRoll ?? 'Lv.40 Max',
            color: inferredColor,
            native: true,
            rerollable: false,
          };
        });
      return [...cores.filter((c) => c.native), ...fixedStats];
    }

    // Named special-attribute gear (fixed special attribute CANNOT be recalibrated)
    const specialFixed: RollableAttributeEntry[] = [];
    const lowerName = item.name.toLowerCase();
    if (lowerName.includes("fox's prayer")) {
      specialFixed.push({
        group: 'Fixed',
        name: 'Damage to Targets Out of Cover',
        maxRoll: '+8.0%',
        color: 'red',
        native: true,
        rerollable: false,
      });
    } else if (lowerName.includes("contractor's gloves")) {
      specialFixed.push({
        group: 'Fixed',
        name: 'Damage to Armor',
        maxRoll: '+8.0%',
        color: 'red',
        native: true,
        rerollable: false,
      });
    } else if (lowerName.includes("picaro's holster")) {
      specialFixed.push({
        group: 'Fixed',
        name: 'Weapon Damage (Fixed Minor)',
        maxRoll: '+10.0%',
        color: 'red',
        native: true,
        rerollable: false,
      });
    } else if (lowerName.includes('hollow man')) {
      specialFixed.push({
        group: 'Fixed',
        name: 'Health Damage',
        maxRoll: '+10.0%',
        color: 'red',
        native: true,
        rerollable: false,
      });
    } else if (lowerName.includes("emperor's guard")) {
      specialFixed.push({
        group: 'Fixed',
        name: 'Armor Regeneration',
        maxRoll: '+1.0%',
        color: 'blue',
        native: true,
        rerollable: false,
      });
    } else if (item.stats) {
      for (const st of item.stats) {
        if (st.label.toLowerCase() === 'fixed' && st.rerollable === false) {
          const matchedMinor = ARMOR_MINOR_ATTRIBUTES.find((m) =>
            st.value.toLowerCase().includes(m.name.toLowerCase())
          );
          specialFixed.push({
            group: 'Fixed',
            name: st.value,
            maxRoll: matchedMinor?.maxRoll ?? 'Max Fixed Roll',
            color: matchedMinor?.color ?? 'neutral',
            native: true,
            rerollable: false,
          });
        }
      }
    }

    return [...cores, ...specialFixed, ...ARMOR_MINOR_ATTRIBUTES];
  }

  return [];
}

function getRecommendedBuild(item: DivisionCatalogItem): RecommendedBuildSpec {
  const id = item.id.toLowerCase();
  const text = `${item.name} ${item.subtype} ${item.description} ${item.tags.join(' ')}`.toLowerCase();

  if (id.includes('elmo') || text.includes("st. elmo") || text.includes('striker')) {
    return {
      title: "Striker's St. Elmo All-Red DPS",
      role: 'DPS',
      specialization: 'Gunner',
      gearPairing: "4pc Striker's Battlegear + Coyote's Mask + Ceska Chest",
      chestTalent: 'Obliterate (Ceska)',
      backpackTalent: "Risk Management (Striker's BP)",
      skills: ['Crusader Ballistic Shield', 'Reviver Hive'],
      coreRed: 6,
      coreBlue: 0,
      coreYellow: 0,
      synergyTip:
        'Build Striker stacks instantly with ACS-12 / Lefty, then shred bosses with Shock rounds + 60% CHC cap.',
    };
  }

  if (text.includes('ouroboros') || text.includes('hunter') || text.includes('dark winter') || text.includes('smg')) {
    return {
      title: "Hunter's Fury Close-Quarters SMG",
      role: 'DPS',
      specialization: 'Gunner',
      gearPairing: "4pc Hunter's Fury + Sokolov Chest + Memento Backpack",
      chestTalent: 'Intimidate or Obliterate',
      backpackTalent: 'Kill Confirmed (Memento) / Adrenaline Rush',
      skills: ['Crusader Ballistic Shield', 'Banshee Pulse'],
      coreRed: 4,
      coreBlue: 2,
      coreYellow: 0,
      synergyTip:
        'Disorient spawns with Banshee Pulse and chain 20% Armor-on-Kill + 100% Health-on-Kill inside 15m.',
    };
  }

  if (text.includes('scorpio') || text.includes('eclipse') || text.includes('vile') || text.includes('status') || text.includes('creeping')) {
    return {
      title: 'Eclipse Protocol Status Spreading',
      role: 'Skill',
      specialization: 'Firewall',
      gearPairing: '4pc Eclipse Protocol + Vile Mask + 1pc Electrique / Golan',
      chestTalent: 'Proliferation (Eclipse Chest)',
      backpackTalent: 'Symptom Aggravator (Eclipse BP)',
      skills: ['Firestarter Chem Launcher', 'Stinger Hive'],
      coreRed: 0,
      coreBlue: 0,
      coreYellow: 6,
      synergyTip:
        'Stack Status Effects on every piece; Scorpio or Firestarter triggers room-wide chain burns on kill.',
    };
  }

  if (text.includes('capacitor') || text.includes('empress') || text.includes('hana') || text.includes('waveform') || text.includes('refactor')) {
    return {
      title: 'Tier 6 Empress Turret & Drone Skill',
      role: 'Skill',
      specialization: 'Technician',
      gearPairing: '3pc Empress Int. + 2pc Hana-U (Force Multiplier) + Waveform',
      chestTalent: 'Kinetic Momentum / Glass Cannon',
      backpackTalent: 'Perfect Combined Arms (Force Multiplier)',
      skills: ['Assault Turret', 'Striker Drone'],
      coreRed: 1,
      coreBlue: 0,
      coreYellow: 6,
      synergyTip:
        'Technician grants +1 free Skill Tier so you can roll 1 Red Core for extra Capacitor weapon damage.',
    };
  }

  if (text.includes('heartbreaker') || text.includes('kingbreaker') || text.includes('spotter') || text.includes('flatline')) {
    return {
      title: 'Heartbreaker Flatline Laser Hybrid',
      role: 'Hybrid',
      specialization: 'Technician',
      gearPairing: '4pc Heartbreaker + Coyote Mask + Ceska Vigilance / HB BP',
      chestTalent: 'Max BPM (Heartbreaker Chest) or Spotter',
      backpackTalent: 'Cold (Heartbreaker BP) for double Bonus Armor',
      skills: ['Crusader Ballistic Shield', 'Reviver Hive'],
      coreRed: 3,
      coreBlue: 3,
      coreYellow: 0,
      synergyTip:
        'Mount the Technician Linked Laser Pointer on Kingbreaker or ACS-12 to auto-pulse targets for instant stacks.',
    };
  }

  if (text.includes('determined') || text.includes('hotshot') || text.includes('nemesis') || text.includes('mantis') || text.includes('white death') || text.includes('marksman') || text.includes('headhunter')) {
    return {
      title: 'Hotshot Headhunter One-Shot MMR',
      role: 'DPS',
      specialization: 'Sharpshooter',
      gearPairing: '4pc Hotshot + Chainkiller Chest + The Gift / Airaldi BP',
      chestTalent: 'Perfect Headhunter (Chainkiller)',
      backpackTalent: 'Vigilance',
      skills: ['Decoy', 'Reviver Hive'],
      coreRed: 6,
      coreBlue: 0,
      coreYellow: 0,
      synergyTip:
        'Roll Headshot Damage + Weapon Handling everywhere; chain Determined procs to one-tap Heroic elites.',
    };
  }

  if (text.includes('foundry') || text.includes('catharsis') || text.includes('tardigrade') || text.includes('bulwark') || text.includes('gila')) {
    return {
      title: '80% PFE Countdown & Legendary Tank',
      role: 'Tank',
      specialization: 'Survivalist',
      gearPairing: '4pc Foundry Bulwark + Catharsis Mask + Improvised Holster/Gloves',
      chestTalent: 'Vanguard or Pointman',
      backpackTalent: 'Adrenaline Rush (Matador)',
      skills: ['Bulwark Ballistic Shield', 'Artificer Hive'],
      coreRed: 0,
      coreBlue: 6,
      coreYellow: 0,
      synergyTip:
        'Combine Survivalist (+10% PFE) with 12%–13% Blue PFE mods in improvised slots to reach the 80% PFE cap.',
    };
  }

  if (text.includes('future initiative') || text.includes('btsu') || text.includes('healer')) {
    return {
      title: 'Future Initiative Raid Healer',
      role: 'Healer',
      specialization: 'Survivalist',
      gearPairing: '4pc Future Initiative + BTSU Datagloves + Alps Summit BP',
      chestTalent: 'Tactical Superiority (FI Chest: +25% Team DMG)',
      backpackTalent: 'Opportunistic (The Setup) or Safeguard',
      skills: ['Restorer Hive', 'Reinforcer Chem Launcher'],
      coreRed: 0,
      coreBlue: 0,
      coreYellow: 6,
      synergyTip:
        'Detonate Restorer Hive with BTSU Datagloves to grant full-team Overcharge and instant Reviver Hive resets.',
    };
  }

  if (text.includes('fox') || text.includes('contractor') || text.includes('providence') || text.includes('coyote') || text.includes('ceska') || text.includes('grupo')) {
    return {
      title: 'High-End Crit Meta Raid DPS',
      role: 'DPS',
      specialization: 'Gunner',
      gearPairing: "3pc Providence + Coyote's Mask + Contractor's Gloves + Fox's Prayer",
      chestTalent: 'Obliterate / Glass Cannon',
      backpackTalent: 'Vigilance (The Gift)',
      skills: ['Reviver Hive', 'Fixer Drone'],
      coreRed: 6,
      coreBlue: 0,
      coreYellow: 0,
      synergyTip:
        'Cap Crit Hit Chance around 50%–55% (Coyote fills the rest) and stack Crit Hit Damage to 180%+.',
    };
  }

  return {
    title: 'All-Content Heroic SHD Striker Hybrid',
    role: 'DPS',
    specialization: 'Gunner',
    gearPairing: "4pc Striker's Battlegear + Ceska Chest + Fox's Prayer Kneepads",
    chestTalent: 'Obliterate',
    backpackTalent: "Risk Management (Striker's BP)",
    skills: ['Crusader Ballistic Shield', 'Reviver Hive'],
    coreRed: 5,
    coreBlue: 1,
    coreYellow: 0,
    synergyTip:
      'Keep 1 Blue Armor Core for Heroic survivability while maintaining peak multiplicative weapon DPS.',
  };
}

function resolveItemCoreMeta(
  item: DivisionCatalogItem,
  kind: ItemDetailBlueprint['kind']
): {
  coreType: ItemDetailBlueprint['coreType'];
  coreLabel: string;
  coreBannerText: string;
} {
  let coreType: ItemDetailBlueprint['coreType'] = item.coreType ?? null;
  if (!coreType) {
    if (kind === 'weapon') coreType = 'Red';
    else if (kind === 'armor') {
      const detected = detectArmorCoreType(item);
      coreType =
        detected === 'tri'
          ? 'Omni'
          : detected === 'blue'
            ? 'Blue'
            : detected === 'yellow'
              ? 'Yellow'
              : 'Red';
    } else if (item.modColor === 'red') coreType = 'Red';
    else if (item.modColor === 'blue') coreType = 'Blue';
    else if (item.modColor === 'yellow') coreType = 'Yellow';
    else if (item.category === 'weapon_mod') coreType = 'Red';
    else if (item.category === 'skill_mod' || item.category === 'skill') coreType = 'Yellow';
  }

  switch (coreType) {
    case 'Omni':
      return {
        coreType: 'Omni',
        coreLabel: 'ALL 3 CORES',
        coreBannerText: 'CORE: ALL 3 (Red / Blue / Yellow)',
      };
    case 'Blue':
      return {
        coreType: 'Blue',
        coreLabel: 'BLUE · ARMOR',
        coreBannerText: 'CORE: BLUE (Armor)',
      };
    case 'Yellow':
      return {
        coreType: 'Yellow',
        coreLabel: 'YELLOW · SKILL TIER',
        coreBannerText: 'CORE: YELLOW (Skill Tier)',
      };
    case 'Red':
      return {
        coreType: 'Red',
        coreLabel: 'RED · WEAPON DMG',
        coreBannerText: 'CORE: RED (Weapon Damage)',
      };
    default:
      return {
        coreType: null,
        coreLabel: item.subtype,
        coreBannerText: item.subtype,
      };
  }
}

function resolveCleanSources(item: DivisionCatalogItem): string[] {
  const candidates: string[] =
    item.sources && item.sources.length > 0
      ? item.sources
      : item.dropLocations && item.dropLocations.length > 0
        ? item.dropLocations
        : [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of candidates) {
    const clean = String(raw).replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim();
    if (!clean || clean.length < 3) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  if (out.length === 0 && item.obtainGuide) {
    out.push(item.obtainGuide.split(/\bTip:\s*/i)[0].trim());
  }
  return out;
}

function buildBaseStatsGrid(
  item: DivisionCatalogItem,
  kind: ItemDetailBlueprint['kind'],
  statBars: ItemStatBar[]
): BaseStatTile[] {
  const findVal = (key: string) => statBars.find((b) => b.key === key)?.value;
  if (kind === 'weapon') {
    return [
      { label: 'Base DMG', value: findVal('base_dmg') ?? '—', accent: 'red' },
      { label: 'RPM', value: (findVal('rpm') ?? '—').replace(' RPM', ''), accent: 'neutral' },
      { label: 'Mag Size', value: findVal('mag') ?? '—', accent: 'neutral' },
      { label: 'Optimal Range', value: findVal('range') ?? '—', accent: 'sky' },
      { label: 'Reload', value: findVal('reload') ?? '—', accent: 'emerald' },
      {
        label: 'Mod Slots',
        value: item.rarity === 'Exotic' ? '4× Fixed' : '4× Rails',
        accent: item.rarity === 'Exotic' ? 'yellow' : 'emerald',
      },
    ];
  }
  if (kind === 'armor') {
    const slotLower = `${item.slot ?? ''} ${item.subtype}`.toLowerCase();
    const hasModSlot =
      slotLower.includes('mask') ||
      slotLower.includes('chest') ||
      slotLower.includes('body') ||
      slotLower.includes('backpack') ||
      item.category === 'gear_set' ||
      item.category === 'brand';
    const minorCount = item.category === 'gear_set' ? 1 : 2;
    return [
      { label: 'Base Armor', value: findVal('base_armor') ?? '—', accent: 'blue' },
      { label: 'Slot', value: item.slot ?? item.subtype, accent: 'neutral' },
      { label: 'Minor Slots', value: `${minorCount}× Roll`, accent: 'yellow' },
      { label: 'Mod Slot', value: hasModSlot ? '1× Universal' : 'None', accent: hasModSlot ? 'emerald' : 'neutral' },
    ];
  }
  if (kind === 'mod') {
    return [
      { label: 'Max Roll', value: item.maxLv40Roll ?? 'Lv.40 Max', accent: item.modColor ?? 'neutral' },
      { label: 'Socket', value: item.slot ?? item.subtype, accent: 'sky' },
    ];
  }
  return [];
}

export function getItemDetailBlueprint(item: DivisionCatalogItem): ItemDetailBlueprint {
  const isWeapon = isWeaponItem(item);
  const isArmor = isArmorItem(item);
  const isMod =
    item.category === 'gear_mod' ||
    item.category === 'weapon_mod' ||
    item.category === 'skill_mod';
  const isTalent = item.category === 'talent';

  const sources = resolveCleanSources(item);

  if (isWeapon) {
    const defaults = getWeaponClassDefaults(item);
    const { talents, note } = getAvailableTalentsForItem(item, 'weapon');
    const statBars = buildWeaponStatBars(item);
    const coreMeta = resolveItemCoreMeta(item, 'weapon');
    return {
      kind: 'weapon',
      sectionTitle: 'Weapon Stat Graph',
      ...coreMeta,
      baseStatsGrid: buildBaseStatsGrid(item, 'weapon', statBars),
      statBars,
      coreSummary:
        item.maxLv40Roll ?? `${defaults.core1} · ${defaults.core2} · +10% DTTOC`,
      modCompatibility:
        item.rarity === 'Exotic'
          ? 'Fixed Exotic Attachment Suite (Optics, Mag, Underbarrel, Muzzle)'
          : '4× Tactical Rails (Optic, Magazine, Underbarrel, Muzzle)',
      availableTalents: talents,
      availableTalentsNote: note,
      rollableAttributes: getRollableAttributesForItem(item, 'weapon'),
      sources,
      showRecommendedBuild: true,
      recommendedBuild: getRecommendedBuild(item),
    };
  }

  if (isArmor) {
    const { talents, note } = getAvailableTalentsForItem(item, 'armor');
    const statBars = buildGearStatBars(item);
    const coreMeta = resolveItemCoreMeta(item, 'armor');
    return {
      kind: 'armor',
      sectionTitle: 'Armor Stat Graph',
      ...coreMeta,
      baseStatsGrid: buildBaseStatsGrid(item, 'armor', statBars),
      statBars,
      coreSummary: item.maxLv40Roll ?? 'Core + 2× Minor Attributes (Lv.40 Max)',
      modCompatibility:
        'Mask, Chest, Backpack accept Red/Blue/Yellow mods; Improvised pieces add extra mod slots.',
      availableTalents: talents,
      availableTalentsNote: note,
      rollableAttributes: getRollableAttributesForItem(item, 'armor'),
      sources,
      showRecommendedBuild: true,
      recommendedBuild: getRecommendedBuild(item),
    };
  }

  if (isMod) {
    const statBars = buildModStatBars(item);
    const coreMeta = resolveItemCoreMeta(item, 'mod');
    return {
      kind: 'mod',
      sectionTitle:
        item.category === 'gear_mod'
          ? 'Gear Mod Stat Profile'
          : item.category === 'skill_mod'
            ? 'Skill Mod Stat Profile'
            : 'Weapon Mod Stat Profile',
      ...coreMeta,
      baseStatsGrid: buildBaseStatsGrid(item, 'mod', statBars),
      statBars,
      coreSummary: item.maxLv40Roll ?? item.subtype,
      modCompatibility:
        item.category === 'gear_mod'
          ? 'Universal Mask / Chest / Backpack Gear Mod Slots'
          : `Compatible ${item.slot ?? item.subtype} Slot`,
      availableTalents: [],
      rollableAttributes: [],
      sources,
      showRecommendedBuild: false,
      recommendedBuild: getRecommendedBuild(item),
    };
  }

  const kind: ItemDetailBlueprint['kind'] = isTalent ? 'talent' : 'other';
  const coreMeta = resolveItemCoreMeta(item, kind);
  return {
    kind,
    sectionTitle: isTalent ? 'Talent Compatibility' : 'Item Details',
    ...coreMeta,
    baseStatsGrid: [],
    statBars: buildTalentStatBars(item),
    coreSummary: item.maxLv40Roll ?? item.subtype,
    modCompatibility: item.slot ?? item.subtype,
    availableTalents: [],
    rollableAttributes: [],
    sources,
    showRecommendedBuild: false,
    recommendedBuild: getRecommendedBuild(item),
  };
}
