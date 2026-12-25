import { EXOTIC_WALKTHROUGH_GUIDES } from './exoticWalkthroughs';

export type WalkthroughCategory = 'incursion' | 'raid' | 'hunter' | 'exotic';
export type HunterRegionId = 'dc' | 'nyc' | 'brooklyn' | 'central_park';

export interface WalkthroughStep {
  id: string;
  text: string;
  /** Optional expanded guidance shown beneath the step headline. */
  detail?: string;
  /** Optional lazy-loaded screenshot or reference image URL for this step. */
  imageUrl?: string;
  /** Optional short caption shown beneath `imageUrl`. */
  imageCaption?: string;
}

export interface WalkthroughSection {
  id: string;
  title: string;
  subtitle?: string;
  summary: string;
  /** Optional lazy-loaded hero image URL (e.g., Hunter mask or Boss render). */
  heroImageUrl?: string;
  /** Structured 5-Field Secret Hunter Metadata (Secret Hunters ONLY) */
  maskReward?: string;
  districtLandmark?: string;
  timeRequirement?: string;
  combatWarning?: string;
  calloutTip?: string;
  steps: WalkthroughStep[];
  /** Part B — Separate "Tips & Recommended Team Comp" callout rendered below mechanics (Incursions & Raids ONLY) */
  recommendedTeamComp?: string;
  tips?: string[];
}

export interface WalkthroughChecklistItem {
  id: string;
  label: string;
  kind: 'mask' | 'encounter';
}

export interface WalkthroughGuide {
  id: string;
  category: WalkthroughCategory;
  region?: HunterRegionId;
  area: string;
  title: string;
  subtitle: string;
  playerCount: string;
  timeWindow: string;
  rewardSummary: string;
  keyType?: 'ivory' | 'off_white' | 'ash' | 'nightmare';
  keyCount?: number;
  checklistItems: WalkthroughChecklistItem[];
  recommendedBuilds?: Array<{ role: string; loadout: string }>;
  sections: WalkthroughSection[];
}

export const HUNTER_REGION_META: Record<
  HunterRegionId,
  {
    id: HunterRegionId;
    title: string;
    subtitle: string;
    totalHunters: number;
    keyName: string;
    totalKeys: number;
    chestReward: string;
  }
> = {
  dc: {
    id: 'dc',
    title: 'Washington D.C.',
    subtitle: '12 Base Game Hunters · 8 Ivory Keys',
    totalHunters: 12,
    keyName: 'Ivory Keys',
    totalKeys: 8,
    chestReward: 'White House Ivory Chest — Shield Splinterer (Named F2000) & Ivory Weapon Dye',
  },
  nyc: {
    id: 'nyc',
    title: 'New York City (WONY)',
    subtitle: '13 Warlords Hunters · 8 Off-White Keys',
    totalHunters: 13,
    keyName: 'Off-White Keys',
    totalKeys: 8,
    chestReward: 'Haven Settlement Off-White Chest — Hunter-Killer (Named Golan Chest) & Full Black Dye',
  },
  brooklyn: {
    id: 'brooklyn',
    title: 'Brooklyn (Battle for Brooklyn)',
    subtitle: '8 Brooklyn Hunters · 8 Ash Keys',
    totalHunters: 8,
    keyName: 'Ash Keys',
    totalKeys: 8,
    chestReward: 'Brooklyn Ash Cache — Huntsman (Named FAMAS) & Hunter of Hunters Weapon Skin',
  },
  central_park: {
    id: 'central_park',
    title: 'Echoes of Central Park',
    subtitle: '4 Central Park Hunters · 4 Nightmare Keys',
    totalHunters: 4,
    keyName: 'Nightmare Keys',
    totalKeys: 4,
    chestReward:
      "Tower Settlement Gift Shop Nightmare Chest — Spectre's Named Gloves (+8.0% DTA) & Killer Weapon Skin",
  },
};

