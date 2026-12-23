import type { DivisionCatalogItem } from '../types/lootwatch';

// Ported 100% verbatim from LootWatch Android (Division2ItemsCatalog.kt, Division2NamedExpandedCatalog.kt, Division2ItemDetailsProvider.kt)
export const GEAR_CATALOG: DivisionCatalogItem[] = [
  {
    "id": "td2_item_coyote_mask",
    "name": "Coyote's Mask",
    "category": "exotic",
    "subtype": "Mask",
    "slot": "Mask",
    "rarity": "Exotic",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "Pack Instincts",
    "description": "Pack Instincts: Grants squad Crit Chance and/or Crit Damage based on target distance.",
    "obtainGuide": "Jefferson Trade Center (Captain Coyote) • Mask Targeted Loot • Blueprint: Hyenas Retaliation Kill Squads",
    "dropLocations": [
      "Jefferson Trade Center (Captain Coyote) • Mask Targeted Loot"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "coyote",
      "mask",
      "exotic",
      "pack",
      "instincts",
      "hyenas"
    ],
    "sources": [
      "Jefferson Trade Center (Captain Coyote)",
      "Mask Targeted Loot",
      "Blueprint: Hyenas Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_memento",
    "name": "Memento",
    "category": "exotic",
    "subtype": "Backpack",
    "slot": "Backpack",
    "rarity": "Exotic",
    "maxLv40Roll": "+15.0% Weapon Damage · +170,000 Armor · +1 Skill Tier",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Armor (Blue)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Skill Tier (Yellow)",
        "rerollable": false
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "Kill Confirmed",
    "description": "Kill Confirmed: Trophies grant Bonus Armor plus stacking Weapon Damage, Skill Efficiency & Armor Regen.",
    "obtainGuide": "Backpack Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Outcasts Retaliation Kill Squads",
    "dropLocations": [
      "Backpack Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "memento",
      "exotic",
      "backpack",
      "kill",
      "confirmed",
      "outcasts"
    ],
    "sources": [
      "Backpack Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Outcasts Retaliation Kill Squads"
    ],
    "coreType": "Omni"
  },
  {
    "id": "td2_item_ninjabike_bp",
    "name": "NinjaBike Messenger Backpack",
    "category": "exotic",
    "subtype": "Backpack",
    "slot": "Backpack",
    "rarity": "Exotic",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Armor (Blue)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Skill Tier (Yellow)",
        "rerollable": false
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "Resourceful",
    "description": "Resourceful: Slotting this Backpack fulfills +1 piece requirement for every equipped Brand & Gear Set.",
    "obtainGuide": "Backpack Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Rikers Retaliation Kill Squads",
    "dropLocations": [
      "Backpack Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "ninjabike",
      "messenger",
      "backpack",
      "exotic",
      "resourceful",
      "rikers"
    ],
    "sources": [
      "Backpack Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Rikers Retaliation Kill Squads"
    ],
    "coreType": "Omni"
  },
  {
    "id": "td2_item_vile",
    "name": "Vile",
    "category": "exotic",
    "subtype": "Mask",
    "slot": "Mask",
    "rarity": "Exotic",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Status Effects",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Hazard Protection",
        "rerollable": false
      }
    ],
    "talentName": "Toxic Delivery",
    "description": "Toxic Delivery: Status effects apply ticking toxic damage scaling with Status Effects & Explosive damage.",
    "obtainGuide": "Mask Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Outcasts Retaliation Kill Squads",
    "dropLocations": [
      "Mask Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "vile",
      "exotic",
      "mask",
      "toxic",
      "delivery",
      "outcasts"
    ],
    "sources": [
      "Mask Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Outcasts Retaliation Kill Squads"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_btsu",
    "name": "BTSU Datagloves",
    "category": "exotic",
    "subtype": "Gloves",
    "slot": "Gloves",
    "rarity": "Exotic",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Skill Haste",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Repair Skills",
        "rerollable": false
      }
    ],
    "talentName": "Transference Overclock",
    "description": "Transference Overclock: Detonating a Hive grants Team Overcharge and accelerates ally skill cooldowns.",
    "obtainGuide": "Camp White Oak (Galveston) & Gloves Targeted Loot • Blueprint: True Sons Retaliation Kill Squads",
    "dropLocations": [
      "Camp White Oak (Galveston) & Gloves Targeted Loot"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "btsu",
      "datagloves",
      "exotic",
      "gloves",
      "transference",
      "overclock",
      "true",
      "sons"
    ],
    "sources": [
      "Camp White Oak (Galveston) & Gloves Targeted Loot",
      "Blueprint: True Sons Retaliation Kill Squads"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_tardigrade",
    "name": "Tardigrade Armor System",
    "category": "exotic",
    "subtype": "Chest",
    "slot": "Chest",
    "rarity": "Exotic",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Armor Regeneration",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Explosive Resistance",
        "rerollable": false
      }
    ],
    "talentName": "Ablative Nano-Plating",
    "description": "Ablative Nano-Plating: Grants teammates emergency Bonus Armor when their armor breaks.",
    "obtainGuide": "True Sons Mission Bosses (Lincoln Memorial / Air & Space) & Chest Targeted Loot • Blueprint: True Sons Retaliation Kill Squads",
    "dropLocations": [
      "True Sons Mission Bosses (Lincoln Memorial / Air & Space) & Chest Targeted Loot"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "tardigrade",
      "armor",
      "system",
      "exotic",
      "chest",
      "ablative",
      "nano",
      "plating",
      "true",
      "sons"
    ],
    "sources": [
      "True Sons Mission Bosses (Lincoln Memorial / Air & Space) & Chest Targeted Loot",
      "Blueprint: True Sons Retaliation Kill Squads"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_ridgeway",
    "name": "Ridgeway's Pride",
    "category": "exotic",
    "subtype": "Chest",
    "slot": "Chest",
    "rarity": "Exotic",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      }
    ],
    "talentName": "Bleeding Edge",
    "description": "Bleeding Edge: Shooting enemies within 15m applies Bleed and repairs Armor based on bleeding targets.",
    "obtainGuide": "The Summit 5-Component Exotic Project: Collect 5 Exotic Chest components from Summit key chests across floor brackets (1–20, 21–40, 41–60, 61–80, 81–100), clear Floor 100, and complete the Zero F's + Hunter/Rogue elimination project. • Loot 1 Summit Chest (using a Summit Access Key) in each floor bracket: 1–20, 21–40, 41–60, 61–80, and 81–100. Defeat the Hunters on Summit Floor 100 to unlock the Ridgeway's Pride project. Donate a Zero F's chest + Sadist weapon and complete faction/Hunter/Rogue kills to claim the Blueprint. Once crafted, drops in Chest Targeted Loot (Countdown / Summit) and Exotic Caches.",
    "dropLocations": [
      "The Summit 5-Component Exotic Project",
      "Loot 1 Summit Chest (using a Summit Access Key) in each floor bracket: 1–20, 21–40, 41–60, 61–80, and 81–100.",
      "Defeat the Hunters on Summit Floor 100 to unlock the Ridgeway's Pride project."
    ],
    "tags": [
      "ridgeway",
      "pride",
      "exotic",
      "chest",
      "bleeding",
      "edge"
    ],
    "sources": [
      "The Summit 5-Component Exotic Project: Collect 5 Exotic Chest components from Summit key chests across floor brackets (1–20, 21–40, 41–60, 61–80, 81–100), clear Floor 100, and complete the Zero F's + Hunter/Rogue elimination project",
      "Loot 1 Summit Chest (using a Summit Access Key) in each floor bracket: 1–20, 21–40, 41–60, 61–80, and 81–100. Defeat the Hunters on Summit Floor 100 to unlock the Ridgeway's Pride project. Donate a Zero F's chest + Sadist weapon and complete faction/Hunter/Rogue kills to claim the Blueprint. Once crafted, drops in Chest Targeted Loot (Countdown / Summit) and Exotic Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_imperial_dynasty",
    "name": "Imperial Dynasty",
    "category": "exotic",
    "subtype": "Holster",
    "slot": "Holster",
    "rarity": "Exotic",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Status Effects",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Hazard Protection",
        "rerollable": false
      }
    ],
    "talentName": "Dragon's Glare",
    "description": "Dragon's Glare: Automatically ignites the closest enemy within 20m while in combat.",
    "obtainGuide": "Stranded Tanker / Pathway Park (Cleaners Bosses) & Holster Targeted Loot • Blueprint: Cleaners Retaliation Kill Squads",
    "dropLocations": [
      "Stranded Tanker / Pathway Park (Cleaners Bosses) & Holster Targeted Loot"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "imperial",
      "dynasty",
      "exotic",
      "holster",
      "dragon",
      "glare",
      "cleaners"
    ],
    "sources": [
      "Stranded Tanker / Pathway Park (Cleaners Bosses) & Holster Targeted Loot",
      "Blueprint: Cleaners Retaliation Kill Squads"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_dodge_city",
    "name": "Dodge City Gunslinger's Holster",
    "category": "exotic",
    "subtype": "Holster",
    "slot": "Holster",
    "rarity": "Exotic",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Weapon Handling",
        "rerollable": false
      }
    ],
    "talentName": "Quick Draw",
    "description": "Quick Draw: Holstering your sidearm builds stacks for a massive guaranteed-crit piercing pistol shot.",
    "obtainGuide": "Riverside Gas Station & High Noon Saloon Quest: Buy the Holster Intel project from Inaya, clear Riverside Gas Station CP, clear Lv.4 True Sons/Hyenas/Outcasts Control Points, and defeat the Black Tusk showdown at High Noon Saloon (after 12:00 in-game time). • Purchase the 'Go West, Young Agent' project from Inaya at the Base of Operations. Clear Riverside Gas Station Control Point and loot the supply room box. Clear Level 4 (Heroic) Control Points for Hyenas, Outcasts, and True Sons to collect the 3 leather/oiled components. Walk to the ECHO bar east of the White House right after 12:00 noon (in-game clock in Photo Mode) and defeat the Black Tusk cowboy boss. Once crafted, drops in Holster Targeted Loot and Exotic Caches.",
    "dropLocations": [
      "Riverside Gas Station & High Noon Saloon Quest",
      "Purchase the 'Go West, Young Agent' project from Inaya at the Base of Operations.",
      "Clear Riverside Gas Station Control Point and loot the supply room box."
    ],
    "tags": [
      "dodge",
      "city",
      "gunslinger",
      "holster",
      "exotic",
      "quick",
      "draw"
    ],
    "sources": [
      "Riverside Gas Station & High Noon Saloon Quest: Buy the Holster Intel project from Inaya, clear Riverside Gas Station CP, clear Lv.4 True Sons/Hyenas/Outcasts Control Points, and defeat the Black Tusk showdown at High Noon Saloon (after 12:00 in-game time)",
      "Purchase the 'Go West, Young Agent' project from Inaya at the Base of Operations. Clear Riverside Gas Station Control Point and loot the supply room box. Clear Level 4 (Heroic) Control Points for Hyenas, Outcasts, and True Sons to collect the 3 leather/oiled components. Walk to the ECHO bar east of the White House right after 12:00 noon (in-game clock in Photo Mode) and defeat the Black Tusk cowboy boss. Once crafted, drops in Holster Targeted Loot and Exotic Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_waveform",
    "name": "Waveform",
    "category": "exotic",
    "subtype": "Holster",
    "slot": "Holster",
    "rarity": "Exotic",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Skill Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Skill Haste",
        "rerollable": false
      }
    ],
    "talentName": "Alternating Current",
    "description": "Alternating Current: Transfers bonus Skill Damage back and forth between your two active skills.",
    "obtainGuide": "Holster Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Outcasts Retaliation Kill Squads",
    "dropLocations": [
      "Holster Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "waveform",
      "exotic",
      "holster",
      "alternating",
      "current",
      "outcasts"
    ],
    "sources": [
      "Holster Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Outcasts Retaliation Kill Squads"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_catharsis",
    "name": "Catharsis",
    "category": "exotic",
    "subtype": "Mask",
    "slot": "Mask",
    "rarity": "Exotic",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Status Effects",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Armor Regeneration",
        "rerollable": false
      }
    ],
    "talentName": "Vengeance",
    "description": "Vengeance: Taking damage builds stacks; at max stacks releases a healing cloud and weapon damage surge.",
    "obtainGuide": "Mask Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: True Sons Retaliation Kill Squads",
    "dropLocations": [
      "Mask Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "catharsis",
      "exotic",
      "mask",
      "vengeance",
      "true",
      "sons"
    ],
    "sources": [
      "Mask Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: True Sons Retaliation Kill Squads"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_sawyers",
    "name": "Sawyer's Kneepads",
    "category": "exotic",
    "subtype": "Kneepads",
    "slot": "Kneepads",
    "rarity": "Exotic",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Health",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Explosive Resistance",
        "rerollable": false
      }
    ],
    "talentName": "Stand Your Ground",
    "description": "Stand Your Ground: Stays immune to stagger from explosions while stationary in cover, ramping Weapon Damage.",
    "obtainGuide": "Kneepads Targeted Loot (Countdown / Summit) & Dark Zone • Blueprint: Hyenas Retaliation Kill Squads",
    "dropLocations": [
      "Kneepads Targeted Loot (Countdown / Summit) & Dark Zone"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "sawyer",
      "kneepads",
      "exotic",
      "stand",
      "your",
      "ground",
      "hyenas"
    ],
    "sources": [
      "Kneepads Targeted Loot (Countdown / Summit)",
      "Dark Zone",
      "Blueprint: Hyenas Retaliation Kill Squads"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_acostas_gobag",
    "name": "Acosta's Go-Bag",
    "category": "exotic",
    "subtype": "Backpack",
    "slot": "Backpack",
    "rarity": "Exotic",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Skill Haste",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Skill Damage",
        "rerollable": false
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "One in Hand / Two in the Bag",
    "description": "One in Hand / Two in the Bag: Damaging an enemy with a grenade grants Skill Overcharge for 15s plus extra armor kits and grenades.",
    "obtainGuide": "Faction Lockboxes, Backpack Targeted Loot & Exotic Caches • Blueprint: Outcasts Retaliation Kill Squads",
    "dropLocations": [
      "Faction Lockboxes, Backpack Targeted Loot & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "acosta",
      "go",
      "bag",
      "exotic",
      "backpack",
      "one",
      "in",
      "hand",
      "two",
      "the",
      "outcasts"
    ],
    "sources": [
      "Faction Lockboxes, Backpack Targeted Loot",
      "Exotic Caches",
      "Blueprint: Outcasts Retaliation Kill Squads"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_acostas_kneepads",
    "name": "Acosta's Kneepads",
    "category": "exotic",
    "subtype": "Kneepads",
    "slot": "Kneepads",
    "rarity": "Exotic",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Weapon Handling",
        "rerollable": false
      }
    ],
    "talentName": "In Motion",
    "description": "In Motion: Vaulting or dropping from cover grants Movement Speed and Bonus Armor while switching weapons.",
    "obtainGuide": "Kneepads Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Outcasts Retaliation Kill Squads",
    "dropLocations": [
      "Kneepads Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "acosta",
      "kneepads",
      "exotic",
      "in",
      "motion",
      "outcasts"
    ],
    "sources": [
      "Kneepads Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Outcasts Retaliation Kill Squads"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_ninjabike_kneepads",
    "name": "NinjaBike Messenger Kneepads",
    "category": "exotic",
    "subtype": "Kneepads",
    "slot": "Kneepads",
    "rarity": "Exotic",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      }
    ],
    "talentName": "Parkour!",
    "description": "Parkour!: Cover-to-cover moves or vaulting automatically reloads your drawn weapon and grants Bonus Armor.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "ninjabike",
      "messenger",
      "kneepads",
      "exotic",
      "parkour",
      "cleaners"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Omni"
  },
  {
    "id": "td2_item_bloody_knuckles",
    "name": "Bloody Knuckles",
    "category": "exotic",
    "subtype": "Gloves",
    "slot": "Gloves",
    "rarity": "Exotic",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      }
    ],
    "talentName": "Over the Top",
    "description": "Over the Top: Damaging enemies with a grenade or melee triggers Over the Top for huge Weapon & Melee Damage.",
    "obtainGuide": "Gloves Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Rikers Retaliation Kill Squads",
    "dropLocations": [
      "Gloves Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "bloody",
      "knuckles",
      "exotic",
      "gloves",
      "over",
      "the",
      "top",
      "rikers"
    ],
    "sources": [
      "Gloves Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Rikers Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_rugged_gauntlets",
    "name": "Rugged Gauntlets",
    "category": "exotic",
    "subtype": "Gloves",
    "slot": "Gloves",
    "rarity": "Exotic",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      }
    ],
    "talentName": "Iron Grip",
    "description": "Iron Grip: Eliminates blind-fire and hip-fire penalties while drastically reducing weapon recoil.",
    "obtainGuide": "Gloves Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Outcasts Retaliation Kill Squads",
    "dropLocations": [
      "Gloves Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "rugged",
      "gauntlets",
      "exotic",
      "gloves",
      "iron",
      "grip",
      "outcasts"
    ],
    "sources": [
      "Gloves Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Outcasts Retaliation Kill Squads"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_collector",
    "name": "Collector",
    "category": "exotic",
    "subtype": "Chest",
    "slot": "Chest",
    "rarity": "Exotic",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Explosive Resistance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Weapon Handling",
        "rerollable": false
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "Hoarder",
    "description": "Hoarder: Increases Grenade Capacity, Grenade Damage, and automatically regenerates grenades on multi-hits.",
    "obtainGuide": "Chest Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Outcasts Retaliation Kill Squads",
    "dropLocations": [
      "Chest Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "collector",
      "exotic",
      "chest",
      "hoarder",
      "outcasts"
    ],
    "sources": [
      "Chest Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Outcasts Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_shocker_punch",
    "name": "Shocker Punch",
    "category": "exotic",
    "subtype": "Holster",
    "slot": "Holster",
    "rarity": "Exotic",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Hazard Protection",
        "rerollable": false
      }
    ],
    "talentName": "Defibrillator",
    "description": "Defibrillator: Grants Shock immunity; St. Elmo's Engine shock applies Shock on Shield melee bash.",
    "obtainGuide": "Holster Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: True Sons Retaliation Kill Squads",
    "dropLocations": [
      "Holster Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "shocker",
      "punch",
      "exotic",
      "holster",
      "defibrillator",
      "true",
      "sons"
    ],
    "sources": [
      "Holster Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: True Sons Retaliation Kill Squads"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_centurions_scabbard",
    "name": "Centurion's Scabbard",
    "category": "exotic",
    "subtype": "Holster",
    "slot": "Holster",
    "rarity": "Exotic",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Weapon Handling",
        "rerollable": false
      }
    ],
    "talentName": "Swap Between Buffs",
    "description": "Swap Between Buffs: Alternates weapon swap bonuses granting Rate of Fire, Weapon Damage, Mag Size & Reload Speed.",
    "obtainGuide": "Holster Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Hyenas Retaliation Kill Squads",
    "dropLocations": [
      "Holster Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "centurion",
      "scabbard",
      "exotic",
      "holster",
      "swap",
      "between",
      "buffs",
      "hyenas"
    ],
    "sources": [
      "Holster Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Hyenas Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_catalyst",
    "name": "The Catalyst",
    "category": "exotic",
    "subtype": "Mask",
    "slot": "Mask",
    "rarity": "Exotic",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Status Effects",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "Catalysis",
    "description": "Catalysis: Builds up to 12 stacks from status interactions, granting Weapon Damage and stronger Status Effects.",
    "obtainGuide": "Battle for Brooklyn Bosses & Mask Targeted Loot: Drops from Battle for Brooklyn DLC mission/open-world bosses, Mask Targeted Loot (Countdown / The Summit), and Exotic Caches. • Primary Source: Clear Battle for Brooklyn story/climax encounters and Brooklyn Named bosses. Targeted Farm: Select Masks Targeted Loot in Heroic Countdown or The Summit. Cache Backup: Redeem Countdown Requisition Credits for Exotic Caches.",
    "dropLocations": [
      "Battle for Brooklyn Bosses & Mask Targeted Loot",
      "Primary Source: Clear Battle for Brooklyn story/climax encounters and Brooklyn Named bosses.",
      "Targeted Farm: Select Masks Targeted Loot in Heroic Countdown or The Summit."
    ],
    "tags": [
      "the",
      "catalyst",
      "exotic",
      "mask",
      "catalysis",
      "catalyst mask"
    ],
    "sources": [
      "Battle for Brooklyn Bosses & Mask Targeted Loot: Drops from Battle for Brooklyn DLC mission/open-world bosses, Mask Targeted Loot (Countdown / The Summit), and Exotic Caches",
      "Primary Source: Clear Battle for Brooklyn story/climax encounters and Brooklyn Named bosses. Targeted Farm: Select Masks Targeted Loot in Heroic Countdown or The Summit. Cache Backup: Redeem Countdown Requisition Credits for Exotic Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_tinkerer",
    "name": "Tinkerer",
    "category": "exotic",
    "subtype": "Mask",
    "slot": "Mask",
    "rarity": "Exotic",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Weapon Handling",
        "rerollable": false
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "Modular Synergy",
    "description": "Modular Synergy: Allows your primary weapon to borrow the active talent of your equipped secondary weapon.",
    "obtainGuide": "Year 7 Master Climax Mission & Mask Targeted Loot • Blueprint: Black Tusk Retaliation Kill Squads",
    "dropLocations": [
      "Year 7 Master Climax Mission & Mask Targeted Loot"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "tinkerer",
      "exotic",
      "mask",
      "modular",
      "synergy",
      "black",
      "tusk"
    ],
    "sources": [
      "Year 7 Master Climax Mission & Mask Targeted Loot",
      "Blueprint: Black Tusk Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_investor",
    "name": "Investor",
    "category": "exotic",
    "subtype": "Mask",
    "slot": "Mask",
    "rarity": "Exotic",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "stats": [
      {
        "label": "Core",
        "value": "Random / Reconfigurable",
        "rerollable": false
      },
      {
        "label": "Rollable Minors",
        "value": "Critical Hit Chance / Critical Hit Damage / Skill Damage / Armor Regen",
        "rerollable": true
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "Slotted",
    "description": "Slotted: Drops with customizable Core & minor attributes and grants bonus efficiency from slotted cores.",
    "obtainGuide": "Mask Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: True Sons Retaliation Kill Squads",
    "dropLocations": [
      "Mask Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "investor",
      "exotic",
      "mask",
      "slotted",
      "true",
      "sons"
    ],
    "sources": [
      "Mask Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: True Sons Retaliation Kill Squads"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_birdies_quick_fix",
    "name": "Birdie's Quick Fix Pack",
    "category": "exotic",
    "subtype": "Backpack",
    "slot": "Backpack",
    "rarity": "Exotic",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Repair Skills",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Skill Haste",
        "rerollable": false
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "Combat Medic",
    "description": "Combat Medic: Greatly speeds up ally revives, grants Damage Resistance while reviving, and triggers Skill Overcharge.",
    "obtainGuide": "Roosevelt Island Master Climax Mission & Backpack Targeted Loot • Blueprint: Black Tusk Retaliation Kill Squads",
    "dropLocations": [
      "Roosevelt Island Master Climax Mission & Backpack Targeted Loot"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "birdie",
      "quick",
      "fix",
      "pack",
      "exotic",
      "backpack",
      "combat",
      "medic",
      "black",
      "tusk"
    ],
    "sources": [
      "Roosevelt Island Master Climax Mission & Backpack Targeted Loot",
      "Blueprint: Black Tusk Retaliation Kill Squads"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_harrier_pride",
    "name": "Harrier Pride",
    "category": "exotic",
    "subtype": "Backpack",
    "slot": "Backpack",
    "rarity": "Exotic",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Explosive Resistance",
        "rerollable": false
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "Rebalance",
    "description": "Rebalance: Builds Red Weapon Damage stacks on hits/kills and Blue Damage Resistance stacks when hit, swapping at 80 total stacks.",
    "obtainGuide": "Backpack Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Outcasts Retaliation Kill Squads",
    "dropLocations": [
      "Backpack Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "harrier",
      "pride",
      "exotic",
      "backpack",
      "rebalance",
      "outcasts"
    ],
    "sources": [
      "Backpack Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Outcasts Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_sarru",
    "name": "Sarru",
    "category": "exotic",
    "subtype": "Backpack",
    "slot": "Backpack",
    "rarity": "Exotic",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Skill Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Skill Haste",
        "rerollable": false
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "Decoy King",
    "description": "Decoy King: Cycles Moon phases every 5s scaling Amplified Damage from 5% to 25%; Full Moon Overcharges Decoy.",
    "obtainGuide": "Year 7/8 Seasonal Exotic — Backpack Targeted Loot: Select Backpacks Targeted Loot in Heroic Countdown or The Summit, or open Exotic Caches. • Best Farm: Select Backpacks Targeted Loot in Heroic Countdown or The Summit. Cache Backup: Open Exotic Caches from Countdown Requisition or Weekly SHD Projects.",
    "dropLocations": [
      "Year 7/8 Seasonal Exotic — Backpack Targeted Loot",
      "Best Farm: Select Backpacks Targeted Loot in Heroic Countdown or The Summit.",
      "Cache Backup: Open Exotic Caches from Countdown Requisition or Weekly SHD Projects."
    ],
    "tags": [
      "sarru",
      "exotic",
      "backpack",
      "decoy",
      "king",
      "saru",
      "saru backpack"
    ],
    "sources": [
      "Year 7/8 Seasonal Exotic — Backpack Targeted Loot: Select Backpacks Targeted Loot in Heroic Countdown or The Summit, or open Exotic Caches",
      "Best Farm: Select Backpacks Targeted Loot in Heroic Countdown or The Summit. Cache Backup: Open Exotic Caches from Countdown Requisition or Weekly SHD Projects"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_provocator",
    "name": "Provocator",
    "category": "exotic",
    "subtype": "Chest Armor",
    "slot": "Chest Armor",
    "rarity": "Exotic",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Hazard Protection",
        "rerollable": false
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "Challenger",
    "description": "Challenger: Grants close-range Damage Resistance against nearby enemies to reward aggressive frontline play.",
    "obtainGuide": "Chest Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Black Tusk Retaliation Kill Squads",
    "dropLocations": [
      "Chest Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "provocator",
      "exotic",
      "chest",
      "armor",
      "challenger",
      "black",
      "tusk"
    ],
    "sources": [
      "Chest Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Black Tusk Retaliation Kill Squads"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_beacon",
    "name": "Beacon",
    "category": "exotic",
    "subtype": "Chest Armor",
    "slot": "Chest Armor",
    "rarity": "Exotic",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Skill Haste",
        "rerollable": false
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "Bond",
    "description": "Bond: Grants +30% Crit Damage, +15% Skill Efficiency & 2% Armor Regen with allies within 10m (half bonus with own skills).",
    "obtainGuide": "Chest Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Rikers Retaliation Kill Squads",
    "dropLocations": [
      "Chest Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "beacon",
      "exotic",
      "chest",
      "armor",
      "bond",
      "rikers"
    ],
    "sources": [
      "Chest Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Rikers Retaliation Kill Squads"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_iron_will",
    "name": "Iron Will",
    "category": "exotic",
    "subtype": "Chest Armor",
    "slot": "Chest Armor",
    "rarity": "Exotic",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Weapon Handling",
        "rerollable": false
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "Resolved",
    "description": "Resolved: Designed for Marksman Rifles—grants precision handling and treats qualifying body shots as Headshots on cooldown.",
    "obtainGuide": "Year 7/8 Seasonal Exotic — Chest Targeted Loot: Select Chest Armor Targeted Loot in Heroic Countdown or The Summit, or open Exotic Caches. • Best Farm: Select Chest Armor Targeted Loot in Heroic Countdown or The Summit. Cache Backup: Purchase Exotic Caches from the Countdown Requisition Vendor.",
    "dropLocations": [
      "Year 7/8 Seasonal Exotic — Chest Targeted Loot",
      "Best Farm: Select Chest Armor Targeted Loot in Heroic Countdown or The Summit.",
      "Cache Backup: Purchase Exotic Caches from the Countdown Requisition Vendor."
    ],
    "tags": [
      "iron",
      "will",
      "exotic",
      "chest",
      "armor",
      "resolved"
    ],
    "sources": [
      "Year 7/8 Seasonal Exotic — Chest Targeted Loot: Select Chest Armor Targeted Loot in Heroic Countdown or The Summit, or open Exotic Caches",
      "Best Farm: Select Chest Armor Targeted Loot in Heroic Countdown or The Summit. Cache Backup: Purchase Exotic Caches from the Countdown Requisition Vendor"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_exodus",
    "name": "Exodus Gloves",
    "category": "exotic",
    "subtype": "Gloves",
    "slot": "Gloves",
    "rarity": "Exotic",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      }
    ],
    "talentName": "Smoke Screen",
    "description": "Smoke Screen: Breaking your armor drops a smoke screen that conceals you from enemies and repairs a portion of Armor.",
    "obtainGuide": "Gloves Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: True Sons Retaliation Kill Squads",
    "dropLocations": [
      "Gloves Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "exodus",
      "gloves",
      "exotic",
      "smoke",
      "screen",
      "true",
      "sons"
    ],
    "sources": [
      "Gloves Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: True Sons Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_overdogs",
    "name": "Overdogs",
    "category": "exotic",
    "subtype": "Gloves",
    "slot": "Gloves",
    "rarity": "Exotic",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      }
    ],
    "talentName": "Weakest Link",
    "description": "Weakest Link: Amplifies Weapon Damage by 30% when targeting the lowest-ranking enemies in an encounter.",
    "obtainGuide": "Gloves Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Hyenas Retaliation Kill Squads",
    "dropLocations": [
      "Gloves Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "overdogs",
      "exotic",
      "gloves",
      "weakest",
      "link",
      "hyenas"
    ],
    "sources": [
      "Gloves Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Hyenas Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_loaded_for_bear",
    "name": "Loaded for Bear",
    "category": "exotic",
    "subtype": "Gloves",
    "slot": "Gloves",
    "rarity": "Exotic",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Weapon Handling",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      }
    ],
    "talentName": "Afterburn",
    "description": "Afterburn: Weapon hits build up to 20 stacks on targets; reloading consumes stacks for heavy burst Weapon Damage.",
    "obtainGuide": "Washington National Airport Master Climax & Gloves Targeted Loot: Guaranteed first-clear reward from the Washington National Airport Master Climax Mission; subsequently farmable via Gloves Targeted Loot in Countdown / Summit. • Guaranteed Unlock: Complete the Washington National Airport Master Climax Mission. Targeted Farm: Select Gloves Targeted Loot in Heroic Countdown or The Summit, or open Exotic Caches.",
    "dropLocations": [
      "Washington National Airport Master Climax & Gloves Targeted Loot",
      "Guaranteed Unlock: Complete the Washington National Airport Master Climax Mission.",
      "Targeted Farm: Select Gloves Targeted Loot in Heroic Countdown or The Summit, or open Exotic Caches."
    ],
    "tags": [
      "loaded",
      "for",
      "bear",
      "exotic",
      "gloves",
      "afterburn"
    ],
    "sources": [
      "Washington National Airport Master Climax & Gloves Targeted Loot: Guaranteed first-clear reward from the Washington National Airport Master Climax Mission",
      "subsequently farmable via Gloves Targeted Loot in Countdown / Summit",
      "Guaranteed Unlock: Complete the Washington National Airport Master Climax Mission. Targeted Farm: Select Gloves Targeted Loot in Heroic Countdown or The Summit, or open Exotic Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_nimble_holster",
    "name": "Nimble Holster",
    "category": "exotic",
    "subtype": "Holster",
    "slot": "Holster",
    "rarity": "Exotic",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Armor Regeneration",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      }
    ],
    "talentName": "Bob and Weave",
    "description": "Bob and Weave: Cover-to-cover movement repairs 5% Total Armor per meter run and heals damage taken during the move.",
    "obtainGuide": "Holster Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Outcasts Retaliation Kill Squads",
    "dropLocations": [
      "Holster Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "nimble",
      "holster",
      "exotic",
      "bob",
      "and",
      "weave",
      "outcasts"
    ],
    "sources": [
      "Holster Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Outcasts Retaliation Kill Squads"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_blacklisters",
    "name": "Blacklisters",
    "category": "exotic",
    "subtype": "Kneepads",
    "slot": "Kneepads",
    "rarity": "Exotic",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Chance",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Critical Hit Damage",
        "rerollable": false
      }
    ],
    "talentName": "Ostracism",
    "description": "Ostracism: Marks a priority target; gain Amplified Damage against all other enemies while the marked foe deals more to you.",
    "obtainGuide": "Kneepads Targeted Loot (Countdown / Summit) & Exotic Caches • Blueprint: Black Tusk Retaliation Kill Squads",
    "dropLocations": [
      "Kneepads Targeted Loot (Countdown / Summit) & Exotic Caches"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "blacklisters",
      "exotic",
      "kneepads",
      "ostracism",
      "black",
      "tusk"
    ],
    "sources": [
      "Kneepads Targeted Loot (Countdown / Summit)",
      "Exotic Caches",
      "Blueprint: Black Tusk Retaliation Kill Squads"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_forward_observer",
    "name": "Forward Observer",
    "category": "exotic",
    "subtype": "Mask",
    "slot": "Mask",
    "rarity": "Exotic",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Skill Haste",
        "rerollable": false
      },
      {
        "label": "Fixed",
        "value": "Status Effects",
        "rerollable": false
      },
      {
        "label": "Attribute",
        "value": "Gear Mod Slot",
        "rerollable": true
      }
    ],
    "talentName": "Strike Order",
    "description": "Strike Order: Aiming down sights pulses and marks targets for amplified damage; eliminating marked targets repairs Armor for participating allies.",
    "obtainGuide": "Year 8 Season 4 Spearfall Climax Mission, Mask Targeted Loot & Exotic Caches",
    "dropLocations": [
      "Year 8 Season 4 Spearfall Climax Mission",
      "Mask Targeted Loot",
      "Exotic Caches"
    ],
    "tags": [
      "forward",
      "observer",
      "exotic",
      "mask",
      "strike",
      "order"
    ],
    "sources": [
      "Year 8 Season 4 Spearfall Climax Mission, Mask Targeted Loot",
      "Exotic Caches"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_contractors",
    "name": "Contractor's Gloves",
    "category": "named_gear",
    "subtype": "Gloves (Petrov Defense Group)",
    "slot": "Gloves",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Fixed",
        "value": "Damage to Armor",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "Fixed Damage to Armor minor attribute (multiplicative against armored Elites & Bosses).",
    "obtainGuide": "Petrov / Gloves Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Petrov / Gloves Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "contractor",
      "gloves",
      "named",
      "armor",
      "petrov",
      "defense",
      "group"
    ],
    "sources": [
      "Petrov / Gloves Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_foxs_prayer",
    "name": "Fox's Prayer",
    "category": "named_gear",
    "subtype": "Kneepads (Overlord Armaments)",
    "slot": "Kneepads",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Fixed",
        "value": "Damage to Targets Out of Cover",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage / Armor Regen",
        "rerollable": true
      }
    ],
    "description": "Fixed Damage to Targets Out of Cover minor attribute (best-in-slot DPS multiplier).",
    "obtainGuide": "Overlord / Kneepads Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Overlord / Kneepads Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "fox",
      "prayer",
      "named",
      "armor",
      "kneepads",
      "overlord",
      "armaments"
    ],
    "sources": [
      "Overlord / Kneepads Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_chainkiller",
    "name": "Chainkiller",
    "category": "named_gear",
    "subtype": "Chest (Walker, Harris & Co.)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Headshot Damage / Weapon Handling / Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Headhunter",
    "description": "Perfect Headhunter: Headshot kills store massive bonus damage onto your next shot.",
    "obtainGuide": "Walker Harris / Chest Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Walker Harris / Chest Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "chainkiller",
      "named",
      "armor",
      "chest",
      "walker",
      "harris",
      "co",
      "perfect",
      "headhunter"
    ],
    "sources": [
      "Walker Harris / Chest Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_the_gift",
    "name": "The Gift",
    "category": "named_gear",
    "subtype": "Backpack (Providence Defense)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Vigilance",
    "description": "Perfect Vigilance: Amplifies Total Weapon Damage with reduced downtime after taking damage.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "the",
      "gift",
      "named",
      "armor",
      "backpack",
      "providence",
      "defense",
      "perfect",
      "vigilance"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_picaros",
    "name": "Picaro's Holster",
    "category": "named_gear",
    "subtype": "Holster (Brazos de Arcabuz)",
    "slot": "Holster",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Fixed",
        "value": "Weapon Damage",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Skill Damage / Skill Haste",
        "rerollable": true
      }
    ],
    "talentName": "Fixed Hybrid Roll",
    "description": "Fixed Hybrid Roll: Grants a Weapon Damage attribute alongside an Armor Core (+1 Skill Tier w/ 2pc Brazos).",
    "obtainGuide": "Brazos / Holster Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Brazos / Holster Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "picaro",
      "holster",
      "named",
      "armor",
      "brazos",
      "de",
      "arcabuz",
      "fixed",
      "hybrid",
      "roll"
    ],
    "sources": [
      "Brazos / Holster Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_chill_out",
    "name": "Chill Out",
    "category": "named_gear",
    "subtype": "Mask (Gila Guard)",
    "slot": "Mask",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Damage / Hazard Protection / Armor Regeneration",
        "rerollable": true
      },
      {
        "label": "Special",
        "value": "2x Gear Mod Slots"
      }
    ],
    "talentName": "Double Gear Mod Slots",
    "description": "Double Gear Mod Slots: Allows slotting two Protection from Elites or Crit Damage mods.",
    "obtainGuide": "Winter Holiday Event / Loot Goblin: Drops from The Hoarder (Loot Goblin) in Washington D.C. during Winter/Holiday events and from Seasonal / Stretch Event Caches. • Fast travel to DCD Headquarters, Jefferson Trade Center, or DZ South Main Entrance during active Winter/Holiday events to spawn the Loot Goblin. Break his backpack or eliminate him for guaranteed Holiday Named drops (Chill Out, Oh Carol, Festive Delivery, The Sleigher). Also available from Seasonal Stretch / Event Caches when the Holiday pool returns. Only Mask in the game with 2 Gear Mod slots — top tier for Protection from Elites builds.",
    "dropLocations": [
      "Winter Holiday Event / Loot Goblin",
      "Fast travel to DCD Headquarters, Jefferson Trade Center, or DZ South Main Entrance during active Winter/Holiday events to spawn the Loot Goblin.",
      "Break his backpack or eliminate him for guaranteed Holiday Named drops (Chill Out, Oh Carol, Festive Delivery, The Sleigher)."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "chill",
      "out",
      "named",
      "armor",
      "mask",
      "gila",
      "guard",
      "double",
      "gear",
      "mod",
      "slots",
      "chillout",
      "chillout mask",
      "chill out mask"
    ],
    "sources": [
      "Winter Holiday Event / Loot Goblin: Drops from The Hoarder (Loot Goblin) in Washington D.C. during Winter/Holiday events and from Seasonal / Stretch Event Caches",
      "Fast travel to DCD Headquarters, Jefferson Trade Center, or DZ South Main Entrance during active Winter/Holiday events to spawn the Loot Goblin. Break his backpack or eliminate him for guaranteed Holiday Named drops (Chill Out, Oh Carol, Festive Delivery, The Sleigher). Also available from Seasonal Stretch / Event Caches when the Holiday pool returns. Only Mask in the game with 2 Gear Mod slots — top tier for Protection from Elites builds"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_matador",
    "name": "Matador",
    "category": "named_gear",
    "subtype": "Backpack (Walker, Harris & Co.)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Hazard Protection",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Adrenaline Rush",
    "description": "Perfect Adrenaline Rush: Being within 10m of enemies grants stacking Bonus Armor on a short cooldown.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "matador",
      "named",
      "armor",
      "backpack",
      "walker",
      "harris",
      "co",
      "perfect",
      "adrenaline",
      "rush"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_the_sacrifice",
    "name": "The Sacrifice",
    "category": "named_gear",
    "subtype": "Chest (Providence Defense)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Glass Cannon",
    "description": "Perfect Glass Cannon: Amplifies all Weapon & Skill Damage dealt while increasing incoming damage taken.",
    "obtainGuide": "Providence / Chest Targeted Loot (Countdown / Summit) & Named Caches",
    "dropLocations": [
      "Providence / Chest Targeted Loot (Countdown / Summit)",
      "Named Caches"
    ],
    "tags": [
      "the",
      "sacrifice",
      "named",
      "armor",
      "chest",
      "providence",
      "defense",
      "perfect",
      "glass",
      "cannon"
    ],
    "sources": [
      "Providence / Chest Targeted Loot (Countdown / Summit)",
      "Named Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_closer",
    "name": "Closer",
    "category": "named_gear",
    "subtype": "Chest (Uzina Getica)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue) — rollable to Red",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Hazard Protection",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Spotter",
    "description": "Perfect Spotter: Amplifies Weapon & Skill Damage against Pulsed enemies.",
    "obtainGuide": "Uzina Getica / Chest Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Uzina Getica / Chest Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "closer",
      "named",
      "armor",
      "chest",
      "uzina",
      "getica",
      "perfect",
      "spotter"
    ],
    "sources": [
      "Uzina Getica / Chest Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_the_setup",
    "name": "The Setup",
    "category": "named_gear",
    "subtype": "Backpack (Uzina Getica)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Repair Skills / Skill Haste / Hazard Protection / Crit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Opportunistic",
    "description": "Perfect Opportunistic: Shotgun & MMR hits amplify all incoming damage from allies onto marked targets.",
    "obtainGuide": "Uzina Getica / Backpack Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Uzina Getica / Backpack Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "the",
      "setup",
      "named",
      "armor",
      "backpack",
      "uzina",
      "getica",
      "perfect",
      "opportunistic"
    ],
    "sources": [
      "Uzina Getica / Backpack Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_liquid_engineer",
    "name": "Liquid Engineer",
    "category": "named_gear",
    "subtype": "Backpack (Belstone Armory)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Armor Regeneration",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Bloodsucker",
    "description": "Perfect Bloodsucker: Killing an enemy grants stacking Bonus Armor and refreshes duration.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "liquid",
      "engineer",
      "named",
      "armor",
      "backpack",
      "belstone",
      "armory",
      "perfect",
      "bloodsucker"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_pointman",
    "name": "Pointman",
    "category": "named_gear",
    "subtype": "Chest (Gila Guard)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Hazard Protection / Armor Regeneration / Explosive Resistance",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Vanguard",
    "description": "Perfect Vanguard: Deploying a Shield grants massive Bonus Armor to all teammates based on your Armor.",
    "obtainGuide": "Gila Guard / Chest Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Gila Guard / Chest Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "pointman",
      "named",
      "armor",
      "chest",
      "gila",
      "guard",
      "perfect",
      "vanguard"
    ],
    "sources": [
      "Gila Guard / Chest Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_force_multiplier",
    "name": "Force Multiplier",
    "category": "named_gear",
    "subtype": "Backpack (Hana-U Corporation)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Skill Damage / Skill Haste / Status Effects",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Combined Arms",
    "description": "Perfect Combined Arms: Shooting an enemy massively boosts Skill Damage for 3s.",
    "obtainGuide": "Hana-U / Backpack Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Hana-U / Backpack Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "force",
      "multiplier",
      "named",
      "armor",
      "backpack",
      "hana",
      "corporation",
      "perfect",
      "combined",
      "arms"
    ],
    "sources": [
      "Hana-U / Backpack Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_anarchists_cookbook",
    "name": "Anarchist's Cookbook",
    "category": "named_gear",
    "subtype": "Backpack (Golan Gear Ltd.)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Status Effects / Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Wicked",
    "description": "Perfectly Wicked: Applying a status effect boosts Total Weapon Damage for 27s.",
    "obtainGuide": "Golan Gear / Backpack Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Golan Gear / Backpack Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "anarchist",
      "cookbook",
      "named",
      "armor",
      "backpack",
      "golan",
      "gear",
      "ltd",
      "perfectly",
      "wicked"
    ],
    "sources": [
      "Golan Gear / Backpack Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_firm_handshake",
    "name": "Firm Handshake",
    "category": "named_gear",
    "subtype": "Gloves (Sokolov Concern)",
    "slot": "Gloves",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Fixed",
        "value": "Elevated Status Effects",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Hazard Protection",
        "rerollable": true
      }
    ],
    "description": "Elevated Status Effects attribute paired with SMG Damage brand bonus.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "firm",
      "handshake",
      "named",
      "armor",
      "gloves",
      "sokolov",
      "concern"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_deathgrips",
    "name": "Deathgrips",
    "category": "named_gear",
    "subtype": "Gloves (5.11 Tactical)",
    "slot": "Gloves",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Fixed",
        "value": "Armor on Kill",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Hazard Protection",
        "rerollable": true
      }
    ],
    "description": "Fixed Armor on Kill minor attribute for strong solo sustain.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "deathgrips",
      "named",
      "armor",
      "gloves",
      "11",
      "tactical"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_hollow_man",
    "name": "The Hollow Man",
    "category": "named_gear",
    "subtype": "Mask (Yaahl Gear)",
    "slot": "Mask",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Fixed",
        "value": "Health Damage",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Hazard Protection",
        "rerollable": true
      }
    ],
    "description": "Fixed Health Damage minor attribute (multiplicative against Warhounds, Heavies & Chungas).",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "the",
      "hollow",
      "man",
      "named",
      "armor",
      "mask",
      "yaahl",
      "gear"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_punch_drunk",
    "name": "Punch Drunk",
    "category": "named_gear",
    "subtype": "Mask (Douglas & Harding)",
    "slot": "Mask",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Fixed",
        "value": "Elevated Headshot Damage",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Weapon Handling / Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "description": "Fixed Elevated Headshot Damage minor attribute — staple for Headhunter & Regulus builds.",
    "obtainGuide": "Douglas & Harding / Mask Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Douglas & Harding / Mask Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "punch",
      "drunk",
      "named",
      "armor",
      "mask",
      "douglas",
      "harding"
    ],
    "sources": [
      "Douglas & Harding / Mask Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_zero_fs",
    "name": "Zero F's",
    "category": "named_gear",
    "subtype": "Chest (Badger Tuff)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Hazard Protection",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Unbreakable",
    "description": "Perfectly Unbreakable: Breaking armor instantly restores nearly your full Armor bar on a shorter cooldown.",
    "obtainGuide": "Badger Tuff / Chest Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Badger Tuff / Chest Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "zero",
      "named",
      "armor",
      "chest",
      "badger",
      "tuff",
      "perfectly",
      "unbreakable"
    ],
    "sources": [
      "Badger Tuff / Chest Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_caesars_guard",
    "name": "Caesar's Guard",
    "category": "named_gear",
    "subtype": "Chest (Empress International)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Skill Damage / Skill Haste / Status Effects",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Skilled",
    "description": "Perfectly Skilled: Skill kills have a high chance to instantly reset all active skill cooldowns.",
    "obtainGuide": "Empress / Chest Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Empress / Chest Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "caesar",
      "guard",
      "named",
      "armor",
      "chest",
      "empress",
      "international",
      "perfectly",
      "skilled"
    ],
    "sources": [
      "Empress / Chest Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_battery_pack",
    "name": "Battery Pack",
    "category": "named_gear",
    "subtype": "Backpack (Empress International)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Skill Damage / Skill Haste / Skill Duration",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Calculated",
    "description": "Perfectly Calculated: Kills from cover dramatically shorten skill cooldowns.",
    "obtainGuide": "Empress / Backpack Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Empress / Backpack Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "battery",
      "pack",
      "named",
      "armor",
      "backpack",
      "empress",
      "international",
      "perfectly",
      "calculated"
    ],
    "sources": [
      "Empress / Backpack Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_the_courier",
    "name": "The Courier",
    "category": "named_gear",
    "subtype": "Backpack (Habsburg Guard)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Status Effects / Skill Haste / Hazard Protection",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Creeping Death",
    "description": "Perfect Creeping Death: Status effects spread cleanly to nearby enemies within a wider radius.",
    "obtainGuide": "Habsburg Guard / Backpack Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Habsburg Guard / Backpack Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "the",
      "courier",
      "named",
      "armor",
      "backpack",
      "habsburg",
      "guard",
      "perfect",
      "creeping",
      "death"
    ],
    "sources": [
      "Habsburg Guard / Backpack Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_doorkickers_knock",
    "name": "Door-Kicker's Knock",
    "category": "named_gear",
    "subtype": "Chest (Grupo Sombra S.A.)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Skill Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Spark",
    "description": "Perfect Spark: Damaging an enemy with a skill boosts Total Weapon Damage.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "door",
      "kicker",
      "knock",
      "named",
      "armor",
      "chest",
      "grupo",
      "sombra",
      "perfect",
      "spark"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_claws_out",
    "name": "Claws Out",
    "category": "named_gear",
    "subtype": "Holster (Wyvern Wear)",
    "slot": "Holster",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype Ceiling (+22.5% Wpn Dmg / +255k Armor)",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Fixed",
        "value": "Melee Damage & Pistol Damage",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Skill Damage / Skill Haste / Status Effects",
        "rerollable": true
      }
    ],
    "description": "Fixed Melee Damage & Pistol Damage attributes on a Skill Tier holster.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "claws",
      "out",
      "named",
      "armor",
      "holster",
      "wyvern",
      "wear"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_gs_striker",
    "name": "Striker's Battlegear",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "Striker's Gamble: Consecutive hits build stacks of Amplified Weapon Damage (up to 100/200 w/ Chest).",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "striker",
      "battlegear",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: weapon damage (red)",
      "rollable minor: critical hit chance / critical hit damage / headshot damage / weapon handling"
    ],
    "sources": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_gs_heartbreaker",
    "name": "Heartbreaker",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue) or Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage / Hazard Protection",
        "rerollable": true
      }
    ],
    "description": "Heartstopper: Hits on Pulsed enemies grant Bonus Armor and Amplified Weapon Damage.",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "heartbreaker",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: armor (blue) or weapon damage (red)",
      "rollable minor: critical hit chance / critical hit damage / headshot damage / hazard protection"
    ],
    "sources": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_gs_hunters_fury",
    "name": "Hunter's Fury",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red) or Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage / Armor on Kill",
        "rerollable": true
      }
    ],
    "description": "Apex Predator: Amplified damage within 15m and AoE Disorient + Armor on Kill.",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "hunter",
      "fury",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: weapon damage (red) or armor (blue)",
      "rollable minor: critical hit chance / critical hit damage / headshot damage / armor on kill"
    ],
    "sources": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_gs_negotiator",
    "name": "Negotiator's Dilemma",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "Hostile Negotiations: Crits mark multiple enemies and transfer Crit Damage across all marked targets.",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "negotiator",
      "dilemma",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: weapon damage (red)",
      "rollable minor: critical hit chance / critical hit damage / weapon handling"
    ],
    "sources": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_gs_virtuoso",
    "name": "Virtuoso",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling / Headshot Damage",
        "rerollable": true
      }
    ],
    "description": "Symphony: Kills inside and beyond 30m build Tempo stacks boosting Weapon, Crit & Handling buffs.",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "virtuoso",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: weapon damage (red)",
      "rollable minor: critical hit chance / critical hit damage / weapon handling / headshot damage"
    ],
    "sources": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_gs_refactor",
    "name": "Refactor",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Skill Damage / Skill Haste / Skill Duration / Armor Regeneration",
        "rerollable": true
      }
    ],
    "description": "Return to Sender: Skill Damage continuously repairs your armor and grants allies Bonus Armor.",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "refactor",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: skill tier (yellow)",
      "rollable minor: skill damage / skill haste / skill duration / armor regeneration"
    ],
    "sources": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_gs_hotshot",
    "name": "Hotshot",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Headshot Damage / Weapon Handling / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "description": "Headache: Consecutive headshots grant Headshot Damage, Bonus Armor & instant magazine refill.",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "hotshot",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: weapon damage (red)",
      "rollable minor: headshot damage / weapon handling / critical hit damage"
    ],
    "sources": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_gs_foundry",
    "name": "Foundry Bulwark",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Hazard Protection / Armor Regeneration / Explosive Resistance / Headshot Damage",
        "rerollable": true
      }
    ],
    "description": "Makeshift Repairs: Taking shield or armor damage repairs a portion of damage taken over time.",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, Summit & Iron Horse Chest/BP) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Gear Set Targeted Loot (Countdown, Summit & Iron Horse Chest/BP)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "foundry",
      "bulwark",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: armor (blue)",
      "rollable minor: hazard protection / armor regeneration / explosive resistance / headshot damage"
    ],
    "sources": [
      "Gear Set Targeted Loot (Countdown, Summit & Iron Horse Chest/BP)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_gs_eclipse",
    "name": "Eclipse Protocol",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Status Effects / Skill Haste / Hazard Protection",
        "rerollable": true
      }
    ],
    "description": "Indirect Transmission: Killing a status-affected enemy spreads all active statuses across nearby foes.",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "eclipse",
      "protocol",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: skill tier (yellow)",
      "rollable minor: status effects / skill haste / hazard protection"
    ],
    "sources": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_gs_future_initiative",
    "name": "Future Initiative",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Repair Skills / Skill Haste / Skill Duration",
        "rerollable": true
      }
    ],
    "description": "Ground Control: Allies at full armor gain Total Weapon & Skill Damage plus shared proximity healing.",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, Summit & Iron Horse Chest/BP) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Gear Set Targeted Loot (Countdown, Summit & Iron Horse Chest/BP)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "future",
      "initiative",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: skill tier (yellow)",
      "rollable minor: repair skills / skill haste / skill duration"
    ],
    "sources": [
      "Gear Set Targeted Loot (Countdown, Summit & Iron Horse Chest/BP)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_gs_ongoing",
    "name": "Ongoing Directive",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Status Effects / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "Rules of Engagement: Killing status-affected foes refills Hollow-Point Bleed magazines for the squad.",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "ongoing",
      "directive",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: weapon damage (red)",
      "rollable minor: critical hit chance / critical hit damage / status effects / weapon handling"
    ],
    "sources": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_gs_tipping_scales",
    "name": "Tipping Scales",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "Throttle Control: Sustained LMG fire ramps Critical Hit Damage and Weapon Handling continuously.",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "tipping",
      "scales",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: weapon damage (red)",
      "rollable minor: critical hit chance / critical hit damage / weapon handling"
    ],
    "sources": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_gs_umbra",
    "name": "Umbra Initiative",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red) or Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Hazard Protection",
        "rerollable": true
      }
    ],
    "description": "From the Shadows: Gain Crit Damage & Rate of Fire out of cover, then regenerate armor inside cover.",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, The Summit & Dark Zone — Always Available) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "umbra",
      "initiative",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: weapon damage (red) or armor (blue)",
      "rollable minor: critical hit chance / critical hit damage / hazard protection"
    ],
    "sources": [
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_gs_apex",
    "name": "Apex Protocol",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "Apex Escalation: Weakpoint breaks and elite kills surge Amplified Damage and Critical Chance.",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, The Summit & Escalation Vendor) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Gear Set Targeted Loot (Countdown, The Summit & Escalation Vendor)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "apex",
      "protocol",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: weapon damage (red)",
      "rollable minor: critical hit chance / critical hit damage / headshot damage / weapon handling"
    ],
    "sources": [
      "Gear Set Targeted Loot (Countdown, The Summit & Escalation Vendor)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_gs_aegis",
    "name": "Aegis",
    "category": "gear_set",
    "subtype": "4-Piece Gear Set",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Hazard Protection / Armor Regeneration / Explosive Resistance / Crit Chance",
        "rerollable": true
      }
    ],
    "description": "Stoic: Grants stacking flat Damage Resistance for every enemy targeting you.",
    "obtainGuide": "Countdown / The Summit Gear Set Targeted Loot",
    "dropLocations": [
      "Countdown",
      "The Summit Gear Set Targeted Loot"
    ],
    "tags": [
      "aegis",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: armor (blue)",
      "rollable minor: hazard protection / armor regeneration / explosive resistance / crit chance"
    ],
    "sources": [
      "Countdown / The Summit Gear Set Targeted Loot"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_gs_cavalier",
    "name": "Cavalier",
    "category": "gear_set",
    "subtype": "4-Piece Gear Set",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Hazard Protection / Armor Regeneration / Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "description": "Charging: Builds full Hazard Protection and shares incoming Damage Reduction with teammates.",
    "obtainGuide": "Countdown / The Summit Gear Set Targeted Loot",
    "dropLocations": [
      "Countdown",
      "The Summit Gear Set Targeted Loot"
    ],
    "tags": [
      "cavalier",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: armor (blue)",
      "rollable minor: hazard protection / armor regeneration / critical hit chance / critical hit damage"
    ],
    "sources": [
      "Countdown / The Summit Gear Set Targeted Loot"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_gs_measured_assembly",
    "name": "Measured Assembly",
    "category": "gear_set",
    "subtype": "4-Piece Gear Set",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Skill Haste / Skill Damage / Explosive Resistance / Repair Skills",
        "rerollable": true
      }
    ],
    "description": "Smart Assembly: Hive & Smart Cover intercept enemy mortars, drones & projectiles.",
    "obtainGuide": "Countdown / The Summit Gear Set Targeted Loot",
    "dropLocations": [
      "Countdown",
      "The Summit Gear Set Targeted Loot"
    ],
    "tags": [
      "measured",
      "assembly",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: skill tier (yellow)",
      "rollable minor: skill haste / skill damage / explosive resistance / repair skills"
    ],
    "sources": [
      "Countdown / The Summit Gear Set Targeted Loot"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_gs_core_strength",
    "name": "Core Strength",
    "category": "gear_set",
    "subtype": "4-Piece Gear Set",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Mixed (Red / Blue / Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Skill Damage / Armor Regen",
        "rerollable": true
      }
    ],
    "description": "Balanced Doctrine: Scales Weapon Damage, Armor, and Skill Efficiency from mixed core attributes.",
    "obtainGuide": "Countdown / The Summit Gear Set Targeted Loot",
    "dropLocations": [
      "Countdown",
      "The Summit Gear Set Targeted Loot"
    ],
    "tags": [
      "core",
      "strength",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: mixed (red / blue / yellow)",
      "rollable minor: critical hit chance / critical hit damage / skill damage / armor regen"
    ],
    "sources": [
      "Countdown / The Summit Gear Set Targeted Loot"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_gs_breaking_point",
    "name": "Breaking Point",
    "category": "gear_set",
    "subtype": "4-Piece Gear Set",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling / Headshot Damage",
        "rerollable": true
      }
    ],
    "description": "On Point: Rifle & MMR hits build stacks; reloading unleashes massive Weapon Damage & Handling.",
    "obtainGuide": "Countdown / The Summit Gear Set Targeted Loot",
    "dropLocations": [
      "Countdown",
      "The Summit Gear Set Targeted Loot"
    ],
    "tags": [
      "breaking",
      "point",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: weapon damage (red)",
      "rollable minor: critical hit chance / critical hit damage / weapon handling / headshot damage"
    ],
    "sources": [
      "Countdown / The Summit Gear Set Targeted Loot"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_gs_aces",
    "name": "Aces & Eights",
    "category": "gear_set",
    "subtype": "4-Piece Gear Set",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Headshot Damage / Weapon Handling / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "description": "Dead Man's Hand: Flips poker hands on marksman hits to amplify subsequent sniper shots.",
    "obtainGuide": "Countdown / The Summit Gear Set Targeted Loot & Operation Dark Hours",
    "dropLocations": [
      "Countdown",
      "The Summit Gear Set Targeted Loot",
      "Operation Dark Hours"
    ],
    "tags": [
      "aces",
      "eights",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: weapon damage (red)",
      "rollable minor: headshot damage / weapon handling / critical hit damage"
    ],
    "sources": [
      "Countdown / The Summit Gear Set Targeted Loot",
      "Operation Dark Hours"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_gs_tip_spear",
    "name": "Tip of the Spear",
    "category": "gear_set",
    "subtype": "4-Piece Gear Set",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Headshot Damage / Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "Aggressive Recon: Dealing Signature Weapon damage grants bonus Weapon Damage & regenerates Spec ammo.",
    "obtainGuide": "Countdown / The Summit Gear Set Targeted Loot",
    "dropLocations": [
      "Countdown",
      "The Summit Gear Set Targeted Loot"
    ],
    "tags": [
      "tip",
      "of",
      "the",
      "spear",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: weapon damage (red)",
      "rollable minor: headshot damage / critical hit chance / critical hit damage / weapon handling"
    ],
    "sources": [
      "Countdown / The Summit Gear Set Targeted Loot"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_gs_ortiz_exuro",
    "name": "Ortiz: Exuro",
    "category": "gear_set",
    "subtype": "4-Piece Gear Set",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Status Effects / Skill Damage / Skill Haste",
        "rerollable": true
      }
    ],
    "description": "Ortiz Incinerator Prototype: Upgrades Flame Turret to 360-degree sweep with amplified Burn damage.",
    "obtainGuide": "Countdown / The Summit Gear Set Targeted Loot",
    "dropLocations": [
      "Countdown",
      "The Summit Gear Set Targeted Loot"
    ],
    "tags": [
      "ortiz",
      "exuro",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: skill tier (yellow)",
      "rollable minor: status effects / skill damage / skill haste"
    ],
    "sources": [
      "Countdown / The Summit Gear Set Targeted Loot"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_gs_system_corruption",
    "name": "System Corruption",
    "category": "gear_set",
    "subtype": "4-Piece Gear Set",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue) or Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Hazard Protection",
        "rerollable": true
      }
    ],
    "description": "Hackstep Protocol: Replaces Armor Kit with instant Bonus Armor, Pulse immunity & Weapon Damage.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "system",
      "corruption",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: armor (blue) or weapon damage (red)",
      "rollable minor: critical hit chance / critical hit damage / hazard protection"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_gs_ember_engine",
    "name": "Ember Engine",
    "category": "gear_set",
    "subtype": "4-Piece Gear Set",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow) or Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Status Effects / Skill Damage / Critical Hit Chance",
        "rerollable": true
      }
    ],
    "description": "Thermal Surge: Igniting enemies builds thermal charges that detonate for AoE fire damage.",
    "obtainGuide": "Countdown / The Summit Gear Set Targeted Loot",
    "dropLocations": [
      "Countdown",
      "The Summit Gear Set Targeted Loot"
    ],
    "tags": [
      "ember",
      "engine",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: skill tier (yellow) or weapon damage (red)",
      "rollable minor: status effects / skill damage / critical hit chance"
    ],
    "sources": [
      "Countdown / The Summit Gear Set Targeted Loot"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_gs_true_patriot",
    "name": "True Patriot",
    "category": "gear_set",
    "subtype": "4-Piece Gear Set",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Hazard Protection / Armor Regeneration",
        "rerollable": true
      }
    ],
    "description": "Red, White, and Blue: Cycles enemy debuffs reducing enemy damage, healing allies & triggering AoE blasts.",
    "obtainGuide": "Countdown / The Summit Gear Set Targeted Loot",
    "dropLocations": [
      "Countdown",
      "The Summit Gear Set Targeted Loot"
    ],
    "tags": [
      "true",
      "patriot",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: armor (blue)",
      "rollable minor: critical hit chance / hazard protection / armor regeneration"
    ],
    "sources": [
      "Countdown / The Summit Gear Set Targeted Loot"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_gs_concentrated",
    "name": "Concentrated Company",
    "category": "gear_set",
    "subtype": "4-Piece Gear Set",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "Tunnel Vision: Sustained hits on one target ramp Crit & Headshot bursts.",
    "obtainGuide": "Countdown / The Summit Gear Set Targeted Loot",
    "dropLocations": [
      "Countdown",
      "The Summit Gear Set Targeted Loot"
    ],
    "tags": [
      "concentrated",
      "company",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: weapon damage (red)",
      "rollable minor: critical hit chance / critical hit damage / headshot damage / weapon handling"
    ],
    "sources": [
      "Countdown / The Summit Gear Set Targeted Loot"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_gs_rigger",
    "name": "Rigger",
    "category": "gear_set",
    "subtype": "4-Piece Gear Set",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Skill Damage / Skill Haste / Skill Duration",
        "rerollable": true
      }
    ],
    "description": "Tend and Befriend: Canceling a deployed skill instantly resets its cooldown to zero.",
    "obtainGuide": "Countdown / The Summit Gear Set Targeted Loot",
    "dropLocations": [
      "Countdown",
      "The Summit Gear Set Targeted Loot"
    ],
    "tags": [
      "rigger",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: skill tier (yellow)",
      "rollable minor: skill damage / skill haste / skill duration"
    ],
    "sources": [
      "Countdown / The Summit Gear Set Targeted Loot"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_gs_hard_wired",
    "name": "Hard Wired",
    "category": "gear_set",
    "subtype": "4-Piece Gear Set",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Skill Damage / Status Effects / Skill Haste",
        "rerollable": true
      }
    ],
    "description": "Feedback Loop: Deploying or canceling one skill resets the other skill on a short cooldown.",
    "obtainGuide": "Countdown / The Summit Gear Set Targeted Loot",
    "dropLocations": [
      "Countdown",
      "The Summit Gear Set Targeted Loot"
    ],
    "tags": [
      "hard",
      "wired",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: skill tier (yellow)",
      "rollable minor: skill damage / status effects / skill haste"
    ],
    "sources": [
      "Countdown / The Summit Gear Set Targeted Loot"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_gs_field_general",
    "name": "Field General",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue) or Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Skill Haste / Repair Skills / Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "Helping Hand: Marks the last enemy damaged by each ally for Amplified Damage; assisting marked kills grants allies Skill Efficiency, Bonus Armor & Damage to Targets Out of Cover.",
    "obtainGuide": "Year 8 Season 4 Spearfall Track & Gear Set Targeted Loot (Countdown / The Summit) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Year 8 Season 4 Spearfall Track & Gear Set Targeted Loot (Countdown / The Summit)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "field",
      "general",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: armor (blue) or skill tier (yellow)",
      "rollable minor: skill haste / repair skills / critical hit chance / critical hit damage / weapon handling"
    ],
    "sources": [
      "Year 8 Season 4 Spearfall Track & Gear Set Targeted Loot (Countdown / The Summit)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_gs_ortiz_reficere",
    "name": "Ortiz: Reficere",
    "category": "gear_set",
    "subtype": "Gear Set (Prototype & Standard)",
    "slot": "Gear Set",
    "rarity": "Gear Set",
    "maxLv40Roll": "4-Piece Gear Set • Standard Lv.40 Core + 1 Minor Attribute",
    "classifiedMaxRoll": "Classified / Prototype 1.5× Roll Ceiling + Protolab 4th Attribute",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minor",
        "value": "Repair Skills / Hazard Protection / Skill Haste / Armor Regeneration",
        "rerollable": true
      }
    ],
    "description": "Reficere Protocol: Skill repairs build stacking Hazard Protection and lingering armor restoration across teammates.",
    "obtainGuide": "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available) • Prototype: Escalation Daily Missions (Prototype Gear Rotation)",
    "dropLocations": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "tags": [
      "ortiz",
      "reficere",
      "gear",
      "set",
      "prototype",
      "classified",
      "core: skill tier (yellow)",
      "rollable minor: repair skills / hazard protection / skill haste / armor regeneration"
    ],
    "sources": [
      "Gear Set Targeted Loot (Countdown, The Summit & D.C./NY Map — Always Available)",
      "Prototype: Escalation Daily Missions (Prototype Gear Rotation)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_bs_ceska",
    "name": "Ceska Vyroba s.r.o.",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Critical Hit Chance, 2pc Hazard Protection, 3pc Health — staple red Crit piece.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage / Hazard Protection / Skill Haste",
        "rerollable": true
      }
    ],
    "description": "1pc Critical Hit Chance, 2pc Hazard Protection, 3pc Health — staple red Crit piece.",
    "obtainGuide": "Ceska Targeted Loot (Countdown / Summit / D.C. Map)",
    "dropLocations": [
      "Ceska Targeted Loot (Countdown / Summit / D.C. Map)"
    ],
    "tags": [
      "ceska",
      "vyroba",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): critical hit chance / critical hit damage / headshot damage / hazard protection / skill haste"
    ],
    "sources": [
      "Ceska Targeted Loot (Countdown / Summit / D.C. Map)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_grupo",
    "name": "Grupo Sombra S.A.",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Critical Hit Damage, 2pc Explosive Damage, 3pc Headshot Damage.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "1pc Critical Hit Damage, 2pc Explosive Damage, 3pc Headshot Damage.",
    "obtainGuide": "Grupo Sombra Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Grupo Sombra Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "grupo",
      "sombra",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): critical hit chance / critical hit damage / headshot damage / weapon handling"
    ],
    "sources": [
      "Grupo Sombra Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_providence",
    "name": "Providence Defense",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Headshot Damage, 2pc Critical Hit Chance, 3pc Critical Hit Damage.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Headshot Damage / Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "1pc Headshot Damage, 2pc Critical Hit Chance, 3pc Critical Hit Damage.",
    "obtainGuide": "Providence Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Providence Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "providence",
      "defense",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): headshot damage / critical hit chance / critical hit damage / weapon handling"
    ],
    "sources": [
      "Providence Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_sokolov",
    "name": "Sokolov Concern",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc SMG Damage, 2pc Critical Hit Damage, 3pc Critical Hit Chance.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Hazard Protection / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "1pc SMG Damage, 2pc Critical Hit Damage, 3pc Critical Hit Chance.",
    "obtainGuide": "Sokolov Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Sokolov Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "sokolov",
      "concern",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): critical hit chance / critical hit damage / hazard protection / weapon handling"
    ],
    "sources": [
      "Sokolov Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_petrov",
    "name": "Petrov Defense Group",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc LMG Damage, 2pc Weapon Handling, 3pc Ammo Capacity.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling / Damage to Armor (Named)",
        "rerollable": true
      }
    ],
    "description": "1pc LMG Damage, 2pc Weapon Handling, 3pc Ammo Capacity.",
    "obtainGuide": "Petrov Targeted Loot (Home of Contractor's Gloves)",
    "dropLocations": [
      "Petrov Targeted Loot (Home of Contractor's Gloves)"
    ],
    "tags": [
      "petrov",
      "defense",
      "group",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): critical hit chance / critical hit damage / weapon handling / damage to armor (named)"
    ],
    "sources": [
      "Petrov Targeted Loot (Home of Contractor's Gloves)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_overlord",
    "name": "Overlord Armaments",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Rifle Damage, 2pc Accuracy, 3pc Weapon Handling.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling / Dmg Out of Cover (Named)",
        "rerollable": true
      }
    ],
    "description": "1pc Rifle Damage, 2pc Accuracy, 3pc Weapon Handling.",
    "obtainGuide": "Overlord Targeted Loot (Home of Fox's Prayer)",
    "dropLocations": [
      "Overlord Targeted Loot (Home of Fox's Prayer)"
    ],
    "tags": [
      "overlord",
      "armaments",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): critical hit chance / critical hit damage / weapon handling / dmg out of cover (named)"
    ],
    "sources": [
      "Overlord Targeted Loot (Home of Fox's Prayer)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_walker",
    "name": "Walker, Harris & Co.",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Weapon Damage, 2pc Damage to Armor, 3pc Health Damage.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Headshot Damage / Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "1pc Weapon Damage, 2pc Damage to Armor, 3pc Health Damage.",
    "obtainGuide": "Walker Harris Targeted Loot (Chainkiller & Matador)",
    "dropLocations": [
      "Walker Harris Targeted Loot (Chainkiller & Matador)"
    ],
    "tags": [
      "walker",
      "harris",
      "co",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): headshot damage / critical hit chance / critical hit damage / weapon handling"
    ],
    "sources": [
      "Walker Harris Targeted Loot (Chainkiller & Matador)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_hana_u",
    "name": "Hana-U Corporation",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Skill Haste, 2pc Skill Damage, 3pc Weapon Damage.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Skill Damage / Skill Haste / Status Effects / Critical Hit Chance",
        "rerollable": true
      }
    ],
    "description": "1pc Skill Haste, 2pc Skill Damage, 3pc Weapon Damage.",
    "obtainGuide": "Hana-U Targeted Loot (Force Multiplier)",
    "dropLocations": [
      "Hana-U Targeted Loot (Force Multiplier)"
    ],
    "tags": [
      "hana",
      "corporation",
      "brand",
      "set",
      "core: skill tier (yellow)",
      "rollable minors (2): skill damage / skill haste / status effects / critical hit chance"
    ],
    "sources": [
      "Hana-U Targeted Loot (Force Multiplier)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_bs_empress",
    "name": "Empress International",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Skill Health, 2pc Skill Damage, 3pc Skill Efficiency.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Skill Damage / Skill Haste / Skill Duration / Armor Regeneration",
        "rerollable": true
      }
    ],
    "description": "1pc Skill Health, 2pc Skill Damage, 3pc Skill Efficiency.",
    "obtainGuide": "Empress Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Empress Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "empress",
      "international",
      "brand",
      "set",
      "core: skill tier (yellow)",
      "rollable minors (2): skill damage / skill haste / skill duration / armor regeneration"
    ],
    "sources": [
      "Empress Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_bs_alps",
    "name": "Alps Summit Armament",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Repair Skills, 2pc Skill Duration, 3pc Skill Haste.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Repair Skills / Skill Haste / Skill Duration / Hazard Protection",
        "rerollable": true
      }
    ],
    "description": "1pc Repair Skills, 2pc Skill Duration, 3pc Skill Haste.",
    "obtainGuide": "Alps Summit Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Alps Summit Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "alps",
      "summit",
      "armament",
      "brand",
      "set",
      "core: skill tier (yellow)",
      "rollable minors (2): repair skills / skill haste / skill duration / hazard protection"
    ],
    "sources": [
      "Alps Summit Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_bs_brazos",
    "name": "Brazos de Arcabuz",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Skill Haste, 2pc Skill Tier, 3pc Magazine Size.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Skill Damage / Skill Haste",
        "rerollable": true
      }
    ],
    "description": "1pc Skill Haste, 2pc Skill Tier, 3pc Magazine Size.",
    "obtainGuide": "Brazos Targeted Loot (Home of Picaro's Holster)",
    "dropLocations": [
      "Brazos Targeted Loot (Home of Picaro's Holster)"
    ],
    "tags": [
      "brazos",
      "de",
      "arcabuz",
      "brand",
      "set",
      "core: armor (blue)",
      "rollable minors (2): critical hit chance / critical hit damage / skill damage / skill haste"
    ],
    "sources": [
      "Brazos Targeted Loot (Home of Picaro's Holster)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_bs_habsburg",
    "name": "Habsburg Guard",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Headshot Damage, 2pc Marksman Rifle Damage, 3pc Status Effects.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue) — rollable to Red",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Headshot Damage / Weapon Handling / Status Effects",
        "rerollable": true
      }
    ],
    "description": "1pc Headshot Damage, 2pc Marksman Rifle Damage, 3pc Status Effects.",
    "obtainGuide": "Habsburg Guard Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Habsburg Guard Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "habsburg",
      "guard",
      "brand",
      "set",
      "core: armor (blue) — rollable to red",
      "rollable minors (2): headshot damage / weapon handling / status effects"
    ],
    "sources": [
      "Habsburg Guard Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_bs_electrique",
    "name": "Electrique",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Status Effects, 2pc Hazard Protection, 3pc SMG Damage.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Status Effects / Skill Haste / Hazard Protection / Skill Damage",
        "rerollable": true
      }
    ],
    "description": "1pc Status Effects, 2pc Hazard Protection, 3pc SMG Damage.",
    "obtainGuide": "Electrique Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Electrique Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "electrique",
      "brand",
      "set",
      "core: skill tier (yellow)",
      "rollable minors (2): status effects / skill haste / hazard protection / skill damage"
    ],
    "sources": [
      "Electrique Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_bs_fenris",
    "name": "Fenris Group AB",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Assault Rifle Damage, 2pc Reload Speed, 3pc Stability.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling / Headshot Damage",
        "rerollable": true
      }
    ],
    "description": "1pc Assault Rifle Damage, 2pc Reload Speed, 3pc Stability.",
    "obtainGuide": "Fenris Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Fenris Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "fenris",
      "group",
      "ab",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): critical hit chance / critical hit damage / weapon handling / headshot damage"
    ],
    "sources": [
      "Fenris Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_belstone",
    "name": "Belstone Armory",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Armor Regeneration, 2pc Armor on Kill, 3pc Incoming Repairs.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Armor Regeneration / Hazard Protection / Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "description": "1pc Armor Regeneration, 2pc Armor on Kill, 3pc Incoming Repairs.",
    "obtainGuide": "Belstone Targeted Loot (Countdown / Summit — Home of Liquid Engineer)",
    "dropLocations": [
      "Belstone Targeted Loot (Countdown / Summit — Home of Liquid Engineer)"
    ],
    "tags": [
      "belstone",
      "armory",
      "brand",
      "set",
      "core: armor (blue)",
      "rollable minors (2): armor regeneration / hazard protection / critical hit chance / critical hit damage"
    ],
    "sources": [
      "Belstone Targeted Loot (Countdown / Summit — Home of Liquid Engineer)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_bs_gila",
    "name": "Gila Guard",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Total Armor, 2pc Health, 3pc Armor Regeneration.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Armor Regeneration / Hazard Protection / Explosive Resistance / Crit Damage",
        "rerollable": true
      }
    ],
    "description": "1pc Total Armor, 2pc Health, 3pc Armor Regeneration.",
    "obtainGuide": "Gila Guard Targeted Loot (Countdown / Summit — Home of Chill Out & Pointman)",
    "dropLocations": [
      "Gila Guard Targeted Loot (Countdown / Summit — Home of Chill Out & Pointman)"
    ],
    "tags": [
      "gila",
      "guard",
      "brand",
      "set",
      "core: armor (blue)",
      "rollable minors (2): armor regeneration / hazard protection / explosive resistance / crit damage"
    ],
    "sources": [
      "Gila Guard Targeted Loot (Countdown / Summit — Home of Chill Out & Pointman)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_bs_palisade",
    "name": "Palisade Steelworks",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Armor on Kill, 2pc Health, 3pc Skill Tier.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Skill Damage / Armor Regeneration",
        "rerollable": true
      }
    ],
    "description": "1pc Armor on Kill, 2pc Health, 3pc Skill Tier.",
    "obtainGuide": "Palisade Steelworks Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Palisade Steelworks Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "palisade",
      "steelworks",
      "brand",
      "set",
      "core: armor (blue)",
      "rollable minors (2): critical hit chance / critical hit damage / skill damage / armor regeneration"
    ],
    "sources": [
      "Palisade Steelworks Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_bs_lengmo",
    "name": "Lengmo",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Explosive Resistance, 2pc Skill Health, 3pc LMG Damage.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue) — rollable to Red",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "1pc Explosive Resistance, 2pc Skill Health, 3pc LMG Damage.",
    "obtainGuide": "Lengmo Targeted Loot (Countdown / Summit — Home of Backbone)",
    "dropLocations": [
      "Lengmo Targeted Loot (Countdown / Summit — Home of Backbone)"
    ],
    "tags": [
      "lengmo",
      "brand",
      "set",
      "core: armor (blue) — rollable to red",
      "rollable minors (2): critical hit chance / critical hit damage / weapon handling"
    ],
    "sources": [
      "Lengmo Targeted Loot (Countdown / Summit — Home of Backbone)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_bs_wyvern",
    "name": "Wyvern Wear",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Skill Damage, 2pc Status Effects, 3pc Skill Duration.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Skill Damage / Skill Haste / Status Effects",
        "rerollable": true
      }
    ],
    "description": "1pc Skill Damage, 2pc Status Effects, 3pc Skill Duration.",
    "obtainGuide": "Wyvern Wear Targeted Loot (Countdown / Summit)",
    "dropLocations": [
      "Wyvern Wear Targeted Loot (Countdown / Summit)"
    ],
    "tags": [
      "wyvern",
      "wear",
      "brand",
      "set",
      "core: skill tier (yellow)",
      "rollable minors (2): skill damage / skill haste / status effects"
    ],
    "sources": [
      "Wyvern Wear Targeted Loot (Countdown / Summit)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_bs_golan",
    "name": "Golan Gear Ltd.",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Status Effects, 2pc Armor Regeneration, 3pc Total Armor.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Status Effects / Skill Haste / Armor Regeneration",
        "rerollable": true
      }
    ],
    "description": "1pc Status Effects, 2pc Armor Regeneration, 3pc Total Armor.",
    "obtainGuide": "Golan Gear Targeted Loot (Countdown / Summit — Home of Anarchist's Cookbook)",
    "dropLocations": [
      "Golan Gear Targeted Loot (Countdown / Summit — Home of Anarchist's Cookbook)"
    ],
    "tags": [
      "golan",
      "gear",
      "ltd",
      "brand",
      "set",
      "core: armor (blue)",
      "rollable minors (2): status effects / skill haste / armor regeneration"
    ],
    "sources": [
      "Golan Gear Targeted Loot (Countdown / Summit — Home of Anarchist's Cookbook)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_bs_uzina",
    "name": "Uzina Getica",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Total Armor, 2pc Armor on Kill, 3pc Hazard Protection.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Hazard Protection / Repair Skills",
        "rerollable": true
      }
    ],
    "description": "1pc Total Armor, 2pc Armor on Kill, 3pc Hazard Protection.",
    "obtainGuide": "Uzina Getica Targeted Loot (Countdown / Summit — Home of Closer & The Setup)",
    "dropLocations": [
      "Uzina Getica Targeted Loot (Countdown / Summit — Home of Closer & The Setup)"
    ],
    "tags": [
      "uzina",
      "getica",
      "brand",
      "set",
      "core: armor (blue)",
      "rollable minors (2): critical hit chance / critical hit damage / hazard protection / repair skills"
    ],
    "sources": [
      "Uzina Getica Targeted Loot (Countdown / Summit — Home of Closer & The Setup)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_bs_douglas_harding",
    "name": "Douglas & Harding",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Pistol Damage, 2pc Stability, 3pc Accuracy.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Headshot Damage / Weapon Handling / Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "description": "1pc Pistol Damage, 2pc Stability, 3pc Accuracy.",
    "obtainGuide": "Douglas & Harding Targeted Loot (Countdown / Summit — Home of Punch Drunk)",
    "dropLocations": [
      "Douglas & Harding Targeted Loot (Countdown / Summit — Home of Punch Drunk)"
    ],
    "tags": [
      "douglas",
      "harding",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): headshot damage / weapon handling / critical hit chance / critical hit damage"
    ],
    "sources": [
      "Douglas & Harding Targeted Loot (Countdown / Summit — Home of Punch Drunk)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_murakami",
    "name": "Murakami Industries",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Skill Duration, 2pc Repair Skills, 3pc Skill Damage.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Skill Damage / Skill Haste / Armor Regeneration / Repair Skills",
        "rerollable": true
      }
    ],
    "description": "1pc Skill Duration, 2pc Repair Skills, 3pc Skill Damage.",
    "obtainGuide": "Murakami Targeted Loot (Countdown / Summit — Home of Emperor's Guard)",
    "dropLocations": [
      "Murakami Targeted Loot (Countdown / Summit — Home of Emperor's Guard)"
    ],
    "tags": [
      "murakami",
      "industries",
      "brand",
      "set",
      "core: skill tier (yellow)",
      "rollable minors (2): skill damage / skill haste / armor regeneration / repair skills"
    ],
    "sources": [
      "Murakami Targeted Loot (Countdown / Summit — Home of Emperor's Guard)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_bs_china_light",
    "name": "China Light Industries",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Explosive Damage, 2pc Skill Haste, 3pc Status Effects.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Skill Damage / Skill Haste / Status Effects",
        "rerollable": true
      }
    ],
    "description": "1pc Explosive Damage, 2pc Skill Haste, 3pc Status Effects.",
    "obtainGuide": "China Light Targeted Loot (Countdown / Summit — Home of Strategic Alignment)",
    "dropLocations": [
      "China Light Targeted Loot (Countdown / Summit — Home of Strategic Alignment)"
    ],
    "tags": [
      "china",
      "light",
      "industries",
      "brand",
      "set",
      "core: skill tier (yellow)",
      "rollable minors (2): skill damage / skill haste / status effects"
    ],
    "sources": [
      "China Light Targeted Loot (Countdown / Summit — Home of Strategic Alignment)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_bs_airaldi",
    "name": "Airaldi Holdings",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Marksman Rifle Damage, 2pc Headshot Damage, 3pc Damage to Armor.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Headshot Damage / Weapon Handling / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "description": "1pc Marksman Rifle Damage, 2pc Headshot Damage, 3pc Damage to Armor.",
    "obtainGuide": "Airaldi Targeted Loot (Countdown / Summit — Home of Pristine Example)",
    "dropLocations": [
      "Airaldi Targeted Loot (Countdown / Summit — Home of Pristine Example)"
    ],
    "tags": [
      "airaldi",
      "holdings",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): headshot damage / weapon handling / critical hit damage"
    ],
    "sources": [
      "Airaldi Targeted Loot (Countdown / Summit — Home of Pristine Example)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_badger_tuff",
    "name": "Badger Tuff",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Shotgun Damage, 2pc Total Armor, 3pc Armor on Kill.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Armor Regeneration",
        "rerollable": true
      }
    ],
    "description": "1pc Shotgun Damage, 2pc Total Armor, 3pc Armor on Kill.",
    "obtainGuide": "Badger Tuff Targeted Loot (Countdown / Summit — Home of Zero F's)",
    "dropLocations": [
      "Badger Tuff Targeted Loot (Countdown / Summit — Home of Zero F's)"
    ],
    "tags": [
      "badger",
      "tuff",
      "brand",
      "set",
      "core: armor (blue)",
      "rollable minors (2): critical hit chance / critical hit damage / armor regeneration"
    ],
    "sources": [
      "Badger Tuff Targeted Loot (Countdown / Summit — Home of Zero F's)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_bs_yaahl",
    "name": "Yaahl Gear",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Hazard Protection, 2pc Weapon Damage, 3pc Pulse Resistance.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Hazard Protection / Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "description": "1pc Hazard Protection, 2pc Weapon Damage, 3pc Pulse Resistance.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "yaahl",
      "gear",
      "brand",
      "set",
      "core: armor (blue)",
      "rollable minors (2): hazard protection / critical hit chance / critical hit damage"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_bs_511",
    "name": "5.11 Tactical",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Health, 2pc Incoming Repairs, 3pc Hazard Protection.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Armor (Blue)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Hazard Protection / Armor Regeneration / Critical Hit Chance",
        "rerollable": true
      }
    ],
    "description": "1pc Health, 2pc Incoming Repairs, 3pc Hazard Protection.",
    "obtainGuide": "5.11 Tactical Targeted Loot (Countdown / Summit — Home of Deathgrips)",
    "dropLocations": [
      "5.11 Tactical Targeted Loot (Countdown / Summit — Home of Deathgrips)"
    ],
    "tags": [
      "11",
      "tactical",
      "brand",
      "set",
      "core: armor (blue)",
      "rollable minors (2): hazard protection / armor regeneration / critical hit chance"
    ],
    "sources": [
      "5.11 Tactical Targeted Loot (Countdown / Summit — Home of Deathgrips)"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_bs_zwiadowka",
    "name": "Zwiadowka Sp. z o.o.",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Magazine Size, 2pc Rifle Damage, 3pc Weapon Handling.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Weapon Handling / Critical Hit Damage / Critical Hit Chance",
        "rerollable": true
      }
    ],
    "description": "1pc Magazine Size, 2pc Rifle Damage, 3pc Weapon Handling.",
    "obtainGuide": "Zwiadowka Targeted Loot (Countdown / Summit / Escalation — Home of Eagle's Grasp)",
    "dropLocations": [
      "Zwiadowka Targeted Loot (Countdown / Summit / Escalation — Home of Eagle's Grasp)"
    ],
    "tags": [
      "zwiadowka",
      "sp",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): weapon handling / critical hit damage / critical hit chance"
    ],
    "sources": [
      "Zwiadowka Targeted Loot (Countdown / Summit / Escalation — Home of Eagle's Grasp)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_imminence",
    "name": "Imminence Armaments",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Weapon Damage, 2pc Max Health, 3pc Pistol Damage.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage",
        "rerollable": true
      }
    ],
    "description": "1pc Weapon Damage, 2pc Max Health, 3pc Pistol Damage.",
    "obtainGuide": "Imminence Armaments Targeted Loot (Countdown / Summit / Escalation — Home of Cloak)",
    "dropLocations": [
      "Imminence Armaments Targeted Loot (Countdown / Summit / Escalation — Home of Cloak)"
    ],
    "tags": [
      "imminence",
      "armaments",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): critical hit chance / critical hit damage / headshot damage"
    ],
    "sources": [
      "Imminence Armaments Targeted Loot (Countdown / Summit / Escalation — Home of Cloak)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_shiny_monkey",
    "name": "Shiny Monkey Gear",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Skill Duration, 2pc Repair Skills, 3pc Status Effects.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Skill Duration / Repair Skills / Skill Haste",
        "rerollable": true
      }
    ],
    "description": "1pc Skill Duration, 2pc Repair Skills, 3pc Status Effects.",
    "obtainGuide": "Shiny Monkey Targeted Loot (Countdown / Summit / Escalation — Home of Hearty)",
    "dropLocations": [
      "Shiny Monkey Targeted Loot (Countdown / Summit / Escalation — Home of Hearty)"
    ],
    "tags": [
      "shiny",
      "monkey",
      "gear",
      "brand",
      "set",
      "core: skill tier (yellow)",
      "rollable minors (2): skill duration / repair skills / skill haste"
    ],
    "sources": [
      "Shiny Monkey Targeted Loot (Countdown / Summit / Escalation — Home of Hearty)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_bs_legatus",
    "name": "Legatus S.p.A.",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Swap Speed, 2pc Optimal Range, 3pc Weapon Damage.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "1pc Swap Speed, 2pc Optimal Range, 3pc Weapon Damage.",
    "obtainGuide": "Legatus Targeted Loot (Countdown / Summit / Escalation — Home of Visionario)",
    "dropLocations": [
      "Legatus Targeted Loot (Countdown / Summit / Escalation — Home of Visionario)"
    ],
    "tags": [
      "legatus",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): critical hit chance / critical hit damage / weapon handling"
    ],
    "sources": [
      "Legatus Targeted Loot (Countdown / Summit / Escalation — Home of Visionario)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_unit_alloys",
    "name": "Unit Alloys",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Rate of Fire, 2pc Assault Rifle Damage, 3pc Magazine Size.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "1pc Rate of Fire, 2pc Assault Rifle Damage, 3pc Magazine Size.",
    "obtainGuide": "Unit Alloys Targeted Loot (Countdown / Summit / Escalation — Home of Equalizer & Salvo)",
    "dropLocations": [
      "Unit Alloys Targeted Loot (Countdown / Summit / Escalation — Home of Equalizer & Salvo)"
    ],
    "tags": [
      "unit",
      "alloys",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): critical hit chance / critical hit damage / weapon handling"
    ],
    "sources": [
      "Unit Alloys Targeted Loot (Countdown / Summit / Escalation — Home of Equalizer & Salvo)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_richter_kaiser",
    "name": "Richter & Kaiser GmbH",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Incoming Repairs, 2pc Explosive Resistance, 3pc Repair Skills.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Repair Skills / Skill Haste / Hazard Protection",
        "rerollable": true
      }
    ],
    "description": "1pc Incoming Repairs, 2pc Explosive Resistance, 3pc Repair Skills.",
    "obtainGuide": "Richter & Kaiser Targeted Loot (Countdown / Summit — Home of Forge)",
    "dropLocations": [
      "Richter & Kaiser Targeted Loot (Countdown / Summit — Home of Forge)"
    ],
    "tags": [
      "richter",
      "kaiser",
      "gmbh",
      "brand",
      "set",
      "core: skill tier (yellow)",
      "rollable minors (2): repair skills / skill haste / hazard protection"
    ],
    "sources": [
      "Richter & Kaiser Targeted Loot (Countdown / Summit — Home of Forge)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_bs_urban_lookout",
    "name": "Urban Lookout",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Weapon Handling, 2pc Marksman Rifle Damage, 3pc Skill Duration.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Weapon Handling / Headshot Damage / Skill Duration / Skill Haste",
        "rerollable": true
      }
    ],
    "description": "1pc Weapon Handling, 2pc Marksman Rifle Damage, 3pc Skill Duration.",
    "obtainGuide": "Urban Lookout Targeted Loot (Countdown / Summit / Escalation — Home of Sleight & Spot-On)",
    "dropLocations": [
      "Urban Lookout Targeted Loot (Countdown / Summit / Escalation — Home of Sleight & Spot-On)"
    ],
    "tags": [
      "urban",
      "lookout",
      "brand",
      "set",
      "core: skill tier (yellow)",
      "rollable minors (2): weapon handling / headshot damage / skill duration / skill haste"
    ],
    "sources": [
      "Urban Lookout Targeted Loot (Countdown / Summit / Escalation — Home of Sleight & Spot-On)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_bs_royal_works",
    "name": "Royal Works",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Weapon Handling, 2pc Magazine Size, 3pc Critical Hit Damage.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage (Red)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "description": "1pc Weapon Handling, 2pc Magazine Size, 3pc Critical Hit Damage.",
    "obtainGuide": "Royal Works Targeted Loot (Countdown / Summit / Escalation — Home of Robin)",
    "dropLocations": [
      "Royal Works Targeted Loot (Countdown / Summit / Escalation — Home of Robin)"
    ],
    "tags": [
      "royal",
      "works",
      "brand",
      "set",
      "core: weapon damage (red)",
      "rollable minors (2): critical hit chance / critical hit damage / weapon handling"
    ],
    "sources": [
      "Royal Works Targeted Loot (Countdown / Summit / Escalation — Home of Robin)"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_bs_edelweiss_gpz",
    "name": "Edelweiss GPz",
    "category": "brand",
    "subtype": "3-Piece Brand Set",
    "slot": "Brand Set",
    "rarity": "High-End",
    "maxLv40Roll": "1pc Repair Skills, 2pc Skill Haste, 3pc Skill Efficiency.",
    "classifiedMaxRoll": "Prototype / Classified 1.5× Core & Minor Ceilings",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier (Yellow)",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Repair Skills / Skill Haste / Hazard Protection",
        "rerollable": true
      }
    ],
    "description": "1pc Repair Skills, 2pc Skill Haste, 3pc Skill Efficiency.",
    "obtainGuide": "Edelweiss GPz Targeted Loot (Countdown / Summit / Escalation — Home of Benefactor & Momma Badger)",
    "dropLocations": [
      "Edelweiss GPz Targeted Loot (Countdown / Summit / Escalation — Home of Benefactor & Momma Badger)"
    ],
    "tags": [
      "edelweiss",
      "gpz",
      "brand",
      "set",
      "core: skill tier (yellow)",
      "rollable minors (2): repair skills / skill haste / hazard protection"
    ],
    "sources": [
      "Edelweiss GPz Targeted Loot (Countdown / Summit / Escalation — Home of Benefactor & Momma Badger)"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_cache_prototype_gear",
    "name": "Prototype Gear Cache",
    "category": "cache",
    "subtype": "Escalation Requisition Vendor (10 Tokens)",
    "slot": "Cache",
    "rarity": "Prototype Cache",
    "stats": [
      {
        "label": "Guaranteed Slot",
        "value": "Daily Rotating Armor Slot"
      },
      {
        "label": "Prototype Enhancement",
        "value": "Elevated Roll Ceilings & Protolab Augment Slot"
      }
    ],
    "description": "Guarantees a Prototype-enhanced Armor piece matching today's daily rotating gear slot.",
    "obtainGuide": "White House Escalation Requisition Vendor — Rotates daily at 08:00 UTC across Masks, Backpacks, Chests, Gloves, Holsters, Kneepads",
    "dropLocations": [
      "White House Escalation Requisition Vendor — Rotates daily at 08:00 UTC across Masks",
      "Backpacks",
      "Chests"
    ],
    "exclusiveTag": "Escalation Exclusive",
    "tags": [
      "prototype",
      "gear",
      "cache",
      "escalation",
      "requisition",
      "vendor",
      "10",
      "tokens"
    ],
    "sources": [
      "White House Escalation Requisition Vendor — Rotates daily at 08:00 UTC across Masks, Backpacks, Chests, Gloves, Holsters, Kneepads"
    ],
    "coreType": "Omni",
    "maxLv40Roll": "1.5× Prototype / Classified Roll Ceiling"
  },
  {
    "id": "td2_cache_prototype_weapon",
    "name": "Prototype Weapon Cache",
    "category": "cache",
    "subtype": "Escalation Requisition Vendor (10 Tokens)",
    "slot": "Cache",
    "rarity": "Prototype Cache",
    "stats": [
      {
        "label": "Guaranteed Class",
        "value": "Daily Rotating Weapon Type"
      },
      {
        "label": "Prototype Enhancement",
        "value": "Elevated Weapon Damage Ceiling & Protolab Augment Slot"
      }
    ],
    "description": "Guarantees a Prototype-enhanced Weapon matching today's daily rotating weapon class.",
    "obtainGuide": "White House Escalation Requisition Vendor — Rotates daily at 08:00 UTC across Assault Rifles, SMGs, LMGs, Rifles, Marksman Rifles, Shotguns, Pistols",
    "dropLocations": [
      "White House Escalation Requisition Vendor — Rotates daily at 08:00 UTC across Assault Rifles",
      "SMGs",
      "LMGs"
    ],
    "exclusiveTag": "Escalation Exclusive",
    "tags": [
      "prototype",
      "weapon",
      "cache",
      "escalation",
      "requisition",
      "vendor",
      "10",
      "tokens"
    ],
    "sources": [
      "White House Escalation Requisition Vendor — Rotates daily at 08:00 UTC across Assault Rifles, SMGs, LMGs, Rifles, Marksman Rifles, Shotguns, Pistols"
    ],
    "coreType": "Red",
    "maxLv40Roll": "1.5× Prototype / Classified Roll Ceiling"
  },
  {
    "id": "td2_cache_prototype_random",
    "name": "Prototype Random Cache",
    "category": "cache",
    "subtype": "Escalation Requisition Vendor (5 Tokens)",
    "slot": "Cache",
    "rarity": "Prototype Cache",
    "stats": [
      {
        "label": "Cost",
        "value": "5 Escalation Tokens"
      },
      {
        "label": "Source",
        "value": "Any Prototype-Eligible Gear or Weapon Pool"
      }
    ],
    "description": "Awards a random Prototype Weapon or Armor piece plus Prototype Cores on deconstruction.",
    "obtainGuide": "White House Escalation Requisition Vendor — Always available for 5 Escalation Tokens",
    "dropLocations": [
      "White House Escalation Requisition Vendor — Always available for 5 Escalation Tokens"
    ],
    "exclusiveTag": "Escalation Exclusive",
    "tags": [
      "prototype",
      "random",
      "cache",
      "escalation",
      "requisition",
      "vendor",
      "tokens"
    ],
    "sources": [
      "White House Escalation Requisition Vendor — Always available for 5 Escalation Tokens"
    ],
    "coreType": "Omni",
    "maxLv40Roll": "1.5× Prototype / Classified Roll Ceiling"
  },
  {
    "id": "td2_item_nightwatcher",
    "name": "Nightwatcher",
    "category": "named_gear",
    "subtype": "Mask (Gila Guard)",
    "slot": "Mask",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Armor",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Scanner Pulse Haste",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Hazard Protection / Skill Haste",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Massive Scanner Pulse Haste enabling near-permanent Pulse uptime.",
    "obtainGuide": "Gila Guard / Mask Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Gila Guard / Mask Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "nightwatcher",
      "named",
      "gear",
      "mask",
      "gila",
      "guard",
      "attribute"
    ],
    "sources": [
      "Gila Guard / Mask Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_visionario",
    "name": "Visionario",
    "category": "named_gear",
    "subtype": "Mask (Legatus S.p.A.)",
    "slot": "Mask",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Optimal Range",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Massive Optimal Range boost allowing SMGs and Shotguns to beam at mid-range.",
    "obtainGuide": "Legatus / Mask Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Legatus / Mask Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "visionario",
      "named",
      "gear",
      "mask",
      "legatus",
      "attribute"
    ],
    "sources": [
      "Legatus / Mask Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_everyday_carrier",
    "name": "Everyday Carrier",
    "category": "named_gear",
    "subtype": "Chest (Belstone Armory)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Armor",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Armor Regeneration / Hazard Protection / Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Efficient",
    "description": "Perfectly Efficient: High chance not to consume an Armor Kit and grants elevated specialization kit bonuses.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "everyday",
      "carrier",
      "named",
      "gear",
      "chest",
      "belstone",
      "armory",
      "perfectly",
      "efficient"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_ferocious_calm",
    "name": "Ferocious Calm",
    "category": "named_gear",
    "subtype": "Chest (Fenris Group AB)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Overwatch",
    "description": "Perfect Overwatch: Staying in cover boosts Total Weapon and Skill Damage for you and all allies.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "ferocious",
      "calm",
      "named",
      "gear",
      "chest",
      "fenris",
      "group",
      "ab",
      "perfect",
      "overwatch"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_hunter_killer",
    "name": "Hunter-Killer",
    "category": "named_gear",
    "subtype": "Chest (Golan Gear Ltd.)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Armor",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Hazard Protection",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Intimidate",
    "description": "Perfect Intimidate: While you have Bonus Armor, stacks huge amplified Weapon Damage to nearby enemies.",
    "obtainGuide": "New York Off-White Hunter Ivory Chest (Haven) & Cassie Mendoza",
    "dropLocations": [
      "New York Off-White Hunter Ivory Chest (Haven) & Cassie Mendoza"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "hunter",
      "killer",
      "named",
      "gear",
      "chest",
      "golan",
      "ltd",
      "perfect",
      "intimidate"
    ],
    "sources": [
      "New York Off-White Hunter Ivory Chest (Haven) & Cassie Mendoza"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_pristine_example",
    "name": "Pristine Example",
    "category": "named_gear",
    "subtype": "Chest (Airaldi Holdings)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Focus",
    "description": "Perfect Focus: Aiming with an 8x+ scope stacks massive Total Weapon Damage every second.",
    "obtainGuide": "Airaldi / Chest Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Airaldi / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "pristine",
      "example",
      "named",
      "gear",
      "chest",
      "airaldi",
      "holdings",
      "perfect",
      "focus"
    ],
    "sources": [
      "Airaldi / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_vedmedytsya_vest",
    "name": "Vedmedytsya Vest",
    "category": "named_gear",
    "subtype": "Chest (Petrov Defense Group)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Braced",
    "description": "Perfect Braced: While in cover, grants huge Weapon Handling for laser-beam LMG fire and fast reloads.",
    "obtainGuide": "Gunner Field Research Stage 5 Crafting Blueprint (Crafting Bench) • Blueprint: Gunner Field Research Stage 5",
    "dropLocations": [
      "Gunner Field Research Stage 5 Crafting Blueprint (Crafting Bench)"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "vedmedytsya",
      "vest",
      "named",
      "gear",
      "chest",
      "petrov",
      "defense",
      "group",
      "perfect",
      "braced"
    ],
    "sources": [
      "Gunner Field Research Stage 5 Crafting Blueprint (Crafting Bench)",
      "Blueprint: Gunner Field Research Stage 5"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_henri",
    "name": "Henri",
    "category": "named_gear",
    "subtype": "Chest (Electrique)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Skill Damage / Status Effects",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Companion",
    "description": "Perfect Companion: Staying near an ally or active skill grants elevated Total Weapon Damage.",
    "obtainGuide": "Electrique / Chest Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Electrique / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "henri",
      "named",
      "gear",
      "chest",
      "electrique",
      "perfect",
      "companion"
    ],
    "sources": [
      "Electrique / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_cherished",
    "name": "Cherished",
    "category": "named_gear",
    "subtype": "Chest (Habsburg Guard)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Armor",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Status Effects / Headshot Damage / Skill Haste",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Trauma",
    "description": "Perfect Trauma: Headshots apply Blind and chest shots apply Bleed on a short independent cooldown.",
    "obtainGuide": "Habsburg / Chest Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Habsburg / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "cherished",
      "named",
      "gear",
      "chest",
      "habsburg",
      "guard",
      "perfect",
      "trauma"
    ],
    "sources": [
      "Habsburg / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_equalizer",
    "name": "Equalizer",
    "category": "named_gear",
    "subtype": "Chest (Unit Alloys)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Obliterate",
    "description": "Perfect Obliterate: Critical hits stack elevated Total Weapon Damage for rapid sustained AR/SMG fire.",
    "obtainGuide": "Unit Alloys / Chest Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Unit Alloys / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "equalizer",
      "named",
      "gear",
      "chest",
      "unit",
      "alloys",
      "perfect",
      "obliterate"
    ],
    "sources": [
      "Unit Alloys / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_sleight",
    "name": "Sleight",
    "category": "named_gear",
    "subtype": "Chest (Urban Lookout)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Weapon Handling / Skill Duration / Skill Haste",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Protected Reload",
    "description": "Perfect Protected Reload: Grants elevated Bonus Armor while reloading and shares a portion with squadmates.",
    "obtainGuide": "Urban Lookout / Chest Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Urban Lookout / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "sleight",
      "named",
      "gear",
      "chest",
      "urban",
      "lookout",
      "perfect",
      "protected",
      "reload"
    ],
    "sources": [
      "Urban Lookout / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_robin",
    "name": "Robin",
    "category": "named_gear",
    "subtype": "Chest (Royal Works)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Gunslinger",
    "description": "Perfect Gunslinger: Swapping weapons grants a stronger immediate Weapon Damage surge for aggressive burst swaps.",
    "obtainGuide": "Royal Works / Chest Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Royal Works / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "robin",
      "named",
      "gear",
      "chest",
      "royal",
      "works",
      "perfect",
      "gunslinger"
    ],
    "sources": [
      "Royal Works / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_benefactor",
    "name": "Benefactor",
    "category": "named_gear",
    "subtype": "Chest (Edelweiss GPz)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Repair Skills / Skill Haste / Hazard Protection",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Empathic Resolve",
    "description": "Perfect Empathic Resolve: Repairing allies boosts their Total Weapon and Skill Damage further for longer.",
    "obtainGuide": "Edelweiss GPz / Chest Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Edelweiss GPz / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "benefactor",
      "named",
      "gear",
      "chest",
      "edelweiss",
      "gpz",
      "perfect",
      "empathic",
      "resolve"
    ],
    "sources": [
      "Edelweiss GPz / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_carpenter",
    "name": "Carpenter",
    "category": "named_gear",
    "subtype": "Chest (Lengmo)",
    "slot": "Chest",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Armor",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Explosive Resistance / Skill Damage / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Mad Bomber",
    "description": "Perfectly Mad Bomber: Massively expands grenade blast radius, cooks grenades, and refunds grenades on kill.",
    "obtainGuide": "Lengmo / Chest Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Lengmo / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "carpenter",
      "named",
      "gear",
      "chest",
      "lengmo",
      "perfectly",
      "mad",
      "bomber"
    ],
    "sources": [
      "Lengmo / Chest Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_devils_due",
    "name": "Devil's Due",
    "category": "named_gear",
    "subtype": "Backpack (Ceska Vyroba s.r.o.)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Hazard Protection",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Clutch",
    "description": "Perfect Clutch: Critical hits restore missing armor up to threshold, extended after every kill.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "devil",
      "due",
      "named",
      "gear",
      "backpack",
      "ceska",
      "vyroba",
      "perfect",
      "clutch"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_percussive_maintenance",
    "name": "Percussive Maintenance",
    "category": "named_gear",
    "subtype": "Backpack (Alps Summit Armament)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Skill Damage / Skill Haste / Repair Skills",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Tech Support",
    "description": "Perfect Tech Support: Skill kills grant elevated Total Skill Damage for an extended duration.",
    "obtainGuide": "Alps Summit / Backpack Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Alps Summit / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "percussive",
      "maintenance",
      "named",
      "gear",
      "backpack",
      "alps",
      "summit",
      "armament",
      "perfect",
      "tech",
      "support"
    ],
    "sources": [
      "Alps Summit / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_strategic_alignment",
    "name": "Strategic Alignment",
    "category": "named_gear",
    "subtype": "Backpack (China Light Industries)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Skill Damage / Status Effects / Skill Haste",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Shock and Awe",
    "description": "Perfect Shock and Awe: Applying any Status Effect boosts Total Skill Damage and Repair.",
    "obtainGuide": "China Light / Backpack Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "China Light / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "strategic",
      "alignment",
      "named",
      "gear",
      "backpack",
      "china",
      "light",
      "industries",
      "perfect",
      "shock",
      "and",
      "awe"
    ],
    "sources": [
      "China Light / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_hermano",
    "name": "Hermano",
    "category": "named_gear",
    "subtype": "Backpack (Brazos de Arcabuz)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Armor",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Skill Haste / Repair Skills / Hazard Protection",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Overclock",
    "description": "Perfect Overclock: You and allies near your deployed skills gain faster Reload Speed and active Skill Cooldown reduction.",
    "obtainGuide": "Brazos / Backpack Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Brazos / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "hermano",
      "named",
      "gear",
      "backpack",
      "brazos",
      "de",
      "arcabuz",
      "perfect",
      "overclock"
    ],
    "sources": [
      "Brazos / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_lavoisier",
    "name": "Lavoisier",
    "category": "named_gear",
    "subtype": "Backpack (Electrique)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Status Effects / Hazard Protection / Armor Regeneration",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Galvanize",
    "description": "Perfect Galvanize: Applying Blind, Ensnare, Confuse, or Shock grants huge Bonus Armor to you and nearby allies.",
    "obtainGuide": "Electrique / Backpack Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Electrique / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "lavoisier",
      "named",
      "gear",
      "backpack",
      "electrique",
      "perfect",
      "galvanize"
    ],
    "sources": [
      "Electrique / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_proxy",
    "name": "Proxy",
    "category": "named_gear",
    "subtype": "Backpack (Palisade Steelworks)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Armor",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Skill Damage / Skill Haste / Status Effects",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Tamper Proof",
    "description": "Perfectly Tamper Proof: Enemies walking near your Hive, Turret, or Remote Pulse are Shocked automatically.",
    "obtainGuide": "Palisade / Backpack Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Palisade / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "proxy",
      "named",
      "gear",
      "backpack",
      "palisade",
      "steelworks",
      "perfectly",
      "tamper",
      "proof"
    ],
    "sources": [
      "Palisade / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_backbone",
    "name": "Backbone",
    "category": "named_gear",
    "subtype": "Backpack (Lengmo)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Armor",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Weapon Handling",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Unstoppable Force",
    "description": "Perfectly Unstoppable Force: Killing an enemy stacks elevated Total Weapon Damage (extra stack on grenade kills).",
    "obtainGuide": "Lengmo / Backpack Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Lengmo / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "backbone",
      "named",
      "gear",
      "backpack",
      "lengmo",
      "perfectly",
      "unstoppable",
      "force"
    ],
    "sources": [
      "Lengmo / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_festive_delivery",
    "name": "Festive Delivery",
    "category": "named_gear",
    "subtype": "Backpack (Grupo Sombra S.A.)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Skill Damage",
        "rerollable": true
      }
    ],
    "talentName": "Perfectly Mad Bomber",
    "description": "Perfectly Mad Bomber: Thrown grenades bounce onto additional nearby targets with expanded blast radius.",
    "obtainGuide": "Winter Holiday Event / Loot Goblin: Seasonal Winter Holiday Exclusive. Drops from the Loot Goblin (Hoarder) during Winter Events, Holiday Projects, or Stretch / Event Caches. • Farm the Loot Goblin (Hoarder) spawn points around DCD HQ, Jefferson Trade Center, and DZ South during the Winter Event. Complete Winter Event Daily Projects or open Seasonal Stretch / Event Caches.",
    "dropLocations": [
      "Winter Holiday Event / Loot Goblin",
      "Farm the Loot Goblin (Hoarder) spawn points around DCD HQ, Jefferson Trade Center, and DZ South during the Winter Event.",
      "Complete Winter Event Daily Projects or open Seasonal Stretch / Event Caches."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "festive",
      "delivery",
      "named",
      "gear",
      "backpack",
      "grupo",
      "sombra",
      "perfectly",
      "mad",
      "bomber"
    ],
    "sources": [
      "Winter Holiday Event / Loot Goblin: Seasonal Winter Holiday Exclusive. Drops from the Loot Goblin (Hoarder) during Winter Events, Holiday Projects, or Stretch / Event Caches",
      "Farm the Loot Goblin (Hoarder) spawn points around DCD HQ, Jefferson Trade Center, and DZ South during the Winter Event. Complete Winter Event Daily Projects or open Seasonal Stretch / Event Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_axel",
    "name": "Axel",
    "category": "named_gear",
    "subtype": "Backpack (Shiny Monkey Gear)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Skill Duration / Repair Skills / Status Effects",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Energize",
    "description": "Perfect Energize: Using an Armor Kit grants elevated Skill Tier and triggers Skill Overcharge with reduced cooldown.",
    "obtainGuide": "Shiny Monkey / Backpack Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Shiny Monkey / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "axel",
      "named",
      "gear",
      "backpack",
      "shiny",
      "monkey",
      "perfect",
      "energize"
    ],
    "sources": [
      "Shiny Monkey / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_momma_badger",
    "name": "Momma Badger",
    "category": "named_gear",
    "subtype": "Backpack (Edelweiss GPz)",
    "slot": "Backpack",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Repair Skills / Skill Haste / Hazard Protection",
        "rerollable": true
      }
    ],
    "talentName": "Perfect Safeguard",
    "description": "Perfect Safeguard: While at full armor, dramatically increases Total Skill Repair output for team healers.",
    "obtainGuide": "Edelweiss GPz / Backpack Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Edelweiss GPz / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "momma",
      "badger",
      "named",
      "gear",
      "backpack",
      "edelweiss",
      "gpz",
      "perfect",
      "safeguard"
    ],
    "sources": [
      "Edelweiss GPz / Backpack Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_motherly_love",
    "name": "Motherly Love",
    "category": "named_gear",
    "subtype": "Gloves (Alps Summit Armament)",
    "slot": "Gloves",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Skill Health",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Repair Skills / Skill Haste / Skill Damage",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Bonus Skill Health amplifying Bulwark Shield and deployed Turret/Hive durability.",
    "obtainGuide": "Technician Field Research Stage 2 Crafting Blueprint (Crafting Bench) • Blueprint: Technician Field Research Stage 2",
    "dropLocations": [
      "Technician Field Research Stage 2 Crafting Blueprint (Crafting Bench)"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "motherly",
      "love",
      "named",
      "gear",
      "gloves",
      "alps",
      "summit",
      "armament",
      "attribute"
    ],
    "sources": [
      "Technician Field Research Stage 2 Crafting Blueprint (Crafting Bench)",
      "Blueprint: Technician Field Research Stage 2"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_eagles_grasp",
    "name": "Eagle's Grasp",
    "category": "named_gear",
    "subtype": "Gloves (Zwiadowka Sp. z o.o.)",
    "slot": "Gloves",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Weapon Handling",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Elevated Weapon Handling paired with Magazine Size brand bonus for laser-accurate LMG/AR/Rifle builds.",
    "obtainGuide": "Zwiadowka / Gloves Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Zwiadowka / Gloves Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "eagle",
      "grasp",
      "named",
      "gear",
      "gloves",
      "zwiadowka",
      "sp",
      "attribute"
    ],
    "sources": [
      "Zwiadowka / Gloves Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_thrive",
    "name": "Thrive",
    "category": "named_gear",
    "subtype": "Gloves (Gila Guard)",
    "slot": "Gloves",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Armor",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Armor Regeneration",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Hazard Protection",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Elevated Armor Regeneration & sustain scaling for aggressive frontline bruisers.",
    "obtainGuide": "Year 8 Season 4 Spearfall Track, Gila Guard / Gloves Targeted Loot & Named Item Caches",
    "dropLocations": [
      "Year 8 Season 4 Spearfall Track",
      "Gila Guard",
      "Gloves Targeted Loot"
    ],
    "tags": [
      "thrive",
      "named",
      "gear",
      "gloves",
      "gila",
      "guard",
      "attribute"
    ],
    "sources": [
      "Year 8 Season 4 Spearfall Track, Gila Guard / Gloves Targeted Loot",
      "Named Item Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_ammo_dump",
    "name": "Ammo Dump",
    "category": "named_gear",
    "subtype": "Holster (Badger Tuff)",
    "slot": "Holster",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Armor",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Ammo Capacity",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Armor Regen",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Expanded Ammo Capacity for ammo-hungry SMG, Shotgun, and Directive runs.",
    "obtainGuide": "Firewall Field Research Stage 2 Crafting Blueprint (Crafting Bench) • Blueprint: Firewall Field Research Stage 2",
    "dropLocations": [
      "Firewall Field Research Stage 2 Crafting Blueprint (Crafting Bench)"
    ],
    "exclusiveTag": "Quest / Blueprint",
    "tags": [
      "ammo",
      "dump",
      "named",
      "gear",
      "holster",
      "badger",
      "tuff",
      "attribute"
    ],
    "sources": [
      "Firewall Field Research Stage 2 Crafting Blueprint (Crafting Bench)",
      "Blueprint: Firewall Field Research Stage 2"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_forge",
    "name": "Forge",
    "category": "named_gear",
    "subtype": "Holster (Richter & Kaiser)",
    "slot": "Holster",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Shield Health",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Armor Regeneration / Hazard Protection / Repair Skills",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Massive Shield Health bonus fortifying Bulwark and Crusader Shield loadouts.",
    "obtainGuide": "Richter & Kaiser / Holster Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Richter & Kaiser / Holster Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "forge",
      "named",
      "gear",
      "holster",
      "richter",
      "kaiser",
      "attribute"
    ],
    "sources": [
      "Richter & Kaiser / Holster Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_salvo",
    "name": "Salvo",
    "category": "named_gear",
    "subtype": "Holster (Unit Alloys)",
    "slot": "Holster",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Rate of Fire",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Bonus Rate of Fire boosting Striker stack speed and AR/SMG burst output.",
    "obtainGuide": "Unit Alloys / Holster Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Unit Alloys / Holster Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "salvo",
      "named",
      "gear",
      "holster",
      "unit",
      "alloys",
      "attribute"
    ],
    "sources": [
      "Unit Alloys / Holster Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_spot_on",
    "name": "Spot-On",
    "category": "named_gear",
    "subtype": "Holster (Urban Lookout)",
    "slot": "Holster",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Accuracy",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Headshot Damage / Weapon Handling / Skill Haste",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Elevated Accuracy tightening reticle bloom for Marksman Rifle and Rifle focus builds.",
    "obtainGuide": "Urban Lookout / Holster Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Urban Lookout / Holster Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "spot",
      "on",
      "named",
      "gear",
      "holster",
      "urban",
      "lookout",
      "attribute"
    ],
    "sources": [
      "Urban Lookout / Holster Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_siphon",
    "name": "Siphon",
    "category": "named_gear",
    "subtype": "Holster (Belstone Armory)",
    "slot": "Holster",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Armor",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Armor on Kill",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Hazard Protection",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Bonus Armor on Kill feeding high-tempo solo Heroic and Escalation farming.",
    "obtainGuide": "Year 8 Season 4 Spearfall Track, Belstone / Holster Targeted Loot & Named Item Caches",
    "dropLocations": [
      "Year 8 Season 4 Spearfall Track",
      "Belstone",
      "Holster Targeted Loot"
    ],
    "tags": [
      "siphon",
      "named",
      "gear",
      "holster",
      "belstone",
      "armory",
      "attribute"
    ],
    "sources": [
      "Year 8 Season 4 Spearfall Track, Belstone / Holster Targeted Loot",
      "Named Item Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_hearty",
    "name": "Hearty",
    "category": "named_gear",
    "subtype": "Holster (Palisade Steelworks)",
    "slot": "Holster",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Armor",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Incoming Repairs",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Hazard Protection / Armor Regeneration / Explosive Resistance",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Elevated Health & Incoming Repairs reinforcing tank and support survivability.",
    "obtainGuide": "Year 8 Season 4 Spearfall Track, Palisade / Holster Targeted Loot & Named Item Caches",
    "dropLocations": [
      "Year 8 Season 4 Spearfall Track",
      "Palisade",
      "Holster Targeted Loot"
    ],
    "tags": [
      "hearty",
      "named",
      "gear",
      "holster",
      "palisade",
      "steelworks",
      "attribute"
    ],
    "sources": [
      "Year 8 Season 4 Spearfall Track, Palisade / Holster Targeted Loot",
      "Named Item Caches"
    ],
    "coreType": "Blue"
  },
  {
    "id": "td2_item_emperors_guard",
    "name": "Emperor's Guard",
    "category": "named_gear",
    "subtype": "Kneepads (Murakami Industries)",
    "slot": "Kneepads",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Armor Regeneration",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Skill Damage / Hazard Protection / Critical Hit Damage",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Unique Armor Regeneration attribute prized on Hybrid Tank, Regen & DZ builds.",
    "obtainGuide": "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops, & DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches.",
    "dropLocations": [
      "Dark Zone Landmarks & DZ Vendors",
      "Named Item Caches (Countdown Requisition)",
      "Legacy Season & Conflict Caches"
    ],
    "exclusiveTag": "Dark Zone Exclusive",
    "tags": [
      "emperor",
      "guard",
      "named",
      "gear",
      "kneepads",
      "murakami",
      "industries",
      "attribute"
    ],
    "sources": [
      "Dark Zone Exclusive / Named Item Caches: Farm Dark Zone Landmarks, Supply Drops,",
      "DZ Vendors (extract contaminated drops), OR buy Named Item Caches at the Countdown Requisition Vendor (no PvP required) and open Legacy Season Caches"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_turmoil",
    "name": "Turmoil",
    "category": "named_gear",
    "subtype": "Kneepads (Ceska Vyroba s.r.o.)",
    "slot": "Kneepads",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage",
        "rerollable": true
      }
    ],
    "talentName": "Chaos Transfer",
    "description": "Chaos Transfer: Splits weapon damage dealt onto an additional nearby enemy for rapid multi-target clear.",
    "obtainGuide": "Seasonal Event Exclusive (April Fools / Event Caches): Earned during the April Fools / Spring Seasonal Event or from returning Stretch / Event Caches. • Complete the limited-time April Fools / Spring Event project when active. Farm Stretch Goal Caches and Event Caches during seasonal return windows.",
    "dropLocations": [
      "Seasonal Event Exclusive (April Fools / Event Caches)",
      "Complete the limited-time April Fools / Spring Event project when active.",
      "Farm Stretch Goal Caches and Event Caches during seasonal return windows."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "turmoil",
      "named",
      "gear",
      "kneepads",
      "ceska",
      "vyroba",
      "chaos",
      "transfer"
    ],
    "sources": [
      "Seasonal Event Exclusive (April Fools / Event Caches): Earned during the April Fools / Spring Seasonal Event or from returning Stretch / Event Caches",
      "Complete the limited-time April Fools / Spring Event project when active. Farm Stretch Goal Caches and Event Caches during seasonal return windows"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_snow_machine",
    "name": "Snow Machine",
    "category": "named_gear",
    "subtype": "Kneepads (Electrique)",
    "slot": "Kneepads",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier",
        "rerollable": true
      },
      {
        "label": "Rollable Minors (2)",
        "value": "Status Effects / Skill Haste / Hazard Protection",
        "rerollable": true
      }
    ],
    "talentName": "Chilled Footing",
    "description": "Chilled Footing: Applying status effects triggers festive frost bursts that slow nearby hostiles.",
    "obtainGuide": "Winter Holiday Event / Event Caches: Winter Seasonal Event Exclusive. Earned from Winter Event Projects, Loot Goblin spawns, and Stretch / Event Caches. • Complete Winter Seasonal Event Projects and hunt the Hoarder (Loot Goblin) while the event is live. Open Stretch / Event Caches during seasonal rerun windows.",
    "dropLocations": [
      "Winter Holiday Event / Event Caches",
      "Complete Winter Seasonal Event Projects and hunt the Hoarder (Loot Goblin) while the event is live.",
      "Open Stretch / Event Caches during seasonal rerun windows."
    ],
    "exclusiveTag": "Seasonal / Legacy",
    "tags": [
      "snow",
      "machine",
      "named",
      "gear",
      "kneepads",
      "electrique",
      "chilled",
      "footing"
    ],
    "sources": [
      "Winter Holiday Event / Event Caches: Winter Seasonal Event Exclusive. Earned from Winter Event Projects, Loot Goblin spawns, and Stretch / Event Caches",
      "Complete Winter Seasonal Event Projects and hunt the Hoarder (Loot Goblin) while the event is live. Open Stretch / Event Caches during seasonal rerun windows"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_cloak",
    "name": "Cloak",
    "category": "named_gear",
    "subtype": "Kneepads (Imminence Armaments)",
    "slot": "Kneepads",
    "rarity": "Named",
    "maxLv40Roll": "+15% Weapon Damage • 6% CHC / 12% CHD",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Weapon Damage",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Reduced Threat",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Critical Hit Chance / Critical Hit Damage / Headshot Damage",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Reduced Threat lowering hostile aggro for glass-cannon sniper and flanking builds.",
    "obtainGuide": "Imminence Armaments / Kneepads Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Imminence Armaments / Kneepads Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "cloak",
      "named",
      "gear",
      "kneepads",
      "imminence",
      "armaments",
      "attribute"
    ],
    "sources": [
      "Imminence Armaments / Kneepads Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Red"
  },
  {
    "id": "td2_item_grease",
    "name": "Grease",
    "category": "named_gear",
    "subtype": "Kneepads (Shiny Monkey Gear)",
    "slot": "Kneepads",
    "rarity": "Named",
    "maxLv40Roll": "+1 Skill Tier • 10% Skill Damage / 12% Skill Haste",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Skill Tier",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Status Effects",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Skill Haste / Skill Duration / Hazard Protection",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Elevated Status Effects reinforcing crowd-control and skill duration hybrid loadouts.",
    "obtainGuide": "Shiny Monkey / Kneepads Targeted Loot (Countdown / Summit) & Named Item Caches",
    "dropLocations": [
      "Shiny Monkey / Kneepads Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "tags": [
      "grease",
      "named",
      "gear",
      "kneepads",
      "shiny",
      "monkey",
      "attribute"
    ],
    "sources": [
      "Shiny Monkey / Kneepads Targeted Loot (Countdown / Summit)",
      "Named Item Caches"
    ],
    "coreType": "Yellow"
  },
  {
    "id": "td2_item_magnet",
    "name": "Magnet",
    "category": "named_gear",
    "subtype": "Kneepads (5.11 Tactical)",
    "slot": "Kneepads",
    "rarity": "Named",
    "maxLv40Roll": "+170,000 Armor • 6% CHC / 12% CHD / 10% Hazard",
    "classifiedMaxRoll": "1.5× Prototype / Classified Ceiling",
    "stats": [
      {
        "label": "Core",
        "value": "Armor",
        "rerollable": true
      },
      {
        "label": "Named Fixed",
        "value": "Explosive Resistance",
        "rerollable": false
      },
      {
        "label": "Rollable Minor",
        "value": "Armor Regeneration / Hazard Protection",
        "rerollable": true
      }
    ],
    "talentName": "Named Attribute",
    "description": "Named Attribute: Elevated Threat & Explosive Resistance stabilizing shield aggro in Legendary rooms.",
    "obtainGuide": "Year 8 Season 4 Spearfall Track, 5.11 / Kneepads Targeted Loot & Named Item Caches",
    "dropLocations": [
      "Year 8 Season 4 Spearfall Track",
      "5.11",
      "Kneepads Targeted Loot"
    ],
    "tags": [
      "magnet",
      "named",
      "gear",
      "kneepads",
      "11",
      "tactical",
      "attribute"
    ],
    "sources": [
      "Year 8 Season 4 Spearfall Track, 5.11 / Kneepads Targeted Loot",
      "Named Item Caches"
    ],
    "coreType": "Blue"
  }
];
