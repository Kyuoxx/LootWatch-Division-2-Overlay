import type { WalkthroughGuide } from './walkthroughs';

/**
 * Step-by-step quest, project, expedition, raid, incursion, Summit, Descent &
 * Legendary mission walkthroughs for every Exotic tied to a specific quest or activity.
 */
export const EXOTIC_WALKTHROUGH_GUIDES: WalkthroughGuide[] = [
  {
    id: 'exotic-nemesis',
    category: 'exotic',
    area: 'Tidal Basin & Invaded Strongholds (Quest)',
    title: 'Nemesis',
    subtitle: 'Exotic Marksman Rifle — 4 Parts + Invaded Blueprint (Multi-Week Rotation)',
    playerCount: '1–4 Players',
    timeWindow: 'Weekly Invaded Stronghold Rotation (Tue 08:00 UTC)',
    rewardSummary: 'Nemesis Exotic MMR (Electromagnetic Accelerator — huge charged headshot damage)',
    checklistItems: [
      { id: 'ex-nem-part1', label: 'Marksman Rifle: Scope — The Tally (Tidal Basin)', kind: 'encounter' },
      { id: 'ex-nem-part2', label: 'Marksman Rifle: Barrel — The Scourge (Capitol Building)', kind: 'encounter' },
      { id: 'ex-nem-part3', label: 'Marksman Rifle: Bolt — The Scales (Roosevelt Island)', kind: 'encounter' },
      { id: 'ex-nem-part4', label: 'Marksman Rifle: Stock — The Bridle (District Union Arena)', kind: 'encounter' },
      { id: 'ex-nem-bp', label: 'Blueprint (Grand Washington Hotel — Puck)', kind: 'encounter' },
    ],
    sections: [
      {
        id: 'nem-step-1',
        title: 'Part 1 — The Tally (Tidal Basin Secret Room)',
        summary: 'Deconstruct the named MMR Adrestia SR1 inside Tidal Basin to unlock the quest.',
        districtLandmark: 'Tidal Basin Stronghold (World Tier / Lv.40)',
        timeRequirement: 'Available whenever Tidal Basin is playable',
        steps: [
          {
            id: 'nem-s1-1',
            text: 'Play Tidal Basin until you enter the house/barracks area right before heading into the hovercraft hangar.',
          },
          {
            id: 'nem-s1-2',
            text: 'Go upstairs inside the house and pick up the Black Tusk Keycard sitting on the bed in the bunk room.',
          },
          {
            id: 'nem-s1-3',
            text: 'Later inside the hovercraft, look for a locked keypad door on the upper left side near the yellow crates and use the Keycard.',
          },
          {
            id: 'nem-s1-4',
            text: 'Open the weapons case to loot the named marksman rifle Adrestia SR1, then deconstruct it in your inventory to receive Marksman Rifle: Scope — The Tally.',
          },
        ],
      },
      {
        id: 'nem-step-2',
        title: 'Parts 2–4 — Invaded Stronghold Bosses',
        summary: 'Defeat the final boss of each Invaded Stronghold on any difficulty.',
        districtLandmark: 'Capitol Building · Roosevelt Island · District Union Arena',
        timeRequirement: '1 Invaded Stronghold rotates each Tuesday',
        steps: [
          {
            id: 'nem-s2-1',
            text: 'Invaded Capitol Building → defeat Prime to loot Marksman Rifle: Barrel — The Scourge.',
          },
          {
            id: 'nem-s2-2',
            text: 'Invaded Roosevelt Island → defeat Shorty to loot Marksman Rifle: Bolt — The Scales.',
          },
          {
            id: 'nem-s2-3',
            text: 'Invaded District Union Arena → defeat Klutz to loot Marksman Rifle: Stock — The Bridle.',
          },
        ],
      },
      {
        id: 'nem-step-3',
        title: 'Blueprint — Grand Washington Hotel (Invaded)',
        summary: 'Once you own at least 2 parts, Puck drops the crafting blueprint.',
        districtLandmark: 'Grand Washington Hotel (Invaded)',
        timeRequirement: 'Requires Invaded status (toggle mode on mission start)',
        steps: [
          {
            id: 'nem-s3-1',
            text: 'Switch Grand Washington Hotel to Invaded mode and enter the opening atrium.',
          },
          {
            id: 'nem-s3-2',
            text: 'Kill the first named boss, Puck, right at the start of the mission to loot the Nemesis Crafting Blueprint (you can reset after looting).',
          },
          {
            id: 'nem-s3-3',
            text: 'Return to the White House Crafting Bench and craft the Nemesis using all 4 parts.',
          },
        ],
      },
    ],
  },
  {
    id: 'exotic-chatterbox',
    category: 'exotic',
    area: 'Washington D.C. Hyena Caches (Quest)',
    title: 'Chatterbox',
    subtitle: 'Exotic SMG — 3 Hyena Cache Parts + Bank Headquarters Blueprint',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (Hyena Key Caches reset every 24h)',
    rewardSummary: 'Chatterbox Exotic SMG (Incessant Chatter — rapid fire & free reloads)',
    checklistItems: [
      { id: 'ex-chat-part1', label: 'SMG: Loaded Canister (Downtown East Hyena Cache)', kind: 'encounter' },
      { id: 'ex-chat-part2', label: 'SMG: Creative Magazine (Federal Triangle Hyena Cache)', kind: 'encounter' },
      { id: 'ex-chat-part3', label: 'SMG: Modified Mods (Judiciary Square Hyena Cache)', kind: 'encounter' },
      { id: 'ex-chat-bp', label: 'Chatterbox Blueprint (Bank Headquarters Vault)', kind: 'encounter' },
    ],
    sections: [
      {
        id: 'chat-parts',
        title: 'Step 1 — Farm Hyena Keys & 3 District Caches',
        summary: 'Farm Hyena Keys in D.C. underground tunnels, then open faction caches in 3 districts.',
        districtLandmark: 'Downtown East · Federal Triangle · Judiciary Square',
        steps: [
          {
            id: 'chat-s1',
            text: 'Loot Hyena Keys from wall key boxes inside Washington D.C. underground sewers (especially near Lincoln Memorial and Downtown East).',
          },
          {
            id: 'chat-s2',
            text: 'Open Hyena Caches in Downtown East (e.g., Grand Washington Hotel / MLK area) until SMG: Loaded Canister drops.',
          },
          {
            id: 'chat-s3',
            text: 'Open Hyena Caches in Federal Triangle (e.g., Jefferson Trade Center / alley caches) until SMG: Creative Magazine drops.',
          },
          {
            id: 'chat-s4',
            text: 'Open Hyena Caches in Judiciary Square (e.g., District Union Arena garage / nearby alley) until SMG: Modified Mods drops.',
          },
        ],
      },
      {
        id: 'chat-bp',
        title: 'Step 2 — Bank Headquarters Secret Vault Blueprint',
        summary: 'After holding all 3 parts, loot the hidden vault Hyena Cache during Bank Headquarters.',
        districtLandmark: 'Bank Headquarters (Normal or higher)',
        steps: [
          {
            id: 'chat-b1',
            text: 'Inside the office/executive meeting room midway through Bank Headquarters, slide open the secret panel behind the desk to grab the RFID Keycard.',
          },
          {
            id: 'chat-b2',
            text: 'Once you enter the main bank vault, turn left to a locked gold cage door and unlock it with the RFID Keycard.',
          },
          {
            id: 'chat-b3',
            text: 'Spend 1 Hyena Key on the Hyena Cache inside the cage to receive the Chatterbox Blueprint, then craft it at the White House.',
          },
        ],
      },
    ],
  },
  {
    id: 'exotic-liberty',
    category: 'exotic',
    area: 'True Sons Missions (Quest)',
    title: 'Liberty',
    subtitle: 'Exotic Pistol — 4 True Sons Mission Parts + D50 Crafting',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (Normal or higher, non-Invaded)',
    rewardSummary: 'Liberty Exotic Pistol (Liberty or Death — weak point & shield-break stacks)',
    checklistItems: [
      { id: 'ex-lib-1', label: 'Pistol: Trigger & Mechanism (Capitol Building)', kind: 'encounter' },
      { id: 'ex-lib-2', label: 'Pistol: Receiver & Paint Job (American History Museum)', kind: 'encounter' },
      { id: 'ex-lib-3', label: 'Pistol: Sight & Rail (ViewPoint Museum)', kind: 'encounter' },
      { id: 'ex-lib-4', label: 'Pistol: Grip & Tags + Blueprint (Space Admin HQ)', kind: 'encounter' },
      { id: 'ex-lib-5', label: 'High-End D50 Sidearm (Material)', kind: 'encounter' },
    ],
    sections: [
      {
        id: 'lib-order',
        title: 'Complete the 4 True Sons Missions in Order',
        summary: 'Run each mission on Normal or higher (standard True Sons, NOT Invaded).',
        districtLandmark: 'Capitol → American History → ViewPoint → Space Admin HQ',
        steps: [
          { id: 'lib-s1', text: '1. Capitol Building — defeat Captain Kendra Nelson to drop Pistol: Trigger & Mechanism.' },
          { id: 'lib-s2', text: '2. American History Museum — defeat Captain Briggs to drop Pistol: Receiver & Paint Job.' },
          { id: 'lib-s3', text: '3. ViewPoint Museum — defeat Sergeant Wade to drop Pistol: Sight & Rail.' },
          { id: 'lib-s4', text: '4. Space Administration HQ — defeat Master Sergeant Steve "Junior" Quiroz to drop Grip & Tags AND the Liberty Blueprint.' },
          { id: 'lib-s5', text: 'Farm or buy a standard High-End D50 pistol, then craft the Liberty at the Crafting Bench.' },
        ],
      },
    ],
  },
  {
    id: 'exotic-dodge-city',
    category: 'exotic',
    area: 'Inaya Project (Quest)',
    title: "Dodge City Gunslinger's Holster",
    subtitle: 'Exotic Holster — Fast Hands & Go West Project Chain',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (High Noon Saloon window: 12:00–13:00 in-game)',
    rewardSummary: "Dodge City Gunslinger's Holster (Quick Draw — massive holstered pistol charge)",
    checklistItems: [
      { id: 'ex-dc-1', label: 'Buy Project from Inaya & Clear Riverside Gas Station', kind: 'encounter' },
      { id: 'ex-dc-2', label: '3 Level-4 Control Points (Hyenas, Outcasts, True Sons)', kind: 'encounter' },
      { id: 'ex-dc-3', label: 'High Noon Saloon Showdown (12:00–13:00)', kind: 'encounter' },
    ],
    sections: [
      {
        id: 'dc-steps',
        title: 'Project Steps',
        summary: 'Purchase the "Go West, Young Agent" project from Inaya al-Khaliq at the White House.',
        districtLandmark: 'White House → West End → Level 4 CPs → East Mall',
        steps: [
          { id: 'dc-s1', text: 'Buy the "Go West, Young Agent" project from Inaya next to the Crafting Bench.' },
          { id: 'dc-s2', text: 'Capture Riverside Gas Station Control Point (West End) and loot the Fast Leather Belt from the supply room crate.' },
          { id: 'dc-s3', text: 'Donate the belt, then clear 1 Level 4 (Heroic) Control Point each for Hyenas, Outcasts, and True Sons to collect Ornate Leather, Inverted Leather, and Oiled Hammer Guards.' },
          { id: 'dc-s4', text: 'Check Photo Mode clock and enter the saloon directly east of the White House between 12:00 PM and 1:00 PM in-game time.' },
          { id: 'dc-s5', text: 'Defeat the Black Tusk boss wearing a cowboy hat to drop the Quick-Draw Rigger Holster, then craft Dodge City at the bench.' },
        ],
      },
    ],
  },
  {
    id: 'exotic-ridgeways-pride',
    category: 'exotic',
    area: 'The Summit (Project)',
    title: "Ridgeway's Pride",
    subtitle: 'Exotic Chest — 5 Summit Floor Brackets + Hunting Project',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time',
    rewardSummary: "Ridgeway's Pride Exotic Chest (Bleeding Edge — armor regen near bleeding enemies)",
    checklistItems: [
      { id: 'ex-rp-1', label: 'Vest 1–20: Normal Body Armor', kind: 'encounter' },
      { id: 'ex-rp-2', label: 'Vest 21–40: Hard Shoulder Pads', kind: 'encounter' },
      { id: 'ex-rp-3', label: 'Vest 41–60: Challenging Hunting Knife', kind: 'encounter' },
      { id: 'ex-rp-4', label: 'Vest 61–80: Heroic Flag Patch', kind: 'encounter' },
      { id: 'ex-rp-5', label: 'Vest 81–100: Legendary Dog Tags', kind: 'encounter' },
      { id: 'ex-rp-6', label: 'Clear Floor 100 & Complete Final Project', kind: 'encounter' },
    ],
    sections: [
      {
        id: 'rp-summit',
        title: 'Part 1 — Gather All 5 Components in The Summit',
        summary: 'Each part drops from the big sealed supply cache every 3 floors (use floor keys).',
        districtLandmark: 'The Summit (Floors 1–100)',
        steps: [
          { id: 'rp-s1', text: 'Open sealed Summit caches in floors 1–20 (Vest: Normal Body Armor), 21–40 (Hard Shoulder Pads), 41–60 (Challenging Hunting Knife), 61–80 (Heroic Flag Patch), and 81–100 (Legendary Dog Tags).' },
          { id: 'rp-s2', text: 'Reach and clear Floor 100 (defeat the Hunters) to unlock the "Ridgeway\'s Pride: Gathering" project.' },
        ],
      },
      {
        id: 'rp-project',
        title: 'Part 2 — Complete the Crafting Project',
        summary: 'Donate required talents/components and eliminate specific targets.',
        districtLandmark: 'Open World D.C. / NYC',
        steps: [
          { id: 'rp-p1', text: 'Donate 1 Weapon with Sadist talent, 1 Chest with Perfectly Unbreakable (Zero F\'s), and 1 Exotic Component.' },
          { id: 'rp-p2', text: 'Eliminate 3 Rogue Agents, 3 Hunters, and capture 3 Control Points for each faction (Hyenas, Outcasts, True Sons, Black Tusk, Cleaners, Rikers).' },
          { id: 'rp-p3', text: 'Craft Ridgeway\'s Pride at the White House Crafting Bench.' },
        ],
      },
    ],
  },
  {
    id: 'exotic-diamondback',
    category: 'exotic',
    area: 'Kenly College Expedition (Quest)',
    title: 'Diamondback',
    subtitle: 'Exotic Rifle — Clear All 3 Kenly College Investigation Wings',
    playerCount: '1–4 Players',
    timeWindow: 'Rotates Open Every ~2 Weeks',
    rewardSummary: 'Diamondback Exotic Rifle (Agonizing Bite — guaranteed crits on marked targets)',
    checklistItems: [
      { id: 'ex-db-1', label: 'Kenly Library Wing (3 Investigations)', kind: 'encounter' },
      { id: 'ex-db-2', label: 'Kenly Metro Station Wing (3 Investigations)', kind: 'encounter' },
      { id: 'ex-db-3', label: 'Kenly Student Union Wing (3 Investigations)', kind: 'encounter' },
      { id: 'ex-db-4', label: 'Loot Chapel Weapons Case', kind: 'encounter' },
    ],
    sections: [
      {
        id: 'db-steps',
        title: 'Expedition Steps',
        summary: 'Fast-travel to Kenly College via the Helicopter outside the White House when the expedition is open.',
        districtLandmark: 'Kenly College (Outside D.C.)',
        steps: [
          { id: 'db-s1', text: 'Complete all 3 investigations inside Kenly Library.' },
          { id: 'db-s2', text: 'Complete all 3 investigations inside Kenly Metro Station.' },
          { id: 'db-s3', text: 'Complete all 3 investigations inside Kenly Student Union.' },
          { id: 'db-s4', text: 'After all 9 investigations are finished, enter the unlocked Chapel courtyard and open the bright weapons case to claim Diamondback.' },
        ],
      },
    ],
  },
  {
    id: 'exotic-capacitor',
    category: 'exotic',
    area: 'The Summit Challenges (Quest)',
    title: 'Capacitor',
    subtitle: 'Exotic Assault Rifle — Complete Any 5 Summit Challenges',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time',
    rewardSummary: 'Capacitor Exotic AR (Capacitance — Skill Damage stacks + huge Skill Tier weapon DMG)',
    checklistItems: [
      { id: 'ex-cap-1', label: 'Activate & Complete Any 5 Summit Challenges', kind: 'encounter' },
    ],
    sections: [
      {
        id: 'cap-steps',
        title: 'Fastest Unlock Route',
        summary: 'You do not need high difficulty or Floor 100 — just finish 5 Ascent/Tactical challenges.',
        districtLandmark: 'The Summit',
        steps: [
          { id: 'cap-s1', text: 'Enter The Summit, open the Map menu, and select Challenges.' },
          { id: 'cap-s2', text: 'Pick 1 Ascent challenge and 1 Tactical challenge you can finish quickly (e.g., Weak Point breaks, Status kills, Skill kills).' },
          { id: 'cap-s3', text: 'Complete any 5 total challenges in one run — Capacitor is granted straight to your inventory automatically.' },
        ],
      },
    ],
  },
  {
    id: 'exotic-regulus',
    category: 'exotic',
    area: 'Operation Iron Horse Raid (Project)',
    title: 'Regulus',
    subtitle: 'Exotic Pistol — 2-Week Iron Horse Raid Crafting Project',
    playerCount: '8 Players',
    timeWindow: 'Weekly Raid Reset (Tue 08:00 UTC)',
    rewardSummary: 'Regulus Exotic Revolver (Regicide — massive headshot explosion)',
    checklistItems: [
      { id: 'ex-reg-1', label: 'Week 1: Clear Iron Horse to Unlock "Future Initiative" & "Foundry" Projects', kind: 'encounter' },
      { id: 'ex-reg-2', label: 'Week 2: Collect All 5 Regulus Parts from Iron Horse Bosses + Key Chest', kind: 'encounter' },
    ],
    sections: [
      {
        id: 'reg-steps',
        title: 'Iron Horse Project Chain',
        summary: 'Requires at least 2 weekly clears of Operation Iron Horse (Normal difficulty, NOT Discovery).',
        districtLandmark: 'Operation Iron Horse Raid',
        steps: [
          { id: 'reg-s1', text: 'Week 1: Complete Normal Iron Horse once to receive and finish the two gear-set donation projects (Foundry Bulwark & Future Initiative).' },
          { id: 'reg-s2', text: 'Week 2: Re-run Normal Iron Horse after Tuesday reset to loot all 5 Regulus components from the bosses and the end key chest.' },
          { id: 'reg-s3', text: 'Donate a standard D50 pistol and craft Regulus at the White House bench.' },
        ],
      },
    ],
  },
  {
    id: 'exotic-bighorn',
    category: 'exotic',
    area: 'Legendary Missions & Summit (Drop)',
    title: 'Bighorn',
    subtitle: 'Exotic Assault Rifle — Legendary Stronghold & Summit Floor 100 Boss',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (Legendary Difficulty)',
    rewardSummary: 'Bighorn Exotic AR (Big Game Hunter — massive scoped headshot damage)',
    checklistItems: [
      { id: 'ex-bh-1', label: 'Clear a Legendary Stronghold or Summit Floor 100 Boss (5% drop)', kind: 'encounter' },
    ],
    sections: [
      {
        id: 'bh-steps',
        title: 'Best Farming Method',
        summary: 'Drops exclusively from Legendary named final bosses (not Exotic Caches or standard loot pools).',
        districtLandmark: 'District Union · Capitol · Roosevelt · Tidal Basin · Manning · Summit 100',
        steps: [
          { id: 'bh-s1', text: 'Fastest farm: Set The Summit to Legendary and kill the Floor 100 boss (leave 1 enemy alive, wipe, and repeat — or farm District Union Arena Legendary).' },
          { id: 'bh-s2', text: '5% drop rate per Legendary boss kill (increased chances when squadmates share drops).' },
        ],
      },
    ],
  },
  {
    id: 'exotic-ouroboros',
    category: 'exotic',
    area: 'Paradise Lost Incursion (Drop)',
    title: 'Ouroboros',
    subtitle: 'Exotic SMG — Paradise Lost Weekly Box & Bosses',
    playerCount: '4 Players',
    timeWindow: 'Weekly Box Reset (Tue 08:00 UTC)',
    rewardSummary: 'Ouroboros Exotic SMG (Rule Them All — best-in-slot burst RPM & status mirror)',
    checklistItems: [
      { id: 'ex-our-1', label: 'Clear Paradise Lost Bosses (1% each) & Weekly Meret Box (10%)', kind: 'encounter' },
    ],
    sections: [
      {
        id: 'our-steps',
        title: 'Where It Drops',
        summary: 'Exclusive to the Paradise Lost 4-player Incursion at Meret Estate.',
        districtLandmark: 'Meret Estate (Paradise Lost Incursion)',
        steps: [
          { id: 'our-s1', text: 'Each boss in Paradise Lost (Wright, Johnson, Martinez) has a 1% chance to drop Ouroboros on every run.' },
          { id: 'our-s2', text: 'The weekly locked Meret Estate cache at the end has a 10% drop chance per character per week (reset every Tuesday 08:00 UTC).' },
        ],
      },
    ],
  },
  {
    id: 'exotic-eagle-bearer',
    category: 'exotic',
    area: 'Operation Dark Hours Raid (Drop)',
    title: 'Eagle Bearer',
    subtitle: 'Exotic Assault Rifle — Dark Hours End Chest / Bosses (+ Low DZ Chance)',
    playerCount: '8 Players',
    timeWindow: 'Weekly Raid Reset (Tue 08:00 UTC)',
    rewardSummary: 'Eagle Bearer Exotic AR (Tenacity — headshot damage delay survival)',
    checklistItems: [
      { id: 'ex-eb-1', label: 'Open Dark Hours End Chest (10% weekly) or Kill Bosses (1%)', kind: 'encounter' },
    ],
    sections: [
      {
        id: 'eb-steps',
        title: 'Where It Drops',
        summary: 'Best odds come from Operation Dark Hours (Normal difficulty). Also has a very low random drop chance in Dark Zones.',
        districtLandmark: 'Operation Dark Hours Raid (Washington National Airport)',
        steps: [
          { id: 'eb-s1', text: 'Complete Operation Dark Hours on Normal difficulty (not Discovery) and collect Raid Keys from hidden boxes throughout the raid.' },
          { id: 'eb-s2', text: 'Open the locked end cache after Razorback (10% chance per character per week) or farm boss drops (1% each).' },
        ],
      },
    ],
  },
  {
    id: 'exotic-ravenous',
    category: 'exotic',
    area: 'Operation Iron Horse Raid (Drop)',
    title: 'Ravenous',
    subtitle: 'Exotic Rifle — Iron Horse End Chest / Bosses (+ Low DZ Chance)',
    playerCount: '8 Players',
    timeWindow: 'Weekly Raid Reset (Tue 08:00 UTC)',
    rewardSummary: 'Ravenous Exotic Rifle (Geri and Freki — dual-barrel armor & explosive primers)',
    checklistItems: [
      { id: 'ex-rav-1', label: 'Open Iron Horse End Chest (10% weekly) or Kill Bosses (1%)', kind: 'encounter' },
    ],
    sections: [
      {
        id: 'rav-steps',
        title: 'Where It Drops',
        summary: 'Best odds come from Operation Iron Horse (Normal difficulty). Also has a very low random drop chance in Dark Zones.',
        districtLandmark: 'Operation Iron Horse Raid (Foundry)',
        steps: [
          { id: 'rav-s1', text: 'Complete Operation Iron Horse on Normal difficulty (not Discovery) and collect Raid Keys during the run.' },
          { id: 'rav-s2', text: 'Open the locked chest after Morozova (10% weekly per character) or farm boss kills (1% each).' },
        ],
      },
    ],
  },
  {
    id: 'exotic-vindicator',
    category: 'exotic',
    area: 'Descent NSA Tech Shop (Purchase)',
    title: 'Vindicator',
    subtitle: 'Exotic Rifle — Purchased With NSA Tech Credits from Descent',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time',
    rewardSummary: 'Vindicator Exotic Rifle (Ortiz Assault Interface — highlighted weak-spot amplifications)',
    checklistItems: [
      { id: 'ex-vin-1', label: 'Farm 350 NSA Tech Credits in Descent', kind: 'encounter' },
      { id: 'ex-vin-2', label: 'Buy Vindicator from the NSA Tech Station', kind: 'encounter' },
    ],
    sections: [
      {
        id: 'vin-steps',
        title: 'How to Unlock',
        summary: 'Earned directly through the Descent rogue-lite mode vendor — no RNG required.',
        districtLandmark: 'Descent Mode / White House NSA Station',
        steps: [
          { id: 'vin-s1', text: 'Play Descent (outside the White House or via the Mega Map) and defeat Nemesis/high loops to earn NSA Tech credits.' },
          { id: 'vin-s2', text: 'Interact with the NSA Tech station outside the Descent entrance and purchase Vindicator for 350 NSA Tech.' },
        ],
      },
    ],
  },
];