export const WALKTHROUGH_GUIDES: WalkthroughGuide[] = [
  // =========================================================================
  // PART 1A — INCURSIONS (4 PLAYERS — ZERO CHECKBOXES, MECHANICS FIRST + TIPS/COMP BOX)
  // =========================================================================
  {
    id: 'inc-paradise-lost',
    category: 'incursion',
    area: 'Meret Estate (4-Player Incursion)',
    title: 'Paradise Lost',
    subtitle:
      '4 Encounters · Entrance Turrets, Courtyard Tanker Defense, Charlie Wright Water Valves & Johnson/Martinez Dual-Boss Sync',
    playerCount: '4 Players',
    timeWindow: 'Any Time · Weekly Cache Reset (Tue 08:00 UTC)',
    rewardSummary: 'Ouroboros Exotic SMG (Weekly Meret Box / Boss Drop) + Wright Mask',
    checklistItems: [],
    sections: [
      {
        id: 'pl-sec-1',
        title: 'Encounter 1 — Entrance & Automated Turrets',
        subtitle: 'Disable Left & Right Turret Power Boxes Under Mortar Fire',
        summary:
          'Breach the Meret Estate driveway by clearing opening Cleaner patrols, flanking both automated mortar/machine-gun turrets, and destroying their attached weak-point power boxes to permanently shut them down.',
        steps: [
          {
            id: 'pl-1-1',
            text: 'Advance up the estate road and clear the initial Cleaner patrol while continuously relocating out of red overhead mortar impact circles.',
          },
          {
            id: 'pl-1-2',
            text: 'Split the squad into Left and Right flanking pairs so each side gains clear sightlines behind the outer barricades toward the two elevated automated turrets.',
          },
          {
            id: 'pl-1-3',
            text: 'Focus-fire the yellow weak-point power box mounted on the Left turret until it detonates, permanently disabling that turret and halting its fire lane.',
          },
          {
            id: 'pl-1-4',
            text: 'Repeat on the Right turret’s weak-point power box while intercepting Cleaner rushers and grenadiers pouring through the estate gate.',
          },
          {
            id: 'pl-1-5',
            text: 'Once both turrets are destroyed, eliminate the remaining Cleaner reinforcements in the driveway to unlock the front gate into the Courtyard.',
          },
        ],
        recommendedTeamComp: '3 DPS + 1 Healer',
        tips: [
          'Drop a Decoy near the driveway center to draw turret lock-on and mortar volleys while DPS players line up clean shots on the power boxes.',
          'Never stack behind the same piece of cover—spread laterally so a single mortar shell cannot down multiple teammates at once.',
          'Keep one player watching for rushing foam/bomb Cleaners while the others break the second turret box.',
        ],
      },
      {
        id: 'pl-sec-2',
        title: 'Encounter 2 — Courtyard & Fuel Tanker Defense',
        subtitle: 'Hold Left, Center & Right Lanes Around the Fuel Tanker',
        summary:
          'Protect the parked fuel tanker in the center courtyard from multi-directional Cleaner waves. If enemies overwhelm the perimeter and destroy the tanker, the encounter wipes and resets.',
        steps: [
          {
            id: 'pl-2-1',
            text: 'Position players to cover all three approach lanes around the fuel tanker—Left flank, Center driveway, and Right balcony/stairs—before triggering the wave.',
          },
          {
            id: 'pl-2-2',
            text: 'Immediately call out and eliminate Mortar Throwers, Suicide Rusher Bombers, and Elite Snipers first, as they deal the fastest burst damage to both the tanker and defenders.',
          },
          {
            id: 'pl-2-3',
            text: 'Watch the spawn doors on each flank and shatter Heavy Cleaner fuel tanks as soon as they step out, preventing them from walking flamethrowers onto the tanker.',
          },
          {
            id: 'pl-2-4',
            text: 'Monitor the fuel tanker’s integrity bar and clear lingering incendiary pools around cover between waves so teammates always have safe fallback angles.',
          },
          {
            id: 'pl-2-5',
            text: 'Hold all three lanes through the final heavy wave until the estate interior doors unlock and the checkpoint triggers.',
          },
        ],
        recommendedTeamComp: '3 DPS + 1 Healer (or 2 DPS + 1 Crowd Control + 1 Healer)',
        tips: [
          'Assign dedicated lane ownership (Left, Center, Right) with the Healer floating centrally so no spawn door goes unwatched.',
          'Hold crowd-control effects like Riot Foam or Blinder Firefly for spawn doors to trap Rushers and Heavies before they disperse.',
          'Burst down Mortar Throwers the instant you see their red arc indicator—ignoring them quickly forces everyone off the tanker.',
        ],
      },
      {
        id: 'pl-sec-3',
        title: 'Encounter 3 — Charlie Wright (Water Valve Boss)',
        subtitle: 'Douse Wright Under Overhead Water Pipes to Strip Flame Immunity',
        summary:
          'Charlie Wright is completely immune to damage while engulfed in his flame shield. Lure him directly underneath an active overhead water pipe and turn its matching red valve wheel to douse him, exposing a short damage window.',
        steps: [
          {
            id: 'pl-3-1',
            text: 'Clear opening Cleaner adds in the kitchen/banquet hall while one player establishes aggro on Charlie Wright—do not waste ammunition while his flame immunity shield is active.',
          },
          {
            id: 'pl-3-2',
            text: 'Identify an active overhead water pipe (marked by green/active pipe indicators) and send one teammate to stand ready at that pipe’s corresponding red wall valve wheel.',
          },
          {
            id: 'pl-3-3',
            text: 'The aggro holder kites Wright slowly until he stands directly beneath the overhead pipe spout and calls out the turn on comms.',
          },
          {
            id: 'pl-3-4',
            text: 'Turn the red valve wheel to douse Wright in water, breaking his flame immunity and opening a brief vulnerable DPS phase—all damage dealers unload immediately.',
          },
          {
            id: 'pl-3-5',
            text: 'Before his immunity returns, watch for his telegraphed ground-slam shockwave and spreading floor flames; evade outward so no one gets caught in burn tick damage.',
          },
          {
            id: 'pl-3-6',
            text: 'Clear the fresh wave of Cleaner adds that spawns after each phase, rotate to a fresh overhead water pipe, and repeat the douse-and-burn cycle until Charlie Wright is eliminated.',
          },
        ],
        recommendedTeamComp: '3 DPS + 1 Healer (Healer doubles as Valve Operator)',
        tips: [
          'Assign one dedicated Valve/Kite caller so nobody accidentally triggers a valve early before Wright is squarely under the pipe.',
          'Save burst cooldowns and full magazines until the water splash lands and Wright’s immunity icon visibly clears.',
          'Always clear room adds before starting the next water douse so stray flamethrowers do not interrupt the DPS window.',
        ],
      },
      {
        id: 'pl-sec-4',
        title: 'Encounter 4 — Johnson & Martinez (Dual-Boss Sync)',
        subtitle: 'Lower Both Bosses Evenly & Kill Within ~15 Seconds to Avoid Wipe',
        summary:
          'Johnson (heavy mortar/shield bruiser) and Martinez (high-ground sniper/drone operator) must be killed within roughly 15 seconds of each other. Killing either boss too early causes the survivor to enrage and trigger an unavoidable wipe.',
        steps: [
          {
            id: 'pl-4-1',
            text: 'Use solid hard cover around the outdoor courtyard to break line of sight whenever Martinez locks her red sniper laser onto a player.',
          },
          {
            id: 'pl-4-2',
            text: 'Immediately shoot down Martinez’s deployed explosive/attack drone swarms whenever they launch so they cannot flush the squad out of cover.',
          },
          {
            id: 'pl-4-3',
            text: 'Focus Johnson’s backpack weak point whenever he braces to launch mortars—breaking it interrupts his mortar barrage and opens brief stagger windows.',
          },
          {
            id: 'pl-4-4',
            text: 'Constantly reposition out of spreading oxygen/hazard zones across the courtyard while clearing Cleaner add waves between boss pushes.',
          },
          {
            id: 'pl-4-5',
            text: 'Lower Martinez down to roughly 10% health and STOP shooting her; shift full team focus to bring Johnson down to roughly 10% health as well.',
          },
          {
            id: 'pl-4-6',
            text: 'Once both bosses sit at low health, count down 3-2-1 and eliminate both Johnson and Martinez within 15 seconds of each other to complete Paradise Lost and unlock the weekly reward box.',
          },
        ],
        recommendedTeamComp: '3 DPS + 1 Healer',
        tips: [
          'Take Martinez down to ~10% first because she frequently repositions on ledges—leaving her low makes the final 15-second double-kill much cleaner.',
          'Keep a Healer hive or chem launcher ready near the back cover whenever hazard/oxygen zones shrink safe space.',
          'Never trigger damage-over-time effects on a low-health boss while waiting for the other boss’s health to catch up.',
        ],
      },
    ],
  },
  {
    id: 'inc-broken-rain',
    category: 'incursion',
    area: 'Steel Creek Dam & Hydroelectric (4-Player Incursion)',
    title: 'Broken Rain',
    subtitle:
      '5 Encounters · Lumber Yard (Lester), Patch Warhound/ATC Turret Bridge, Dwayne Steel, Turbine Hall (Iris EMP + T1–T4 Valves) & Marguerite Steel (Sluice Gates + C4)',
    playerCount: '4 Players',
    timeWindow: 'Any Time · Weekly Cache Reset (Tue 08:00 UTC)',
    rewardSummary: 'Steel & Sons ACR Exotic Rifle + Beats Per Minute Mask (Weekly Dam Cache / Boss Drop)',
    checklistItems: [],
    sections: [
      {
        id: 'br-sec-1',
        title: 'Encounter 1 — Lumber Yard & Lester Steel',
        subtitle: 'Clear Catwalk Snipers First, Kite Melee Boss & Break Weak Points',
        summary:
          'Battle through the Steel Creek Lumber Yard while neutralizing elevated catwalk snipers and controlling aggressive melee boss Lester Steel through coordinated kiting and weak-point staggers.',
        steps: [
          {
            id: 'br-1-1',
            text: 'At encounter start, immediately scan the elevated timber catwalks and eliminate all snipers before pushing into the central lumber stacks.',
          },
          {
            id: 'br-1-2',
            text: 'Designate one player to draw Lester Steel’s attention and kite him in wide loops away from the rest of the squad so his heavy melee swings never cleave teammates.',
          },
          {
            id: 'br-1-3',
            text: 'While Lester is being kited, remaining players focus-fire his exposed weak points to force staggers and open safe burn windows.',
          },
          {
            id: 'br-1-4',
            text: 'Whenever fresh reinforcement waves enter the yard, pause boss damage long enough to clear newly spawned upper catwalk snipers and flankers.',
          },
          {
            id: 'br-1-5',
            text: 'Finish Lester Steel and sweep remaining yard hostiles to open the access road onto the Steel Creek Dam bridge.',
          },
        ],
        recommendedTeamComp: '1 Tank/Kiter + 2 DPS + 1 Healer',
        tips: [
          'Strafe laterally around timber piles when kiting Lester—backpedaling in a straight line lets his lunge attacks connect.',
          'Call out every catwalk sniper spawn immediately; a single uncontested sniper can drop your kiter mid-loop.',
          'Use short bursts during his weak-point stagger animations so you still have full magazines when adds rush.',
        ],
      },
      {
        id: 'br-sec-2',
        title: 'Encounter 2 — Patch Warhound & ATC Turret Bridge Escort',
        subtitle: 'Escort Patch, Break All 4 ATC Turret Corners, Flip 2 Bridge Switches & Lower Crane',
        summary:
          'Escort the friendly Warhound "Patch" across the dam bridge while dismantling the massive ATC turret’s 4 corner weak points, flipping both bridge power switches, and lowering the crane bridge.',
        steps: [
          {
            id: 'br-2-1',
            text: 'Assign one player to remain continuously inside the proximity radius around friendly Warhound "Patch"—if nobody stays near Patch, it halts completely.',
          },
          {
            id: 'br-2-2',
            text: 'Move two players to elevated high-ground cover along the dam flanks to get clear angles on the large ATC turret blocking the bridge.',
          },
          {
            id: 'br-2-3',
            text: 'Destroy all 4 corner weak points mounted around the ATC turret to strip its defensive firepower and unlock bridge progression.',
          },
          {
            id: 'br-2-4',
            text: 'Locate and flip BOTH bridge power switches—Switch 1 on the lower bridge walkway and Switch 2 inside the upper control room.',
          },
          {
            id: 'br-2-5',
            text: 'Interact with the crane control panel to lower the crane bridge span across the gap, then escort Patch safely across to breach the next dam gate.',
          },
        ],
        recommendedTeamComp: '1 Escort/Healer + 3 DPS',
        tips: [
          'Have the Healer escort Patch with sustained healing while two DPS focus the 4 ATC turret corners and one agile DPS handles both bridge switches.',
          'Call out immediately if the escort player has to roll out of explosive fire so a teammate can step into Patch’s ring without stalling progress.',
          'Clear bridge grenadiers before climbing to the upper control room switch so you do not get trapped on the stairwell.',
        ],
      },
      {
        id: 'br-sec-3',
        title: 'Encounter 3 — Dwayne Steel (Frontal Shield & Rocket Turrets)',
        subtitle: 'Disable Rocket Turrets, Hold Frontal Aggro & Flank Backpack Weak Points',
        summary:
          'Dwayne Steel blocks almost all frontal fire with his heavy ballistic shield while automated rocket turrets shell the arena. Shut down the rocket turrets and create crossfire angles to destroy his rear backpack weak points.',
        steps: [
          {
            id: 'br-3-1',
            text: 'At the start of the fight, immediately locate and disable the surrounding rocket turrets so explosive barrages cannot flush your flankers out of cover.',
          },
          {
            id: 'br-3-2',
            text: 'Position one player directly in front of Dwayne Steel to hold his attention and keep his heavy ballistic shield pointed away from the rest of the squad.',
          },
          {
            id: 'br-3-3',
            text: 'Have flanking teammates swing behind Dwayne and destroy his glowing backpack weak points, staggering him and opening his shield for heavy burst damage.',
          },
          {
            id: 'br-3-4',
            text: 'Whenever reinforcement waves spawn or rocket turrets reactivate, immediately neutralize the turrets first before returning focus to Dwayne.',
          },
          {
            id: 'br-3-5',
            text: 'Maintain opposite-side crossfire until Dwayne Steel falls and the entrance to the Hydroelectric Turbine Hall unlocks.',
          },
        ],
        recommendedTeamComp: '1 Tank + 2 DPS + 1 Healer',
        tips: [
          'Never waste magazines shooting Dwayne’s front ballistic shield—position players in a triangle so his back is always exposed to at least two teammates.',
          'Treat reactivated rocket turrets as top priority; ignoring them turns the small arena into an unavoidable explosive zone.',
          'Keep the Tank slightly elevated or near solid pillars so Dwayne’s heavy pushes do not corner them against a wall.',
        ],
      },
      {
        id: 'br-sec-4',
        title: 'Encounter 4 — Turbine Hall & Iris Steel',
        subtitle: 'EMP Blue Faraday Shield Charges + Monitor T1–T4 & Turn Left/Right Water Valves',
        summary:
          'Inside the Hydroelectric Turbine Hall, prevent turbine overloads on two fronts: strip Iris Steel’s blue Faraday shield with an EMP effect whenever she charges a turbine, and relieve critical pressure alerts on monitors T1–T4 using the Left and Right water valves.',
        steps: [
          {
            id: 'br-4-1',
            text: 'Station two players watching the 4 control-room monitors displaying real-time pressure levels for Turbines T1, T2, T3, and T4.',
          },
          {
            id: 'br-4-2',
            text: 'Whenever a critical pressure alert flashes for T1 or T2, immediately run to and turn the Left water valve; whenever T3 or T4 flashes critical, immediately turn the Right water valve.',
          },
          {
            id: 'br-4-3',
            text: 'Watch Iris Steel closely on the turbine floor—whenever she activates her blue Faraday shield and sprints toward a turbine to overload it, hit her with an EMP effect to strip her shield and halt the charge.',
          },
          {
            id: 'br-4-4',
            text: 'Unload concentrated damage onto Iris during every post-EMP vulnerable window while keeping hostile adds from pinning down your valve runners.',
          },
          {
            id: 'br-4-5',
            text: 'Continue alternating EMP interrupts and T1–T4 valve releases until Iris Steel is defeated and the elevator to the Top of Dam opens.',
          },
        ],
        recommendedTeamComp: '1 EMP/Healer + 1 Valve/Tank + 2 DPS',
        tips: [
          'Save your EMP cooldown strictly for Iris’s blue Faraday turbine charges—never waste it on regular enemy waves.',
          'Call out "Left Valve (T1/T2)" or "Right Valve (T3/T4)" the moment a monitor turns amber so the valve runner arrives before critical overload.',
          'Having a backup EMP source on a second player guarantees you never miss an interrupt if Iris charges back-to-back.',
        ],
      },
      {
        id: 'br-sec-5',
        title: 'Encounter 5 — Marguerite Steel (Top of Dam)',
        subtitle: 'Press Green Sluice-Gate Buttons, Plant Elite Yellow C4 on 4 Resource Boxes & Finish Marguerite',
        summary:
          'Prevent a catastrophic dam sluice-gate wipe by pressing active green alarm buttons across the walkway, harvest dropped yellow C4 charges from elite enemies to blow up all 4 resource boxes before the countdown expires, and eliminate Marguerite Steel.',
        steps: [
          {
            id: 'br-5-1',
            text: 'Spread out along the dam crest and listen for sluice-gate closure alarms; immediately sprint to and press the glowing green sluice-gate alarm buttons before the gates finish closing (closing gates trigger an instant squad wipe).',
          },
          {
            id: 'br-5-2',
            text: 'Focus down elite enemies spawning across the dam walkway and immediately pick up the bright yellow C4 charges they drop upon death.',
          },
          {
            id: 'br-5-3',
            text: 'Carry each yellow C4 charge to one of the 4 marked resource boxes across the dam crest, plant it, and back clear as it detonates before the overall encounter timer expires.',
          },
          {
            id: 'br-5-4',
            text: 'Keep prioritizing green sluice-gate alarm buttons over boss or add damage throughout the entire C4 planting phase.',
          },
          {
            id: 'br-5-5',
            text: 'Once all 4 resource boxes are destroyed, regroup behind solid dam cover and focus-fire Marguerite Steel until she falls to complete Broken Rain.',
          },
        ],
        recommendedTeamComp: '1 Gate/C4 Runner + 2 DPS + 1 Healer',
        tips: [
          'Call out every dropped yellow C4 charge by location (Left, Center, Right) immediately so no charge sits idle on the ground.',
          'Green sluice-gate alarms always override DPS—abandon boss damage instantly to hit the button and save the run.',
          'Save high-burst damage for Marguerite’s final exposed phase after box #4 detonates so she cannot drag the fight into extra alarm cycles.',
        ],
      },
    ],
  },

  // =========================================================================
  // PART 1B — 8-PLAYER RAIDS (ZERO CHECKBOXES, MECHANICS FIRST + TIPS/COMP BOX)
  // =========================================================================
  {
    id: 'raid-dark-hours',
    category: 'raid',
    area: 'Washington National Airport (8-Player Raid)',
    title: 'Operation Dark Hours',
    subtitle:
      '4 Boss Encounters · Boomer Turrets & A/B/C/D Computers, Weasel/Ricochet/Dizzy Gas Swap, Buddy & Lucy 15% Overcharge & Razorback Generators/SAMs',
    playerCount: '8 Players',
    timeWindow: 'Any Time · Weekly Key Reset (Tue 08:00 UTC)',
    rewardSummary: 'Eagle Bearer Exotic AR (Dark Hours Final Chest / Boss Drop)',
    checklistItems: [],
    sections: [
      {
        id: 'dh-sec-1',
        title: 'Boss 1 — Maxime "Boomer" Gauthier',
        subtitle: 'Chest Heal Interrupt, Turret Backpack Stun & Central A/B/C/D Computers',
        summary:
          'Boomer is completely immune to normal gunfire and rapidly regenerates armor via his chest emitter. Interrupt his chest heal, lure him in front of a manned defensive turret to break his backpack weak point, and maintain the 4 central computers (A, B, C, D) so turrets stay online.',
        steps: [
          {
            id: 'dh-1-1',
            text: 'Watch Boomer’s chest plate continuously—the instant his chest emitter glows green/active, shoot it immediately to stop him from rapidly regenerating armor.',
          },
          {
            id: 'dh-1-2',
            text: 'Check the aggro eye icon above Boomer’s head; whoever holds aggro kites him into the direct firing cone of an active defensive turret manned by a teammate and turns Boomer’s back toward the gunner.',
          },
          {
            id: 'dh-1-3',
            text: 'The turret gunner shoots Boomer’s backpack weak point until it breaks, stripping his immunity and forcing him down to one knee for a brief open DPS window.',
          },
          {
            id: 'dh-1-4',
            text: 'All nearby players unload maximum damage while Boomer is downed (maximum 2 armor bars can be stripped per kneel before he stands back up and regains immunity).',
          },
          {
            id: 'dh-1-5',
            text: 'Between damage phases, watch the central terminal room for defense node alerts on Computers A, B, C, and D—interact with the indicated computers immediately so the defensive turrets do not power down.',
          },
          {
            id: 'dh-1-6',
            text: 'Clear add waves around the terminal perimeter and repeat the turret stun and computer defense cycle until Boomer is eliminated.',
          },
        ],
        recommendedTeamComp: '6 DPS + 2 Kiter/Computer Runners',
        tips: [
          'Assign 2 dedicated players to call computers A/B/C/D and coordinate Boomer’s kite path while the other 6 control adds and burst during knees.',
          'Never shoot the turret continuously into Boomer’s front—tap fire his backpack cleanly so the turret does not overheat before he kneels.',
          'Always call out who currently has Boomer’s aggro eye icon so the kiter can immediately guide him to the next ready turret.',
        ],
      },
      {
        id: 'dh-sec-2',
        title: 'Boss 2 — Weasel, Ricochet & Dizzy',
        subtitle: 'Orange/Purple Gas Debuffs, Dual Overhead Panel Sync & Weasel Finale',
        summary:
          'A central glass barrier divides the room into Orange (disorient/accuracy debuff) and Purple (damage/slow debuff) gas zones that periodically swap sides. Sync both colored control panels based on overhead screens to prevent a gas wipe, defeat Ricochet and Dizzy, then burn Weasel.',
        steps: [
          {
            id: 'dh-2-1',
            text: 'Split the 8-player squad 4 Left and 4 Right across the central barrier as Orange (disorient/accuracy debuff) and Purple (damage/slow debuff) gas clouds fill each side.',
          },
          {
            id: 'dh-2-2',
            text: 'Monitor your gas debuff stacks; when the gas swaps sides or stacks climb dangerously high, cross through the central plane doorway to the opposite side to cleanse stacks.',
          },
          {
            id: 'dh-2-3',
            text: 'When the gas lock alarm triggers, each side reads the matching symbol/color displayed on the overhead monitors above the central plane and stations a player on the matching control panel.',
          },
          {
            id: 'dh-2-4',
            text: 'Count down 3-2-1 on comms and press BOTH matching control panels simultaneously to vent the room and prevent a full-raid gas wipe.',
          },
          {
            id: 'dh-2-5',
            text: 'Eliminate both lieutenants—Ricochet and Dizzy—while staying on top of add waves and every synchronized panel cycle.',
          },
          {
            id: 'dh-2-6',
            text: 'Once both Ricochet and Dizzy are defeated, Weasel drops down into the arena—regroup, manage any lingering gas, and focus-fire Weasel before the room seals.',
          },
        ],
        recommendedTeamComp: '7 DPS + 1 Healer/Panel Caller (Split 4 Left / 4 Right)',
        tips: [
          'Keep comms crisp during panel checks—have one designated caller per side announce the overhead symbol and run a strict 3-2-1 press.',
          'Do not linger on the purple gas side with high stacks; rotating across early prevents sudden downs during lieutenant bursts.',
          'Save burst damage for the moment Weasel jumps down from his perch so he falls before another gas cycle activates.',
        ],
      },
      {
        id: 'dh-sec-3',
        title: 'Boss 3 — Buddy & Lucy',
        subtitle: 'Shared 15% Overcharge Meter, Lucy 360° Minigun Spin & Buddy Seeker Mines',
        summary:
          'Buddy (healing/seeker mine Warhound) and Lucy (360-degree spinning minigun Warhound) share a synchronized health/overcharge bar. Their armor/health must remain within roughly 15% of each other at all times or they trigger an instant Overcharge wipe.',
        steps: [
          {
            id: 'dh-3-1',
            text: 'Divide the raid evenly—4 players engaging Buddy and 4 players engaging Lucy—and position near solid hard cover around the hangar.',
          },
          {
            id: 'dh-3-2',
            text: 'Watch the shared white bracket/overcharge meter between their health bars on the HUD at all times; if either Warhound pulls more than ~15% ahead, immediately stop shooting that side or Overcharge will wipe the raid.',
          },
          {
            id: 'dh-3-3',
            text: 'Whenever Lucy charges up her loud 360-degree spinning minigun sweep, call it out immediately and duck completely behind hard cover until the spin ends.',
          },
          {
            id: 'dh-3-4',
            text: 'Whenever Buddy deploys rolling seeker mines or activates his healing station, destroy the mines/station quickly and keep Buddy’s health pace matched to Lucy’s.',
          },
          {
            id: 'dh-3-5',
            text: 'Bring both Buddy and Lucy smoothly down together inside the 15% threshold and finish them simultaneously to unlock the tarmac.',
          },
        ],
        recommendedTeamComp: '4 DPS on Buddy + 3 DPS & 1 Healer/Tank on Lucy',
        tips: [
          'Assign one Raid Leader to watch ONLY the center overcharge meter and call "Hold Buddy" or "Hold Lucy" before either side breaches the 15% gap.',
          'Lead Lucy near the entrance pillars or laptop cover so everyone on her side has instant 360-degree spin protection.',
          'Avoid lingering damage-over-time effects near the end so neither Warhound accidentally dips ahead and triggers Overcharge.',
        ],
      },
      {
        id: 'dh-sec-4',
        title: 'Boss 4 — Razorback',
        subtitle: '4 Generators (1–4), Front/Rear Grille Bolts, Weak Points, Heavy Chungas & 4 SAM Launchers',
        summary:
          'Charge all 4 numbered generators simultaneously to open Razorback’s armor grilles, fire explosive/crossbow bolts into both front and rear grilles to expose weak points, intercept Heavy Chungas before they reach a computer, and destroy all 4 perimeter SAM missile launchers.',
        steps: [
          {
            id: 'dh-4-1',
            text: 'Assign pairs to Generators 1, 2, 3, and 4 around Razorback; one player from each pair steps into their generator circle simultaneously and holds position until all 4 circles charge to 100%.',
          },
          {
            id: 'dh-4-2',
            text: 'When Razorback’s front and rear armor plates open at 100%, designated runners immediately fire a crossbow/explosive bolt into BOTH the open front grille and open rear grille.',
          },
          {
            id: 'dh-4-3',
            text: 'Once the grilles blow open, destroy the glowing top weak point (front and rear) to expose the side battery panels, then focus-fire the exposed battery panels to strip a full health bar.',
          },
          {
            id: 'dh-4-4',
            text: 'Between and during every phase, immediately call out and kill Heavy Chungas the moment they spawn—if a Heavy Chunga reaches any generator computer, he triggers an instant raid wipe.',
          },
          {
            id: 'dh-4-5',
            text: 'Clear Razorback’s swarming explosive drones continuously so generator holders do not get forced out of their charging circles.',
          },
          {
            id: 'dh-4-6',
            text: 'After the final armor bar breaks, sprint out to all 4 perimeter corners and destroy all 4 SAM missile launchers before their countdown finishes and fires a wipe salvo.',
          },
        ],
        recommendedTeamComp: '6 DPS + 2 Support/Healers (Paired 2-2-2-2 on Generators 1–4, 2 Crossbow/Explosive Runners)',
        tips: [
          'Heavy Chungas and the final 4 SAM launchers ALWAYS take absolute priority over extra damage on Razorback.',
          'Inside each generator pair, designate one player as "Circle Holder" and the partner as "Add/Drone Clear & Chunga Interception."',
          'Keep Crossbow/explosive bolt users topped off on ammo between phases so neither front nor rear grille is ever missed.',
        ],
      },
    ],
  },
  {
    id: 'raid-iron-horse',
    category: 'raid',
    area: 'Foundry (8-Player Raid)',
    title: 'Operation Iron Horse',
    subtitle:
      '4 Boss Encounters · Lt. Gray Slag Traps, Capt. Fieser Glass Control Room & Crucible, Maj. Williams Keys/Valves & Col. Morozova Train/RPGs',
    playerCount: '8 Players',
    timeWindow: 'Any Time · Weekly Key Reset (Tue 08:00 UTC)',
    rewardSummary: 'Ravenous Exotic Rifle & Regulus Exotic Pistol Project (Foundry)',
    checklistItems: [],
    sections: [
      {
        id: 'ih-sec-1',
        title: 'Boss 1 — Lieutenant Gray',
        subtitle: 'Overhead Molten Slag Traps, Synchronized Control Switches & Backpack Weak Point',
        summary:
          'Lieutenant Gray is protected by heavy armor immunity until stunned beneath the Foundry yard’s overhead molten slag/water traps or staggered via his backpack weak point. Coordinate twin switch pulls while controlling yard adds.',
        steps: [
          {
            id: 'ih-1-1',
            text: 'Clear opening True Sons add waves across the Foundry yard while one kiter establishes aggro on Lieutenant Gray.',
          },
          {
            id: 'ih-1-2',
            text: 'Shoot Gray’s exposed backpack weak point whenever he faces away to disrupt his shield/healing and stagger him.',
          },
          {
            id: 'ih-1-3',
            text: 'Guide Gray until he stands squarely underneath the active overhead molten slag/water trap lane while two teammates stand ready at the twin control switches.',
          },
          {
            id: 'ih-1-4',
            text: 'Pull BOTH control switches simultaneously on a 3-2-1 countdown to drop the overhead slag trap directly onto Lieutenant Gray.',
          },
          {
            id: 'ih-1-5',
            text: 'Unload full team burst damage during his stunned vulnerable window, then clear fresh yard reinforcements and repeat until Lieutenant Gray falls.',
          },
        ],
        recommendedTeamComp: '6 DPS + 1 Tank/Kiter + 1 Healer',
        tips: [
          'Wait until Gray is completely centered under the trap lane before calling the dual switch pull—triggering early wastes a full cycle.',
          'Clear flankers and snipers right before dropping the trap so all 6 DPS players can focus unimpeded during the stun.',
          'Rotate the kiter smoothly around cover so Gray never pushes DPS players out of their firing lanes.',
        ],
      },
      {
        id: 'ih-sec-2',
        title: 'Boss 2 — Captain Fieser (Foundry & Crucible)',
        subtitle: 'Glass Control Room Symbol Calls (A/B/C), Electrical Boxes, Water Valves & Crucible Cooling',
        summary:
          'Prevent the Foundry crucible from reaching 100% heat (instant wipe) by coordinating one player inside the glass Control Room with outside zone teams (A, B, C) to shoot matching electrical boxes, turn water valves, and load crucible buckets until Fieser exits his booth.',
        steps: [
          {
            id: 'ih-2-1',
            text: 'Station one player inside the glass Control Room to monitor room heat, read active symbol/letter codes across zones A, B, and C, and call out required actions.',
          },
          {
            id: 'ih-2-2',
            text: 'Assign outside players to zones A, B, and C; whenever the Control Room calls a symbol or letter code, immediately shoot the matching electrical box in that zone.',
          },
          {
            id: 'ih-2-3',
            text: 'When water pressure codes appear on the Control Room monitors, turn the matching zone water valves and load the crucible buckets to cool the molten steel before room heat reaches 100% (wipe).',
          },
          {
            id: 'ih-2-4',
            text: 'Protect the Control Room windows and clear heavy enemies attempting to sabotage outside valves or ambush the code runners.',
          },
          {
            id: 'ih-2-5',
            text: 'Once the crucible is fully cooled, Captain Fieser steps out of his armored booth into the foundry floor—immediately focus his backpack weak point and unload maximum DPS.',
          },
          {
            id: 'ih-2-6',
            text: 'Eliminate Captain Fieser before crucible heat climbs back to critical levels to clear Encounter 2.',
          },
        ],
        recommendedTeamComp: '1 Control Room Caller + 1 Healer + 1 Tank + 5 DPS (Anchored to Zones A, B & C)',
        tips: [
          'Keep voice comms quiet so ONLY the Control Room player calls out symbols, electrical boxes, and pressure valves.',
          'Anchor specific players to Zones A, B, and C so nobody runs across the foundry floor wasting precious cooling seconds.',
          'Watch for the sniper/RPG enemies on upper walkways who can quickly down zone anchors if left uncontested.',
        ],
      },
      {
        id: 'ih-sec-3',
        title: 'Boss 3 — Major Williams',
        subtitle: 'Red & Blue Diagnostic Keys, Matching Consoles & Diagnostic Pipe Valve Callouts',
        summary:
          'Drop Major Williams’ immunity shield by farming red and blue diagnostic keys from elite enemies, slotting them into color-matched consoles, and venting exact steam/pressure pipe valves called out by the central diagnostic terminal.',
        steps: [
          {
            id: 'ih-3-1',
            text: 'Clear arena add waves and focus down elite enemies to drop Red and Blue diagnostic keys onto the floor.',
          },
          {
            id: 'ih-3-2',
            text: 'Pick up each dropped key and insert it immediately into its matching Red or Blue diagnostic console around the foundry chamber.',
          },
          {
            id: 'ih-3-3',
            text: 'Have the diagnostic runner inspect the central diagnostic terminal to read which exact steam/pressure pipe valves must be turned.',
          },
          {
            id: 'ih-3-4',
            text: 'Call out the listed pipe valves clearly and have assigned players turn those exact valves rapidly to vent steam pressure and strip Major Williams’ immunity shield.',
          },
          {
            id: 'ih-3-5',
            text: 'Focus-fire Major Williams during every unshielded DPS window while clearing healing medics and elevated snipers between cycles until he is defeated.',
          },
        ],
        recommendedTeamComp: '1 Diagnostic Runner + 1 Healer + 6 DPS',
        tips: [
          'Call out dropped Red and Blue keys by exact location immediately so runners scoop and slot them without stalling.',
          'Prioritize enemy medics and snipers between valve rotations so diagnostic runners stay safe while reading the central terminal.',
          'Learn the pipe valve labels around the chamber before starting the encounter so every callout takes only seconds to execute.',
        ],
      },
      {
        id: 'ih-sec-4',
        title: 'Boss 4 — Colonel Morozova (Iron Horse Train)',
        subtitle: 'Rocket Heavy RPGs on Train Turrets/Armor, Rail Key Defense, Rolling Bombs & Mortar Phases',
        summary:
          'Dismantle the armored Iron Horse train using RPGs dropped by rocket heavies, defend the central rail key console from rushers, intercept rolling train bombs before they hit the front gate, and burn Colonel Morozova once the train’s armor plates are stripped.',
        steps: [
          {
            id: 'ih-4-1',
            text: 'Immediately eliminate spawning rocket heavies around the railyard and pick up their dropped single-shot RPG launchers.',
          },
          {
            id: 'ih-4-2',
            text: 'Fire dropped RPGs into the Iron Horse train’s mounted mortar turrets and heavy side armor plating to strip its defenses and advance phases.',
          },
          {
            id: 'ih-4-3',
            text: 'Station a dedicated defender at the central rail key and control console to stop enemy rushers from interrupting the console while dodging incoming red mortar circles.',
          },
          {
            id: 'ih-4-4',
            text: 'Whenever the train launches rolling rail bombs down the track toward the front gate, call them out immediately and shoot/destroy them before they impact the gate (gate breach causes a wipe).',
          },
          {
            id: 'ih-4-5',
            text: 'Continue dodging mortar barrages and firing dropped RPGs until all train armor plates and turrets are destroyed.',
          },
          {
            id: 'ih-4-6',
            text: 'Once the Iron Horse train is disabled and Morozova is fully exposed, converge and focus-fire Colonel Morozova to complete Operation Iron Horse.',
          },
        ],
        recommendedTeamComp: '1 Tank (Key/Gate Control) + 1 Healer + 6 DPS (2 Dedicated RPG Shooters)',
        tips: [
          'Call out every dropped RPG immediately—leaving train mortar turrets alive floods the yard with lethal red circles.',
          'Keep the Tank glued to the central rail key and front-gate sightline so neither rushers nor rolling train bombs slip past.',
          'Move cleanly out of red mortar telegraphs before aiming an RPG shot so you do not lose the launcher mid-fire.',
        ],
      },
    ],
  },

  // =========================================================================
  // PART 2A — WASHINGTON D.C. SECRET HUNTERS (12 HUNTERS — 8 IVORY KEYS)
  // =========================================================================
  {
    id: 'hunter-dc-demon',
    category: 'hunter',
    region: 'dc',
    area: 'Downtown East (Washington D.C.)',
    title: 'Demon Hunter',
    subtitle: '4 Atrium Courtyard Windows Shot Strictly Top-to-Bottom',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (Day or Night)',
    rewardSummary: 'Demon Mask — 1 Ivory Key',
    keyType: 'ivory',
    keyCount: 1,
    checklistItems: [{ id: 'mask-dc-demon', label: 'Demon Mask — 1 Ivory Key', kind: 'mask' }],
    sections: [
      {
        id: 'dc-demon',
        title: 'Demon Hunter — 4 Courtyard Window Targets',
        subtitle: 'East of MLK Memorial Library Control Point',
        maskReward: 'Demon Mask — 1 Ivory Key',
        districtLandmark:
          'Downtown East · Open-air multi-story atrium courtyard directly east of MLK Memorial Library Control Point (fast-travel to MLK Library or Final Epiphany Safe House)',
        timeRequirement: 'Any Time (Day or Night)',
        combatWarning:
          'Uses Jammer Pulse, Stinger Hive, and high-burst SMG/Assault Rifle fire; hacks deployed turrets and striker drones immediately.',
        summary:
          'Climb to the upper walkway inside the Downtown East open-air atrium building and shoot the 4 yellow paper silhouette targets hanging in the opposite glass windows strictly from Top to Bottom.',
        steps: [
          {
            id: 'dc-demon-1',
            text: 'Fast-travel to MLK Memorial Library Control Point (or Final Epiphany Safe House) and head directly east into the large open-air atrium courtyard building.',
          },
          {
            id: 'dc-demon-2',
            text: 'Clear any roaming Hyena enemies inside the atrium so you have an uninterrupted shooting line.',
          },
          {
            id: 'dc-demon-3',
            text: 'Take the escalators up to the top atrium balcony and face the opposite wall of glass windows showing 4 yellow paper silhouette targets arranged vertically.',
          },
          {
            id: 'dc-demon-4',
            text: 'Using a single-shot Rifle or Pistol, shoot all 4 targets strictly from TOP to BOTTOM: 4th floor (highest) → 3rd floor → 2nd floor → 1st floor (lowest).',
          },
          {
            id: 'dc-demon-5',
            text: 'Demon Hunter spawns immediately in a puff of smoke on the ground floor of the courtyard—defeat him to collect the Demon Mask and 1 Ivory Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-dc-crimson',
    category: 'hunter',
    region: 'dc',
    area: 'Downtown East (Washington D.C.)',
    title: 'Crimson Hunter',
    subtitle: 'Interact With Two Courtyard Reception Desk Phones',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (Day or Night)',
    rewardSummary: 'Crimson Mask — 1 Ivory Key',
    keyType: 'ivory',
    keyCount: 1,
    checklistItems: [{ id: 'mask-dc-crimson', label: 'Crimson Mask — 1 Ivory Key', kind: 'mask' }],
    sections: [
      {
        id: 'dc-crimson',
        title: 'Crimson Hunter — Dual Courtyard Desk Phones',
        subtitle: 'Square Office Courtyard Southwest of District Union Arena',
        maskReward: 'Crimson Mask — 1 Ivory Key',
        districtLandmark:
          'Downtown East · Large square interior office courtyard directly southwest of District Union Arena (north of F St NW & 4th St NW)',
        timeRequirement: 'Any Time (Day or Night)',
        combatWarning:
          'Deploys Repair Drone, Firestarter Chem Launcher, and Jammer Pulse; aggressively rushes through courtyard cover.',
        summary:
          'Activate the reception desk computer/phone on the southern interior lobby of the office courtyard complex, then immediately cross the courtyard and interact with the second ringing phone in the northern room.',
        steps: [
          {
            id: 'dc-crimson-1',
            text: 'Fast-travel to District Union Arena and walk directly southwest into the enclosed square courtyard building complex.',
          },
          {
            id: 'dc-crimson-2',
            text: 'Clear any Hyena patrols inside the courtyard so they cannot interrupt your interactions.',
          },
          {
            id: 'dc-crimson-3',
            text: 'Enter the southern interior lobby through the open doors, walk behind the reception counter, and interact with the glowing computer/desk phone.',
          },
          {
            id: 'dc-crimson-4',
            text: 'Sprint straight across the open central courtyard into the opposite northern lobby room and interact with the ringing phone on the reception desk.',
          },
          {
            id: 'dc-crimson-5',
            text: 'Crimson Hunter spawns immediately in the center of the courtyard in a cloud of smoke—defeat him to claim the Crimson Mask and 1 Ivory Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-dc-federal-triangle',
    category: 'hunter',
    region: 'dc',
    area: 'West Potomac Park / Federal Triangle Border (D.C.)',
    title: 'Ghoul Hunter',
    subtitle: 'Night Sewer Map Laptop → Shoot Flickering Water-Pool Lightbulb',
    playerCount: '1–4 Players',
    timeWindow: 'Nighttime 21:00–05:00',
    rewardSummary: 'Ghoul Mask — 1 Ivory Key',
    keyType: 'ivory',
    keyCount: 1,
    checklistItems: [{ id: 'mask-dc-ghoul', label: 'Ghoul Mask — 1 Ivory Key', kind: 'mask' }],
    sections: [
      {
        id: 'dc-ghoul',
        title: 'Ghoul Hunter — Underground Sewer Laptop & Lightbulb',
        subtitle: 'Sewer Entrance North of Lincoln Memorial / Flooded Basin',
        maskReward: 'Ghoul Mask — 1 Ivory Key',
        districtLandmark:
          'West Potomac Park · Underground sewer tunnel north of Lincoln Memorial (fast-travel to Lincoln Memorial or Flooded Levee CP) → Outdoor flooded basin water pool directly northwest',
        timeRequirement: 'Nighttime 21:00–05:00 (Verify via Photo Mode Clock)',
        combatWarning:
          'Uses Jammer Pulse, Stinger Hive, and Oxidizer Chem Launcher in a tight flooded arena with minimal hard cover.',
        summary:
          'At night (21:00–05:00), descend into the sewer tunnel north of Lincoln Memorial, interact with the map laptop, climb back out to the nearby water pool with the single flickering lightbulb, and shoot the lightbulb.',
        steps: [
          {
            id: 'dc-ghoul-1',
            text: 'Open Photo Mode to confirm in-game time is strictly between 21:00 and 05:00.',
          },
          {
            id: 'dc-ghoul-2',
            text: 'Fast-travel to Lincoln Memorial, head north toward the underground sewer hatch near the flooded park edge, and climb down the ladder.',
          },
          {
            id: 'dc-ghoul-3',
            text: 'Follow the tunnel into the lit subterranean office room and interact with the glowing laptop on the desk (a map appears with a glowing red skull icon).',
          },
          {
            id: 'dc-ghoul-4',
            text: 'Climb back up to street level and walk northwest to the shallow outdoor flooded pool with a lone wooden post holding a single flickering hanging lightbulb.',
          },
          {
            id: 'dc-ghoul-5',
            text: 'Shoot out the flickering hanging lightbulb—Ghoul Hunter spawns instantly at the pool edge. Defeat him for the Ghoul Mask and 1 Ivory Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-dc-judiciary-square',
    category: 'hunter',
    region: 'dc',
    area: 'West End / Judiciary Border (Washington D.C.)',
    title: 'Midas & Revenant Hunters (2)',
    subtitle: 'Perform /jumpingjacks Inside the Outdoor Courtyard Pool at Night',
    playerCount: '1–4 Players',
    timeWindow: 'Nighttime 21:00–05:00',
    rewardSummary: 'Midas Mask, Revenant Mask — 1 Ivory Key',
    keyType: 'ivory',
    keyCount: 1,
    checklistItems: [
      { id: 'mask-dc-midas', label: 'Midas Mask — Shared Ivory Key', kind: 'mask' },
      { id: 'mask-dc-revenant', label: 'Revenant Mask — 1 Ivory Key (Duo)', kind: 'mask' },
    ],
    sections: [
      {
        id: 'dc-midas-rev',
        title: 'Midas & Revenant — Dual Pool Emote Ambush',
        subtitle: 'Outdoor Swimming Pool Behind Potomac Relief Camp (West End)',
        maskReward: 'Midas Mask & Revenant Mask — 1 Ivory Key',
        districtLandmark:
          'West End · Sunken outdoor swimming pool courtyard directly southeast of Potomac Event Center / inside the apartment block east of 24th St NW & M St NW',
        timeRequirement: 'Nighttime 21:00–05:00',
        combatWarning:
          '2 Hunters simultaneously! Both spam Jammer Pulse, Stinger Hives, Sniper Turrets, and heavy melee axes in a cramped courtyard—do NOT deploy hackable turrets/drones.',
        summary:
          'At night (21:00–05:00), enter the sunken outdoor swimming pool courtyard in West End, stand inside the pool center, and execute the /jumpingjacks emote to summon both Midas and Revenant at once.',
        steps: [
          {
            id: 'dc-mr-1',
            text: 'Verify in-game time is between 21:00 and 05:00 via Photo Mode and assign the "Jumping Jacks" (/jumpingjacks) emote to your emote wheel.',
          },
          {
            id: 'dc-mr-2',
            text: 'Travel to West End (just southeast of Potomac Event Center / north of Foggy Bottom border) and enter the courtyard containing the empty/shallow outdoor swimming pool.',
          },
          {
            id: 'dc-mr-3',
            text: 'Clear any open-world patrols outside the courtyard so you have a safe retreat path back toward the street.',
          },
          {
            id: 'dc-mr-4',
            text: 'Step down into the center of the swimming pool and perform the /jumpingjacks emote until your HUD glitches with static.',
          },
          {
            id: 'dc-mr-5',
            text: 'Both Midas and Revenant spawn simultaneously right beside the pool—focus-fire one down quickly using Riot Foam or Banshee Pulse to claim both masks and 1 Ivory Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-dc-east-mall',
    category: 'hunter',
    region: 'dc',
    area: 'East Mall (Washington D.C.)',
    title: 'Diamond, Death, Cross & Phantom Hunters (4)',
    subtitle: 'Coffee Shop Counter Lever → Run Laps Around Lit Christmas Tree at Night',
    playerCount: '1–4 Players (Group Recommended)',
    timeWindow: 'Nighttime 21:00–05:00',
    rewardSummary: 'Diamond, Death, Cross & Phantom Masks — 1 Ivory Key',
    keyType: 'ivory',
    keyCount: 1,
    checklistItems: [
      { id: 'mask-dc-diamond', label: 'Diamond Mask (Christmas Tree Squad)', kind: 'mask' },
      { id: 'mask-dc-death', label: 'Death Mask (Christmas Tree Squad)', kind: 'mask' },
      { id: 'mask-dc-cross', label: 'Cross Mask (Christmas Tree Squad)', kind: 'mask' },
      { id: 'mask-dc-phantom', label: 'Phantom Mask — 1 Ivory Key (4-Squad)', kind: 'mask' },
    ],
    sections: [
      {
        id: 'dc-christmas-4',
        title: '4-Hunter Christmas Tree Squad',
        subtitle: 'Holiday Plaza North of Sinkhole / South of Capitol Building',
        maskReward: 'Diamond, Death, Cross & Phantom Masks — 1 Ivory Key',
        districtLandmark:
          'East Mall · Courtyard plaza with the large lit Christmas tree directly northeast of The Sinkhole Control Point (between 4th St SW & 3rd St SW, south of Independence Ave)',
        timeRequirement: 'Nighttime 21:00–05:00',
        combatWarning:
          '4 Hunters spawn together! Heavy EMP Jammer Pulse spam, Shock Ammo, Stinger Hives, Oxidizer clouds, and Repair Drones—if left unchecked, individual Hunters will sprint away and despawn.',
        summary:
          'At night (21:00–05:00), pull the hidden lever behind the counter inside the small coffee shop facing the East Mall Christmas Tree plaza, then immediately run 1–2 full circles around the Christmas tree to spawn all 4 Hunters at once.',
        steps: [
          {
            id: 'dc-em-1',
            text: 'Set World Difficulty to Normal if solo, confirm night time (21:00–05:00) via Photo Mode, and travel to the Christmas Tree courtyard plaza northeast of The Sinkhole Control Point.',
          },
          {
            id: 'dc-em-2',
            text: 'Clear all roaming enemies in the plaza and nearby streets so friendly Control Point patrols can help pull aggro during the fight.',
          },
          {
            id: 'dc-em-3',
            text: 'Enter the small coffee shop/restaurant building directly facing the Christmas tree, step behind the front register counter, and pull the interactive wall lever.',
          },
          {
            id: 'dc-em-4',
            text: 'Sprint straight back outside to the lit Christmas tree and run 1–2 continuous full laps closely around the base of the tree.',
          },
          {
            id: 'dc-em-5',
            text: 'Four clouds of black smoke erupt simultaneously around the tree, spawning Diamond, Death, Cross, and Phantom—burst them down one by one before any flee to earn all 4 masks and 1 Ivory Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-dc-constitution-hall',
    category: 'hunter',
    region: 'dc',
    area: 'Southwest / Constitution Hall Border (D.C.)',
    title: 'Wraith Hunter',
    subtitle: 'Shoot Out Right Memorial Floodlight → Perform /salute Facing Flag Wall at Night',
    playerCount: '1–4 Players',
    timeWindow: 'Nighttime 21:00–05:00',
    rewardSummary: 'Wraith Mask — 1 Ivory Key',
    keyType: 'ivory',
    keyCount: 1,
    checklistItems: [{ id: 'mask-dc-wraith', label: 'Wraith Mask — 1 Ivory Key', kind: 'mask' }],
    sections: [
      {
        id: 'dc-wraith',
        title: 'Wraith Hunter — Memorial Flag Wall Salute',
        subtitle: 'Illuminated Flag Memorial Pool (Southwest Sector)',
        maskReward: 'Wraith Mask — 1 Ivory Key',
        districtLandmark:
          'Southwest · Large American Flag Memorial Wall & shallow reflecting pool east of Space Administration HQ / southwest of Air & Space Museum (near 7th St SW & Maryland Ave SW)',
        timeRequirement: 'Nighttime 21:00–05:00',
        combatWarning:
          'Uses Jammer Pulse, Explosive Seeker Mines, and high-caliber shotgun/rifle bursts; spawns directly behind/beside the wall with instant aggro.',
        summary:
          'At night (21:00–05:00), shoot out the single bright active floodlight illuminating the right side of the Memorial Flag Wall, step onto the shallow pool rim facing the flags, and execute the /salute emote.',
        steps: [
          {
            id: 'dc-wr-1',
            text: 'Confirm in-game time is between 21:00 and 05:00 using Photo Mode and equip the "Salute" (/salute) emote on your wheel.',
          },
          {
            id: 'dc-wr-2',
            text: 'Travel to the large Memorial Wall lined with American flags and a shallow reflecting pool in Southwest (east of Space Administration HQ).',
          },
          {
            id: 'dc-wr-3',
            text: 'Locate the two floodlights at the base of the wall—one is already broken; shoot out the single working bright floodlight on the right side so the wall goes dark.',
          },
          {
            id: 'dc-wr-4',
            text: 'Step directly in front of the center of the dark memorial wall (standing on the rim/inside the shallow pool facing the flags) and perform /salute.',
          },
          {
            id: 'dc-wr-5',
            text: 'Your HUD glitches with static and Wraith spawns immediately in smoke near the memorial—defeat him for the Wraith Mask and 1 Ivory Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-dc-west-potomac',
    category: 'hunter',
    region: 'dc',
    area: 'East Mall / West Potomac Border (D.C.)',
    title: 'Specter Hunter',
    subtitle: 'Shoot All 13 Unbroken Lower Window Panes Left-to-Right From White Cargo Truck',
    playerCount: '1–4 Players',
    timeWindow: 'Daytime 07:00–18:00 Recommended (Any Time Works)',
    rewardSummary: 'Specter Mask — 1 Ivory Key',
    keyType: 'ivory',
    keyCount: 1,
    checklistItems: [{ id: 'mask-dc-specter', label: 'Specter Mask — 1 Ivory Key', kind: 'mask' }],
    sections: [
      {
        id: 'dc-specter',
        title: 'Specter Hunter — 13-Window Exact Sequence',
        subtitle: 'Contaminated Zone Building South of Department of Agriculture',
        maskReward: 'Specter Mask — 1 Ivory Key',
        districtLandmark:
          'East Mall / Southwest Border · Yellow-taped Contaminated Zone building directly south of the Dark Zone South main gate / west of National Air & Space Museum (white box truck parked facing the window facade)',
        timeRequirement: 'Daytime 07:00–18:00 Recommended (Easier to spot intact panes; works any time)',
        combatWarning:
          'Uses Jammer Pulse, Blinder/Striker skills, and high-accuracy Marksman/AR bursts; spawns right beside the cargo truck with little cover on the truck roof.',
        summary:
          'Stand atop the white cargo truck facing the Contaminated Zone building and shoot ONLY the intact lower window panes across the bottom row strictly Left-to-Right, then the top row strictly Left-to-Right, skipping the blacked-out broken pane.',
        steps: [
          {
            id: 'dc-sp-1',
            text: 'Travel to the yellow-taped Contaminated Zone building just south of DZ South Main Entrance and equip a precise semi-auto Rifle or Pistol (never use shotguns or rapid-fire autos).',
          },
          {
            id: 'dc-sp-2',
            text: 'Climb onto the roof of the white cargo box truck parked directly facing the two-row grid of windows on the building side.',
          },
          {
            id: 'dc-sp-3',
            text: 'Shoot the BOTTOM row of windows strictly from LEFT to RIGHT, firing 1 single bullet into the LOWER pane of each intact window (8 panes across the bottom row).',
          },
          {
            id: 'dc-sp-4',
            text: 'Immediately shoot the TOP row strictly from LEFT to RIGHT (5 intact lower panes total—SKIP any blacked-out/already-broken window pane without shooting it!).',
          },
          {
            id: 'dc-sp-5',
            text: 'If you shot all 13 intact lower panes cleanly without missing, Specter spawns immediately in the yard beside the truck—drop off the truck into cover and defeat him for the Specter Mask and 1 Ivory Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-dc-foggy-bottom',
    category: 'hunter',
    region: 'dc',
    area: 'West Potomac Park · Washington Monument (D.C.)',
    title: 'Stalker / Ghost (Monument) Hunter',
    subtitle: 'Monument Basement Terminal → /salute 3 SHD Graves → Red SHD Circle at Night',
    playerCount: '1–4 Players',
    timeWindow: 'Nighttime 21:00–05:00',
    rewardSummary: 'Ghost Mask — 8th Ivory Key (Unlocks White House Ivory Chest)',
    keyType: 'ivory',
    keyCount: 1,
    checklistItems: [{ id: 'mask-dc-ghost', label: 'Ghost / Monument Mask — 1 Ivory Key', kind: 'mask' }],
    sections: [
      {
        id: 'dc-ghost',
        title: 'Ghost (Monument) Hunter — 3 SHD Graves & Red Circle',
        subtitle: 'Washington Monument Control Point Basement & Grounds',
        maskReward: 'Ghost Mask — 1 Ivory Key (8/8 Ivory Keys → White House Chest)',
        districtLandmark:
          'West Potomac Park · Washington Monument Control Point supply basement (elevator shaft rope) & 3 surrounding SHD Graves on Monument grounds',
        timeRequirement: 'Nighttime 21:00–05:00',
        combatWarning:
          'Uses Jammer Pulse, Sniper Turret, and high-damage Marksman Rifle; will despawn if you fail to engage quickly after stepping into the red circle.',
        summary:
          'Capture Washington Monument, press the basement computer button at night, visit and /salute all 3 outer SHD graves until your HUD glitches at each, return to press the basement button again, then step into the glowing orange/red SHD circle outside.',
        steps: [
          {
            id: 'dc-gh-1',
            text: 'Capture the Washington Monument Control Point, confirm in-game night time (21:00–05:00) via Photo Mode, and equip the /salute emote.',
          },
          {
            id: 'dc-gh-2',
            text: 'Take the elevator shaft rope down into the Monument basement supply room and press the glowing button on the computer console (a map highlights 3 outer grave sites).',
          },
          {
            id: 'dc-gh-3',
            text: 'Climb back outside and visit Grave #1 (Northeast of Monument by a lone tree & flagpole), face the grave, and perform /salute until your HUD briefly glitches with static.',
          },
          {
            id: 'dc-gh-4',
            text: 'Visit Grave #2 (South of Monument near the floodlight/trench area) and Grave #3 (Northwest of Monument near the supply crates/pathway), performing /salute at each until your HUD glitches.',
          },
          {
            id: 'dc-gh-5',
            text: 'Return down the elevator rope into the Monument basement and press the console button a second time—a large orange SHD ring icon now appears on the screen.',
          },
          {
            id: 'dc-gh-6',
            text: 'Climb back out to the surface and step directly inside the glowing red/orange SHD circle projected on the ground outside the Monument doorway—Ghost spawns immediately. Defeat him for the Ghost Mask and your 8th Ivory Key.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // PART 2B — NEW YORK CITY — WONY (13 HUNTERS — 8 OFF-WHITE KEYS)
  // =========================================================================
  {
    id: 'hunter-nyc-camo',
    category: 'hunter',
    region: 'nyc',
    area: 'Civic Center · North Alleyway (NYC — WONY)',
    title: 'Camo Hunter',
    subtitle: 'Shoot Hidden Yellow Power Boxes, Slot Spare Fuse & Flip Night Breaker',
    playerCount: '1–4 Players',
    timeWindow: 'Nighttime 21:00–05:00',
    rewardSummary: 'Camo Mask — 1 Off-White Key',
    keyType: 'off_white',
    keyCount: 1,
    checklistItems: [{ id: 'mask-nyc-camo', label: 'Camo Mask — 1 Off-White Key', kind: 'mask' }],
    sections: [
      {
        id: 'nyc-camo',
        title: 'Camo Hunter — Yellow Electrical Boxes & Fuse',
        subtitle: 'North Civic Center Locked Generator Alleyway',
        maskReward: 'Camo Mask — 1 Off-White Key',
        districtLandmark:
          'Civic Center (NYC) · Generator alleyway & fenced apartment courtyard directly east of The Boathouse / near Centre St & Worth St',
        timeRequirement: 'Nighttime 21:00–05:00',
        combatWarning:
          'Deploys Stinger Hive from elevated walkways, Jammer Pulse, and high-RPM SMG bursts; immediately hacks player drones and turrets.',
        summary:
          'At night (21:00–05:00), locate the locked generator alley in northern Civic Center, shoot the hidden yellow electrical boxes visible behind the barred gates, insert the loose fuse into the breaker box, and flip the powered switch.',
        steps: [
          {
            id: 'nyc-camo-1',
            text: 'Confirm in-game night time (21:00–05:00) via Photo Mode and travel to the generator alley east of The Boathouse in northern Civic Center.',
          },
          {
            id: 'nyc-camo-2',
            text: 'Look through the fenced iron gate and scaffolding ledges to locate and shoot the yellow power boxes, restoring power to the courtyard circuit.',
          },
          {
            id: 'nyc-camo-3',
            text: 'Search the adjacent alcove/scaffolding shelf to pick up the loose spare fuse, then slot it into the empty wall fusebox.',
          },
          {
            id: 'nyc-camo-4',
            text: 'Interact with the newly powered breaker switch/terminal inside the courtyard to trigger smoke.',
          },
          {
            id: 'nyc-camo-5',
            text: 'Camo Hunter spawns in the courtyard (watch the elevated scaffolding walkway)—defeat him for the Camo Mask and 1 Off-White Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-nyc-divide',
    category: 'hunter',
    region: 'nyc',
    area: 'Civic Center · Waterfront Pier (NYC — WONY)',
    title: 'Divide Hunter',
    subtitle: 'Activate Waterfront Generator, Raise 4 Flagpoles & Shoot Targets in Order',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (Day or Night)',
    rewardSummary: 'Divide Mask — 1 Off-White Key',
    keyType: 'off_white',
    keyCount: 1,
    checklistItems: [{ id: 'mask-nyc-divide', label: 'Divide Mask — 1 Off-White Key', kind: 'mask' }],
    sections: [
      {
        id: 'nyc-divide',
        title: 'Divide Hunter — Waterfront Flags & Range Targets',
        subtitle: 'Civic Center Waterfront Pier & Flagpole Courtyard',
        maskReward: 'Divide Mask — 1 Off-White Key',
        districtLandmark:
          'Civic Center (NYC) · Waterfront pier promenade & flagpole courtyard near Riverside Gas Station / Pier 26 approach',
        timeRequirement: 'Any Time (Day or Night)',
        combatWarning:
          'Uses Jammer Pulse, Oxidizer Chem Launcher, and Assault Rifle bursts; keeps mid-range cover along the waterfront crates.',
        summary:
          'Clear the Civic Center waterfront pier, power on the yellow generator, interact with the flagpole control switches in sequence, and shoot the raised target markers cleanly to summon Divide.',
        steps: [
          {
            id: 'nyc-div-1',
            text: 'Travel to the Civic Center waterfront pier courtyard and clear any roaming Rikers patrols first so they do not interrupt the sequence.',
          },
          {
            id: 'nyc-div-2',
            text: 'Locate the yellow portable generator along the pier wall and interact with it to power the flagpole controls.',
          },
          {
            id: 'nyc-div-3',
            text: 'Interact with each flagpole control switch along the courtyard in sequence to raise the target flags.',
          },
          {
            id: 'nyc-div-4',
            text: 'Shoot each activated range target cleanly from left to right using a single-shot weapon until black smoke erupts in the plaza.',
          },
          {
            id: 'nyc-div-5',
            text: 'Defeat Divide Hunter in the waterfront courtyard to claim the Divide Mask and 1 Off-White Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-nyc-neurotic',
    category: 'hunter',
    region: 'nyc',
    area: 'Two Bridges / Civic Center Border (NYC — WONY)',
    title: 'Neurotic Hunter',
    subtitle: 'Night Timed Breaker Sequence & Courtyard Radio Panel',
    playerCount: '1–4 Players',
    timeWindow: 'Nighttime 21:00–05:00',
    rewardSummary: 'Neurotic Mask — 1 Off-White Key',
    keyType: 'off_white',
    keyCount: 1,
    checklistItems: [{ id: 'mask-nyc-neurotic', label: 'Neurotic Mask — 1 Off-White Key', kind: 'mask' }],
    sections: [
      {
        id: 'nyc-neurotic',
        title: 'Neurotic Hunter — Timed Generator & Radio Panel',
        subtitle: 'Two Bridges / City Hall Street Corridor',
        maskReward: 'Neurotic Mask — 1 Off-White Key',
        districtLandmark:
          'Two Bridges / Civic Center Border (NYC) · Fenced courtyard & street power corridor near City Hall / Brooklyn Bridge western approach',
        timeRequirement: 'Nighttime 21:00–05:00',
        combatWarning:
          'Extremely aggressive SMG rusher with Shock Ammo, Jammer Pulse, and Repair Chem Launcher—bring Riot Foam or Scorpio CC.',
        summary:
          'After 21:00, activate the primary hidden power switch in the Civic Center / Two Bridges corridor, follow the lit power cables to the secondary breaker before the timer resets, and trigger the final courtyard radio panel.',
        steps: [
          {
            id: 'nyc-neu-1',
            text: 'Confirm in-game time is between 21:00 and 05:00 via Photo Mode and clear roaming enemies around the Two Bridges / City Hall courtyard block.',
          },
          {
            id: 'nyc-neu-2',
            text: 'Locate and interact with the primary hidden electrical switch mounted on the courtyard support wall to energize the cable line.',
          },
          {
            id: 'nyc-neu-3',
            text: 'Follow the glowing yellow power cables immediately to the secondary breaker panel and flip it before the circuit resets.',
          },
          {
            id: 'nyc-neu-4',
            text: 'Move straight to the final courtyard radio/control panel and interact to ignite the Hunter spawn smoke.',
          },
          {
            id: 'nyc-neu-5',
            text: 'Defeat Neurotic Hunter as he rushes your position to secure the Neurotic Mask and 1 Off-White Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-nyc-angel',
    category: 'hunter',
    region: 'nyc',
    area: 'Two Bridges & D.C. Refrigerators (WONY Expansion)',
    title: 'Angel Hunter',
    subtitle: 'Collect 6 Lion Eyes From Open Fridges → Rotate 6 Lion Statues in Sequence',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (Complete in One Session)',
    rewardSummary: 'Angel Mask — 1 Off-White Key',
    keyType: 'off_white',
    keyCount: 1,
    checklistItems: [{ id: 'mask-nyc-angel', label: 'Angel Mask — 1 Off-White Key', kind: 'mask' }],
    sections: [
      {
        id: 'nyc-angel',
        title: 'Angel Hunter — 6 Lion Eyes & 6 Rotating Statues',
        subtitle: '6 Open Fridges → 6 Chinese Lion Statues Sequence',
        maskReward: 'Angel Mask — 1 Off-White Key',
        districtLandmark:
          'Two Bridges (NYC) / East Mall & Downtown D.C. Fridge Circuit · Final statue plaza near Celebration Hotel Control Point (Two Bridges) / Constitution Hall Lion Plaza',
        timeRequirement: 'Any Time (MUST complete all 6 statues in a single uninterrupted session)',
        combatWarning:
          'Uses Jammer Pulse, Artificer/Stinger Hive, and heavy Assault Rifle bursts; immediately hacks player skill proxies.',
        summary:
          'Loot all 6 hidden Lion Eyes from interactive open refrigerators, then insert each Lion Eye into the 6 Chinese Lion Statues in strict sequence—each statue rotates to point directly toward the next statue until the 6th spawns Angel.',
        steps: [
          {
            id: 'nyc-ang-1',
            text: 'Loot all 6 Lion Eyes tucked inside open refrigerators at the marked food/resource truck nodes (check your inventory/interaction prompts to confirm all 6 eyes are collected).',
          },
          {
            id: 'nyc-ang-2',
            text: 'Travel to Lion Statue #1 (near the starting courtyard/plaza) and interact with it to place Lion Eye #1—watch closely as the statue rotates to face a new compass heading.',
          },
          {
            id: 'nyc-ang-3',
            text: 'Follow the exact direction Statue #1 now faces to reach Lion Statue #2 and insert Lion Eye #2.',
          },
          {
            id: 'nyc-ang-4',
            text: 'Continue following each statue’s rotated sightline in strict order through Statue #3, Statue #4, and Statue #5 without logging out or changing worlds.',
          },
          {
            id: 'nyc-ang-5',
            text: 'Insert the 6th and final Lion Eye into Statue #6—black smoke erupts instantly in the courtyard and Angel Hunter spawns. Defeat him for the Angel Mask and 1 Off-White Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-nyc-drip-psycho',
    category: 'hunter',
    region: 'nyc',
    area: 'Civic Center / Two Bridges · UDBG Laundromat (NYC — WONY)',
    title: 'Drip & Psycho Hunters (2)',
    subtitle: 'Washing Machine #23, Missing Fuse, Room Key & Burned School Body at Night',
    playerCount: '1–4 Players',
    timeWindow: 'Nighttime 21:00–05:00',
    rewardSummary: 'Drip Mask, Psycho Mask — 1 Off-White Key',
    keyType: 'off_white',
    keyCount: 1,
    checklistItems: [
      { id: 'mask-nyc-drip', label: 'Drip Mask (Laundromat Duo)', kind: 'mask' },
      { id: 'mask-nyc-psycho', label: 'Psycho Mask — 1 Off-White Key (Duo)', kind: 'mask' },
    ],
    sections: [
      {
        id: 'nyc-drip-psycho',
        title: 'Drip & Psycho — UDBG Laundromat Washing Machine #23',
        subtitle: 'Two Bridges / Civic Center Laundromat → Burned School Yard',
        maskReward: 'Drip Mask & Psycho Mask — 1 Off-White Key',
        districtLandmark:
          'Civic Center / Two Bridges (NYC) · "UDBG" Laundromat south of Brooklyn Bridge (near Pier 26 / Catherine St) → Nearby garage fuse & burned-out school courtyard',
        timeRequirement: 'Nighttime 21:00–05:00',
        combatWarning:
          '2 Hunters simultaneously! Drip deploys Shock Traps & Jammer Pulse while Psycho rushes with Stinger Hive and Shotgun—exit tight rooms immediately so you are not cornered.',
        summary:
          'After 21:00, interact with Washing Machine #23 inside the UDBG Laundromat to blow the lights, recover the missing fuse from the nearby garage, restore power to unlock the room key/wall clues, and inspect the marked body at the burned school.',
        steps: [
          {
            id: 'nyc-dp-1',
            text: 'Confirm in-game night time (21:00–05:00) via Photo Mode and enter the UDBG Laundromat located between Brooklyn Bridge and Pier 26.',
          },
          {
            id: 'nyc-dp-2',
            text: 'Inspect the wall note inside and interact with Washing Machine #23—the laundromat power immediately trips off.',
          },
          {
            id: 'nyc-dp-3',
            text: 'Head to the adjacent alleyway/garage to pick up the missing replacement fuse, return to the laundromat back room, and slot the fuse into the breaker box.',
          },
          {
            id: 'nyc-dp-4',
            text: 'Interact with Washing Machine #23 again to claim the Apartment/Room Key, inspect the wall coordinates inside the unlocked room, and move to the burned-out school courtyard.',
          },
          {
            id: 'nyc-dp-5',
            text: 'Interact with the marked body/trigger inside the courtyard and immediately back out toward the open street as both Drip and Psycho spawn simultaneously—defeat both for 2 Masks and 1 Off-White Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-nyc-carbon',
    category: 'hunter',
    region: 'nyc',
    area: 'Battery Park · Waterfront Promenade (NYC — WONY)',
    title: 'Carbon Hunter',
    subtitle: 'Night Boat Floodlight Yellow Electrical Box & Dock Signal Switch',
    playerCount: '1–4 Players',
    timeWindow: 'Nighttime 21:00–05:00',
    rewardSummary: 'Carbon Mask — 1 Off-White Key',
    keyType: 'off_white',
    keyCount: 1,
    checklistItems: [{ id: 'mask-nyc-carbon', label: 'Carbon Mask — 1 Off-White Key', kind: 'mask' }],
    sections: [
      {
        id: 'nyc-carbon',
        title: 'Carbon Hunter — Waterfront Boat & Yellow Breaker',
        subtitle: 'Battery Park Promenade South of Haven Settlement',
        maskReward: 'Carbon Mask — 1 Off-White Key',
        districtLandmark:
          'Battery Park (NYC) · Waterfront seawall promenade & grounded boat directly south/southwest of Haven Settlement (near Pier A)',
        timeRequirement: 'Nighttime 21:00–05:00',
        combatWarning:
          'Uses Jammer Pulse, Sniper/Assault Turret, and high-damage Rifle bursts along an open waterfront seawall—use solid concrete barriers.',
        summary:
          'At night (21:00–05:00), locate the grounded dockside boat south of Haven, shoot the yellow electrical box powering the dock floodlight, and interact with the boat’s signal switch to spawn Carbon.',
        steps: [
          {
            id: 'nyc-cb-1',
            text: 'Verify in-game time is between 21:00 and 05:00 via Photo Mode and exit Haven Settlement southward toward the Battery Park seawall promenade.',
          },
          {
            id: 'nyc-cb-2',
            text: 'Locate the grounded boat sitting beside the pier edge under a glowing dock floodlight.',
          },
          {
            id: 'nyc-cb-3',
            text: 'Find and shoot the yellow electrical box attached near the pier structure/floodlight pole until it sparks out.',
          },
          {
            id: 'nyc-cb-4',
            text: 'Walk up to the boat/dock signal switch and interact with it to trigger black Hunter smoke on the promenade.',
          },
          {
            id: 'nyc-cb-5',
            text: 'Use the concrete seawall for hard cover and defeat Carbon Hunter to earn the Carbon Mask and 1 Off-White Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-nyc-weirdo-drama',
    category: 'hunter',
    region: 'nyc',
    area: 'Battery Park / Financial District Holiday Market (NYC — WONY)',
    title: 'Weirdo & Drama Hunters (2)',
    subtitle: 'Holiday Market Gifts, Portable Generator & Stage Targets at Night',
    playerCount: '1–4 Players',
    timeWindow: 'Nighttime 21:00–05:00',
    rewardSummary: 'Weirdo Mask, Drama Mask — 1 Off-White Key',
    keyType: 'off_white',
    keyCount: 1,
    checklistItems: [
      { id: 'mask-nyc-weirdo', label: 'Weirdo Mask (Holiday Market Duo)', kind: 'mask' },
      { id: 'mask-nyc-drama', label: 'Drama Mask — 1 Off-White Key (Duo)', kind: 'mask' },
    ],
    sections: [
      {
        id: 'nyc-weirdo-drama',
        title: 'Weirdo & Drama — Holiday Market Generator & Targets',
        subtitle: 'Battery Park / Financial District Abandoned Holiday Market',
        maskReward: 'Weirdo Mask & Drama Mask — 1 Off-White Key',
        districtLandmark:
          'Battery Park / Financial District (NYC) · Abandoned outdoor holiday market pavilion & trailer stage (near Water St & Broad St)',
        timeRequirement: 'Nighttime 21:00–05:00',
        combatWarning:
          '2 Hunters spawn on the elevated stage together! Both use Jammer Pulse, Blinder Firefly, and Oxidizer Chem Launcher—lock one down with Riot Foam at spawn.',
        summary:
          'After 21:00, collect the market gift triggers, start the portable generator behind the holiday market trailer to illuminate the pavilion, and shoot the lit target stands in sequence to summon Weirdo and Drama.',
        steps: [
          {
            id: 'nyc-wd-1',
            text: 'Confirm night time (21:00–05:00) via Photo Mode and clear any roaming Cleaners/Rikers from the abandoned holiday market courtyard.',
          },
          {
            id: 'nyc-wd-2',
            text: 'Inspect the interactive holiday present boxes around the market stalls to activate the electrical circuit.',
          },
          {
            id: 'nyc-wd-3',
            text: 'Walk behind the rear market trailer and interact with the portable generator to turn on the string lights and stage targets.',
          },
          {
            id: 'nyc-wd-4',
            text: 'Shoot the illuminated hanging targets around the pavilion stage cleanly in order from left to right until smoke bursts onto the stage.',
          },
          {
            id: 'nyc-wd-5',
            text: 'Defeat both Weirdo and Drama Hunters as they drop down from the stage to claim both masks and 1 Off-White Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-nyc-financial-district',
    category: 'hunter',
    region: 'nyc',
    area: 'Financial District · East of Food Bank CP (NYC — WONY)',
    title: 'Veil, Paranoid, Lucky & Trip Hunters (4)',
    subtitle: '4-Hunter Ambush · Illuminated Window Targets Left-to-Right & Plaza Terminal at Night',
    playerCount: '1–4 Players (Group Recommended)',
    timeWindow: 'Nighttime 21:00–05:00',
    rewardSummary: 'Veil, Paranoid, Lucky & Trip Masks — 8th Off-White Key (Haven Chest)',
    keyType: 'off_white',
    keyCount: 1,
    checklistItems: [
      { id: 'mask-nyc-veil', label: 'Veil Mask (Financial District 4-Squad)', kind: 'mask' },
      { id: 'mask-nyc-paranoid', label: 'Paranoid Mask (Financial District 4-Squad)', kind: 'mask' },
      { id: 'mask-nyc-lucky', label: 'Lucky Mask (Financial District 4-Squad)', kind: 'mask' },
      { id: 'mask-nyc-trip', label: 'Trip Mask — 8th Off-White Key (4-Squad)', kind: 'mask' },
    ],
    sections: [
      {
        id: 'nyc-fidi-4',
        title: '4-Hunter Financial District Quad Ambush',
        subtitle: 'Courtyard Plaza Directly East of Food Bank Control Point',
        maskReward: 'Veil, Paranoid, Lucky & Trip Masks — 8th Off-White Key (Haven Chest)',
        districtLandmark:
          'Financial District (NYC) · Multi-story office plaza & food court directly east of The Food Bank Control Point (near Wall St & William St)',
        timeRequirement: 'Nighttime 21:00–05:00',
        combatWarning:
          'Hardest WONY Hunter fight—4 Hunters at once! Constant Jammer Pulse EMP, Shock Ammo, Stinger Hives, Oxidizer, and Repair Drones. Funnel them through a doorway or pull friendly Food Bank NPCs!',
        summary:
          'Capture Food Bank Control Point first for friendly backup, wait until 21:00, shoot the illuminated upper-floor window targets strictly left-to-right, and interact with the plaza terminal/tree to trigger all 4 Hunters.',
        steps: [
          {
            id: 'nyc-fd-1',
            text: 'Capture the nearby Food Bank Control Point (and lower World Difficulty to Normal if solo) so friendly militia patrols help absorb Hunter aggro.',
          },
          {
            id: 'nyc-fd-2',
            text: 'Confirm in-game night time (21:00–05:00) via Photo Mode and enter the office plaza courtyard directly east of Food Bank.',
          },
          {
            id: 'nyc-fd-3',
            text: 'Using a semi-auto Rifle, shoot the illuminated upper-floor window targets cleanly in strict LEFT-to-RIGHT order without missing a pane.',
          },
          {
            id: 'nyc-fd-4',
            text: 'Interact with the newly glowing plaza terminal/switch near the central structure—four smoke flares ignite immediately, spawning Veil, Paranoid, Lucky, and Trip.',
          },
          {
            id: 'nyc-fd-5',
            text: 'Back into a choke doorway or kite toward friendly Food Bank NPCs and burst one Hunter at a time before any despawn. Collect all 4 masks + the 8th Off-White Key, then open the Haven Settlement chest for Hunter-Killer.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // PART 2C — BROOKLYN — BATTLE FOR BROOKLYN (8 HUNTERS — 8 ASH KEYS)
  // =========================================================================
  {
    id: 'hunter-bk-merry',
    category: 'hunter',
    region: 'brooklyn',
    area: 'DUMBO & Brooklyn Waterfront (Brooklyn)',
    title: 'Merry Hunter',
    subtitle: 'Find All 7 Broken Wooden Carousel Horse Parts → Return to Jane’s Carousel',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (Day or Night)',
    rewardSummary: 'Merry Mask — 1 Ash Key',
    keyType: 'ash',
    keyCount: 1,
    checklistItems: [{ id: 'mask-bk-merry', label: 'Merry Mask — 1 Ash Key', kind: 'mask' }],
    sections: [
      {
        id: 'bk-merry',
        title: 'Merry Hunter — 7 Wooden Carousel Horse Parts',
        subtitle: 'Jane’s Carousel Glass Pavilion & DUMBO Waterfront Park',
        maskReward: 'Merry Mask — 1 Ash Key',
        districtLandmark:
          'DUMBO Waterfront (Brooklyn) · Jane’s Carousel glass pavilion along the East River boardwalk (Water St & Dock St)',
        timeRequirement: 'Any Time (Complete all 7 parts in one session)',
        combatWarning:
          'Uses Jammer Pulse, Blinder Firefly, and rapid SMG flanks around the narrow carousel pillars—fight out on the open boardwalk.',
        summary:
          'Inspect the broken wooden horse clue at Jane’s Carousel in DUMBO, collect all 7 scattered wooden horse parts across the Brooklyn waterfront blocks, and return to the carousel pavilion to summon Merry.',
        steps: [
          {
            id: 'bk-merry-1',
            text: 'Travel to Jane’s Carousel glass pavilion on the DUMBO waterfront and inspect the broken wooden carousel horse clue.',
          },
          {
            id: 'bk-merry-2',
            text: 'Sweep the boardwalk benches, piers, and park planters west and east of the pavilion to collect Wooden Horse Parts 1 through 4.',
          },
          {
            id: 'bk-merry-3',
            text: 'Search the adjacent DUMBO warehouse courtyards and side alleys along Water St and Front St to collect Wooden Horse Parts 5 through 7.',
          },
          {
            id: 'bk-merry-4',
            text: 'Return directly to the carousel pavilion and interact to assemble the wooden horse—Merry spawns immediately in smoke outside the glass pavilion.',
          },
          {
            id: 'bk-merry-5',
            text: 'Kite Merry onto the open waterfront lawn and defeat him to collect the Merry Mask and 1 Ash Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-bk-craver',
    category: 'hunter',
    region: 'brooklyn',
    area: 'Brooklyn Heights Waterfront & Piers (Brooklyn)',
    title: 'Craver Hunter',
    subtitle: 'Interact With 4 Hidden Gas Cylinders → Waterfront Boat Cylinder Pile',
    playerCount: '1–4 Players',
    timeWindow: 'Nighttime 21:00–05:00 Recommended (Clear Nearby CPs First)',
    rewardSummary: 'Craver Mask — 1 Ash Key',
    keyType: 'ash',
    keyCount: 1,
    checklistItems: [{ id: 'mask-bk-craver', label: 'Craver Mask — 1 Ash Key', kind: 'mask' }],
    sections: [
      {
        id: 'bk-craver',
        title: 'Craver Hunter — 4 Gas Cylinders & Waterfront Boat',
        subtitle: 'Brooklyn Pier Shipping Yards → Brooklyn Heights Waterfront Boat',
        maskReward: 'Craver Mask — 1 Ash Key',
        districtLandmark:
          'Brooklyn Heights Waterfront · Pier scaffolding & shipping container yards → Grounded boat stacked with gas cylinders along the Brooklyn Heights pier edge',
        timeRequirement: 'Nighttime 21:00–05:00 Recommended (Clear nearby Control Points if cylinders fail to spawn)',
        combatWarning:
          'Uses Incendiary Airburst Seeker, Firestarter Chem Launcher, and Jammer Pulse—avoid fighting in narrow shipping container lanes.',
        summary:
          'Clear nearby waterfront Control Points, interact with all 4 hidden gas cylinders tucked near pier scaffolding and shipping containers without leaving Brooklyn, then interact with the cylinder pile on the Brooklyn Heights boat.',
        steps: [
          {
            id: 'bk-crav-1',
            text: 'Capture or clear nearby Brooklyn waterfront Control Points first so hostile events do not block the interactive cylinders from spawning.',
          },
          {
            id: 'bk-crav-2',
            text: 'Locate and interact with Gas Cylinders #1 and #2 hidden beside the pier scaffolding and cargo pallets along the northern waterfront.',
          },
          {
            id: 'bk-crav-3',
            text: 'Locate and interact with Gas Cylinders #3 and #4 tucked inside the shipping container yard and dockside walkway without fast-traveling out of Brooklyn.',
          },
          {
            id: 'bk-crav-4',
            text: 'Head to the Brooklyn Heights waterfront pier and interact with the stacked pile of gas cylinders sitting on the docked boat.',
          },
          {
            id: 'bk-crav-5',
            text: 'Craver Hunter erupts in smoke along the pier—pull back toward wider street cover and defeat him for the Craver Mask and 1 Ash Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-bk-cipher',
    category: 'hunter',
    region: 'brooklyn',
    area: 'Brooklyn Bridge Anchorage (Brooklyn)',
    title: 'Cipher Hunter',
    subtitle: 'Shoot Architectural Building Letters in Exact Order Spelling "R-O-B-O-T-O"',
    playerCount: '1–4 Players',
    timeWindow: 'Nighttime 21:00–05:00 Recommended',
    rewardSummary: 'Cipher Mask — 1 Ash Key',
    keyType: 'ash',
    keyCount: 1,
    checklistItems: [{ id: 'mask-bk-cipher', label: 'Cipher Mask — 1 Ash Key', kind: 'mask' }],
    sections: [
      {
        id: 'bk-cipher',
        title: 'Cipher Hunter — Shoot "R-O-B-O-T-O" Wall Letters',
        subtitle: 'Brick Facades Flanking Brooklyn Bridge Anchorage Plaza',
        maskReward: 'Cipher Mask — 1 Ash Key',
        districtLandmark:
          'Brooklyn Bridge Anchorage (Brooklyn) · Plaza & surrounding brick warehouse facades beneath the Brooklyn Bridge approach (Prospect St / Washington St)',
        timeRequirement: 'Nighttime 21:00–05:00 Recommended',
        combatWarning:
          'Uses Jammer Pulse, Sniper Turret, and high-precision Marksman Rifle—immediately drop into solid bridge pillar cover once he spawns.',
        summary:
          'Scan the architectural painted letters on the brick facades flanking the Brooklyn Bridge anchorage plaza and shoot each target letter once in strict sequence to spell "R-O-B-O-T-O".',
        steps: [
          {
            id: 'bk-cip-1',
            text: 'Travel to the Brooklyn Bridge anchorage plaza, clear roaming enemies, and equip a scoped semi-auto Rifle or Marksman Rifle.',
          },
          {
            id: 'bk-cip-2',
            text: 'Locate the architectural wall letters on the surrounding brick buildings facing the plaza before firing a single shot.',
          },
          {
            id: 'bk-cip-3',
            text: 'Fire 1 single clean shot per letter in strict order: R → O → B → O → T → O (stray rounds on wrong letters reset the cipher).',
          },
          {
            id: 'bk-cip-4',
            text: 'Listen for the audio chime and watch for black smoke erupting in the center of the bridge plaza.',
          },
          {
            id: 'bk-cip-5',
            text: 'Engage and defeat Cipher Hunter using the concrete bridge pillars as cover to claim the Cipher Mask and 1 Ash Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-bk-conqueror',
    category: 'hunter',
    region: 'brooklyn',
    area: 'Furman St & BQE / Adams St (Brooklyn)',
    title: 'Conqueror Hunter',
    subtitle: 'Find & Trigger All 7 Stuffed Toy Animals → Travel to Furman St / BQE Panel',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (Clear Hostile Convoys Around Furman St First!)',
    rewardSummary: 'Conqueror Mask — 1 Ash Key',
    keyType: 'ash',
    keyCount: 1,
    checklistItems: [{ id: 'mask-bk-conqueror', label: 'Conqueror Mask — 1 Ash Key', kind: 'mask' }],
    sections: [
      {
        id: 'bk-conqueror',
        title: 'Conqueror Hunter — 7 Stuffed Toy Animals & Furman St Trigger',
        subtitle: 'Brooklyn Plush Toys & Coordinate Boxes → Furman St / BQE Overpass',
        maskReward: 'Conqueror Mask — 1 Ash Key',
        districtLandmark:
          'Brooklyn Heights / BQE · 7 scattered stuffed toy animals (monkey, turtle, numbered plush toys) + coordinate boxes → Final trigger on Furman St / under BQE near Adams St',
        timeRequirement: 'Any Time (CRITICAL: Clear active resource convoys/elite patrols near Furman St before starting)',
        combatWarning:
          'Heavy armor bruiser with Shock Ammo, Jammer Pulse, and Explosive Seeker Mines under the dark BQE overpass.',
        summary:
          'Clear active hostile convoys near Furman St so the spawn cannot bug out, locate and interact with/detonate all 7 hidden stuffed toy animals across Brooklyn, then travel to Furman St under the BQE to summon Conqueror.',
        steps: [
          {
            id: 'bk-conq-1',
            text: 'First, check your map around Furman St and Adams St under the BQE—clear any active Elite Resource Convoys or hostile patrols so the final spawn does not bug out.',
          },
          {
            id: 'bk-conq-2',
            text: 'Sweep the waterfront pavilion and Brooklyn Heights side streets to locate and trigger Stuffed Toy Animals #1 through #4 (including the monkey & turtle toys beside coordinate boxes).',
          },
          {
            id: 'bk-conq-3',
            text: 'Continue along the coordinate trail toward DUMBO and Adams St to locate and trigger Stuffed Toy Animals #5 through #7 in the same session.',
          },
          {
            id: 'bk-conq-4',
            text: 'Travel straight to the final coordinate panel/sealed door along Furman St beneath the BQE overpass and interact to trigger smoke.',
          },
          {
            id: 'bk-conq-5',
            text: 'Defeat Conqueror Hunter beneath the overpass to claim the Conqueror Mask and 1 Ash Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-bk-lumen',
    category: 'hunter',
    region: 'brooklyn',
    area: 'Under Brooklyn Bridge & Brooklyn Heights (Brooklyn)',
    title: 'Lumen Hunter',
    subtitle: 'Night Blacklight UV Panels & Glowing Graffiti Trail → Rooftop Drop',
    playerCount: '1–4 Players',
    timeWindow: 'Nighttime 21:00–05:00',
    rewardSummary: 'Lumen Mask — 1 Ash Key',
    keyType: 'ash',
    keyCount: 1,
    checklistItems: [{ id: 'mask-bk-lumen', label: 'Lumen Mask — 1 Ash Key', kind: 'mask' }],
    sections: [
      {
        id: 'bk-lumen',
        title: 'Lumen Hunter — Night Blacklight UV Trail & Rooftop',
        subtitle: 'Under Brooklyn Bridge UV Graffiti → Brooklyn Heights Rooftop',
        maskReward: 'Lumen Mask — 1 Ash Key',
        districtLandmark:
          'Brooklyn Heights / Under Brooklyn Bridge · Blacklight UV electrical panels & ultraviolet graffiti trail leading onto the Brooklyn Heights rooftop arena',
        timeRequirement: 'Nighttime 21:00–05:00 (Strictly night only—UV markings will not activate during day)',
        combatWarning:
          'Drops directly to the left of the rooftop structure wall using Blinder Firefly, Jammer Pulse, and high-damage Assault Rifle bursts.',
        summary:
          'Wait until night (21:00–05:00), activate the UV electrical panels under the Brooklyn Bridge / Heights corridor to illuminate hidden blacklight graffiti, and follow the glowing UV trail up to the rooftop arena.',
        steps: [
          {
            id: 'bk-lum-1',
            text: 'Confirm in-game time is strictly after 21:00 (21:00–05:00) using Photo Mode.',
          },
          {
            id: 'bk-lum-2',
            text: 'Head under the Brooklyn Bridge / Brooklyn Heights UV building and activate the electrical blacklight panels to reveal glowing ultraviolet graffiti.',
          },
          {
            id: 'bk-lum-3',
            text: 'Follow each sequential glowing UV symbol along the walls and stairs without fast-traveling.',
          },
          {
            id: 'bk-lum-4',
            text: 'Climb onto the final rooftop structure indicated by the UV trail—take immediate cover as Lumen Hunter drops in beside the left wall.',
          },
          {
            id: 'bk-lum-5',
            text: 'Defeat Lumen Hunter on the rooftop to claim the Lumen Mask and 1 Ash Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-bk-redtail',
    category: 'hunter',
    region: 'brooklyn',
    area: 'Brooklyn-Wide Rooftops & DUMBO Underground Lair',
    title: 'Redtail Hunter',
    subtitle: 'Disable All 9 Signal Antennas Across Brooklyn → DUMBO Underground Terminal',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (Complete All 9 in One Session)',
    rewardSummary: 'Redtail Mask — 1 Ash Key',
    keyType: 'ash',
    keyCount: 1,
    checklistItems: [{ id: 'mask-bk-redtail', label: 'Redtail Mask — 1 Ash Key', kind: 'mask' }],
    sections: [
      {
        id: 'bk-redtail',
        title: 'Redtail Hunter — 9 Signal Antennas & DUMBO Underground Lair',
        subtitle: '9 Elevated Antennas District-Wide → DUMBO Underground Control Center',
        maskReward: 'Redtail Mask — 1 Ash Key',
        districtLandmark:
          'DUMBO & Brooklyn Rooftops · 9 signal antennas spread across western waterfront, central Heights, and eastern BQE rooftops → DUMBO Underground Control Center terminal',
        timeRequirement: 'Any Time (Do not log out or reset world mid-sweep)',
        combatWarning:
          'Heavy tech disruptor—spams Jammer Pulse, Striker Drone, and Oxidizer Chem Launcher right outside the DUMBO underground exit.',
        summary:
          'Disable all 9 signal antennas mounted across Brooklyn’s rooftops in a single session, then head down into the DUMBO underground control lair to trigger the override terminal and fight Redtail outside.',
        steps: [
          {
            id: 'bk-red-1',
            text: 'Sweep the western waterfront buildings and disable Signal Antennas #1, #2, and #3 on their elevated rooftops.',
          },
          {
            id: 'bk-red-2',
            text: 'Move inland across central Brooklyn Heights rooftops and disable Signal Antennas #4, #5, and #6.',
          },
          {
            id: 'bk-red-3',
            text: 'Finish across the eastern BQE and Brooklyn Bridge approach structures to disable Signal Antennas #7, #8, and #9.',
          },
          {
            id: 'bk-red-4',
            text: 'Travel to the DUMBO underground control center lair and interact with the main override terminal once all 9 green lights confirm.',
          },
          {
            id: 'bk-red-5',
            text: 'Exit immediately to the street courtyard outside where Redtail Hunter spawns in smoke—defeat him for the Redtail Mask and 1 Ash Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-bk-tracker',
    category: 'hunter',
    region: 'brooklyn',
    area: 'DUMBO · Papa Bene Pizzeria Sector (Brooklyn)',
    title: 'Tracker Hunter',
    subtitle: 'Papa Bene Pizzeria Clues, Zigzag Trail & Lever Mechanism Ambush',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (Day or Night)',
    rewardSummary: 'Tracker Mask — 1 Ash Key',
    keyType: 'ash',
    keyCount: 1,
    checklistItems: [{ id: 'mask-bk-tracker', label: 'Tracker Mask — 1 Ash Key', kind: 'mask' }],
    sections: [
      {
        id: 'bk-tracker',
        title: 'Tracker Hunter — Papa Bene Pizzeria & Zigzag Lever Trail',
        subtitle: 'Papa Bene Storefront & DUMBO Central Landmark',
        maskReward: 'Tracker Mask — 1 Ash Key',
        districtLandmark:
          'DUMBO (Brooklyn) · Papa Bene Pizzeria storefront & adjacent DUMBO central courtyard alleyways',
        timeRequirement: 'Any Time (Day or Night)',
        combatWarning:
          'Fast-flanking Shotgun/SMG Hunter using Shock Ammo, Stinger Hive, and Jammer Pulse—reload and reset cooldowns before pulling the final lever!',
        summary:
          'Start at Papa Bene Pizzeria in DUMBO, inspect the environmental markers along the zigzag alleyway trail, and pull the final lever mechanism at the trail’s end to spring Tracker’s ambush.',
        steps: [
          {
            id: 'bk-trk-1',
            text: 'Travel to Papa Bene Pizzeria in DUMBO and inspect the starting Hunter clue at the storefront.',
          },
          {
            id: 'bk-trk-2',
            text: 'Follow the sequential environmental clues along the precise zigzag path through the DUMBO side streets and courtyards.',
          },
          {
            id: 'bk-trk-3',
            text: 'Reload weapons and verify all skill cooldowns are ready before touching the final trigger.',
          },
          {
            id: 'bk-trk-4',
            text: 'Pull the lever mechanism at the end of the trail—Tracker ambushes immediately from nearby smoke. Defeat him for the Tracker Mask and 1 Ash Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-bk-finale-necronos',
    category: 'hunter',
    region: 'brooklyn',
    area: 'Division 1 Starting Safehouse (Brooklyn Finale)',
    title: 'Necronos Hunter (Final 8th Boss)',
    subtitle: 'Requires 7 Prior Brooklyn Masks → Whiteboard UV Mode & Rooftop Phoenix Pyre',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (After Collecting First 7 Brooklyn Masks / Ash Keys)',
    rewardSummary: 'Necronos Mask & 8th Ash Key → Huntsman (Named FAMAS) & Hunter of Hunters Skin',
    keyType: 'ash',
    keyCount: 1,
    checklistItems: [
      { id: 'mask-bk-necronos', label: 'Necronos Mask — 8th Ash Key (Brooklyn Finale)', kind: 'mask' },
    ],
    sections: [
      {
        id: 'bk-necronos',
        title: 'Necronos Finale & Brooklyn Ash Cache Unlock',
        subtitle: 'Original Division 1 Brooklyn Safehouse → Rooftop Phoenix Fire Pyre',
        maskReward: 'Necronos Mask & 8th Ash Key → Huntsman Named FAMAS & Hunter of Hunters Skin',
        districtLandmark:
          'Brooklyn Finale · Original Division 1 Starting Safehouse Intel Whiteboard → Rooftop Phoenix-Shaped Fire Pyre',
        timeRequirement: 'Any Time (Prerequisite: All 7 prior Brooklyn Hunters defeated & 7/8 Ash Keys held)',
        combatWarning:
          'Apex Brooklyn Hunter—aggressively hacks ALL deployable turrets/drones/hives, spams Jammer Pulse, Firestarter Chem, and heavy armor-kit heals. Use Scorpio + Riot Foam or Banshee Pulse!',
        summary:
          'After defeating all 7 prerequisite Brooklyn Hunters, return to the original Division 1 Brooklyn Safehouse, interact with the updated Intel Whiteboard to flip the building into UV mode, and follow the glowing UV footprints to the rooftop phoenix pyre.',
        steps: [
          {
            id: 'bk-nec-1',
            text: 'Verify you have defeated all 7 prerequisite Brooklyn Hunters (Merry, Craver, Cipher, Conqueror, Lumen, Redtail, Tracker) and hold 7/8 Ash Keys.',
          },
          {
            id: 'bk-nec-2',
            text: 'Enter the original Division 1 starting Safehouse in Brooklyn and interact with the updated Hunter Intel Whiteboard.',
          },
          {
            id: 'bk-nec-3',
            text: 'Watch as ambient room lighting switches into UV blacklight mode—follow the glowing ultraviolet footprints and wall markings up the stairwell to the rooftop.',
          },
          {
            id: 'bk-nec-4',
            text: 'Approach the large phoenix-shaped fire pyre on the rooftop and interact with it to summon Necronos.',
          },
          {
            id: 'bk-nec-5',
            text: 'Defeat Necronos to loot the Necronos Mask and 8th Ash Key, then unlock the Brooklyn Ash Cache for the Huntsman Named FAMAS and Hunter of Hunters weapon skin.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // PART 2D — ECHOES OF CENTRAL PARK (4 HUNTERS — 4 NIGHTMARE KEYS)
  // =========================================================================
  {
    id: 'hunter-cp-murder',
    category: 'hunter',
    region: 'central_park',
    area: 'Dakota District & Lincoln Square → Columbus Circle (62nd St)',
    title: 'Murder Hunter',
    subtitle: '4 Calibrated Laptops + Hostile Drone Waves → "Locate Target" → Columbus Circle',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (Day or Night)',
    rewardSummary: 'Murder Mask — 1 Nightmare Key',
    keyType: 'nightmare',
    keyCount: 1,
    checklistItems: [{ id: 'mask-cp-murder', label: 'Murder Mask — 1 Nightmare Key', kind: 'mask' }],
    sections: [
      {
        id: 'cp-murder',
        title: 'Murder Hunter — 4 Laptops & Columbus Circle Ambush',
        subtitle: 'Dakota District & Lincoln Square → Central Park West at 62nd St',
        maskReward: 'Murder Mask — 1 Nightmare Key',
        districtLandmark:
          'Dakota District & Lincoln Square → Final spawn at Columbus Circle / Central Park West at 62nd St',
        timeRequirement: 'Any Time (Day or Night)',
        combatWarning:
          'Aggressively deploys Blinder Firefly, Assault/Explosive Drones, and Jammer Pulse in the open Columbus Circle plaza—bring EMP Sticky Bomb or Jammer Pulse!',
        summary:
          'Locate and calibrate all 4 interactive laptops across Dakota District and Lincoln Square while clearing hostile drone waves at each terminal, return to Laptop #1 in Dakota District to trigger "Locate Target," and defeat Murder at Columbus Circle.',
        steps: [
          {
            id: 'cp-mur-1',
            text: 'Travel to Dakota District and interact with Starting Laptop #1 to begin the data calibration trace.',
          },
          {
            id: 'cp-mur-2',
            text: 'Locate and calibrate Laptop #2 in Dakota District, immediately shooting down the hostile drone wave that ambushes you during the hack.',
          },
          {
            id: 'cp-mur-3',
            text: 'Move south into Lincoln Square to calibrate Laptop #3 and Laptop #4, clearing each spawned drone swarm until all 4 calibrations complete.',
          },
          {
            id: 'cp-mur-4',
            text: 'Return directly to Laptop #1 in Dakota District and interact to run the "Locate Target" command.',
          },
          {
            id: 'cp-mur-5',
            text: 'Head to Columbus Circle / Central Park West at 62nd St where Murder Hunter spawns—neutralize his drones and Blinder Firefly to claim the Murder Mask and 1 Nightmare Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-cp-piercing-gaze',
    category: 'hunter',
    region: 'central_park',
    area: 'Upper Westside Central Park / Lincoln Square',
    title: 'Piercing Gaze Hunter',
    subtitle: '"Break My Walls" (Wall 1 & Wall 2) → Destroy Matching Flower Pots Sequence',
    playerCount: '1–4 Players',
    timeWindow: 'Any Time (Day or Night)',
    rewardSummary: 'Piercing Gaze Mask — 1 Nightmare Key',
    keyType: 'nightmare',
    keyCount: 1,
    checklistItems: [
      { id: 'mask-cp-piercing-gaze', label: 'Piercing Gaze Mask — 1 Nightmare Key', kind: 'mask' },
    ],
    sections: [
      {
        id: 'cp-piercing-gaze',
        title: 'Piercing Gaze Hunter — Break Walls 1 & 2 + Flower Pots',
        subtitle: 'Upper Westside Central Park / Lincoln Square Courtyards',
        maskReward: 'Piercing Gaze Mask — 1 Nightmare Key',
        districtLandmark:
          'Upper Westside Central Park / Lincoln Square · Courtyard blocks featuring "Break My Walls" painted letter clues, Wall 1, Wall 2, and marked flower pots',
        timeRequirement: 'Any Time (Day or Night)',
        combatWarning:
          'Uses Jammer Pulse, Sniper/Assault Rifle bursts, and Oxidizer Chem Launcher; stays mobile around courtyard planters.',
        summary:
          'Locate the "Break My Walls" painted clues in the Upper Westside / Lincoln Square sector, physically breach both designated destructible walls (Wall 1 and Wall 2), then shoot/destroy the marked flower pots in clean sequence to spawn Piercing Gaze.',
        steps: [
          {
            id: 'cp-pg-1',
            text: 'Travel to the Upper Westside Central Park / Lincoln Square block and locate the "Break My Walls" painted letter markings.',
          },
          {
            id: 'cp-pg-2',
            text: 'Follow the marked clues to Wall 1 and physically break/destroy the weak structural wall barrier.',
          },
          {
            id: 'cp-pg-3',
            text: 'Continue to Wall 2 along the courtyard route and break through the second marked structural wall.',
          },
          {
            id: 'cp-pg-4',
            text: 'Equip a precise semi-auto Rifle or Pistol and shoot/destroy the matching marked flower pots in sequence without hitting wrong props.',
          },
          {
            id: 'cp-pg-5',
            text: 'Breaking the final flower pot ignites black smoke in the courtyard—defeat Piercing Gaze Hunter for the Piercing Gaze Mask and 1 Nightmare Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-cp-crackler',
    category: 'hunter',
    region: 'central_park',
    area: 'Central Park Woodland Clearing (Night Sector)',
    title: 'Crackler / Craquelure Hunter',
    subtitle: 'Night Only (Directives OFF) · 6 Hidden Candles With Exact 6-Emote Sequence',
    playerCount: '1–4 Players',
    timeWindow: 'Nighttime 21:00–05:00 (World Directives OFF)',
    rewardSummary: 'Crackler / Craquelure Mask — 1 Nightmare Key',
    keyType: 'nightmare',
    keyCount: 1,
    checklistItems: [
      { id: 'mask-cp-crackler', label: 'Crackler / Craquelure Mask — 1 Nightmare Key', kind: 'mask' },
    ],
    sections: [
      {
        id: 'cp-crackler',
        title: 'Crackler (Craquelure) — 6 Candles & Exact 6-Emote Ritual',
        subtitle: 'Central Park Dark Zones · 21:00–05:00 Only · Directives OFF',
        maskReward: 'Crackler / Craquelure Mask — 1 Nightmare Key',
        districtLandmark:
          'Central Park · 6 hidden candle clusters across the woodland paths & shrines ending at the locked ritual gate',
        timeRequirement: 'Nighttime 21:00–05:00 (CRITICAL: Turn ALL World Directives OFF first)',
        combatWarning:
          'Uses Jammer Pulse, Stinger Hive, and Shock Ammo right inside the opened ritual gate—immediately pull back into woodland cover.',
        summary:
          'Disable all World Directives, wait until night (21:00–05:00), and visit all 6 hidden Central Park candle shrines in strict order—performing the exact matching emote at each candle until Candle 6 opens the gate and spawns Crackler.',
        steps: [
          {
            id: 'cp-crk-1',
            text: 'Open Global Settings and turn ALL World Directives OFF, confirm in-game time is 21:00–05:00 via Photo Mode, and equip these 6 emotes on your wheel: Wave, Salute, Jumping Jacks, Request Help, Applaud, and Surrender.',
          },
          {
            id: 'cp-crk-2',
            text: 'Candle 1: Stand directly beside the 1st Central Park candle shrine and perform the WAVE emote (/wave) until it registers.',
          },
          {
            id: 'cp-crk-3',
            text: 'Candle 2 & Candle 3: Move to the 2nd candle shrine and perform SALUTE (/salute), then move to the 3rd candle shrine and perform JUMPING JACKS (/jumpingjacks).',
          },
          {
            id: 'cp-crk-4',
            text: 'Candle 4 & Candle 5: Move to the 4th candle shrine and perform REQUEST HELP, then move to the 5th candle shrine and perform APPLAUD (/applaud).',
          },
          {
            id: 'cp-crk-5',
            text: 'Candle 6 (Gate): Stand beside the 6th candle at the ritual gate and perform SURRENDER (/surrender)—the gate opens and your HUD glitches with Hunter static.',
          },
          {
            id: 'cp-crk-6',
            text: 'Defeat Crackler / Craquelure Hunter when he emerges in smoke to claim the Crackler Mask and 1 Nightmare Key.',
          },
        ],
      },
    ],
  },
  {
    id: 'hunter-cp-shapeless',
    category: 'hunter',
    region: 'central_park',
    area: 'Central Park Night Audio Trail → Tower Settlement',
    title: 'Shapeless Hunter',
    subtitle: 'Night Only · Collect & Play All 6 Audio Tapes Across Park Landmarks → Nightmare Chest',
    playerCount: '1–4 Players',
    timeWindow: 'Nighttime 21:00–05:00 (Complete in One Night Window)',
    rewardSummary:
      "Shapeless Mask & 4th Nightmare Key → Tower Settlement Nightmare Chest (Spectre's Named Gloves +8.0% DTA & Killer Skin)",
    keyType: 'nightmare',
    keyCount: 1,
    checklistItems: [
      { id: 'mask-cp-shapeless', label: 'Shapeless Mask — 4th Nightmare Key', kind: 'mask' },
    ],
    sections: [
      {
        id: 'cp-shapeless',
        title: 'Shapeless Hunter — 6 Night Audio Tapes & Nightmare Chest',
        subtitle: 'Central Park Landmarks → Tower Settlement Gift Shop Nightmare Crate',
        maskReward:
          "Shapeless Mask & 4th Nightmare Key → Tower Settlement Nightmare Chest (Spectre's Named Gloves +8.0% DTA & Killer Skin)",
        districtLandmark:
          'Central Park · Starting Tape Player → Juice & Smoothie Bar → Playground Chucky Doll → Pumpkin Stoop → Drain Water Skeleton Body → Final Electronics Setup → Tower Settlement Gift Shop',
        timeRequirement: 'Nighttime 21:00–05:00 (Complete in one uninterrupted session without logging out)',
        combatWarning:
          'Uses Jammer Pulse, Oxidizer Chem Launcher, Repair Drone, and aggressive SMG flanks in low-visibility park paths.',
        summary:
          'At night (21:00–05:00), activate the main tape player in Central Park, recover and play all 6 hidden audio tapes across the park’s landmarks, trigger the final electronics setup to defeat Shapeless, and unlock the Tower Settlement Nightmare Chest.',
        steps: [
          {
            id: 'cp-shp-1',
            text: 'Confirm in-game night time (21:00–05:00) via Photo Mode (with World Directives OFF) and interact with Tape 1 at the Starting Tape Player location in Central Park.',
          },
          {
            id: 'cp-shp-2',
            text: 'Locate Tape 2 at the Juice & Smoothie Bar and Tape 3 beside the Playground Chucky Doll, returning to play/sync with the main tape player network whenever prompted.',
          },
          {
            id: 'cp-shp-3',
            text: 'Locate Tape 4 at the Pumpkin Stoop and Tape 5 beside the Drain Water Skeleton Body along the park runoff.',
          },
          {
            id: 'cp-shp-4',
            text: 'Collect and play Tape 6 (Final Tape), then interact with the high-and-low electronics setup to trigger Shapeless Hunter’s smoke ambush.',
          },
          {
            id: 'cp-shp-5',
            text: 'Defeat Shapeless Hunter to earn the Shapeless Mask and your 4th Nightmare Key.',
          },
          {
            id: 'cp-shp-6',
            text: "Fast-travel to the Tower Settlement Gift Shop and open the Nightmare Chest using all 4 Nightmare Keys to claim Spectre's Named Gloves (+8.0% Damage to Armor) and the Killer weapon skin.",
          },
        ],
      },
    ],
  },
  ...EXOTIC_WALKTHROUGH_GUIDES,
];

export function getWalkthroughById(id: string): WalkthroughGuide | undefined {
  const trimmed = decodeURIComponent(id || '').trim();
  if (!trimmed) return undefined;
  const lower = trimmed.toLowerCase();
  const normalizedSlug = lower
    .replace(/^#/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return WALKTHROUGH_GUIDES.find((g) => {
    const gLower = g.id.toLowerCase();
    if (gLower === lower || gLower === normalizedSlug) return true;
    const stripped = gLower.replace(/^(inc|raid|hunter)-/, '');
    if (stripped === normalizedSlug) return true;
    const titleSlug = g.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    return titleSlug === normalizedSlug;
  });
}

/**
 * Generates a compact segmented pill label for an encounter/section
 * (e.g. "Enc 1", "Boss 2", or "Step 1") so switchers stay crisp inside narrow overlays.
 */
export function getShortSectionLabel(section: WalkthroughSection, index: number): string {
  const title = section.title.trim();
  const bossMatch = title.match(/^Boss\s*(\d+)/i);
  if (bossMatch) return `Boss ${bossMatch[1]}`;
  const encMatch = title.match(/^Encounter\s*(\d+)/i);
  if (encMatch) return `Enc ${encMatch[1]}`;
  const partMatch = title.match(/^(?:Phase|Stage|Part|Step)\s*(\d+)/i);
  if (partMatch) return `Pt ${partMatch[1]}`;
  return `Enc ${index + 1}`;
}
