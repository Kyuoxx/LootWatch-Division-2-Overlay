import type { DivisionCatalogItem } from '../types/lootwatch';

// Ported 100% verbatim from LootWatch Android (Division2ItemsCatalog.kt, Division2NamedExpandedCatalog.kt, Division2HighEndWeaponsCatalog.kt)
export const WEAPONS_EXOTICS_CATALOG: DivisionCatalogItem[] = [
  {
    "id": "td2_item_st_elmo",
    "name": "St. Elmo's Engine",
    "category": "exotic",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Crit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Actum Est",
    "description": "Actum Est: Landing 100 shots loads the next magazine with Shock Ammo.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit) & Exotic Caches • Blueprint: True Sons Retaliation Kill Squads",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "st",
      "elmo",
      "engine",
      "exotic",
      "assault",
      "rifle",
      "actum",
      "est",
      "true",
      "sons"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit)",
      "Exotic Caches",
      "Blueprint: True Sons Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_ouroboros",
    "name": "Ouroboros",
    "category": "exotic",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Rule Them All",
    "description": "Rule Them All: Transfers incoming status effects onto half of your next magazine.",
    "obtainGuide": "Paradise Lost Incursion & Black Tusk Kill Squads: 10% drop chance from the weekly Incursion Supply Box in Paradise Lost (1 key per character/week), 1% from each Incursion boss (Wright & Lovebirds), plus Retaliation Black Tusk Kill Squad blueprint drops. • Primary Path: Clear the Paradise Lost Incursion (Meret Estate) and open the weekly Supply Box behind the Lovebirds arena (10% drop rate). Farmable Bosses: Both Wright and the Lovebirds bosses have a 1% direct drop chance on repeat clears. Blueprint Path: Hunt Elite Black Tusk Retaliation Kill Squads for the Retaliation crafting blueprint. Tip: Run Paradise Lost on multiple level-40 characters each Tuesday to multiply your weekly 10% box rolls.",
    "dropLocations": [
      "Paradise Lost Incursion & Black Tusk Kill Squads",
      "Primary Path: Clear the Paradise Lost Incursion (Meret Estate) and open the weekly Supply Box behind the Lovebirds arena (10% drop rate).",
      "Farmable Bosses: Both Wright and the Lovebirds bosses have a 1% direct drop chance on repeat clears."
    ],
    "tags": [
      "ouroboros",
      "exotic",
      "smg",
      "submachine",
      "gun",
      "rule",
      "them",
      "all",
      "black",
      "tusk"
    ],
    "sources": [
      "Paradise Lost Incursion & Black Tusk Kill Squads: 10% drop chance from the weekly Incursion Supply Box in Paradise Lost (1 key per character/week), 1% from each Incursion boss (Wright & Lovebirds), plus Retaliation Black Tusk Kill Squad blueprint drops",
      "Primary Path: Clear the Paradise Lost Incursion (Meret Estate) and open the weekly Supply Box behind the Lovebirds arena (10% drop rate). Farmable Bosses: Both Wright and the Lovebirds bosses have a 1% direct drop chance on repeat clears. Blueprint Path: Hunt Elite Black Tusk Retaliation Kill Squads for the Retaliation crafting blueprint"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_eagle_bearer",
    "name": "Eagle Bearer",
    "category": "exotic",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Crit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Tenacity",
    "description": "Tenacity: Headshot kills delay incoming damage; 3 kills clear all delayed damage.",
    "obtainGuide": "Operation Dark Hours Raid (Normal) & Dark Zone: 10% drop chance from the final Raid Chest in Operation Dark Hours (Normal, 5 keys — once per character per week), 1% from raid bosses, or ultra-rare drop in Dark Zone (cannot drop in Discovery mode). • Primary Path: Clear Operation Dark Hours on Normal difficulty and collect all 5 Raid Keys to open the final chest (10% chance per weekly clear per character). Boss Drops: Each Dark Hours boss also has a 1% direct drop chance. Alternative Path: Extremely rare drop in any Dark Zone (boosted slightly when Assault Rifles are DZ Targeted Loot) and Retaliation Elite Black Tusk Kill Squads. Does NOT drop in Countdown, The Summit, Exotic Caches, or Discovery Raid.",
    "dropLocations": [
      "Operation Dark Hours Raid (Normal) & Dark Zone",
      "Primary Path: Clear Operation Dark Hours on Normal difficulty and collect all 5 Raid Keys to open the final chest (10% chance per weekly clear per character).",
      "Boss Drops: Each Dark Hours boss also has a 1% direct drop chance."
    ],
    "tags": [
      "eagle",
      "bearer",
      "exotic",
      "assault",
      "rifle",
      "tenacity",
      "black",
      "tusk"
    ],
    "sources": [
      "Operation Dark Hours Raid (Normal)",
      "Dark Zone: 10% drop chance from the final Raid Chest in Operation Dark Hours (Normal, 5 keys — once per character per week), 1% from raid bosses, or ultra-rare drop in Dark Zone (cannot drop in Discovery mode)",
      "Primary Path: Clear Operation Dark Hours on Normal difficulty and collect all 5 Raid Keys to open the final chest (10% chance per weekly clear per character). Boss Drops: Each Dark Hours boss also has a 1% direct drop chance. Alternative Path: Extremely rare drop in any Dark Zone (boosted slightly when Assault Rifles are DZ Targeted Loot) and Retaliation Elite Black Tusk Kill Squads. Does NOT drop in Countdown, The Summit, Exotic Caches, or Discovery Raid"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_ravenous",
    "name": "The Ravenous",
    "category": "exotic",
    "subtype": "Double-Barrel Rifle",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Geri and Freki",
    "description": "Geri and Freki: Alternating shoulder primers grant Bonus Armor or explosive Armor Plate breaks.",
    "obtainGuide": "Operation Iron Horse Raid (Normal) & Dark Zone: 10% drop chance from the final Raid Chest in Operation Iron Horse (Normal, 5 keys), 1% from Iron Horse bosses, or ultra-rare Dark Zone drop. • Primary Path: Complete Operation Iron Horse on Normal difficulty with 5 keys to open the Raid Chest (10% chance per character weekly). Alternative Path: Ultra-rare drop in the Dark Zone (especially during Rifle DZ Targeted Loot) and Retaliation Elite Black Tusk Kill Squads. Does NOT drop in Countdown, The Summit, or standard Exotic Caches.",
    "dropLocations": [
      "Operation Iron Horse Raid (Normal) & Dark Zone",
      "Primary Path: Complete Operation Iron Horse on Normal difficulty with 5 keys to open the Raid Chest (10% chance per character weekly).",
      "Alternative Path: Ultra-rare drop in the Dark Zone (especially during Rifle DZ Targeted Loot) and Retaliation Elite Black Tusk Kill Squads."
    ],
    "tags": [
      "the",
      "ravenous",
      "exotic",
      "rifle",
      "double",
      "barrel",
      "geri",
      "and",
      "freki",
      "black",
      "tusk"
    ],
    "sources": [
      "Operation Iron Horse Raid (Normal)",
      "Dark Zone: 10% drop chance from the final Raid Chest in Operation Iron Horse (Normal, 5 keys), 1% from Iron Horse bosses, or ultra-rare Dark Zone drop",
      "Primary Path: Complete Operation Iron Horse on Normal difficulty with 5 keys to open the Raid Chest (10% chance per character weekly). Alternative Path: Ultra-rare drop in the Dark Zone (especially during Rifle DZ Targeted Loot) and Retaliation Elite Black Tusk Kill Squads. Does NOT drop in Countdown, The Summit, or standard Exotic Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_bighorn",
    "name": "The Bighorn",
    "category": "exotic",
    "subtype": "Assault Rifle / Scoped Semi-Auto",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Headshot Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Big Game Hunter",
    "description": "Big Game Hunter: Scoped semi-auto shots deal massive burst damage; headshots stack Headshot Damage.",
    "obtainGuide": "Legendary Strongholds, Legendary Summit & Dark Zone: 5% drop chance from final bosses in Legendary Strongholds (DUA, Roosevelt, Capitol, Manning, Tidal Basin) and Legendary Summit Floor 100/boss floors, plus ultra-rare Dark Zone drop. • Fastest Solo/Squad Farm: Reach Floor 10 in The Summit on Legendary difficulty, eliminate the boss, check loot, and return to Lobby BEFORE clearing the remaining adds to repeat the boss. Legendary Strongholds: 5% drop chance from final bosses in District Union Arena, Roosevelt Island, Capitol Building, Manning National Zoo, and Tidal Basin. Alternative Path: Ultra-rare drop in the Dark Zone.",
    "dropLocations": [
      "Legendary Strongholds, Legendary Summit & Dark Zone",
      "Fastest Solo/Squad Farm: Reach Floor 10 in The Summit on Legendary difficulty, eliminate the boss, check loot, and return to Lobby BEFORE clearing the remaining adds to repeat the boss.",
      "Legendary Strongholds: 5% drop chance from final bosses in District Union Arena, Roosevelt Island, Capitol Building, Manning National Zoo, and Tidal Basin."
    ],
    "tags": [
      "the",
      "bighorn",
      "exotic",
      "assault",
      "rifle",
      "scoped",
      "semi",
      "auto",
      "big",
      "game",
      "hunter",
      "black",
      "tusk"
    ],
    "sources": [
      "Legendary Strongholds, Legendary Summit",
      "Dark Zone: 5% drop chance from final bosses in Legendary Strongholds (DUA, Roosevelt, Capitol, Manning, Tidal Basin) and Legendary Summit Floor 100/boss floors, plus ultra-rare Dark Zone drop",
      "Fastest Solo/Squad Farm: Reach Floor 10 in The Summit on Legendary difficulty, eliminate the boss, check loot, and return to Lobby BEFORE clearing the remaining adds to repeat the boss. Legendary Strongholds: 5% drop chance from final bosses in District Union Arena, Roosevelt Island, Capitol Building, Manning National Zoo, and Tidal Basin. Alternative Path: Ultra-rare drop in the Dark Zone"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_capacitor",
    "name": "Capacitor",
    "category": "exotic",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      }
    ],
    "talentName": "Capacitance",
    "description": "Capacitance: Hits stack Skill Damage; each Skill Tier adds Weapon Damage.",
    "obtainGuide": "The Summit (5 Challenges) & AR Targeted Loot: Guaranteed reward for completing any 5 Summit Challenges in a single run, after which it enters Assault Rifle Targeted Loot and Exotic Caches. • Guaranteed Fast Unlock: Enter The Summit on any difficulty, activate 1 Tactical + 1 Ascent Challenge at a time, and complete 5 total challenges. Post-Unlock Farm: Select Assault Rifles Targeted Loot in Heroic Countdown or open Exotic Caches.",
    "dropLocations": [
      "The Summit (5 Challenges) & AR Targeted Loot",
      "Guaranteed Fast Unlock: Enter The Summit on any difficulty, activate 1 Tactical + 1 Ascent Challenge at a time, and complete 5 total challenges.",
      "Post-Unlock Farm: Select Assault Rifles Targeted Loot in Heroic Countdown or open Exotic Caches."
    ],
    "tags": [
      "capacitor",
      "exotic",
      "assault",
      "rifle",
      "capacitance",
      "black",
      "tusk"
    ],
    "sources": [
      "The Summit (5 Challenges) & AR Targeted Loot: Guaranteed reward for completing any 5 Summit Challenges in a single run, after which it enters Assault Rifle Targeted Loot and Exotic Caches",
      "Guaranteed Fast Unlock: Enter The Summit on any difficulty, activate 1 Tactical + 1 Ascent Challenge at a time, and complete 5 total challenges. Post-Unlock Farm: Select Assault Rifles Targeted Loot in Heroic Countdown or open Exotic Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_scorpio",
    "name": "Scorpio",
    "category": "exotic",
    "subtype": "Semi-Auto Shotgun",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Rate of Fire / Reload Speed",
        "rerollable": true
      }
    ],
    "talentName": "Septic Shock",
    "description": "Septic Shock: Pellets stack Poison, Disorient, Shock, and Team Damage Taken on target.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Hyenas Retaliation Kill Squads",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "scorpio",
      "exotic",
      "shotgun",
      "semi",
      "auto",
      "septic",
      "shock",
      "hyenas"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Hyenas Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_bluescreen",
    "name": "Bluescreen",
    "category": "exotic",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Rate of Fire / Reload Speed",
        "rerollable": true
      }
    ],
    "talentName": "Disruptor Rounds",
    "description": "Disruptor Rounds: Marks enemies on hit; deploying a non-shield skill triggers Pulse, Disrupt & Disorient.",
    "obtainGuide": "LMG Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: True Sons Retaliation Kill Squads",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "bluescreen",
      "exotic",
      "lmg",
      "light",
      "machine",
      "gun",
      "disruptor",
      "rounds",
      "true",
      "sons"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: True Sons Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_iron_lung",
    "name": "Iron Lung",
    "category": "exotic",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Ardent",
    "description": "Ardent: Firing heats the barrel; high heat ignites enemies with Burn status.",
    "obtainGuide": "LMG Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Cleaners Retaliation Kill Squads",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "iron",
      "lung",
      "exotic",
      "lmg",
      "light",
      "machine",
      "gun",
      "ardent",
      "cleaners"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Cleaners Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_bullet_king",
    "name": "Bullet King",
    "category": "exotic",
    "subtype": "Light Machine Gun (Belt-Fed)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Damage to Armor / Rate of Fire",
        "rerollable": true
      }
    ],
    "talentName": "Bullet Hell",
    "description": "Bullet Hell: Never needs to reload; every 100 hits refills ammo to you and nearby allies.",
    "obtainGuide": "Wall Street & The Tombs (NY Rikers Bosses) + LMG Targeted Loot • Blueprint: Rikers Retaliation Kill Squads",
    "dropLocations": [
      "Wall Street & The Tombs (NY Rikers Bosses) + LMG Targeted Loot"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "bullet",
      "king",
      "exotic",
      "lmg",
      "light",
      "machine",
      "gun",
      "belt",
      "fed",
      "hell",
      "rikers"
    ],
    "sources": [
      "Wall Street & The Tombs (NY Rikers Bosses) + LMG Targeted Loot",
      "Blueprint: Rikers Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_pestilence",
    "name": "Pestilence",
    "category": "exotic",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Rate of Fire / Damage to Armor / Reload Speed",
        "rerollable": true
      }
    ],
    "talentName": "Plague of the Outcasts",
    "description": "Plague of the Outcasts: Hits apply stacking Weapon Damage DoT that transfers on kill.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "pestilence",
      "exotic",
      "lmg",
      "light",
      "machine",
      "gun",
      "plague",
      "of",
      "the",
      "outcasts"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_chameleon",
    "name": "Chameleon",
    "category": "exotic",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Crit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Adaptive Instincts",
    "description": "Adaptive Instincts: Hitting head, body, or legs grants huge stacking Weapon Damage & Critical Hit Chance buffs.",
    "obtainGuide": "Open World Bounties, Projects & AR Targeted Loot • Blueprint: Hyenas Retaliation Kill Squads",
    "dropLocations": [
      "Open World Bounties, Projects & AR Targeted Loot"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "chameleon",
      "exotic",
      "assault",
      "rifle",
      "adaptive",
      "instincts",
      "hyenas"
    ],
    "sources": [
      "Open World Bounties, Projects & AR Targeted Loot",
      "Blueprint: Hyenas Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_merciless",
    "name": "Merciless",
    "category": "exotic",
    "subtype": "Binary Trigger Rifle",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Binary Trigger",
    "description": "Binary Trigger: Fires on trigger pull and trigger release; stacks primers that detonate on hit.",
    "obtainGuide": "Hyena Mission Bosses & Rifle Targeted Loot • Blueprint: Hyenas Retaliation Kill Squads",
    "dropLocations": [
      "Hyena Mission Bosses & Rifle Targeted Loot"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "merciless",
      "exotic",
      "rifle",
      "binary",
      "trigger",
      "hyenas"
    ],
    "sources": [
      "Hyena Mission Bosses & Rifle Targeted Loot",
      "Blueprint: Hyenas Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_sweet_dreams",
    "name": "Sweet Dreams",
    "category": "exotic",
    "subtype": "Pump-Action Shotgun",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Reload Speed / Swap Speed",
        "rerollable": true
      }
    ],
    "talentName": "Sandman",
    "description": "Sandman: Melee attacks instantly kill non-elite enemies (cooldown applies).",
    "obtainGuide": "Outcasts Mission Bosses & Shotgun Targeted Loot (Countdown / Summit) • Blueprint: Outcasts Retaliation Kill Squads",
    "dropLocations": [
      "Outcasts Mission Bosses & Shotgun Targeted Loot (Countdown / Summit)"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "sweet",
      "dreams",
      "exotic",
      "shotgun",
      "pump",
      "action",
      "sandman",
      "outcasts"
    ],
    "sources": [
      "Outcasts Mission Bosses & Shotgun Targeted Loot (Countdown / Summit)",
      "Blueprint: Outcasts Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_liberty",
    "name": "Liberty",
    "category": "exotic",
    "subtype": "Sidearm (D50)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Damage / Headshot Damage",
        "rerollable": true
      }
    ],
    "talentName": "Liberty or Death",
    "description": "Liberty or Death: Body shots build stacks; headshots consume stacks to repair Shield HP.",
    "obtainGuide": "True Sons Mission Exotic Crafting Quest: Defeat Kendra Nelson (Capitol Building) for Trigger & Mechanism, then clear American History Museum, ViewPoint Museum, and Space Administration HQ on Hard+ for the remaining parts & blueprint. • Part 1: Defeat Captain Kendra Nelson at Capitol Building (Hard or higher). Part 2: Defeat Captain Briggs at American History Museum (Hard+). Part 3: Defeat Staff Sergeant Carl Wade at ViewPoint Museum (Hard+). Part 4 + Blueprint: Defeat Master Sergeant Steve 'Junior' Quiroz at Space Administration HQ (Hard+). Craft with a High-End D50 pistol. Once crafted, drops in Pistol Targeted Loot & Exotic Caches.",
    "dropLocations": [
      "True Sons Mission Exotic Crafting Quest",
      "Part 1: Defeat Captain Kendra Nelson at Capitol Building (Hard or higher).",
      "Part 2: Defeat Captain Briggs at American History Museum (Hard+)."
    ],
    "tags": [
      "liberty",
      "exotic",
      "pistol",
      "sidearm",
      "d50",
      "or",
      "death"
    ],
    "sources": [
      "True Sons Mission Exotic Crafting Quest: Defeat Kendra Nelson (Capitol Building) for Trigger & Mechanism, then clear American History Museum, ViewPoint Museum, and Space Administration HQ on Hard+ for the remaining parts",
      "blueprint",
      "Part 1: Defeat Captain Kendra Nelson at Capitol Building (Hard or higher). Part 2: Defeat Captain Briggs at American History Museum (Hard+). Part 3: Defeat Staff Sergeant Carl Wade at ViewPoint Museum (Hard+). Part 4 + Blueprint: Defeat Master Sergeant Steve 'Junior' Quiroz at Space Administration HQ (Hard+). Craft with a High-End D50 pistol. Once crafted, drops in Pistol Targeted Loot",
      "Exotic Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_regulus",
    "name": "Regulus",
    "category": "exotic",
    "subtype": "Revolver Sidearm",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Headshot Damage / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Regicide",
    "description": "Regicide: Headshot kills trigger a 5m explosion dealing heavy weapon damage + Bleed.",
    "obtainGuide": "Operation Iron Horse Raid Exotic Project: Unlocked exclusively through the 2-week Operation Iron Horse Raid Projects ('Future Initiative' + 'Foundry Bulwark' donations, then 'The Regulus' exotic component drops from Iron Horse bosses). • Week 1 Clear: Finish Operation Iron Horse (Normal) to unlock the two Raid Gear Set donation projects. Week 2 Clear: Complete donations, then clear Iron Horse again to gather the 5 Regulus exotic components from raid bosses. Craft at the Base of Operations Crafting Bench using a Police 686 Magnum replica. Strict Iron Horse Raid Project exclusive — cannot drop in DZ, Countdown, or Exotic Caches.",
    "dropLocations": [
      "Operation Iron Horse Raid Exotic Project",
      "Week 1 Clear: Finish Operation Iron Horse (Normal) to unlock the two Raid Gear Set donation projects.",
      "Week 2 Clear: Complete donations, then clear Iron Horse again to gather the 5 Regulus exotic components from raid bosses."
    ],
    "tags": [
      "regulus",
      "exotic",
      "pistol",
      "revolver",
      "sidearm",
      "regicide"
    ],
    "sources": [
      "Operation Iron Horse Raid Exotic Project: Unlocked exclusively through the 2-week Operation Iron Horse Raid Projects ('Future Initiative' + 'Foundry Bulwark' donations, then 'The Regulus' exotic component drops from Iron Horse bosses)",
      "Week 1 Clear: Finish Operation Iron Horse (Normal) to unlock the two Raid Gear Set donation projects. Week 2 Clear: Complete donations, then clear Iron Horse again to gather the 5 Regulus exotic components from raid bosses. Craft at the Base of Operations Crafting Bench using a Police 686 Magnum replica. Strict Iron Horse Raid Project exclusive — cannot drop in DZ, Countdown, or Exotic Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_chatterbox",
    "name": "Chatterbox",
    "category": "exotic",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Incessant Chatter",
    "description": "Incessant Chatter: Reloading near enemies boosts Rate of Fire & refunds half the mag on kill.",
    "obtainGuide": "Hyena Lockbox Exotic Crafting Quest: Open Hyena Lockboxes across Downtown East, Federal Triangle, and Judiciary Square for 3 exotic parts, then get the Blueprint from the Bank Headquarters secret vault. • Part 1 (Loaded Canister): Open Hyena Lockboxes in Downtown East (Grand Washington Hotel or open world). Part 2 (Creative Magazine): Open Hyena Lockboxes in Federal Triangle (Jefferson Trade Center). Part 3 (Modified Mods): Open Hyena Lockboxes in Judiciary Square (District Union Arena / Police HQ). Blueprint: Run Bank Headquarters mission, grab the RFID keycard in the hidden wall panel before the vault, and open the Hyena box inside the vault. Once crafted, Chatterbox enters SMG Targeted Loot (Countdown / Summit) and Exotic Caches.",
    "dropLocations": [
      "Hyena Lockbox Exotic Crafting Quest",
      "Part 1 (Loaded Canister): Open Hyena Lockboxes in Downtown East (Grand Washington Hotel or open world).",
      "Part 2 (Creative Magazine): Open Hyena Lockboxes in Federal Triangle (Jefferson Trade Center)."
    ],
    "tags": [
      "chatterbox",
      "exotic",
      "smg",
      "submachine",
      "gun",
      "incessant",
      "chatter"
    ],
    "sources": [
      "Hyena Lockbox Exotic Crafting Quest: Open Hyena Lockboxes across Downtown East, Federal Triangle, and Judiciary Square for 3 exotic parts, then get the Blueprint from the Bank Headquarters secret vault",
      "Part 1 (Loaded Canister): Open Hyena Lockboxes in Downtown East (Grand Washington Hotel or open world). Part 2 (Creative Magazine): Open Hyena Lockboxes in Federal Triangle (Jefferson Trade Center). Part 3 (Modified Mods): Open Hyena Lockboxes in Judiciary Square (District Union Arena / Police HQ). Blueprint: Run Bank Headquarters mission, grab the RFID keycard in the hidden wall panel before the vault, and open the Hyena box inside the vault. Once crafted, Chatterbox enters SMG Targeted Loot (Countdown / Summit) and Exotic Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_nemesis",
    "name": "Nemesis",
    "category": "exotic",
    "subtype": "Bolt-Action Marksman Rifle",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor / Reload Speed",
        "rerollable": true
      }
    ],
    "talentName": "Electromagnetic Accelerator",
    "description": "Electromagnetic Accelerator: Holding trigger charges massive damage & marks target through cover.",
    "obtainGuide": "Invaded Stronghold Weekly Exotic Quest: Deconstruct Adrestia SR1 from Tidal Basin secret room, collect 3 components from Invaded Stronghold bosses (Capitol, Roosevelt, DUA), then grab the Blueprint from Invaded Grand Washington Hotel (Puck). • Step 1 (Tally): In Tidal Basin, grab the keycard in the bunkroom after the first courtyard, open the hovercraft secret room, loot and deconstruct the Adrestia SR1. Step 2 (Components): Defeat the final bosses of Invaded Capitol Building (Scales), Invaded Roosevelt Island (Bolt), and Invaded District Union Arena (Bridle). Step 3 (Blueprint): Defeat Puck (first boss) in Invaded Grand Washington Hotel after collecting at least 2 parts. Once crafted, Nemesis unlocks in Marksman Rifle Targeted Loot and Exotic Caches.",
    "dropLocations": [
      "Invaded Stronghold Weekly Exotic Quest",
      "Step 1 (Tally): In Tidal Basin, grab the keycard in the bunkroom after the first courtyard, open the hovercraft secret room, loot and deconstruct the Adrestia SR1.",
      "Step 2 (Components): Defeat the final bosses of Invaded Capitol Building (Scales), Invaded Roosevelt Island (Bolt), and Invaded District Union Arena (Bridle)."
    ],
    "tags": [
      "nemesis",
      "exotic",
      "marksman",
      "rifle",
      "bolt",
      "action",
      "electromagnetic",
      "accelerator"
    ],
    "sources": [
      "Invaded Stronghold Weekly Exotic Quest: Deconstruct Adrestia SR1 from Tidal Basin secret room, collect 3 components from Invaded Stronghold bosses (Capitol, Roosevelt, DUA), then grab the Blueprint from Invaded Grand Washington Hotel (Puck)",
      "Step 1 (Tally): In Tidal Basin, grab the keycard in the bunkroom after the first courtyard, open the hovercraft secret room, loot and deconstruct the Adrestia SR1. Step 2 (Components): Defeat the final bosses of Invaded Capitol Building (Scales), Invaded Roosevelt Island (Bolt), and Invaded District Union Arena (Bridle). Step 3 (Blueprint): Defeat Puck (first boss) in Invaded Grand Washington Hotel after collecting at least 2 parts. Once crafted, Nemesis unlocks in Marksman Rifle Targeted Loot and Exotic Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_lady_death",
    "name": "Lady Death",
    "category": "exotic",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Breathe Free",
    "description": "Breathe Free: Moving builds stacks that amplify weapon damage & grant movement speed on kill.",
    "obtainGuide": "NY Open World Named Bosses & SMG Targeted Loot (Countdown / Summit) • Blueprint: True Sons Retaliation Kill Squads",
    "dropLocations": [
      "NY Open World Named Bosses & SMG Targeted Loot (Countdown / Summit)"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "lady",
      "death",
      "exotic",
      "smg",
      "submachine",
      "gun",
      "breathe",
      "free",
      "true",
      "sons"
    ],
    "sources": [
      "NY Open World Named Bosses & SMG Targeted Loot (Countdown / Summit)",
      "Blueprint: True Sons Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_diamondback",
    "name": "Diamondback",
    "category": "exotic",
    "subtype": "Lever-Action Rifle",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Reload Speed / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Agonizing Bite",
    "description": "Agonizing Bite: Hitting the marked enemy guarantees Critical Hits for a short window.",
    "obtainGuide": "Kenly College Library Completion & Rifle Targeted Loot • Blueprint: Black Tusk Retaliation Kill Squads",
    "dropLocations": [
      "Kenly College Library Completion & Rifle Targeted Loot"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "diamondback",
      "exotic",
      "rifle",
      "lever",
      "action",
      "agonizing",
      "bite",
      "black",
      "tusk"
    ],
    "sources": [
      "Kenly College Library Completion & Rifle Targeted Loot",
      "Blueprint: Black Tusk Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_backfire",
    "name": "Backfire",
    "category": "exotic",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Payment in Kind",
    "description": "Payment in Kind: Hits stack huge Critical Hit Damage; reloading inflicts Bleed on user.",
    "obtainGuide": "SMG Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Outcasts Retaliation Kill Squads",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "backfire",
      "exotic",
      "smg",
      "submachine",
      "gun",
      "payment",
      "in",
      "kind",
      "outcasts"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Outcasts Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_doctor_home",
    "name": "Doctor Home",
    "category": "exotic",
    "subtype": "Rifle (SIG 716)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Scholae Palatinae",
    "description": "Scholae Palatinae: Killing an enemy drops a healing station trophy that repairs ally armor.",
    "obtainGuide": "Season Manhunt Climax / Rifle Targeted Loot & Exotic Caches • Blueprint: True Sons Retaliation Kill Squads",
    "dropLocations": [
      "Season Manhunt Climax / Rifle Targeted Loot & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "doctor",
      "home",
      "exotic",
      "rifle",
      "sig",
      "716",
      "scholae",
      "palatinae",
      "true",
      "sons"
    ],
    "sources": [
      "Season Manhunt Climax / Rifle Targeted Loot",
      "Exotic Caches",
      "Blueprint: True Sons Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_mantis",
    "name": "Mantis",
    "category": "exotic",
    "subtype": "Marksman Rifle",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Red Eye",
    "description": "Red Eye: Highlights enemy weakpoints and automatically distracts enemies when Decoy is active.",
    "obtainGuide": "MMR Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Hyenas Retaliation Kill Squads",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "mantis",
      "exotic",
      "marksman",
      "rifle",
      "red",
      "eye",
      "hyenas"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Hyenas Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_strega",
    "name": "Strega",
    "category": "exotic",
    "subtype": "Assault Rifle (FAL)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Mark of the Hunter",
    "description": "Mark of the Hunter: Killing a marked enemy spreads marks to nearby enemies, amplifying Weapon Damage per mark.",
    "obtainGuide": "AR Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Hyenas Retaliation Kill Squads",
    "dropLocations": [
      "AR Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "strega",
      "exotic",
      "assault",
      "rifle",
      "fal",
      "mark",
      "of",
      "the",
      "hunter",
      "hyenas"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Hyenas Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_vindicator",
    "name": "Vindicator",
    "category": "exotic",
    "subtype": "Rifle (M16A2 / Urban MDR)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Ort's Mark",
    "description": "Ort's Mark: Scoped aiming highlights enemy weakpoints and greatly amplifies Weapon Damage on highlighted zones.",
    "obtainGuide": "NSA Station (Descent Vendor): Purchased directly at the NSA Station (Descent Vendor outside the Castle / White House) for 350 NSA Tech earned from Descent runs. • Run Descent mode loops and defeat the Nemesis to earn NSA Tech currency. Visit the NSA Station vendor outside the Descent entrance and purchase Vindicator for 350 NSA Tech. Vendor rolls refresh every Tuesday — wait for a Damage to Targets Out of Cover 3rd attribute or recalibrate at Tinkering. Exclusive to the Descent NSA Vendor — cannot drop from Countdown, Summit, or Exotic Caches.",
    "dropLocations": [
      "NSA Station (Descent Vendor)",
      "Run Descent mode loops and defeat the Nemesis to earn NSA Tech currency.",
      "Visit the NSA Station vendor outside the Descent entrance and purchase Vindicator for 350 NSA Tech."
    ],
    "tags": [
      "vindicator",
      "exotic",
      "rifle",
      "m16a2",
      "urban",
      "mdr",
      "ort",
      "mark",
      "black",
      "tusk"
    ],
    "sources": [
      "NSA Station (Descent Vendor): Purchased directly at the NSA Station (Descent Vendor outside the Castle / White House) for 350 NSA Tech earned from Descent runs",
      "Run Descent mode loops and defeat the Nemesis to earn NSA Tech currency. Visit the NSA Station vendor outside the Descent entrance and purchase Vindicator for 350 NSA Tech. Vendor rolls refresh every Tuesday — wait for a Damage to Targets Out of Cover 3rd attribute or recalibrate at Tinkering. Exclusive to the Descent NSA Vendor — cannot drop from Countdown, Summit, or Exotic Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_dread_edict",
    "name": "Dread Edict",
    "category": "exotic",
    "subtype": "Semi-Auto MMR (SVD)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Full Stop",
    "description": "Full Stop: Landing shots builds stacks; headshots refill magazine and grant Bonus Armor on reload.",
    "obtainGuide": "MMR Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: True Sons Retaliation Kill Squads",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "dread",
      "edict",
      "exotic",
      "marksman",
      "rifle",
      "semi",
      "auto",
      "mmr",
      "svd",
      "full",
      "stop",
      "true",
      "sons"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: True Sons Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_sacrum_imperium",
    "name": "Sacrum Imperium",
    "category": "exotic",
    "subtype": "Semi-Auto MMR (G28)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance",
        "rerollable": true
      }
    ],
    "talentName": "The Tag",
    "description": "The Tag: Aiming marks enemies; headshot kills ignite all marked enemies in a wide radius and reduce cooldowns.",
    "obtainGuide": "MMR Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Hyenas Retaliation Kill Squads",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "sacrum",
      "imperium",
      "exotic",
      "marksman",
      "rifle",
      "semi",
      "auto",
      "mmr",
      "g28",
      "the",
      "tag",
      "hyenas"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Hyenas Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_overlord_shotgun",
    "name": "Overlord",
    "category": "exotic",
    "subtype": "Pump-Action Shotgun (KSG)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Reload Speed / Critical Hit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Capitulate",
    "description": "Capitulate: Landing pellets slows enemies' movement speed while amplifying your movement speed.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Hyenas Retaliation Kill Squads",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "overlord",
      "exotic",
      "shotgun",
      "pump",
      "action",
      "ksg",
      "capitulate",
      "hyenas"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Hyenas Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_busy_little_bee",
    "name": "Busy Little Bee",
    "category": "exotic",
    "subtype": "Sidearm (USP .45)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Busy Little Bee",
    "description": "Busy Little Bee: Shooting distinct targets marks them; swapping weapons grants stacking Weapon Damage per mark.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: True Sons Retaliation Kill Squads",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "busy",
      "little",
      "bee",
      "exotic",
      "pistol",
      "sidearm",
      "usp",
      "45",
      "true",
      "sons"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: True Sons Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_mosquito",
    "name": "Mosquito",
    "category": "exotic",
    "subtype": "Sidearm",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Swap Speed",
        "rerollable": true
      }
    ],
    "talentName": "Mosquito Song",
    "description": "Mosquito Song: Hits build threat stacks that force enemies to target you while reducing their Damage Output.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Hyenas Retaliation Kill Squads",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "mosquito",
      "exotic",
      "pistol",
      "sidearm",
      "song",
      "hyenas"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Hyenas Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_oxpecker",
    "name": "Oxpecker",
    "category": "exotic",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Symbiosis",
    "description": "Symbiosis: While a Shield is deployed, shield health drains per second while repairing from weapon damage dealt.",
    "obtainGuide": "SMG Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Hyenas Retaliation Kill Squads",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "oxpecker",
      "exotic",
      "smg",
      "submachine",
      "gun",
      "symbiosis",
      "hyenas"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Hyenas Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_pakhan",
    "name": "Pakhan",
    "category": "exotic",
    "subtype": "Light Machine Gun (RPK-74)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Pakhan",
    "description": "Pakhan: Each kill increases the next reload's Magazine Capacity by 20% of base value (stacks up to 80%).",
    "obtainGuide": "LMG Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: True Sons Retaliation Kill Squads",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "pakhan",
      "exotic",
      "lmg",
      "light",
      "machine",
      "gun",
      "rpk",
      "74",
      "true",
      "sons"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: True Sons Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_tempest",
    "name": "Tempest",
    "category": "exotic",
    "subtype": "Sidearm (93R Burst)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Restrained",
    "description": "Restrained: When your equipped Shield breaks, gain +25% Weapon Damage for 20 seconds.",
    "obtainGuide": "Manhunt Climax Master Mission, Floor 100 Summit & Exotic Caches • Blueprint: Black Tusk Retaliation Kill Squads",
    "dropLocations": [
      "Manhunt Climax Master Mission, Floor 100 Summit & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "tempest",
      "exotic",
      "pistol",
      "sidearm",
      "93r",
      "burst",
      "restrained",
      "black",
      "tusk"
    ],
    "sources": [
      "Manhunt Climax Master Mission, Floor 100 Summit",
      "Exotic Caches",
      "Blueprint: Black Tusk Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_shroud",
    "name": "Shroud",
    "category": "exotic",
    "subtype": "Bolt-Action MMR (M700 Carbon)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "High Priority Target",
    "description": "High Priority Target: Amplifies Weapon Damage by 125% against the highest-ranking enemy tier in combat.",
    "obtainGuide": "MMR Targeted Loot (Countdown / Summit) & Retaliation Blueprints • Blueprint: Outcasts Retaliation Kill Squads",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / Summit) & Retaliation Blueprints"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "shroud",
      "exotic",
      "marksman",
      "rifle",
      "bolt",
      "action",
      "mmr",
      "m700",
      "carbon",
      "high",
      "priority",
      "target",
      "outcasts"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / Summit) & Retaliation Blueprints",
      "Blueprint: Outcasts Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_bittersweet",
    "name": "Bittersweet",
    "category": "exotic",
    "subtype": "Semi-Auto Rifle (M14)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Headshot Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Transfusion",
    "description": "Transfusion: Consecutive headshots build stacks that heal allies/skills and grant guaranteed headshot bursts.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Cleaners Retaliation Kill Squads",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "bittersweet",
      "exotic",
      "rifle",
      "semi",
      "auto",
      "m14",
      "transfusion",
      "cleaners"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Cleaners Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_the_ratel",
    "name": "The Ratel",
    "category": "exotic",
    "subtype": "Assault Rifle (Honey Badger)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Voracious",
    "description": "Voracious: Weapon hits build up to 4 stacks granting Reload Speed and Amplified Damage based on missing enemy HP/Armor.",
    "obtainGuide": "Echoes of Central Park Hunt & AR Targeted Loot: Drops from the Echoes of Central Park Hunt/Containment activity, Assault Rifles Targeted Loot (Countdown / The Summit), and Exotic Caches. • Primary Source: Clear Echoes of Central Park Hunt / Containment encounters. Targeted Farm: Select Assault Rifles Targeted Loot in Heroic Countdown or The Summit, or open Exotic Caches.",
    "dropLocations": [
      "Echoes of Central Park Hunt & AR Targeted Loot",
      "Primary Source: Clear Echoes of Central Park Hunt / Containment encounters.",
      "Targeted Farm: Select Assault Rifles Targeted Loot in Heroic Countdown or The Summit, or open Exotic Caches."
    ],
    "tags": [
      "the",
      "ratel",
      "exotic",
      "assault",
      "rifle",
      "honey",
      "badger",
      "voracious",
      "radal"
    ],
    "sources": [
      "Echoes of Central Park Hunt & AR Targeted Loot: Drops from the Echoes of Central Park Hunt/Containment activity, Assault Rifles Targeted Loot (Countdown / The Summit), and Exotic Caches",
      "Primary Source: Clear Echoes of Central Park Hunt / Containment encounters. Targeted Farm: Select Assault Rifles Targeted Loot in Heroic Countdown or The Summit, or open Exotic Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_august",
    "name": "August",
    "category": "exotic",
    "subtype": "Assault Rifle (750 RPM)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Headshot Damage / Critical Hit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Convergent",
    "description": "Convergent: Body hits build stacks; reloading at 25 stacks grants +100% Accuracy and +150% Headshot Damage for 10s.",
    "obtainGuide": "AR Targeted Loot (Countdown / Summit) & Seasonal Exotic Caches",
    "dropLocations": [
      "AR Targeted Loot (Countdown / Summit)",
      "Seasonal Exotic Caches"
    ],
    "tags": [
      "august",
      "exotic",
      "assault",
      "rifle",
      "750",
      "rpm",
      "convergent"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / Summit)",
      "Seasonal Exotic Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_caduceus",
    "name": "Caduceus",
    "category": "exotic",
    "subtype": "Assault Rifle (SCAR-L)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Caduceus",
    "description": "Caduceus: Critical hits support squad sustain and accelerate skill recovery.",
    "obtainGuide": "AR Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Cleaners Retaliation Kill Squads",
    "dropLocations": [
      "AR Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "caduceus",
      "exotic",
      "assault",
      "rifle",
      "scar",
      "cleaners"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Cleaners Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_big_alejandro",
    "name": "Big Alejandro",
    "category": "exotic",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Cover Shooter",
    "description": "Cover Shooter: Every hit while in cover ramps Weapon Damage up to +50%.",
    "obtainGuide": "LMG Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: True Sons Retaliation Kill Squads",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "big",
      "alejandro",
      "exotic",
      "lmg",
      "light",
      "machine",
      "gun",
      "cover",
      "shooter",
      "true",
      "sons"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: True Sons Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_prima_donna",
    "name": "Prima Donna",
    "category": "exotic",
    "subtype": "Semi-Auto MMR (Mk20 SSR)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Encore Precision",
    "description": "Encore Precision: Builds amplified headshot burst stacks at long range for massive precision strikes.",
    "obtainGuide": "Paradise Lost Incursion & MMR Targeted Loot: Drops from Paradise Lost Incursion clears and unlocks into the Marksman Rifle Targeted Loot pool. • Clear Paradise Lost Incursion encounters and open the weekly Incursion chest. After initial unlock, farm Marksman Rifles Targeted Loot in Heroic Countdown or The Summit.",
    "dropLocations": [
      "Paradise Lost Incursion & MMR Targeted Loot",
      "Clear Paradise Lost Incursion encounters and open the weekly Incursion chest.",
      "After initial unlock, farm Marksman Rifles Targeted Loot in Heroic Countdown or The Summit."
    ],
    "tags": [
      "prima",
      "donna",
      "exotic",
      "marksman",
      "rifle",
      "semi",
      "auto",
      "mmr",
      "mk20",
      "ssr",
      "encore",
      "precision"
    ],
    "sources": [
      "Paradise Lost Incursion & MMR Targeted Loot: Drops from Paradise Lost Incursion clears and unlocks into the Marksman Rifle Targeted Loot pool",
      "Clear Paradise Lost Incursion encounters and open the weekly Incursion chest. After initial unlock, farm Marksman Rifles Targeted Loot in Heroic Countdown or The Summit"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_fafnir",
    "name": "Fafnir",
    "category": "exotic",
    "subtype": "Shotgun",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Status Effects / Reload Speed",
        "rerollable": true
      }
    ],
    "talentName": "Dragon's Breath",
    "description": "Dragon's Breath: Fires incendiary shells with a chance to ignite targets and scale with Status Effects.",
    "obtainGuide": "Year 7/8 Seasonal Exotic — Shotgun Targeted Loot: Select Shotguns Targeted Loot in Heroic Countdown or The Summit, or open Exotic Caches. • Best Farm: Select Shotguns Targeted Loot in Heroic Countdown or The Summit. Cache Backup: Purchase Exotic Caches from the Countdown Requisition Vendor or Global Event Vendor.",
    "dropLocations": [
      "Year 7/8 Seasonal Exotic — Shotgun Targeted Loot",
      "Best Farm: Select Shotguns Targeted Loot in Heroic Countdown or The Summit.",
      "Cache Backup: Purchase Exotic Caches from the Countdown Requisition Vendor or Global Event Vendor."
    ],
    "tags": [
      "fafnir",
      "exotic",
      "shotgun",
      "dragon",
      "breath"
    ],
    "sources": [
      "Year 7/8 Seasonal Exotic — Shotgun Targeted Loot: Select Shotguns Targeted Loot in Heroic Countdown or The Summit, or open Exotic Caches",
      "Best Farm: Select Shotguns Targeted Loot in Heroic Countdown or The Summit. Cache Backup: Purchase Exotic Caches from the Countdown Requisition Vendor or Global Event Vendor"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_sheriff",
    "name": "Sheriff",
    "category": "exotic",
    "subtype": "Tactical Shotgun (Super 90)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Tight Choke",
    "description": "Tight Choke: Tightened pellet spread and high accuracy let pellets hit reliably at extended range.",
    "obtainGuide": "United Ironworks Master Climax & Shotgun Targeted Loot • Blueprint: Black Tusk Retaliation Kill Squads",
    "dropLocations": [
      "United Ironworks Master Climax & Shotgun Targeted Loot"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "sheriff",
      "exotic",
      "shotgun",
      "tactical",
      "super",
      "90",
      "tight",
      "choke",
      "black",
      "tusk"
    ],
    "sources": [
      "United Ironworks Master Climax & Shotgun Targeted Loot",
      "Blueprint: Black Tusk Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_lullaby",
    "name": "Lullaby",
    "category": "exotic",
    "subtype": "Pump-Action Shotgun (SPAS-12)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Reload Speed / Swap Speed",
        "rerollable": true
      }
    ],
    "talentName": "Sandman",
    "description": "Sandman: Melee attacks instantly kill non-elite enemies (cooldown applies).",
    "obtainGuide": "Sweet Dreams Conversion Blueprint & Exotic Shotgun Pool",
    "dropLocations": [
      "Sweet Dreams Conversion Blueprint & Exotic Shotgun Pool"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "lullaby",
      "exotic",
      "shotgun",
      "pump",
      "action",
      "spas",
      "12",
      "sandman"
    ],
    "sources": [
      "Sweet Dreams Conversion Blueprint",
      "Exotic Shotgun Pool"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_ruthless",
    "name": "Ruthless",
    "category": "exotic",
    "subtype": "Binary Trigger Rifle (AK-M)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Binary Trigger",
    "description": "Binary Trigger: Fires on trigger pull and trigger release; stacks primers that detonate on hit.",
    "obtainGuide": "Merciless Conversion Blueprint & Exotic Rifle Pool",
    "dropLocations": [
      "Merciless Conversion Blueprint & Exotic Rifle Pool"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "ruthless",
      "exotic",
      "rifle",
      "binary",
      "trigger",
      "ak"
    ],
    "sources": [
      "Merciless Conversion Blueprint",
      "Exotic Rifle Pool"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_steel_sons_acr",
    "name": "Steel & Sons ACR",
    "category": "exotic",
    "subtype": "Tactical Rifle (ACR)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Precision Cadence",
    "description": "Precision Cadence: Rapid semi-auto precision shots build handling and critical burst bonuses.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / Summit) & Exotic Caches",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / Summit)",
      "Exotic Caches"
    ],
    "tags": [
      "steel",
      "sons",
      "acr",
      "exotic",
      "rifle",
      "tactical",
      "precision",
      "cadence"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / Summit)",
      "Exotic Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_damascus",
    "name": "Damascus",
    "category": "exotic",
    "subtype": "Sidearm (M9)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Damage / Headshot Damage",
        "rerollable": true
      }
    ],
    "talentName": "Quick Draw",
    "description": "Quick Draw: Drawing this sidearm grants rapid swap burst damage and bonus handling.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / Summit) & Exotic Caches",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / Summit)",
      "Exotic Caches"
    ],
    "tags": [
      "damascus",
      "exotic",
      "pistol",
      "sidearm",
      "m9",
      "quick",
      "draw"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / Summit)",
      "Exotic Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_vertigo",
    "name": "Vertigo",
    "category": "exotic",
    "subtype": "Submachine Gun (Seasonal Exotic)",
    "slot": "Weapon",
    "rarity": "Exotic",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Disorientation Pulse",
    "description": "Disorientation Pulse: Sustained hits build Vertigo stacks that trigger a disorienting shockwave and amplify Weapon Damage against disoriented enemies.",
    "obtainGuide": "Year 7/8 Seasonal Track & SMG Targeted Loot: Unlock on the Year 7/8 Seasonal Track / Climax Mission, then farm Submachine Guns (SMGs) Targeted Loot in Heroic Countdown or The Summit. • Primary Unlock: Earn from Year 7/8 Seasonal Reward Track or Climax Mission. Targeted Farm: Select Submachine Guns (SMGs) Targeted Loot in Heroic Countdown or The Summit. Cache Backup: Open Exotic Caches from the Countdown Requisition Vendor.",
    "dropLocations": [
      "Year 7/8 Seasonal Track & SMG Targeted Loot",
      "Primary Unlock: Earn from Year 7/8 Seasonal Reward Track or Climax Mission.",
      "Targeted Farm: Select Submachine Guns (SMGs) Targeted Loot in Heroic Countdown or The Summit."
    ],
    "tags": [
      "vertigo",
      "exotic",
      "smg",
      "submachine",
      "gun",
      "seasonal",
      "disorientation",
      "pulse",
      "vertigo smg",
      "year 8 vertigo"
    ],
    "sources": [
      "Year 7/8 Seasonal Track & SMG Targeted Loot: Unlock on the Year 7/8 Seasonal Track / Climax Mission, then farm Submachine Guns (SMGs) Targeted Loot in Heroic Countdown or The Summit",
      "Primary Unlock: Earn from Year 7/8 Seasonal Reward Track or Climax Mission. Targeted Farm: Select Submachine Guns (SMGs) Targeted Loot in Heroic Countdown or The Summit. Cache Backup: Open Exotic Caches from the Countdown Requisition Vendor"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_lexington",
    "name": "Lexington",
    "category": "weapon",
    "subtype": "Assault Rifle (LVOA-C)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Crit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "description": "Rollable Talent (Killer / Measured / Flatline / Strained) with best-in-class AR burst.",
    "obtainGuide": "Veteran / Seasonal Event Reward & Event Caches: Originally granted via Veteran Appreciation / Seasonal Event rewards; farm returning Seasonal Stretch / Event Caches when active. • Claim from Special Delivery Mailbox during Veteran / Anniversary events when distributed. Farm Seasonal Stretch Goal / Event Caches during special event reruns. Tip: Drops with a rollable weapon talent and best-in-class LVOA-C handling.",
    "dropLocations": [
      "Veteran / Seasonal Event Reward & Event Caches",
      "Claim from Special Delivery Mailbox during Veteran / Anniversary events when distributed.",
      "Farm Seasonal Stretch Goal / Event Caches during special event reruns."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "lexington",
      "named",
      "assault",
      "rifle",
      "lvoa"
    ],
    "sources": [
      "Veteran / Seasonal Event Reward",
      "Event Caches: Originally granted via Veteran Appreciation / Seasonal Event rewards",
      "farm returning Seasonal Stretch / Event Caches when active",
      "Claim from Special Delivery Mailbox during Veteran / Anniversary events when distributed. Farm Seasonal Stretch Goal / Event Caches during special event reruns"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_kingbreaker",
    "name": "Kingbreaker",
    "category": "weapon",
    "subtype": "Assault Rifle (TKB-408)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Flatline",
    "description": "Perfect Flatline: Amplifies Weapon & Skill Damage against Pulsed enemies.",
    "obtainGuide": "AR Targeted Loot (Countdown / Summit) & Named Caches",
    "dropLocations": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Caches"
    ],
    "tags": [
      "kingbreaker",
      "named",
      "assault",
      "rifle",
      "tkb",
      "408",
      "perfect",
      "flatline"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_dark_winter",
    "name": "Dark Winter",
    "category": "weapon",
    "subtype": "Submachine Gun (Vector SBR .45)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Killer",
    "description": "Perfect Killer: Killing an enemy with a Critical Hit grants massive Critical Hit Damage.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "dark",
      "winter",
      "named",
      "smg",
      "submachine",
      "gun",
      "vector",
      "sbr",
      "45",
      "perfect",
      "killer"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_lefty",
    "name": "Lefty",
    "category": "weapon",
    "subtype": "Automatic Shotgun (ACS-12)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Rate of Fire / Reload Speed",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Sledgehammer",
    "description": "Perfect Sledgehammer: Damaging a target with a grenade boosts Armor Damage & slows movement.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / Summit) & Named Caches",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / Summit)",
      "Named Caches"
    ],
    "tags": [
      "lefty",
      "named",
      "shotgun",
      "automatic",
      "acs",
      "12",
      "perfect",
      "sledgehammer"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / Summit)",
      "Named Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_rock_n_roll",
    "name": "Rock n' Roll",
    "category": "weapon",
    "subtype": "Automatic Shotgun (ACS-12)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Reload Speed",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Extra",
    "description": "Perfectly Extra: Greatly increases Magazine Size for rapid Striker & Heartbreaker stacking.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "rock",
      "roll",
      "named",
      "shotgun",
      "automatic",
      "acs",
      "12",
      "perfectly",
      "extra"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_white_death",
    "name": "The White Death",
    "category": "weapon",
    "subtype": "Bolt-Action MMR (M44)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Elevated Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor / Reload Speed",
        "rerollable": true
      }
    ],
    "description": "Elevated native Headshot Damage attribute + rollable Determined talent.",
    "obtainGuide": "Marksman Rifle Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Marksman Rifle Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "the",
      "white",
      "death",
      "named",
      "marksman",
      "rifle",
      "bolt",
      "action",
      "mmr",
      "m44"
    ],
    "sources": [
      "Marksman Rifle Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_harmony",
    "name": "Harmony",
    "category": "weapon",
    "subtype": "Rifle (Resolute Mk47)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor / Crit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly In Sync",
    "description": "Perfectly In Sync: Weapon hits boost Skill Damage; skill hits boost Weapon Damage.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "harmony",
      "named",
      "rifle",
      "resolute",
      "mk47",
      "perfectly",
      "in",
      "sync"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_orbit",
    "name": "Orbit",
    "category": "weapon",
    "subtype": "Sidearm (586 Magnum)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Finisher",
    "description": "Perfect Finisher: Swapping to primary right after a pistol kill grants huge Crit Chance & Crit Damage.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "orbit",
      "named",
      "pistol",
      "sidearm",
      "586",
      "magnum",
      "perfect",
      "finisher"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_shield_splinterer",
    "name": "Shield Splinterer",
    "category": "weapon",
    "subtype": "Assault Rifle (F2000)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Crit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Optimist",
    "description": "Perfect Optimist: Weapon Damage increases based on missing magazine ammo.",
    "obtainGuide": "White House Hunter Chest (8 D.C. Ivory Keys) & Cassie Mendoza",
    "dropLocations": [
      "White House Hunter Chest (8 D.C. Ivory Keys) & Cassie Mendoza"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "shield",
      "splinterer",
      "named",
      "assault",
      "rifle",
      "f2000",
      "perfect",
      "optimist"
    ],
    "sources": [
      "White House Hunter Chest (8 D.C. Ivory Keys) & Cassie Mendoza"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_bakers_dozen",
    "name": "Baker's Dozen",
    "category": "weapon",
    "subtype": "Rifle (M1A CQB)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Lucky Shot",
    "description": "Perfect Lucky Shot: Increases magazine capacity and refund missed shots as ammo on body hits.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / Summit) & Named Caches",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / Summit)",
      "Named Caches"
    ],
    "tags": [
      "baker",
      "dozen",
      "named",
      "rifle",
      "m1a",
      "cqb",
      "perfect",
      "lucky",
      "shot"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / Summit)",
      "Named Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_pyromaniac",
    "name": "Pyromaniac",
    "category": "weapon",
    "subtype": "Assault Rifle (Police M4)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Crit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Pyromaniac",
    "description": "Perfect Pyromaniac: Amplifies weapon damage against burning targets and stacks burn duration.",
    "obtainGuide": "AR Targeted Loot & Named Item Caches",
    "dropLocations": [
      "AR Targeted Loot",
      "Named Item Caches"
    ],
    "tags": [
      "pyromaniac",
      "named",
      "assault",
      "rifle",
      "police",
      "m4",
      "perfect"
    ],
    "sources": [
      "AR Targeted Loot",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_sleipnir",
    "name": "Sleipnir",
    "category": "weapon",
    "subtype": "Light Machine Gun (MG5)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Frenzy",
    "description": "Perfect Frenzy: Reloading from empty grants massive Weapon Damage and Rate of Fire stacks.",
    "obtainGuide": "LMG Targeted Loot & Named Item Caches",
    "dropLocations": [
      "LMG Targeted Loot & Named Item Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "sleipnir",
      "named",
      "lmg",
      "light",
      "machine",
      "gun",
      "mg5",
      "perfect",
      "frenzy"
    ],
    "sources": [
      "LMG Targeted Loot",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_the_apartment",
    "name": "The Apartment",
    "category": "weapon",
    "subtype": "Submachine Gun (MPX)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Perfectly Measured",
    "description": "Perfect Perfectly Measured: Higher ROF and lower mag capacity paired with bonus weapon damage.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "the",
      "apartment",
      "named",
      "smg",
      "submachine",
      "gun",
      "mpx",
      "perfect",
      "perfectly",
      "measured"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_the_virginian",
    "name": "The Virginian",
    "category": "weapon",
    "subtype": "Rifle (1886 Model)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Headshot Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Boomerang",
    "description": "Perfect Boomerang: Critical hits have a 50% chance to return bullet to mag and grant +40% DMG.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "the",
      "virginian",
      "named",
      "rifle",
      "1886",
      "model",
      "perfect",
      "boomerang"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_test_subject",
    "name": "Test Subject",
    "category": "weapon",
    "subtype": "Assault Rifle (PDR)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor / Crit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly In Sync",
    "description": "Perfectly In Sync: Hitting an enemy grants Skill Damage; skill damage grants Weapon Damage (doubled when both active).",
    "obtainGuide": "AR Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "test",
      "subject",
      "named",
      "assault",
      "rifle",
      "pdr",
      "perfectly",
      "in",
      "sync"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_carnage",
    "name": "Carnage",
    "category": "weapon",
    "subtype": "Light Machine Gun (Negev)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Sadist",
    "description": "Perfect Sadist: Amplifies Weapon Damage against bleeding targets and inflicts Bleed every 3 kills.",
    "obtainGuide": "LMG Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "carnage",
      "named",
      "lmg",
      "light",
      "machine",
      "gun",
      "negev",
      "perfect",
      "sadist"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_famas_2010",
    "name": "FAMAS 2010",
    "category": "weapon",
    "subtype": "Assault Rifle (900 RPM)",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor / Crit Chance",
        "rerollable": true
      }
    ],
    "description": "Rollable Talent (Fast Hands / Optimist / Strained / Killer / Measured) — top burst AR platform.",
    "obtainGuide": "AR Targeted Loot (Countdown / Summit / Open World) & Crafting Bench • Blueprint: Level 3/4 Control Points & Weekly Projects",
    "dropLocations": [
      "AR Targeted Loot (Countdown / Summit / Open World) & Crafting Bench"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "famas",
      "2010",
      "high",
      "end",
      "assault",
      "rifle",
      "900",
      "rpm"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / Summit / Open World)",
      "Crafting Bench",
      "Blueprint: Level 3/4 Control Points",
      "Weekly Projects"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_police_m4",
    "name": "Police M4",
    "category": "weapon",
    "subtype": "Assault Rifle (850 RPM)",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor / Crit Chance",
        "rerollable": true
      }
    ],
    "description": "Rollable Talent (Flatline / Optimist / Killer / Strained) with Linked Laser Pointer rail.",
    "obtainGuide": "AR Targeted Loot (Countdown / Summit / Open World) & Crafting Bench • Blueprint: Level 3/4 Control Points & Side Missions",
    "dropLocations": [
      "AR Targeted Loot (Countdown / Summit / Open World) & Crafting Bench"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "police",
      "m4",
      "high",
      "end",
      "assault",
      "rifle",
      "850",
      "rpm"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / Summit / Open World)",
      "Crafting Bench",
      "Blueprint: Level 3/4 Control Points & Side Missions"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_carbine_7",
    "name": "Carbine 7",
    "category": "weapon",
    "subtype": "Assault Rifle (790 RPM)",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor / Crit Chance",
        "rerollable": true
      }
    ],
    "description": "Laser-accurate AR platform with Linked Laser rail; recalibrate Overflowing to Flatline, Killer, or Strained.",
    "obtainGuide": "AR Targeted Loot (Countdown / Summit / Open World)",
    "dropLocations": [
      "AR Targeted Loot (Countdown / Summit / Open World)"
    ],
    "tags": [
      "carbine",
      "high",
      "end",
      "assault",
      "rifle",
      "790",
      "rpm"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / Summit / Open World)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_acs12",
    "name": "ACS-12",
    "category": "weapon",
    "subtype": "Full-Auto Shotgun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Rate of Fire / Reload Speed",
        "rerollable": true
      }
    ],
    "description": "Full-auto pellet stack builder (Flatline / Brazen / Close & Personal) with Linked Laser rail.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / Summit / Open World)",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / Summit / Open World)"
    ],
    "tags": [
      "acs",
      "12",
      "high",
      "end",
      "shotgun",
      "full",
      "auto"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / Summit / Open World)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_m1a_classic",
    "name": "Classic M1A",
    "category": "weapon",
    "subtype": "Semi-Auto Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor / Crit Chance",
        "rerollable": true
      }
    ],
    "description": "Rollable Talent (Boomerang / Rifleman / Lucky Shot / Flatline) — premier hard-hitting rifle.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / Summit / Open World) & Crafting Bench • Blueprint: Level 3/4 Control Points & Weekly Projects",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / Summit / Open World) & Crafting Bench"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "classic",
      "m1a",
      "high",
      "end",
      "rifle",
      "semi",
      "auto"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / Summit / Open World)",
      "Crafting Bench",
      "Blueprint: Level 3/4 Control Points",
      "Weekly Projects"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_gr9",
    "name": "GR9",
    "category": "weapon",
    "subtype": "Light Machine Gun (200-Round Belt)",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "description": "Massive 200-round magazine LMG; pairs with Steady Handed, Strained, or Measured.",
    "obtainGuide": "LMG Targeted Loot (Countdown / Summit / Open World)",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / Summit / Open World)"
    ],
    "tags": [
      "gr9",
      "high",
      "end",
      "lmg",
      "light",
      "machine",
      "gun",
      "200",
      "round",
      "belt"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / Summit / Open World)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_model_700",
    "name": "Model 700 / SR-1",
    "category": "weapon",
    "subtype": "Bolt-Action Marksman Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor",
        "rerollable": true
      }
    ],
    "description": "Rollable Determined talent enables chain one-shot Headhunter clears with Hotshot.",
    "obtainGuide": "Marksman Rifle Targeted Loot (Countdown / Summit / Open World)",
    "dropLocations": [
      "Marksman Rifle Targeted Loot (Countdown / Summit / Open World)"
    ],
    "tags": [
      "model",
      "700",
      "sr",
      "high",
      "end",
      "marksman",
      "rifle",
      "bolt",
      "action"
    ],
    "sources": [
      "Marksman Rifle Targeted Loot (Countdown / Summit / Open World)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_tdi_kard_custom",
    "name": "TDI 'Kard' Custom",
    "category": "weapon",
    "subtype": "Sidearm (9mm)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Skill Tier",
        "rerollable": false
      },
      {
        "label": "Rollable Talent",
        "value": "Future Perfect / Sledgehammer / Preservation",
        "rerollable": true
      }
    ],
    "description": "Fixed +1 Skill Tier while held (great for extra Reviver Hive charges or Shield tier).",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "tdi",
      "kard",
      "custom",
      "named",
      "pistol",
      "sidearm",
      "9mm"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_the_mop",
    "name": "The Mop",
    "category": "weapon",
    "subtype": "Shotgun (SIX12)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Armor on Kill",
        "rerollable": false
      },
      {
        "label": "Rollable Talent",
        "value": "Preservation / Brazen / Close & Personal",
        "rerollable": true
      }
    ],
    "description": "Fixed Armor on Kill attribute; pair with Preservation for huge solo sustain.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "the",
      "mop",
      "named",
      "shotgun",
      "six12"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_the_grudge",
    "name": "The Grudge",
    "category": "weapon",
    "subtype": "Submachine Gun (CMMG Banshee)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Vindictive",
    "description": "Perfectly Vindictive: Killing a status-affected enemy grants squad Critical Hit Chance & Critical Hit Damage.",
    "obtainGuide": "SMG Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "the",
      "grudge",
      "named",
      "smg",
      "submachine",
      "gun",
      "cmmg",
      "banshee",
      "perfectly",
      "vindictive"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_swap_chain",
    "name": "Swap Chain",
    "category": "weapon",
    "subtype": "Submachine Gun (MP7)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Unwavering",
    "description": "Perfect Unwavering: Swapping to this weapon grants maximum Weapon Handling and resets on kill.",
    "obtainGuide": "SMG Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "swap",
      "chain",
      "named",
      "smg",
      "submachine",
      "gun",
      "mp7",
      "perfect",
      "unwavering"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_cold_relations",
    "name": "Cold Relations",
    "category": "weapon",
    "subtype": "Submachine Gun (PP-19)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Strained",
    "description": "Perfectly Strained: Gains Critical Hit Damage every half-second while firing continuously.",
    "obtainGuide": "SMG Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "cold",
      "relations",
      "named",
      "smg",
      "submachine",
      "gun",
      "pp",
      "19",
      "perfectly",
      "strained"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_mechanical_animal",
    "name": "Mechanical Animal",
    "category": "weapon",
    "subtype": "Assault Rifle (SIG 556)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Future Perfection",
    "description": "Future Perfection: Weapon kills grant +1 Skill Tier (up to Skill Tier 6) and trigger Overcharge.",
    "obtainGuide": "AR Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "mechanical",
      "animal",
      "named",
      "assault",
      "rifle",
      "sig",
      "556",
      "future",
      "perfection"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_railsplitter",
    "name": "The Railsplitter",
    "category": "weapon",
    "subtype": "Assault Rifle (CTAR-21)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Accurate",
    "description": "Perfectly Accurate: Massive Accuracy bonus for laser-tight mid-range headshots.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "the",
      "railsplitter",
      "named",
      "assault",
      "rifle",
      "ctar",
      "21",
      "perfectly",
      "accurate"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_burn_out",
    "name": "Burn Out",
    "category": "weapon",
    "subtype": "Assault Rifle (FAMAS 2010)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect On Empty",
    "description": "Perfect On Empty: Reloading from empty grants huge Weapon Handling.",
    "obtainGuide": "AR Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "burn",
      "out",
      "named",
      "assault",
      "rifle",
      "famas",
      "2010",
      "perfect",
      "on",
      "empty"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_dare",
    "name": "Dare",
    "category": "weapon",
    "subtype": "Light Machine Gun (GR9)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Flatline",
    "description": "Perfect Flatline: Amplifies Weapon & Skill Damage against Pulsed enemies.",
    "obtainGuide": "LMG Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "dare",
      "named",
      "lmg",
      "light",
      "machine",
      "gun",
      "gr9",
      "perfect",
      "flatline"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_good_times",
    "name": "Good Times",
    "category": "weapon",
    "subtype": "Light Machine Gun (M60 E6)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Fast Hands",
    "description": "Perfect Fast Hands: Critical hits add stacking Reload Speed.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "good",
      "times",
      "named",
      "lmg",
      "light",
      "machine",
      "gun",
      "m60",
      "e6",
      "perfect",
      "fast",
      "hands"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_new_reliable",
    "name": "New Reliable",
    "category": "weapon",
    "subtype": "Light Machine Gun (RPK-74)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Optimized",
    "description": "Perfectly Optimized: Huge Weapon Handling boost for rapid LMG reloads and stability.",
    "obtainGuide": "LMG Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "new",
      "reliable",
      "named",
      "lmg",
      "light",
      "machine",
      "gun",
      "rpk",
      "74",
      "perfectly",
      "optimized"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_tsunami",
    "name": "Tsunami",
    "category": "weapon",
    "subtype": "Shotgun (SASG-12)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Pummel",
    "description": "Perfect Pummel: Consecutive shotgun kills refill the magazine and grant amplified Weapon Damage.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "tsunami",
      "named",
      "shotgun",
      "sasg",
      "12",
      "perfect",
      "pummel"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_stage_left",
    "name": "Stage Left",
    "category": "weapon",
    "subtype": "Rifle (LVOA-C)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor / Critical Hit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Sledgehammer",
    "description": "Perfect Sledgehammer: Damaging a target with a grenade boosts Damage to Armor & slows movement.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "stage",
      "left",
      "named",
      "rifle",
      "lvoa",
      "perfect",
      "sledgehammer"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_ekims_long_stick",
    "name": "Ekim's Long Stick",
    "category": "weapon",
    "subtype": "Bolt-Action MMR (Model 700)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Ranger",
    "description": "Perfect Ranger: Amplifies Weapon Damage based on distance to target.",
    "obtainGuide": "MMR Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "ekim",
      "long",
      "stick",
      "named",
      "marksman",
      "rifle",
      "bolt",
      "action",
      "mmr",
      "model",
      "700",
      "perfect",
      "ranger"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_scalpel",
    "name": "Scalpel",
    "category": "weapon",
    "subtype": "Bolt-Action MMR (Tactical .308)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Future Perfection",
    "description": "Future Perfection: Kills grant +1 Skill Tier and trigger Skill Overcharge.",
    "obtainGuide": "MMR Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "scalpel",
      "named",
      "marksman",
      "rifle",
      "bolt",
      "action",
      "mmr",
      "tactical",
      "308",
      "future",
      "perfection"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_lightning_rod",
    "name": "Lightning Rod",
    "category": "weapon",
    "subtype": "Sidearm (PF45)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling (22.5% Weapon Dmg)",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Salvage",
    "description": "Perfect Salvage: Killing an enemy with this sidearm grants a high chance to refill the magazine.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "lightning",
      "rod",
      "named",
      "pistol",
      "sidearm",
      "pf45",
      "perfect",
      "salvage"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_glory_daze",
    "name": "Glory Daze",
    "category": "weapon",
    "subtype": "Assault Rifle (P416)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Near Sighted",
    "description": "Perfect Near Sighted: Huge Weapon Stability bonus at the cost of reduced optimal range.",
    "obtainGuide": "AR Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "glory",
      "daze",
      "named",
      "assault",
      "rifle",
      "p416",
      "perfect",
      "near",
      "sighted"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_manic",
    "name": "Manic",
    "category": "weapon",
    "subtype": "Assault Rifle (AK-M)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Crit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Overflowing",
    "description": "Perfectly Overflowing: Every 2 reloads from empty doubles base magazine capacity.",
    "obtainGuide": "AR Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "manic",
      "named",
      "assault",
      "rifle",
      "ak",
      "perfectly",
      "overflowing"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_invisible_hand",
    "name": "Invisible Hand",
    "category": "weapon",
    "subtype": "Assault Rifle (AUG A3-CQC)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Allegro",
    "description": "Perfect Allegro: Grants permanently increased Rate of Fire for rapid burst DPS.",
    "obtainGuide": "AR Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "invisible",
      "hand",
      "named",
      "assault",
      "rifle",
      "aug",
      "a3",
      "cqc",
      "perfect",
      "allegro"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_savage_wolverine",
    "name": "Savage Wolverine",
    "category": "weapon",
    "subtype": "Assault Rifle (Honey Badger)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Crit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Close & Personal",
    "description": "Perfectly Close & Personal: Killing a target within 7m grants amplified Weapon Damage.",
    "obtainGuide": "Firewall Field Research Stage 4 Crafting Blueprint (Crafting Bench) • Blueprint: Firewall Field Research Stage 4",
    "dropLocations": [
      "Firewall Field Research Stage 4 Crafting Blueprint (Crafting Bench)"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "savage",
      "wolverine",
      "named",
      "assault",
      "rifle",
      "honey",
      "badger",
      "perfectly",
      "close",
      "personal"
    ],
    "sources": [
      "Firewall Field Research Stage 4 Crafting Blueprint (Crafting Bench)",
      "Blueprint: Firewall Field Research Stage 4"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_the_huntsman",
    "name": "The Huntsman",
    "category": "weapon",
    "subtype": "Assault Rifle (FAMAS 2010)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Crit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Frenzy",
    "description": "Perfect Frenzy: Reloading from empty grants huge Rate of Fire and Weapon Damage scaling with magazine size.",
    "obtainGuide": "Brooklyn Hunters Ivory Chest & Named Item Caches",
    "dropLocations": [
      "Brooklyn Hunters Ivory Chest",
      "Named Item Caches"
    ],
    "tags": [
      "the",
      "huntsman",
      "named",
      "assault",
      "rifle",
      "famas",
      "2010",
      "perfect",
      "frenzy"
    ],
    "sources": [
      "Brooklyn Hunters Ivory Chest",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_lud",
    "name": "Lud",
    "category": "weapon",
    "subtype": "Assault Rifle (SOCOM Mk16)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Streamline",
    "description": "Perfect Streamline: Grants large Weapon Damage bonus while no skills are active or on cooldown.",
    "obtainGuide": "AR Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "lud",
      "named",
      "assault",
      "rifle",
      "socom",
      "mk16",
      "perfect",
      "streamline"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_caretaker",
    "name": "Caretaker",
    "category": "weapon",
    "subtype": "Assault Rifle (G36 Enhanced)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Crit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Killer",
    "description": "Perfect Killer: Killing an enemy with a Critical Hit grants massive Critical Hit Damage.",
    "obtainGuide": "Shepherd / Seasonal Event Exclusive: Earned via the Call for Backup / Shepherd Event rewards or from returning Stretch / Event Caches. • Answer Agent Calls for Backup during the Shepherd Event to earn endorsements and unlock Caretaker. Also rotates into Seasonal Stretch / Event Caches.",
    "dropLocations": [
      "Shepherd / Seasonal Event Exclusive",
      "Answer Agent Calls for Backup during the Shepherd Event to earn endorsements and unlock Caretaker.",
      "Also rotates into Seasonal Stretch / Event Caches."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "caretaker",
      "named",
      "assault",
      "rifle",
      "g36",
      "enhanced",
      "perfect",
      "killer"
    ],
    "sources": [
      "Shepherd / Seasonal Event Exclusive: Earned via the Call for Backup / Shepherd Event rewards or from returning Stretch / Event Caches",
      "Answer Agent Calls for Backup during the Shepherd Event to earn endorsements and unlock Caretaker. Also rotates into Seasonal Stretch / Event Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_emelines_guard",
    "name": "Emeline's Guard",
    "category": "weapon",
    "subtype": "Submachine Gun (P90)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Preservation",
    "description": "Perfect Preservation: Killing an enemy repairs armor over time; headshot kills double repair.",
    "obtainGuide": "SMG Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "emeline",
      "guard",
      "named",
      "smg",
      "submachine",
      "gun",
      "p90",
      "perfect",
      "preservation"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_safety_distance",
    "name": "Safety Distance",
    "category": "weapon",
    "subtype": "Submachine Gun (MPX)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Outsider",
    "description": "Perfect Outsider: After killing an enemy, gain massive Optimal Range and Accuracy.",
    "obtainGuide": "SMG Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "safety",
      "distance",
      "named",
      "smg",
      "submachine",
      "gun",
      "mpx",
      "perfect",
      "outsider"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_the_sleigher",
    "name": "The Sleigher",
    "category": "weapon",
    "subtype": "Submachine Gun (Tommy Gun)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Hide and Seek",
    "description": "Hide and Seek: Fires heavy snowballs that confuse enemies on headshot hits.",
    "obtainGuide": "Winter Holiday Event / Loot Goblin: Seasonal Winter Holiday Exclusive. Drops from the Loot Goblin (Hoarder) during Winter Events or from Stretch / Event Caches. • Farm the Loot Goblin (Hoarder) spawn points in Washington D.C. during the Winter Event. Open Winter Event Projects and Stretch / Event Caches.",
    "dropLocations": [
      "Winter Holiday Event / Loot Goblin",
      "Farm the Loot Goblin (Hoarder) spawn points in Washington D.C. during the Winter Event.",
      "Open Winter Event Projects and Stretch / Event Caches."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "the",
      "sleigher",
      "named",
      "smg",
      "submachine",
      "gun",
      "tommy",
      "hide",
      "and",
      "seek"
    ],
    "sources": [
      "Winter Holiday Event / Loot Goblin: Seasonal Winter Holiday Exclusive. Drops from the Loot Goblin (Hoarder) during Winter Events or from Stretch / Event Caches",
      "Farm the Loot Goblin (Hoarder) spawn points in Washington D.C. during the Winter Event. Open Winter Event Projects and Stretch / Event Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_cabaret",
    "name": "Cabaret",
    "category": "weapon",
    "subtype": "Submachine Gun (MP7)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Thunder Strike",
    "description": "Perfect Thunder Strike: Deals heavily amplified Weapon Damage to Shocked enemies.",
    "obtainGuide": "SMG Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "cabaret",
      "named",
      "smg",
      "submachine",
      "gun",
      "mp7",
      "perfect",
      "thunder",
      "strike"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_purist",
    "name": "Purist",
    "category": "weapon",
    "subtype": "Submachine Gun (Vector SBR 9mm)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Streamline",
    "description": "Perfect Streamline: High Weapon Damage bonus while no skills are active or on cooldown.",
    "obtainGuide": "SMG Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "purist",
      "named",
      "smg",
      "submachine",
      "gun",
      "vector",
      "sbr",
      "9mm",
      "perfect",
      "streamline"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_black_friday",
    "name": "Black Friday",
    "category": "weapon",
    "subtype": "Light Machine Gun (M249 B)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Unhinged",
    "description": "Perfectly Unhinged: Massive flat Weapon Damage boost at the expense of weapon handling.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "black",
      "friday",
      "named",
      "lmg",
      "light",
      "machine",
      "gun",
      "m249",
      "perfectly",
      "unhinged"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_quiet_roar",
    "name": "Quiet Roar",
    "category": "weapon",
    "subtype": "Light Machine Gun (Stoner LAMG)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Overwhelm",
    "description": "Perfect Overwhelm: Suppressing an enemy who is not currently suppressed stacks amplified Weapon Damage.",
    "obtainGuide": "LMG Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "quiet",
      "roar",
      "named",
      "lmg",
      "light",
      "machine",
      "gun",
      "stoner",
      "lamg",
      "perfect",
      "overwhelm"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_tabula_rasa",
    "name": "Tabula Rasa",
    "category": "weapon",
    "subtype": "Light Machine Gun (L86 LSW)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Steady Handed",
    "description": "Perfectly Steady Handed: Hits stack Accuracy & Stability and auto-refill the magazine from reserves.",
    "obtainGuide": "LMG Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "tabula",
      "rasa",
      "named",
      "lmg",
      "light",
      "machine",
      "gun",
      "l86",
      "lsw",
      "perfectly",
      "steady",
      "handed"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_big_show",
    "name": "Big Show",
    "category": "weapon",
    "subtype": "Light Machine Gun (MG5)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Critical Hit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Thunder Strike",
    "description": "Perfect Thunder Strike: Deals heavily amplified Weapon Damage to Shocked enemies.",
    "obtainGuide": "LMG Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "big",
      "show",
      "named",
      "lmg",
      "light",
      "machine",
      "gun",
      "mg5",
      "perfect",
      "thunder",
      "strike"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_the_stinger",
    "name": "The Stinger",
    "category": "weapon",
    "subtype": "Light Machine Gun (Stoner LAMG)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 6% Damage to Armor",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Critical Hit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Overwhelm",
    "description": "Overwhelm: Suppressing enemies stacks Weapon Damage while sustaining 200-round magazine suppression.",
    "obtainGuide": "Refer-a-Friend Reward & Legacy Named Item Caches",
    "dropLocations": [
      "Refer-a-Friend Reward",
      "Legacy Named Item Caches"
    ],
    "tags": [
      "the",
      "stinger",
      "named",
      "lmg",
      "light",
      "machine",
      "gun",
      "stoner",
      "lamg",
      "overwhelm"
    ],
    "sources": [
      "Refer-a-Friend Reward",
      "Legacy Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_artists_tool",
    "name": "Artist's Tool",
    "category": "weapon",
    "subtype": "Rifle (SIG 716 CQB)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Headshot Damage / Crit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Rifleman",
    "description": "Perfect Rifleman: Consecutive headshots build stacking amplified Weapon Damage.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "artist",
      "tool",
      "named",
      "rifle",
      "sig",
      "716",
      "cqb",
      "perfect",
      "rifleman"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_everlasting_gaze",
    "name": "Everlasting Gaze",
    "category": "weapon",
    "subtype": "Rifle (USC .45 ACP)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Status Effects / Crit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Perpetuation",
    "description": "Perfect Perpetuation: Headshots greatly amplify the damage and duration of your next Status Effect.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "everlasting",
      "gaze",
      "named",
      "rifle",
      "usc",
      "45",
      "acp",
      "perfect",
      "perpetuation"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_surge",
    "name": "Surge",
    "category": "weapon",
    "subtype": "Rifle (LVOA-C)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Headshot Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Spike",
    "description": "Perfect Spike: Headshots grant elevated Skill Damage for sustained Turret & Drone builds.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "surge",
      "named",
      "rifle",
      "lvoa",
      "perfect",
      "spike"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_whisper",
    "name": "Whisper",
    "category": "weapon",
    "subtype": "Rifle (M16A2)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Behind You",
    "description": "Perfectly Behind You: Deals massive amplified Weapon Damage to enemies who are not targeting you.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "whisper",
      "named",
      "rifle",
      "m16a2",
      "perfectly",
      "behind",
      "you"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_the_cooler",
    "name": "The Cooler",
    "category": "weapon",
    "subtype": "Rifle (Water Gun)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Reload Speed / Swap Speed",
        "rerollable": true
      }
    ],
    "talentName": "Splash",
    "description": "Splash: Fires pressurized water streams that cleanse status effects and repair allied armor.",
    "obtainGuide": "Summer Seasonal Event / Loot Goblin: Summer Event Exclusive. Drops from the Loot Goblin (Hoarder) during Summer Events or from Stretch / Event Caches. • Farm the Loot Goblin (Hoarder) around DCD HQ and DZ South during Summer Event weeks. Also available via Seasonal Stretch / Event Caches.",
    "dropLocations": [
      "Summer Seasonal Event / Loot Goblin",
      "Farm the Loot Goblin (Hoarder) around DCD HQ and DZ South during Summer Event weeks.",
      "Also available via Seasonal Stretch / Event Caches."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "the",
      "cooler",
      "named",
      "rifle",
      "water",
      "gun",
      "splash"
    ],
    "sources": [
      "Summer Seasonal Event / Loot Goblin: Summer Event Exclusive. Drops from the Loot Goblin (Hoarder) during Summer Events or from Stretch / Event Caches",
      "Farm the Loot Goblin (Hoarder) around DCD HQ and DZ South during Summer Event weeks. Also available via Seasonal Stretch / Event Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_power_spike_1886",
    "name": "Power Spike 1886",
    "category": "weapon",
    "subtype": "Lever-Action Rifle (1886)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Headshot Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Technophobia",
    "description": "Perfect Technophobia: Amplifies Weapon Damage against active enemy skills, robotics, and disrupted targets.",
    "obtainGuide": "Year 8 Season 4 Spearfall Track, Rifle Targeted Loot & Named Item Caches",
    "dropLocations": [
      "Year 8 Season 4 Spearfall Track",
      "Rifle Targeted Loot",
      "Named Item Caches"
    ],
    "tags": [
      "power",
      "spike",
      "1886",
      "named",
      "rifle",
      "lever",
      "action",
      "perfect",
      "technophobia"
    ],
    "sources": [
      "Year 8 Season 4 Spearfall Track, Rifle Targeted Loot",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_commando",
    "name": "Commando",
    "category": "weapon",
    "subtype": "Semi-Auto MMR (Paratrooper SVD)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Damage / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Naked",
    "description": "Perfectly Naked: Hitting an enemy with no armor grants huge Critical Hit Chance.",
    "obtainGuide": "MMR Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "commando",
      "named",
      "marksman",
      "rifle",
      "semi",
      "auto",
      "mmr",
      "paratrooper",
      "svd",
      "perfectly",
      "naked"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_designated_hitter",
    "name": "Designated Hitter",
    "category": "weapon",
    "subtype": "Bolt-Action MMR (SR-1)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Reload Speed",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Reformation",
    "description": "Perfect Reformation: Headshots significantly boost Skill Repair output for healers.",
    "obtainGuide": "MMR Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "designated",
      "hitter",
      "named",
      "marksman",
      "rifle",
      "bolt",
      "action",
      "mmr",
      "sr",
      "perfect",
      "reformation"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_pinprick",
    "name": "Pinprick",
    "category": "weapon",
    "subtype": "Bolt-Action MMR (Covert SRS)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect First Blood",
    "description": "Perfect First Blood: First shot fired from a full magazine while scoped deals Headshot Damage to any body part.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "pinprick",
      "named",
      "marksman",
      "rifle",
      "bolt",
      "action",
      "mmr",
      "covert",
      "srs",
      "perfect",
      "first",
      "blood"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_the_darkness",
    "name": "The Darkness",
    "category": "weapon",
    "subtype": "Bolt-Action MMR (M700 Carbon)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Eyeless",
    "description": "Perfect Eyeless: Deals amplified Weapon Damage to Blinded enemies and blinds every third kill.",
    "obtainGuide": "MMR Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "the",
      "darkness",
      "named",
      "marksman",
      "rifle",
      "bolt",
      "action",
      "mmr",
      "m700",
      "carbon",
      "perfect",
      "eyeless"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_relic",
    "name": "Relic",
    "category": "weapon",
    "subtype": "Semi-Auto MMR (G28)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Determined",
    "description": "Perfect Determined: After a headshot kill, your next shot is guaranteed to count as a headshot.",
    "obtainGuide": "MMR Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "relic",
      "named",
      "marksman",
      "rifle",
      "semi",
      "auto",
      "mmr",
      "g28",
      "perfect",
      "determined"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_brutus",
    "name": "Brutus",
    "category": "weapon",
    "subtype": "Bolt-Action MMR (M700 Tactical)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Behind You",
    "description": "Perfectly Behind You: Massively amplifies Weapon Damage against enemies not targeting you (pairs with Decoy).",
    "obtainGuide": "MMR Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "brutus",
      "named",
      "marksman",
      "rifle",
      "bolt",
      "action",
      "mmr",
      "m700",
      "tactical",
      "perfectly",
      "behind",
      "you"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_oh_carol",
    "name": "Oh Carol",
    "category": "weapon",
    "subtype": "Bolt-Action MMR (M44 Carbine)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Reload Speed",
        "rerollable": true
      }
    ],
    "talentName": "Glittering Light",
    "description": "Glittering Light: Headshots trigger festive fireworks bursts around the struck target.",
    "obtainGuide": "Winter Holiday Event / Loot Goblin: Seasonal Winter Holiday Exclusive. Drops from the Loot Goblin (Hoarder) during Winter Events or from Stretch / Event Caches. • Farm the Loot Goblin (Hoarder) spawn points in Washington D.C. during the Winter Event. Open Winter Event Projects and Stretch / Event Caches.",
    "dropLocations": [
      "Winter Holiday Event / Loot Goblin",
      "Farm the Loot Goblin (Hoarder) spawn points in Washington D.C. during the Winter Event.",
      "Open Winter Event Projects and Stretch / Event Caches."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "oh",
      "carol",
      "named",
      "marksman",
      "rifle",
      "bolt",
      "action",
      "mmr",
      "m44",
      "carbine",
      "glittering",
      "light"
    ],
    "sources": [
      "Winter Holiday Event / Loot Goblin: Seasonal Winter Holiday Exclusive. Drops from the Loot Goblin (Hoarder) during Winter Events or from Stretch / Event Caches",
      "Farm the Loot Goblin (Hoarder) spawn points in Washington D.C. during the Winter Event. Open Winter Event Projects and Stretch / Event Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_handbasket",
    "name": "Handbasket",
    "category": "weapon",
    "subtype": "Semi-Auto MMR (SVD)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor",
        "rerollable": true
      }
    ],
    "description": "High-damage Named SVD platform with flexible rollable talent slot for Headhunter or Determined setups.",
    "obtainGuide": "Spring / Easter Seasonal Event: Seasonal Event Exclusive. Drops from Spring/Easter Event Projects, Loot Goblin spawns, and Stretch / Event Caches. • Complete Spring/Easter Event Projects or hunt the Loot Goblin while the event is active. Open Stretch / Event Caches during seasonal reruns.",
    "dropLocations": [
      "Spring / Easter Seasonal Event",
      "Complete Spring/Easter Event Projects or hunt the Loot Goblin while the event is active.",
      "Open Stretch / Event Caches during seasonal reruns."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "handbasket",
      "named",
      "marksman",
      "rifle",
      "semi",
      "auto",
      "mmr",
      "svd"
    ],
    "sources": [
      "Spring / Easter Seasonal Event: Seasonal Event Exclusive. Drops from Spring/Easter Event Projects, Loot Goblin spawns, and Stretch / Event Caches",
      "Complete Spring/Easter Event Projects or hunt the Loot Goblin while the event is active. Open Stretch / Event Caches during seasonal reruns"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_cuelebre",
    "name": "Cuélebre",
    "category": "weapon",
    "subtype": "Pump-Action Shotgun (M870 Express)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Jazz Hands",
    "description": "Perfect Jazz Hands: Dramatically accelerates Reload Speed for hard-hitting M870 shell loops.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "cu",
      "lebre",
      "named",
      "shotgun",
      "pump",
      "action",
      "m870",
      "express",
      "perfect",
      "jazz",
      "hands"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_the_send_off",
    "name": "The Send-Off",
    "category": "weapon",
    "subtype": "Pump-Action Shotgun (KSG)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Distance",
    "description": "Perfectly Distance: Massively increases Optimal Range and Accuracy on pellet blasts.",
    "obtainGuide": "Technician Field Research Stage 4 Crafting Blueprint (Crafting Bench) • Blueprint: Technician Field Research Stage 4",
    "dropLocations": [
      "Technician Field Research Stage 4 Crafting Blueprint (Crafting Bench)"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "the",
      "send",
      "off",
      "named",
      "shotgun",
      "pump",
      "action",
      "ksg",
      "perfectly",
      "distance"
    ],
    "sources": [
      "Technician Field Research Stage 4 Crafting Blueprint (Crafting Bench)",
      "Blueprint: Technician Field Research Stage 4"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_enforcer",
    "name": "Enforcer",
    "category": "weapon",
    "subtype": "Tactical Shotgun (Super 90)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Pummel",
    "description": "Perfect Pummel: Two consecutive kills refill the magazine and grant amplified Weapon Damage.",
    "obtainGuide": "Warlords of New York Pre-Order / Legacy Named Shotgun Pool",
    "dropLocations": [
      "Warlords of New York Pre-Order",
      "Legacy Named Shotgun Pool"
    ],
    "tags": [
      "enforcer",
      "named",
      "shotgun",
      "tactical",
      "super",
      "90",
      "perfect",
      "pummel"
    ],
    "sources": [
      "Warlords of New York Pre-Order / Legacy Named Shotgun Pool"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_boomstick",
    "name": "Boomstick",
    "category": "weapon",
    "subtype": "Double-Barrel Shotgun",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Reload Speed",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Pumped Up",
    "description": "Perfect Pumped Up: Reloading boosts Weapon Damage per shell loaded for lethal double-barrel burst.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "boomstick",
      "named",
      "shotgun",
      "double",
      "barrel",
      "perfect",
      "pumped",
      "up"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_like_glue",
    "name": "Like Glue",
    "category": "weapon",
    "subtype": "Semi-Auto Shotgun (Super 90)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Crit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Brazen",
    "description": "Perfect Brazen: Grants huge amplified Weapon Damage per pellet landed on target.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "like",
      "glue",
      "named",
      "shotgun",
      "semi",
      "auto",
      "super",
      "90",
      "perfect",
      "brazen"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_thorn",
    "name": "Thorn",
    "category": "weapon",
    "subtype": "Pump-Action Shotgun (SPAS-12)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Brazen",
    "description": "Perfect Brazen: Amplifies subsequent shotgun blast damage dramatically per pellet hit.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "thorn",
      "named",
      "shotgun",
      "pump",
      "action",
      "spas",
      "12",
      "perfect",
      "brazen"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_backup_boomstick",
    "name": "Backup Boomstick",
    "category": "weapon",
    "subtype": "Sidearm (Sawed-Off Shotgun)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage (Sidearm)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance",
        "rerollable": true
      }
    ],
    "description": "Rollable Talent (Brazen / Pummel / Close & Personal) on a high-burst sidearm double-barrel.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "backup",
      "boomstick",
      "named",
      "pistol",
      "sidearm",
      "sawed",
      "off",
      "shotgun"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_mozambique_special",
    "name": "Mozambique Special",
    "category": "weapon",
    "subtype": "Sidearm (M1911)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Headshot Damage / Crit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Breadbasket",
    "description": "Perfect Breadbasket: Landing body shots stacks massive Headshot Damage for your next headshot.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "mozambique",
      "special",
      "named",
      "pistol",
      "sidearm",
      "m1911",
      "perfect",
      "breadbasket"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_prophet",
    "name": "Prophet",
    "category": "weapon",
    "subtype": "Sidearm (Model 686 Magnum)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Headshot Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Determined",
    "description": "Perfect Determined: Headshot kills guarantee your next body shot lands as a full Headshot.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "prophet",
      "named",
      "pistol",
      "sidearm",
      "model",
      "686",
      "magnum",
      "perfect",
      "determined"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_harvest",
    "name": "Harvest",
    "category": "weapon",
    "subtype": "Sidearm (Model 686 Magnum)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Headshot Damage",
        "rerollable": true
      }
    ],
    "description": "Highest base per-shot damage revolver sidearm with flexible talent slot (Determined / Flatline).",
    "obtainGuide": "Autumn / Halloween Event / Loot Goblin: Seasonal Event Exclusive. Drops from the Loot Goblin (Hoarder) during Autumn/Halloween Events or from Stretch / Event Caches. • Farm the Loot Goblin (Hoarder) in Washington D.C. during the Autumn/Halloween Event. Open Stretch / Event Caches when the seasonal pool rotates back.",
    "dropLocations": [
      "Autumn / Halloween Event / Loot Goblin",
      "Farm the Loot Goblin (Hoarder) in Washington D.C. during the Autumn/Halloween Event.",
      "Open Stretch / Event Caches when the seasonal pool rotates back."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "harvest",
      "named",
      "pistol",
      "sidearm",
      "model",
      "686",
      "magnum"
    ],
    "sources": [
      "Autumn / Halloween Event / Loot Goblin: Seasonal Event Exclusive. Drops from the Loot Goblin (Hoarder) during Autumn/Halloween Events or from Stretch / Event Caches",
      "Farm the Loot Goblin (Hoarder) in Washington D.C. during the Autumn/Halloween Event. Open Stretch / Event Caches when the seasonal pool rotates back"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_maxim_9",
    "name": "Maxim 9",
    "category": "weapon",
    "subtype": "Sidearm (Integrally Suppressed)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Headshot Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Spike",
    "description": "Perfect Spike: Headshots significantly boost Skill Damage while carrying Technician bonus tier.",
    "obtainGuide": "Technician Specialization Skill Tree Unlock",
    "dropLocations": [
      "Technician Specialization Skill Tree Unlock"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "maxim",
      "named",
      "pistol",
      "sidearm",
      "integrally",
      "suppressed",
      "perfect",
      "spike"
    ],
    "sources": [
      "Technician Specialization Skill Tree Unlock"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_p320_xcompact",
    "name": "P320 XCompact",
    "category": "weapon",
    "subtype": "Sidearm (Gunner Spec)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Preservation",
    "description": "Perfect Preservation: Kills repair armor over time, doubled on headshots.",
    "obtainGuide": "Gunner Specialization Skill Tree Unlock",
    "dropLocations": [
      "Gunner Specialization Skill Tree Unlock"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "p320",
      "xcompact",
      "named",
      "pistol",
      "sidearm",
      "gunner",
      "spec",
      "perfect",
      "preservation"
    ],
    "sources": [
      "Gunner Specialization Skill Tree Unlock"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_diceros_special",
    "name": "Diceros Special",
    "category": "weapon",
    "subtype": "Sidearm (Demolitionist Spec)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Headshot Damage",
        "rerollable": true
      }
    ],
    "description": "Optimized revolver sidearm built for quick weakpoint bursts and reliable shield combat.",
    "obtainGuide": "Demolitionist Specialization Skill Tree Unlock",
    "dropLocations": [
      "Demolitionist Specialization Skill Tree Unlock"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "diceros",
      "special",
      "named",
      "pistol",
      "sidearm",
      "demolitionist",
      "spec"
    ],
    "sources": [
      "Demolitionist Specialization Skill Tree Unlock"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_sharpshooter_93r",
    "name": "Sharpshooter 93R",
    "category": "weapon",
    "subtype": "Sidearm (3-Round Burst)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance",
        "rerollable": true
      }
    ],
    "description": "High-cadence 3-round burst sidearm ideal for finishing low-HP rushers between sniper shots.",
    "obtainGuide": "Sharpshooter Specialization Skill Tree Unlock",
    "dropLocations": [
      "Sharpshooter Specialization Skill Tree Unlock"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "sharpshooter",
      "93r",
      "named",
      "pistol",
      "sidearm",
      "round",
      "burst"
    ],
    "sources": [
      "Sharpshooter Specialization Skill Tree Unlock"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_survivalist_d50",
    "name": "Survivalist D50",
    "category": "weapon",
    "subtype": "Sidearm (Deagle .50)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Headshot Damage",
        "rerollable": true
      }
    ],
    "description": "Heavy caliber Survivalist sidearm designed for high single-shot punch alongside support loadouts.",
    "obtainGuide": "Survivalist Specialization Skill Tree Unlock",
    "dropLocations": [
      "Survivalist Specialization Skill Tree Unlock"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "survivalist",
      "d50",
      "named",
      "pistol",
      "sidearm",
      "deagle",
      "50"
    ],
    "sources": [
      "Survivalist Specialization Skill Tree Unlock"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_firestarter",
    "name": "Firestarter",
    "category": "weapon",
    "subtype": "Sidearm (Sawed-Off — Firewall Spec)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Shotgun Damage (Sidearm)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Status Effects / Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "talentName": "Primer Rounds",
    "description": "Primer Rounds: Shots lower enemy Burn Resistance dramatically before igniting with Firewall skills.",
    "obtainGuide": "Firewall Specialization Skill Tree Unlock",
    "dropLocations": [
      "Firewall Specialization Skill Tree Unlock"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "firestarter",
      "named",
      "pistol",
      "sidearm",
      "sawed",
      "off",
      "firewall",
      "spec",
      "primer",
      "rounds"
    ],
    "sources": [
      "Firewall Specialization Skill Tree Unlock"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_blackout_x45",
    "name": "Blackout X-45",
    "category": "weapon",
    "subtype": "Sidearm (X-45 Tactical)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Crit Chance / Headshot Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Technophobia",
    "description": "Perfect Technophobia: Amplifies damage against enemy deployed skills, drones, and disrupted robotics.",
    "obtainGuide": "Year 8 Season 4 Spearfall Track, Pistol Targeted Loot & Named Item Caches",
    "dropLocations": [
      "Year 8 Season 4 Spearfall Track",
      "Pistol Targeted Loot",
      "Named Item Caches"
    ],
    "tags": [
      "blackout",
      "45",
      "named",
      "pistol",
      "sidearm",
      "tactical",
      "perfect",
      "technophobia"
    ],
    "sources": [
      "Year 8 Season 4 Spearfall Track, Pistol Targeted Loot",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_quickstep",
    "name": "Quickstep",
    "category": "weapon",
    "subtype": "Sidearm (Tactical M1911)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Swap Speed / Critical Hit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Quickstep",
    "description": "Quickstep: Holding this sidearm grants +20% Movement Speed for rapid Countdown runs, raid rotations, and flank repositions.",
    "obtainGuide": "Seasonal Event Exclusive (Halloween / Valentine's): Seasonal Event Exclusive (Halloween / Valentine's). Drops from mini-warhounds in The Houndsman / Bloody Houndsman bounties (join a player who still has the bounty saved) or from Stretch / Event Caches. • Houndsman Bounties: Hunt mini-warhounds during The Houndsman / Bloody Houndsman seasonal bounties. Off-Season Tip: Join an Agent in matchmaking/Discord who still holds a saved Houndsman bounty in their map. Cache Path: Open Stretch Goal Caches and Seasonal Event Caches whenever available. Not in the standard Pistol Targeted Loot pool — keep one favorited for +20% movement speed runs!",
    "dropLocations": [
      "Seasonal Event Exclusive (Halloween / Valentine's)",
      "Houndsman Bounties: Hunt mini-warhounds during The Houndsman / Bloody Houndsman seasonal bounties.",
      "Off-Season Tip: Join an Agent in matchmaking/Discord who still holds a saved Houndsman bounty in their map."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "quickstep",
      "named",
      "pistol",
      "sidearm",
      "tactical",
      "m1911"
    ],
    "sources": [
      "Seasonal Event Exclusive (Halloween / Valentine's): Seasonal Event Exclusive (Halloween / Valentine's). Drops from mini-warhounds in The Houndsman / Bloody Houndsman bounties (join a player who still has the bounty saved) or from Stretch / Event Caches",
      "Houndsman Bounties: Hunt mini-warhounds during The Houndsman / Bloody Houndsman seasonal bounties. Off-Season"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_rabid_d50",
    "name": "Rabid D50",
    "category": "weapon",
    "subtype": "Sidearm (Deagle .50 — Seasonal Event)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Weapon Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Headshot Damage / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Rabid",
    "description": "Rabid: High-caliber seasonal D50 delivering vicious close-range burst damage and bleed/aggression synergy on swap.",
    "obtainGuide": "Year 7/8 Seasonal Event & Event Caches: Seasonal Event Exclusive. Drops from Seasonal Event Bounties, Event Projects, and Stretch / Event Caches. • Farm active Seasonal Event Bounties and limited-time Event Projects. Open Stretch / Event Caches whenever available.",
    "dropLocations": [
      "Year 7/8 Seasonal Event & Event Caches",
      "Farm active Seasonal Event Bounties and limited-time Event Projects.",
      "Open Stretch / Event Caches whenever available."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "rabid",
      "d50",
      "named",
      "pistol",
      "sidearm",
      "deagle",
      "50",
      "seasonal",
      "event"
    ],
    "sources": [
      "Year 7/8 Seasonal Event",
      "Event Caches: Seasonal Event Exclusive. Drops from Seasonal Event Bounties, Event Projects, and Stretch / Event Caches",
      "Farm active Seasonal Event Bounties and limited-time Event Projects. Open Stretch / Event Caches whenever available"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_first_bloom",
    "name": "First Bloom",
    "category": "weapon",
    "subtype": "Assault Rifle (Seasonal Event)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Assault Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "First Bloom",
    "description": "First Bloom: Opening bursts from a fresh magazine trigger amplified precision damage and rapid target stagger.",
    "obtainGuide": "Year 7/8 Spring Seasonal Event & Event Caches: Seasonal Event Exclusive. Complete Spring Event Projects/Bounties or open Stretch / Event Caches. • Complete Spring Seasonal Event Projects and Event Bounties while the event is live. Open Stretch Goal / Event Caches during off-season rerun weeks.",
    "dropLocations": [
      "Year 7/8 Spring Seasonal Event & Event Caches",
      "Complete Spring Seasonal Event Projects and Event Bounties while the event is live.",
      "Open Stretch Goal / Event Caches during off-season rerun weeks."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "first",
      "bloom",
      "named",
      "assault",
      "rifle",
      "seasonal",
      "event"
    ],
    "sources": [
      "Year 7/8 Spring Seasonal Event",
      "Event Caches: Seasonal Event Exclusive. Complete Spring Event Projects/Bounties or open Stretch / Event Caches",
      "Complete Spring Seasonal Event Projects and Event Bounties while the event is live. Open Stretch Goal / Event Caches during off-season rerun weeks"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_lichtenberg",
    "name": "Lichtenberg",
    "category": "weapon",
    "subtype": "Rifle (Seasonal Shock Variant)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Status Effects / Critical Hit Chance",
        "rerollable": true
      }
    ],
    "talentName": "Arcing Discharge",
    "description": "Arcing Discharge: Consecutive precision hits build electrical charge that arcs Shock damage to nearby hostiles.",
    "obtainGuide": "Year 7/8 Seasonal Event & Event Caches: Seasonal Event Exclusive. Drops from Year 7/8 Seasonal Event rewards, Event Bounties, and Stretch / Event Caches. • Complete active Year 7/8 Seasonal Event tracks and limited-time Event Bounties. Open Stretch / Event Caches during seasonal rerun windows.",
    "dropLocations": [
      "Year 7/8 Seasonal Event & Event Caches",
      "Complete active Year 7/8 Seasonal Event tracks and limited-time Event Bounties.",
      "Open Stretch / Event Caches during seasonal rerun windows."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "lichtenberg",
      "named",
      "rifle",
      "seasonal",
      "shock",
      "variant",
      "arcing",
      "discharge"
    ],
    "sources": [
      "Year 7/8 Seasonal Event",
      "Event Caches: Seasonal Event Exclusive. Drops from Year 7/8 Seasonal Event rewards, Event Bounties, and Stretch / Event Caches",
      "Complete active Year 7/8 Seasonal Event tracks and limited-time Event Bounties. Open Stretch / Event Caches during seasonal rerun windows"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_acr",
    "name": "ACR",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Balanced 650 RPM assault rifle with controllable vertical recoil and flexible talent rolls.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "acr",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_acr_e",
    "name": "ACR-E",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Enhanced ACR variant with crisp stability and full four-slot weapon mod support.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "acr",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_ak_m",
    "name": "AK-M",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Hard-hitting 600 RPM assault rifle delivering top-tier per-bullet damage.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "ak",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_bm_ak_m",
    "name": "Black Market AK-M",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Tactical AK-M frame built for high base bullet damage and full mod customization.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "black",
      "market",
      "ak",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_mil_ak_m",
    "name": "Military AK-M",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Heavy-hitting military AK-M platform favored for sustained DPS and Strained/Optimist setups.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "military",
      "ak",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_aug_a3_cqc",
    "name": "AUG A3-CQC",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Bullpup 680 RPM assault rifle with tight handling and strong mid-range accuracy.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "aug",
      "a3",
      "cqc",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_ctar_21",
    "name": "CTAR-21",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "High-RPM 900 RPM bullpup assault rifle ideal for rapid Striker stack generation.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "ctar",
      "21",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_f2000",
    "name": "F2000",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "850 RPM bullpup assault rifle with flat recoil and strong burst output.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "f2000",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_fal",
    "name": "FAL",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Heavy 650 RPM battle rifle delivering high single-shot punch with a compact magazine.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "fal",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_fal_sa58",
    "name": "FAL SA-58",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Modernized FAL platform with high bullet damage and steady mid-range precision.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "fal",
      "sa",
      "58",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_fal_sa58_para",
    "name": "FAL SA-58 Para",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Compact paratrooper FAL offering crisp handling and heavy per-round damage.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "fal",
      "sa",
      "58",
      "para",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_g36_c",
    "name": "G36 C",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Compact 750 RPM assault rifle with strong reload speed and forgiving stability.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "g36",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_g36_enhanced",
    "name": "G36 Enhanced",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Well-rounded 750 RPM G36 variant supporting every standard weapon talent.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "g36",
      "enhanced",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_mil_g36",
    "name": "Military G36",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Reliable 750 RPM service assault rifle suited for all-around PvE DPS.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "military",
      "g36",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_honey_badger",
    "name": "Honey Badger",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Integrally suppressed 800 RPM carbine with high burst damage and agile handling.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "honey",
      "badger",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_mk16",
    "name": "Mk16",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Steady 625 RPM assault rifle offering high per-bullet damage and easy recoil control.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "mk16",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_socom_mk16",
    "name": "SOCOM Mk16",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Special-operations Mk16 frame tuned for sustained accuracy at medium range.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "socom",
      "mk16",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_tactical_mk16",
    "name": "Tactical Mk16",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Tactical Mk16 chassis with full rail attachments and dependable bullet damage.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "tactical",
      "mk16",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_custom_p416_g3",
    "name": "Custom P416 G3",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "750 RPM workhorse assault rifle featuring rapid reloads and low recoil.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "custom",
      "p416",
      "g3",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_mil_p416",
    "name": "Military P416",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Reliable 750 RPM P416 variant pairing responsive handling with open talent slots.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "military",
      "p416",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_pdr",
    "name": "PDR",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Compact 700 RPM bullpup carbine combining high damage per shot with nimble handling.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "pdr",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_sig_556",
    "name": "SIG 556",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "720 RPM precision assault rifle balancing high accuracy with strong sustained DPS.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "sig",
      "556",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_ar_tkb_408",
    "name": "TKB-408",
    "category": "weapon",
    "subtype": "Assault Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% AR Damage • 21% Health Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% AR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Health Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Hard-hitting 600 RPM bullpup assault rifle supporting the Technician Linked Laser Pointer.",
    "obtainGuide": "AR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "tkb",
      "408",
      "high",
      "end",
      "assault",
      "rifle",
      "ar"
    ],
    "sources": [
      "AR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Assault Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_aug_a3_para_xs",
    "name": "AUG A3 Para XS",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Heavy-hitting 725 RPM submachine gun with extended range for an SMG.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "aug",
      "a3",
      "para",
      "xs",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_enh_aug_a3p",
    "name": "Enhanced AUG A3P",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Balanced bullpup SMG with high per-bullet damage and steady accuracy.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "enhanced",
      "aug",
      "a3p",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_tac_aug_a3p",
    "name": "Tactical AUG A3P",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Tactical AUG SMG platform supporting full mod slots and flexible close-quarters talents.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "tactical",
      "aug",
      "a3p",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_cmmg_banshee",
    "name": "CMMG Banshee",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "900 RPM premier close-range SMG with fast reloads and top burst DPS.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "cmmg",
      "banshee",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_converted_smg9",
    "name": "Converted SMG-9",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "825 RPM submachine gun with a generous magazine and easy recoil control.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "converted",
      "smg",
      "high",
      "end",
      "submachine",
      "gun"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_converted_smg9_a2",
    "name": "Converted SMG-9 A2",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Upgraded SMG-9 variant offering tight grouping and dependable close-range output.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "converted",
      "smg",
      "a2",
      "high",
      "end",
      "submachine",
      "gun"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_mp5a2",
    "name": "MP5A2",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Classic 800 RPM submachine gun balancing accuracy, magazine size, and burst damage.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "mp5a2",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_mp5_n",
    "name": "MP5-N",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Naval MP5 variant with smooth handling and full rail customization.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "mp5",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_mp5_st",
    "name": "MP5 ST",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Versatile 800 RPM MP5 variant accepting long optics and standard SMG mods.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "mp5",
      "st",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_mp7",
    "name": "MP7",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "950 RPM rapid-fire personal defense weapon built for aggressive close-quarters bursts.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "mp7",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_mpx",
    "name": "MPX",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "850 RPM top-tier submachine gun combining high base damage with long optimal range.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "mpx",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_p90",
    "name": "P90",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "900 RPM high-capacity SMG featuring a 50-round magazine for sustained fire.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "p90",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_police_t821",
    "name": "Police T821",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Slow-firing 550 RPM SMG delivering massive per-bullet damage.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "police",
      "t821",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_bm_t821",
    "name": "Black Market T821",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Hard-hitting 550 RPM T821 frame ideal for Strained and sustained crit builds.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "black",
      "market",
      "t821",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_pp19",
    "name": "PP-19",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "700 RPM helical-magazine SMG carrying 53 base rounds for extended engagements.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "pp",
      "19",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_enh_pp19",
    "name": "Enhanced PP-19",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Upgraded 53-round PP-19 built for relentless sustained fire without frequent reloads.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "enhanced",
      "pp",
      "19",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_police_ump45",
    "name": "Police UMP-45",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "600 RPM heavy-caliber SMG with high bullet damage and manageable recoil.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "police",
      "ump",
      "45",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_tac_ump45",
    "name": "Tactical UMP-45",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Tactical .45 ACP UMP frame suited for controlled mid-to-close range crits.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "tactical",
      "ump",
      "45",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_tommy_gun",
    "name": "Tommy Gun",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "800 RPM drum-fed classic submachine gun with a large magazine for close combat.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "tommy",
      "gun",
      "high",
      "end",
      "submachine",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_m1928",
    "name": "M1928",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Heavy-hitting 600 RPM classic submachine gun packing high single-round damage.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "m1928",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_vector_45",
    "name": "Vector .45 ACP",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "1200 RPM shredder SMG ideal for instant Striker stacks and Close & Personal bursts.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "vector",
      "45",
      "acp",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_vector_sbr_45",
    "name": "Vector SBR .45 ACP",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Short-barrel 1200 RPM .45 Vector with blazing fire rate and Linked Laser Pointer support.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "vector",
      "sbr",
      "45",
      "acp",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_vector_sbr_9mm",
    "name": "Vector SBR 9mm",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "1200 RPM 9mm Vector offering a larger magazine for extended high-RPM bursts.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "vector",
      "sbr",
      "9mm",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_smg_tac_vector_9mm",
    "name": "Tactical Vector SBR 9mm",
    "category": "weapon",
    "subtype": "Submachine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% SMG Damage • 21% Crit Chance • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% SMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "21% Crit Chance",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Tactical 1200 RPM 9mm Vector supporting full attachments and top burst DPS.",
    "obtainGuide": "SMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "tactical",
      "vector",
      "sbr",
      "9mm",
      "high",
      "end",
      "submachine",
      "gun",
      "smg"
    ],
    "sources": [
      "SMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Submachine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_bm_m60_e6",
    "name": "Black Market M60 E6",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "100-round 500 RPM belt-fed LMG delivering massive per-bullet suppression damage.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "black",
      "market",
      "m60",
      "e6",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_classic_m60",
    "name": "Classic M60",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Heavy-duty 100-round LMG built for sustained fire and Unhinged or Frenzy setups.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "classic",
      "m60",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_mil_m60_e4",
    "name": "Military M60 E4",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Military-spec M60 belt-fed LMG pairing high bullet damage with full mod rails.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "military",
      "m60",
      "e4",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_m249_b",
    "name": "M249 B",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "550 RPM 100-round belt-fed squad automatic weapon with strong sustained output.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "m249",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_tac_m249_para",
    "name": "Tactical M249 Para",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Compact 100-round M249 variant balancing belt capacity with responsive handling.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "tactical",
      "m249",
      "para",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_mil_mk46",
    "name": "Military MK46",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "550 RPM belt-fed LMG built for steady suppression and heavy target-out-of-cover damage.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "military",
      "mk46",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_mg5",
    "name": "MG5",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "800 RPM high-rate-of-fire belt-fed LMG excelling at burst DPS and Fast Hands loops.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "mg5",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_infantry_mg5",
    "name": "Infantry MG5",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "800 RPM Infantry MG5 variant with full mod support for rapid sustained LMG DPS.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "infantry",
      "mg5",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_bm_rpk74_e",
    "name": "Black Market RPK-74 E",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "650 RPM magazine-fed LMG offering AR-like reload speeds with LMG out-of-cover damage.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "black",
      "market",
      "rpk",
      "74",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_classic_rpk74",
    "name": "Classic RPK-74",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Fast-reloading 650 RPM magazine-fed LMG suited for aggressive run-and-gun LMG builds.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "classic",
      "rpk",
      "74",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_mil_rpk74_m",
    "name": "Military RPK-74 M",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Modernized magazine-fed RPK-74 combining crisp reloads with high bullet damage.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "military",
      "rpk",
      "74",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_custom_l86_a2",
    "name": "Custom L86 A2",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "610 RPM bullpup magazine-fed LMG with tight accuracy and rapid reloads.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "custom",
      "l86",
      "a2",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_mil_l86_lsw",
    "name": "Military L86 LSW",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Accurate magazine-fed light support weapon with quick reload cycles.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "military",
      "l86",
      "lsw",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_iwi_negev",
    "name": "IWI Negev",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "850 RPM 100-round belt-fed LMG built for high-volume suppression and stack building.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "iwi",
      "negev",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_lmg_stoner_lamg",
    "name": "Stoner LAMG",
    "category": "weapon",
    "subtype": "Light Machine Gun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% LMG Damage • 12% DTTOC • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% LMG Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% DTTOC",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "200-round belt-fed LMG with low recoil for uninterrupted sustained fire.",
    "obtainGuide": "LMG Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "stoner",
      "lamg",
      "high",
      "end",
      "light",
      "machine",
      "gun",
      "lmg"
    ],
    "sources": [
      "LMG Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Light Machine Gun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_1886",
    "name": "1886",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Lever-action heavy rifle packing massive single-shot headshot and Determined damage.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "1886",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_acr_ss",
    "name": "ACR SS",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Semi-auto marksman-style rifle with crisp handling and steady follow-up shots.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "acr",
      "ss",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_lightweight_m4",
    "name": "Lightweight M4",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "360 RPM fast-firing semi-auto rifle with low recoil and responsive stability.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "lightweight",
      "m4",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_lvoa_c",
    "name": "LVOA-C",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "380 RPM rapid semi-auto tactical rifle built for fast target transitions.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "lvoa",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_m1a_cqb",
    "name": "M1A CQB",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "320 RPM close-quarters battle rifle offering high sustained DPS at short-to-mid range.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "m1a",
      "cqb",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_socom_m1a",
    "name": "SOCOM M1A",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "320 RPM tactical M1A variant with full mod support and strong burst damage.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "socom",
      "m1a",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_m16a2",
    "name": "M16A2",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Three-round burst rifle delivering controllable bursts with generous ammo economy.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "m16a2",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_mil_mk17",
    "name": "Military Mk17",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "275 RPM heavy battle rifle pairing a 20-round magazine with high per-shot damage.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "military",
      "mk17",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_police_mk17",
    "name": "Police Mk17",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Hard-hitting 275 RPM Mk17 platform prized for precision mid-range rifle builds.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "police",
      "mk17",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_resolute_mk47",
    "name": "Resolute Mk47",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "275 RPM 7.62 semi-auto rifle offering high base damage and solid stability.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "resolute",
      "mk47",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_sig_716",
    "name": "SIG 716",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "320 RPM precision rifle balancing rapid cadence with strong per-round punch.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "sig",
      "716",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_sig_716_cqb",
    "name": "SIG 716 CQB",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Compact SIG 716 frame with snappy handling and reliable mid-range burst.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "sig",
      "716",
      "cqb",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_uic15_mod2",
    "name": "UIC15 MOD2",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "240 RPM high-capacity 30-round rifle with laser-like stability and accuracy.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "uic15",
      "mod2",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_urban_mdr",
    "name": "Urban MDR",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "360 RPM bullpup battle rifle with tight grouping and fast follow-up fire.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "urban",
      "mdr",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_rifle_usc_45",
    "name": "USC .45 ACP",
    "category": "weapon",
    "subtype": "Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Rifle Damage • 17% Crit Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "17% Crit Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "420 RPM ultra-fast semi-auto carbine with minimal recoil and quick reloads.",
    "obtainGuide": "Rifle Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "usc",
      "45",
      "acp",
      "high",
      "end",
      "rifle"
    ],
    "sources": [
      "Rifle Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_mmr_classic_m44",
    "name": "Classic M44 Carbine",
    "category": "weapon",
    "subtype": "Marksman Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% MMR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "111% Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Heavy bolt-action sniper rifle with immense single-shot headshot potential.",
    "obtainGuide": "MMR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "classic",
      "m44",
      "carbine",
      "high",
      "end",
      "marksman",
      "rifle",
      "mmr"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_mmr_custom_m44",
    "name": "Custom M44",
    "category": "weapon",
    "subtype": "Marksman Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% MMR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "111% Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Modernized magazine-fed M44 bolt-action rifle supporting full optic and barrel mods.",
    "obtainGuide": "MMR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "custom",
      "m44",
      "high",
      "end",
      "marksman",
      "rifle",
      "mmr"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_mmr_hunting_m44",
    "name": "Hunting M44",
    "category": "weapon",
    "subtype": "Marksman Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% MMR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "111% Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "High-damage bolt-action hunting rifle suited for one-shot Hotshot and Headhunter builds.",
    "obtainGuide": "MMR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "hunting",
      "m44",
      "high",
      "end",
      "marksman",
      "rifle",
      "mmr"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_mmr_m700_carbon",
    "name": "M700 Carbon",
    "category": "weapon",
    "subtype": "Marksman Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% MMR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "111% Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Magazine-fed bolt-action MMR combining fast reloads with heavy single-shot damage.",
    "obtainGuide": "MMR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "m700",
      "carbon",
      "high",
      "end",
      "marksman",
      "rifle",
      "mmr"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_mmr_m700_tactical",
    "name": "M700 Tactical",
    "category": "weapon",
    "subtype": "Marksman Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% MMR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "111% Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Tactical magazine-fed M700 platform with full rail attachments for sniper setups.",
    "obtainGuide": "MMR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "m700",
      "tactical",
      "high",
      "end",
      "marksman",
      "rifle",
      "mmr"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_mmr_sr1",
    "name": "SR-1",
    "category": "weapon",
    "subtype": "Marksman Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% MMR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "111% Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Precision magazine-fed bolt-action sniper rifle built for Headhunter and Determined chains.",
    "obtainGuide": "MMR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "sr",
      "high",
      "end",
      "marksman",
      "rifle",
      "mmr"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_mmr_covert_srs",
    "name": "Covert SRS",
    "category": "weapon",
    "subtype": "Marksman Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% MMR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "111% Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Compact bullpup bolt-action sniper rifle with agile handling and fast magazine reloads.",
    "obtainGuide": "MMR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "covert",
      "srs",
      "high",
      "end",
      "marksman",
      "rifle",
      "mmr"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_mmr_srs_a1",
    "name": "SRS A1",
    "category": "weapon",
    "subtype": "Marksman Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% MMR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "111% Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Full-length bullpup bolt-action MMR delivering crisp stability and reliable precision.",
    "obtainGuide": "MMR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "srs",
      "a1",
      "high",
      "end",
      "marksman",
      "rifle",
      "mmr"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_mmr_surplus_svd",
    "name": "Surplus SVD",
    "category": "weapon",
    "subtype": "Marksman Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% MMR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "111% Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "260 RPM semi-auto designated marksman rifle ideal for Aces & Eights rapid follow-ups.",
    "obtainGuide": "MMR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "surplus",
      "svd",
      "high",
      "end",
      "marksman",
      "rifle",
      "mmr"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_mmr_paratrooper_svd",
    "name": "Paratrooper SVD",
    "category": "weapon",
    "subtype": "Marksman Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% MMR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "111% Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Compact 260 RPM semi-auto SVD with responsive handling and sustained sniper DPS.",
    "obtainGuide": "MMR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "paratrooper",
      "svd",
      "high",
      "end",
      "marksman",
      "rifle",
      "mmr"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_mmr_socom_mk20_ssr",
    "name": "SOCOM Mk20 SSR",
    "category": "weapon",
    "subtype": "Marksman Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% MMR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "111% Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "275 RPM high-capacity semi-auto marksman rifle for rapid headshot strings.",
    "obtainGuide": "MMR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "socom",
      "mk20",
      "ssr",
      "high",
      "end",
      "marksman",
      "rifle",
      "mmr"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_mmr_tactical_308",
    "name": "Tactical .308",
    "category": "weapon",
    "subtype": "Marksman Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% MMR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "111% Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Fast-cycling 70 RPM bolt-action MMR with quick magazine reloads and nimble handling.",
    "obtainGuide": "MMR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "tactical",
      "308",
      "high",
      "end",
      "marksman",
      "rifle",
      "mmr"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_mmr_g28",
    "name": "G28",
    "category": "weapon",
    "subtype": "Marksman Rifle",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% MMR Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% MMR Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "111% Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "275 RPM semi-auto precision marksman rifle offering controllable follow-up shots.",
    "obtainGuide": "MMR Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "g28",
      "high",
      "end",
      "marksman",
      "rifle",
      "mmr"
    ],
    "sources": [
      "MMR Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Marksman Rifle talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_sg_custom_m870_mcs",
    "name": "Custom M870 MCS",
    "category": "weapon",
    "subtype": "Shotgun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Hard-hitting pump-action shotgun delivering top single-shell burst damage.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "custom",
      "m870",
      "mcs",
      "high",
      "end",
      "shotgun"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_sg_m870_express",
    "name": "M870 Express",
    "category": "weapon",
    "subtype": "Shotgun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Classic pump-action shotgun prized for Hunter's Fury and Pummel one-tap playstyles.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "m870",
      "express",
      "high",
      "end",
      "shotgun"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_sg_mil_m870",
    "name": "Military M870",
    "category": "weapon",
    "subtype": "Shotgun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Heavy-hitting tactical M870 pump shotgun with full rail customization.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "military",
      "m870",
      "high",
      "end",
      "shotgun"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_sg_double_barrel",
    "name": "Double Barrel Shotgun",
    "category": "weapon",
    "subtype": "Shotgun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Two-shell break-action shotgun unleashing devastating point-blank double blasts.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "double",
      "barrel",
      "shotgun",
      "high",
      "end"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_sg_marine_super_90",
    "name": "Marine Super 90",
    "category": "weapon",
    "subtype": "Shotgun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "160 RPM semi-auto tube shotgun balancing solid shell damage with fast follow-ups.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "marine",
      "super",
      "90",
      "high",
      "end",
      "shotgun"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_sg_super_90",
    "name": "Super 90",
    "category": "weapon",
    "subtype": "Shotgun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Reliable 160 RPM semi-auto combat shotgun built for aggressive close-quarters clears.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "super",
      "90",
      "high",
      "end",
      "shotgun"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_sg_tac_super_90_sbs",
    "name": "Tactical Super 90 SBS",
    "category": "weapon",
    "subtype": "Shotgun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Short-barrel Super 90 offering quick handling and high close-range DPS.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "tactical",
      "super",
      "90",
      "sbs",
      "high",
      "end",
      "shotgun"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_sg_spas_12",
    "name": "SPAS-12",
    "category": "weapon",
    "subtype": "Shotgun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "High-damage combat shotgun with a tight pellet spread for lethal close-range hits.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "spas",
      "12",
      "high",
      "end",
      "shotgun"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_sg_sasg_12",
    "name": "SASG-12",
    "category": "weapon",
    "subtype": "Shotgun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "180 RPM magazine-fed semi-auto shotgun built for fast reloads and sustained CQC pressure.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "sasg",
      "12",
      "high",
      "end",
      "shotgun"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_sg_bm_sasg_12s",
    "name": "Black Market SASG-12 S",
    "category": "weapon",
    "subtype": "Shotgun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Tactical magazine-fed SASG-12 with full attachment rails and snappy reload speed.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "black",
      "market",
      "sasg",
      "12",
      "high",
      "end",
      "shotgun"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_sg_tac_sasg_12k",
    "name": "Tactical SASG-12 K",
    "category": "weapon",
    "subtype": "Shotgun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Compact magazine-fed SASG-12 ideal for Striker stacking and Hunter's Fury rushes.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "tactical",
      "sasg",
      "12",
      "high",
      "end",
      "shotgun"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_sg_ksg",
    "name": "KSG Shotgun",
    "category": "weapon",
    "subtype": "Shotgun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Dual-tube 12-shell pump-action shotgun delivering heavy damage with huge reserve capacity.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "ksg",
      "shotgun",
      "high",
      "end"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_sg_six12",
    "name": "SIX12",
    "category": "weapon",
    "subtype": "Shotgun",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Shotgun Damage • 12% Damage to Armor • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Shotgun Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "12% Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Revolving-cylinder bullpup shotgun offering quick full-cylinder reloads and compact handling.",
    "obtainGuide": "Shotgun Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "six12",
      "high",
      "end",
      "shotgun"
    ],
    "sources": [
      "Shotgun Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Shotgun talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_586_magnum",
    "name": "586 Magnum",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Heavy-caliber six-shot revolver packing high single-round damage.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "586",
      "magnum",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_686_magnum",
    "name": "686 Magnum",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "High-impact .357 revolver suited for Bulwark Shield and Headhunter sidearm setups.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "686",
      "magnum",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_police_686",
    "name": "Police 686 Magnum",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Service-issue 686 revolver delivering strong headshot burst damage.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "police",
      "686",
      "magnum",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_93r",
    "name": "93R",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Three-round burst machine pistol built for fast emergency close-range suppression.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "93r",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_d50",
    "name": "D50",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Massive .50-caliber semi-auto handgun delivering premier non-exotic pistol damage.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "d50",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_diceros",
    "name": "Diceros",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Hard-hitting revolver combining high base bullet damage with crisp accuracy.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "diceros",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_snubnosed_diceros",
    "name": "Snubnosed Diceros",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Compact revolver with snappy draw speed and heavy close-quarters punch.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "snubnosed",
      "diceros",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_m1911",
    "name": "M1911",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Hard-hitting .45 ACP semi-auto pistol favored for steady shield DPS.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "m1911",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_tac_m1911",
    "name": "Tactical M1911",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Railed tactical .45 M1911 supporting optic, magazine, underbarrel, and muzzle mods.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "tactical",
      "m1911",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_m45a1",
    "name": "M45A1",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Modernized .45 ACP sidearm offering high per-shot damage and clean iron sights.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "m45a1",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_mil_m9",
    "name": "Military M9",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "High-capacity 9mm service pistol with low recoil and fast follow-up shots.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "military",
      "m9",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_officers_m9_a1",
    "name": "Officer's M9 A1",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "20-round 9mm tactical sidearm ideal for sustained shield engagements.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "officer",
      "m9",
      "a1",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_fw_pf45",
    "name": "First Wave PF45",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Balanced .45 ACP sidearm pairing a generous magazine with solid base damage.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "first",
      "wave",
      "pf45",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_custom_pf45",
    "name": "Custom PF45",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "High-capacity tactical PF45 pistol with dependable handling and open talent slots.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "custom",
      "pf45",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_px4_f",
    "name": "Px4 Storm Type F",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "High-capacity 9mm sidearm built for steady control and rapid reloads.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "px4",
      "storm",
      "type",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_px4_t",
    "name": "Px4 Storm Type T",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Compact Px4 Storm variant offering responsive handling and quick draw speed.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "px4",
      "storm",
      "type",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_x45",
    "name": "X-45",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "400 RPM rapid-fire semi-auto pistol with minimal recoil and smooth trigger cadence.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "45",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_x45_tactical",
    "name": "X-45 Tactical",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Railed 400 RPM X-45 sidearm accepting full pistol attachments.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "45",
      "tactical",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_kard_45",
    "name": "KARD-45",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "High-damage compact .45 ACP pistol offering top-tier non-named sidearm output.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "kard",
      "45",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_he_pistol_double_barrel_sawed_off",
    "name": "Double Barrel Sawed Off",
    "category": "weapon",
    "subtype": "Pistol",
    "slot": "Weapon",
    "rarity": "High-End",
    "maxLv40Roll": "15% Pistol Damage • Open 2nd Attribute (10% DTTOC) • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (22.5% Weapon Damage)",
    "stats": [
      {
        "label": "Core",
        "value": "15% Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Fixed Attribute",
        "value": "Open 2nd Attribute (10% DTTOC)",
        "rerollable": false
      },
      {
        "label": "Best 3rd Roll",
        "value": "10% Damage to Targets Out of Cover",
        "rerollable": true
      }
    ],
    "description": "Sidearm break-action shotgun delivering devastating point-blank backup bursts.",
    "obtainGuide": "Pistol Targeted Loot (Countdown / The Summit / Open World) • Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station.",
    "dropLocations": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Escalation Targeted Loot"
    ],
    "tags": [
      "double",
      "barrel",
      "sawed",
      "off",
      "high",
      "end",
      "pistol"
    ],
    "sources": [
      "Pistol Targeted Loot (Countdown / The Summit / Open World)",
      "Supports all standard Pistol talents and can be recalibrated/optimized at the Tinkering Station"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_blizzard_srs_a1",
    "name": "Blizzard SRS A1",
    "category": "weapon",
    "subtype": "Marksman Rifle (Carbon SRS A1)",
    "slot": "Weapon",
    "rarity": "Named",
    "maxLv40Roll": "15% Marksman Rifle Damage • 111% Headshot Damage • 10% DTTOC",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Marksman Rifle Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable 3rd",
        "value": "Damage to Targets Out of Cover / Damage to Armor / Critical Hit Chance",
        "rerollable": true
      }
    ],
    "talentName": "On My Mark",
    "description": "On My Mark: Aiming down sights at an enemy for 1s marks them (20s window PvE / 8s PvP). Each additional marked target amplifies Weapon Damage by +10% in PvE (+25% in PvP), distributed equally across marked targets.",
    "obtainGuide": "Polar Light Event Gear Caches (Polar Keys) at the Seasonal Event Vendor",
    "dropLocations": [
      "Polar Light Event Gear Caches (Polar Keys)",
      "Seasonal Event Vendor"
    ],
    "tags": [
      "blizzard",
      "srs",
      "a1",
      "polar",
      "light",
      "named",
      "marksman",
      "rifle",
      "on",
      "my",
      "mark"
    ],
    "sources": [
      "Polar Light Event Gear Caches (Polar Keys) at the Seasonal Event Vendor"
    ],
    "coreType": "Red"
  }
];
