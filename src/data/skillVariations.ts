export interface SkillModBonus {
  slot: string;
  name: string;
  maxBonus: string;
  note?: string;
}

export interface SkillVariationDetail {
  id: string;
  name: string;
  roleTag: string;
  description: string;
  acquiredFrom: string;
  availableMods: SkillModBonus[];
}

export interface BaseSkillVariationsMap {
  skillId: string;
  skillName: string;
  variations: SkillVariationDetail[];
}

export const SKILL_VARIATIONS_BY_ID: Record<string, SkillVariationDetail[]> = {
  shd_pulse: [
    {
      id: 'pulse_scanner',
      name: 'Scanner Pulse',
      roleTag: 'Recon & Flatline/Spotter',
      description:
        'Emits a 360-degree radar pulse that highlights all hostiles, weakpoints, and lootable containers through walls—enabling Spotter and Flatline amplified damage bonuses.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Coil', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Emitter', name: 'Radius', maxBonus: '+10.0% Radius' },
        { slot: 'Housing', name: 'Effect Duration', maxBonus: '+10.0% Effect Duration' },
        { slot: 'Coil', name: 'Charge Speed', maxBonus: '+7.5% Charge Speed' },
      ],
    },
    {
      id: 'pulse_remote',
      name: 'Remote Pulse',
      roleTag: 'Area Recon Beacon',
      description:
        'Deploys a throwable sensor beacon that continuously pulses enemies entering its perimeter, maintaining permanent Spotter/Flatline uptime over chokepoints.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Coil', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Emitter', name: 'Radius', maxBonus: '+10.0% Radius' },
        { slot: 'Housing', name: 'Effect Duration', maxBonus: '+10.0% Effect Duration' },
        { slot: 'Housing', name: 'Health', maxBonus: '+10.0% Health' },
      ],
    },
    {
      id: 'pulse_jammer',
      name: 'Jammer Pulse',
      roleTag: 'EMP Disrupt & Robotics Counter',
      description:
        'Unleashes an expanding electromagnetic wave that disrupts hostile electronics, destroys drones/turrets, immobilizes Black Tusk Warhounds, and strips Rogue Agent skills.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Coil', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Coil', name: 'Charge Speed', maxBonus: '+7.5% Charge Speed' },
        { slot: 'Emitter', name: 'Radius', maxBonus: '+10.0% Radius' },
        { slot: 'Housing', name: 'Effect Duration', maxBonus: '+10.0% Effect Duration' },
      ],
    },
    {
      id: 'pulse_banshee',
      name: 'Banshee Pulse',
      roleTag: 'Directional Confuse CC',
      description:
        'Fires a forward directional sonic arc that passes through cover, forcing enemies to stagger out of cover in a prolonged Confused state—ideal for aggressive SMG/Shotgun rushes.',
      acquiredFrom: 'Gunner Specialization Tree (Base of Operations)',
      availableMods: [
        { slot: 'Emitter (Gunner)', name: 'Cone Size', maxBonus: '+7.5% Cone Size' },
        { slot: 'Coil', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Housing', name: 'Effect Duration', maxBonus: '+10.0% Effect Duration' },
        { slot: 'Emitter', name: 'Radius', maxBonus: '+10.0% Radius' },
      ],
    },
    {
      id: 'pulse_achilles',
      name: 'Achilles Pulse',
      roleTag: 'Boss Weakpoint Amplifier',
      description:
        'Marks 1–3 vulnerable armor zones on a single priority target; shots hitting marked zones deal full Headshot Damage multiplier, enabling massive sniper/raid boss one-shots.',
      acquiredFrom: 'Faye Lau Legacy Manhunt Mission (Camp White Oak)',
      availableMods: [
        { slot: 'Coil', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Housing', name: 'Effect Duration', maxBonus: '+10.0% Effect Duration' },
        { slot: 'Emitter', name: 'Radius', maxBonus: '+10.0% Radius' },
      ],
    },
    {
      id: 'pulse_the_howl',
      name: 'The Howl',
      roleTag: 'Central Park Sonic Shock & Execute Pulse',
      description:
        'Emits a piercing Echoes of Central Park acoustic pulse within 20m that highlights hostiles, shocks human enemies out of cover, inflicts armor damage, and has a chance to instantly eliminate weakened normal enemies.',
      acquiredFrom: 'Echoes of Central Park Campaign Story Unlock (Central Park)',
      availableMods: [
        { slot: 'Coil', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Emitter', name: 'Radius', maxBonus: '+10.0% Radius' },
        { slot: 'Housing', name: 'Effect Duration', maxBonus: '+10.0% Effect Duration' },
        { slot: 'Coil', name: 'Charge Speed', maxBonus: '+7.5% Charge Speed' },
      ],
    },
  ],

  shd_turret: [
    {
      id: 'turret_assault',
      name: 'Assault Turret',
      roleTag: 'Sustained Autonomous DPS',
      description:
        'Deploys a 360-degree high-ROF ballistic turret that autonomously tracks enemies, draws fire away from the team, and procs In Sync / Kinetic Momentum / Refactor healing.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Firing Mechanism', name: 'Damage', maxBonus: '+5.0% Damage' },
        { slot: 'Targeting', name: 'Damage / Skill Haste', maxBonus: '+5.0% Damage / +6.0% Skill Haste' },
        { slot: 'Housing', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Housing', name: 'Health', maxBonus: '+10.0% Health' },
      ],
    },
    {
      id: 'turret_incinerator',
      name: 'Incinerator Turret',
      roleTag: 'Cone Burn Area Denial',
      description:
        'Projects a controllable cone of superheated napalm that ignites rushing enemies and shuts down spawn doors—pairs directly with Eclipse Protocol status builds.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Firing Mechanism', name: 'Burn Damage', maxBonus: '+5.0% Burn Damage' },
        { slot: 'Housing', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Housing', name: 'Health', maxBonus: '+10.0% Health' },
        { slot: 'Targeting', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
    {
      id: 'turret_sniper',
      name: 'Sniper Turret',
      roleTag: 'High-Caliber Manual Burst',
      description:
        'Fires manually triggered high-velocity .50-cal rounds that target marked enemies and pierce heavy armor plates with enormous single-shot skill damage.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Firing Mechanism', name: 'Extra Sniper Ammo', maxBonus: '+1 Extra Sniper Ammo' },
        { slot: 'Firing Mechanism', name: 'Damage', maxBonus: '+5.0% Damage' },
        { slot: 'Targeting', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Housing', name: 'Duration / Health', maxBonus: '+7.5% Duration / +10.0% Health' },
      ],
    },
    {
      id: 'turret_artillery',
      name: 'Artillery Turret',
      roleTag: 'Explosive Mortar Barrage',
      description:
        'Launches manual-aim high-explosive mortar shells over cover, dealing massive AoE Explosive Damage and applying Bleed to clustered enemy waves.',
      acquiredFrom: 'Demolitionist Specialization Tree (Base of Operations)',
      availableMods: [
        { slot: 'Firing Mechanism (Demo)', name: 'Extra Mortar Ammo', maxBonus: '+1 Extra Mortar Ammo' },
        { slot: 'Firing Mechanism', name: 'Damage', maxBonus: '+5.0% Damage' },
        { slot: 'Targeting', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Housing', name: 'Duration / Health', maxBonus: '+7.5% Duration / +10.0% Health' },
      ],
    },
  ],

  shd_hive: [
    {
      id: 'hive_reviver',
      name: 'Reviver Hive',
      roleTag: 'Automatic Agent Revive',
      description:
        'Deploys micro-drones that revive downed allies within range—or automatically drops at your feet when downed to self-revive in solo, Heroic, Raid, and Legendary content.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Launcher', name: 'Revive Armor Repair', maxBonus: '+10.0% Revive Armor Repair' },
        { slot: 'Network', name: 'Radius', maxBonus: '+5.0% Radius' },
        { slot: 'Storage', name: 'Health', maxBonus: '+10.0% Health' },
        { slot: 'Network / Storage', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
    {
      id: 'hive_stinger',
      name: 'Stinger Hive',
      roleTag: 'AoE Bleed & Area Denial',
      description:
        'Launches swarm micro-drones at nearby enemies, dealing rapid Skill Damage and inflicting Bleed—core driver for Ridgeway Pride, Sadist, and BTSU Overcharge builds.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Launcher / Payload', name: 'Damage', maxBonus: '+5.0% Damage' },
        { slot: 'Storage', name: 'Extra Charges', maxBonus: '+4 Stinger Charges' },
        { slot: 'Network', name: 'Radius', maxBonus: '+5.0% Radius' },
        { slot: 'Network / Storage', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Network', name: 'Duration', maxBonus: '+5.0% Duration' },
      ],
    },
    {
      id: 'hive_restorer',
      name: 'Restorer Hive',
      roleTag: 'Sustained Squad Healing',
      description:
        'Continuously dispatches repair drones to restore Armor to all injured agents and friendly skills inside its radius—staple of Future Initiative Raid Healer setups.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Launcher', name: 'Healing', maxBonus: '+5.0% Healing' },
        { slot: 'Storage', name: 'Extra Charges', maxBonus: '+4 Repair Charges' },
        { slot: 'Network', name: 'Radius', maxBonus: '+5.0% Radius' },
        { slot: 'Network / Storage', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Network', name: 'Duration', maxBonus: '+5.0% Duration' },
      ],
    },
    {
      id: 'hive_booster',
      name: 'Booster Hive',
      roleTag: 'Hazard Protection & Handling',
      description:
        'Injects nearby allies with combat stimulants granting Weapon Handling, Melee Damage, and substantial Hazard Protection to shrug off status effects.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Launcher', name: 'Stim Efficiency', maxBonus: '+5.0% Stim Efficiency' },
        { slot: 'Storage', name: 'Extra Charges', maxBonus: '+4 Booster Charges' },
        { slot: 'Network', name: 'Radius', maxBonus: '+5.0% Radius' },
        { slot: 'Network / Storage', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Network', name: 'Duration', maxBonus: '+5.0% Duration' },
      ],
    },
    {
      id: 'hive_artificer',
      name: 'Artificer Hive',
      roleTag: 'Skill Buff & Passive Shield Repair',
      description:
        'Periodically buffs friendly deployed skills with bonus Skill Damage, Duration, and massive repair—passively heals your Ballistic Shield from your backpack every 10s without even deploying.',
      acquiredFrom: 'Technician Specialization Tree (Base of Operations)',
      availableMods: [
        { slot: 'Launcher', name: 'Stim Efficiency', maxBonus: '+5.0% Stim Efficiency' },
        { slot: 'Storage', name: 'Extra Charges', maxBonus: '+4 Charges' },
        { slot: 'Network', name: 'Duration', maxBonus: '+5.0% Duration' },
        { slot: 'Storage', name: 'Health', maxBonus: '+10.0% Health' },
      ],
    },
    {
      id: 'hive_leech',
      name: 'Leech Hive',
      roleTag: 'Central Park Siphon & Armor Leech',
      description:
        'Fires siphon micro-darts at nearby hostiles inside its perimeter, converting a significant percentage of dart damage dealt directly into Armor Repair for you and allies standing within the hive radius.',
      acquiredFrom: 'Echoes of Central Park DLC — Central Park Guardian Boss Unlock',
      availableMods: [
        { slot: 'Launcher / Payload', name: 'Damage', maxBonus: '+5.0% Damage' },
        { slot: 'Launcher', name: 'Healing', maxBonus: '+5.0% Healing' },
        { slot: 'Storage', name: 'Extra Charges', maxBonus: '+4 Charges' },
        { slot: 'Network', name: 'Radius', maxBonus: '+5.0% Radius' },
        { slot: 'Network / Storage', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
  ],

  shd_chem_launcher: [
    {
      id: 'chem_reinforcer',
      name: 'Reinforcer Chem Launcher',
      roleTag: 'Instant Burst Armor Heal',
      description:
        'Fires a rapid-deploy gas canister that explodes into a lingering repair cloud, delivering instant burst armor recovery plus rapid heal-over-time to yourself or teammates.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Agitator / Payload', name: 'Heal', maxBonus: '+7.5% Heal' },
        { slot: 'Pneumatic', name: 'Extra Ammo', maxBonus: '+1 Ammo' },
        { slot: 'Pneumatic', name: 'Radius', maxBonus: '+7.5% Radius' },
        { slot: 'Pneumatic', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
    {
      id: 'chem_firestarter',
      name: 'Firestarter Chem Launcher',
      roleTag: 'Explosive Burn Ignition',
      description:
        'Disperses an invisible flammable vapor cloud that violently ignites when shot, hit by explosions, or double-tapped—triggering devastating room-clearing Eclipse Protocol Burn chains.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Payload', name: 'Burn Strength', maxBonus: '+7.5% Burn Strength' },
        { slot: 'Agitator', name: 'Damage', maxBonus: '+5.0% Damage' },
        { slot: 'Pneumatic', name: 'Extra Ammo', maxBonus: '+1 Ammo' },
        { slot: 'Pneumatic', name: 'Radius / Skill Haste', maxBonus: '+7.5% Radius / +6.0% Skill Haste' },
      ],
    },
    {
      id: 'chem_oxidizer',
      name: 'Oxidizer Chem Launcher',
      roleTag: 'Stacking Corrosive AoE',
      description:
        'Releases a corrosive purple cloud that eats through enemy armor, health, and deployable robotics simultaneously—multiple clouds stack multiplicatively for Raid/Countdown spawn melts.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Agitator', name: 'Damage', maxBonus: '+5.0% Damage' },
        { slot: 'Pneumatic', name: 'Extra Ammo', maxBonus: '+1 Ammo' },
        { slot: 'Pneumatic', name: 'Radius', maxBonus: '+7.5% Radius' },
        { slot: 'Pneumatic', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
    {
      id: 'chem_riot_foam',
      name: 'Riot Foam Chem Launcher',
      roleTag: 'Hard Ensnare Crowd Control',
      description:
        'Coats targets in rapidly hardening polymer foam that roots rushers, Hunters, and Raid bosses completely in place so DPS teammates can shred unobstructed.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Payload', name: 'Ensnare Duration', maxBonus: '+7.5% Ensnare Duration' },
        { slot: 'Agitator', name: 'Ensnare Health', maxBonus: '+10.0% Ensnare Health' },
        { slot: 'Pneumatic', name: 'Extra Ammo', maxBonus: '+1 Ammo' },
        { slot: 'Pneumatic', name: 'Radius / Skill Haste', maxBonus: '+7.5% Radius / +6.0% Skill Haste' },
      ],
    },
  ],

  shd_drone: [
    {
      id: 'drone_striker',
      name: 'Striker Drone',
      roleTag: 'Mobile Flanking Skill DPS',
      description:
        'Autonomous combat drone equipped with twin SMGs that chases enemies out of cover, pulls aggro, and pairs seamlessly with Assault Turret on Skill Tier 6 and Refactor builds.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Payload', name: 'Damage', maxBonus: '+5.0% Damage' },
        { slot: 'Hull', name: 'Health', maxBonus: '+10.0% Health' },
        { slot: 'Battery', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Battery', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
    {
      id: 'drone_fixer',
      name: 'Fixer Drone',
      roleTag: 'Mobile Armor Repair',
      description:
        'Follows you or a designated ally through combat, continuously repairing armor on the move—a top solo survivability pick for Red-core and Hybrid DPS loadouts.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Payload', name: 'Armor Repair', maxBonus: '+7.5% Armor Repair' },
        { slot: 'Battery', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Hull', name: 'Health', maxBonus: '+10.0% Health' },
        { slot: 'Battery', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
    {
      id: 'drone_defender',
      name: 'Defender Drone',
      roleTag: 'Bullet Deflection Shield',
      description:
        'Emits a microwave deflection field that reduces incoming ballistic damage from frontal gunfire—widely used in Dark Zone PvP and aggressive open-ground pushes.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Hull', name: 'Deflect Duration', maxBonus: '+7.5% Deflect Duration' },
        { slot: 'Battery', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Hull', name: 'Health', maxBonus: '+10.0% Health' },
        { slot: 'Battery', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
    {
      id: 'drone_bombardier',
      name: 'Bombardier Drone',
      roleTag: 'Carpet-Bomb Explosive Run',
      description:
        'Flies along a player-plotted line between two waypoints, dropping a chain of high-explosive charges that devastate entrenched enemies behind cover.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Payload', name: 'Extra Bombs', maxBonus: '+2 Extra Bombs' },
        { slot: 'Payload', name: 'Damage', maxBonus: '+5.0% Damage' },
        { slot: 'Battery', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Hull', name: 'Health', maxBonus: '+10.0% Health' },
      ],
    },
    {
      id: 'drone_tactician',
      name: 'Tactician Drone',
      roleTag: 'Continuous Overhead Pulse',
      description:
        'Hovers high above the battlefield and continuously pulses every enemy in its wide scan cone for the entire squad—keeping Spotter and Flatline active nonstop.',
      acquiredFrom: 'Sharpshooter Specialization Tree (Base of Operations)',
      availableMods: [
        { slot: 'Hull (Sharpshooter)', name: 'Scan Range', maxBonus: '+10.0% Scan Range' },
        { slot: 'Battery', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Battery', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Hull', name: 'Health', maxBonus: '+10.0% Health' },
      ],
    },
    {
      id: 'drone_trophy_system',
      name: 'Trophy System Drone',
      roleTag: 'Central Park Projectile Interceptor',
      description:
        'Hovers near you or an allied defensive position and actively intercepts incoming enemy grenades, rockets, mortar rounds, and explosive projectiles mid-air before they impact the squad.',
      acquiredFrom: 'Echoes of Central Park DLC — Central Park Guardian Boss Unlock',
      availableMods: [
        { slot: 'Hull', name: 'Health', maxBonus: '+10.0% Health' },
        { slot: 'Battery', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Battery', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Hull', name: 'Deflect Duration', maxBonus: '+7.5% Deflect Duration' },
      ],
    },
    {
      id: 'drone_gas_bomber',
      name: 'Gas Bomber Drone',
      roleTag: 'Central Park Corrosive / Toxic Bombing Run',
      description:
        'Flies a plotted bombing trajectory over hostile cover and drops corrosive/toxic chemical canisters that inflict sustained poison & corrosive armor damage across a lingering hazardous gas zone (incendiary/corrosive area denial).',
      acquiredFrom: 'Echoes of Central Park DLC — Central Park Guardian Boss Unlock',
      availableMods: [
        { slot: 'Payload', name: 'Extra Bombs', maxBonus: '+2 Extra Bombs' },
        { slot: 'Payload', name: 'Damage', maxBonus: '+5.0% Damage' },
        { slot: 'Battery', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Hull', name: 'Health', maxBonus: '+10.0% Health' },
      ],
    },
  ],

  shd_seeker_mine: [
    {
      id: 'seeker_cluster',
      name: 'Cluster Seeker Mine',
      roleTag: 'Multi-Target Explosive Swarm',
      description:
        'Splits upon deployment into multiple autonomous homing mines that chase separate enemies simultaneously—cornerstone of 10-second Hard Wired spam builds.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Targeting', name: 'Extra Cluster Mine', maxBonus: '+1 Cluster Mine' },
        { slot: 'Payload', name: 'Damage', maxBonus: '+5.0% Damage' },
        { slot: 'Drive', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Targeting', name: 'Blast Radius', maxBonus: '+7.5% Blast Radius' },
      ],
    },
    {
      id: 'seeker_explosive',
      name: 'Explosive Seeker Mine',
      roleTag: 'Heavy Single-Target Homing Bomb',
      description:
        'Locks onto a priority target and detonates in a heavy concussive blast that inflicts heavy Explosive Damage and Bleed.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Payload', name: 'Damage', maxBonus: '+5.0% Damage' },
        { slot: 'Targeting', name: 'Blast Radius', maxBonus: '+7.5% Blast Radius' },
        { slot: 'Drive', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Drive', name: 'Health', maxBonus: '+10.0% Health' },
      ],
    },
    {
      id: 'seeker_airburst',
      name: 'Airburst Seeker Mine',
      roleTag: 'Incendiary Area Ignition',
      description:
        'Rolls to a manually selected ground location and launches an airburst incendiary charge that sets a wide zone ablaze with sustained Burn damage.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Payload', name: 'Damage', maxBonus: '+5.0% Damage' },
        { slot: 'Targeting', name: 'Blast Radius', maxBonus: '+7.5% Blast Radius' },
        { slot: 'Drive', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Drive', name: 'Health', maxBonus: '+10.0% Health' },
      ],
    },
    {
      id: 'seeker_mender',
      name: 'Mender Seeker Mine',
      roleTag: 'Autonomous Squad Repair',
      description:
        'Follows injured allies automatically and emits clouds of restorative armor mist while moving from teammate to teammate.',
      acquiredFrom: 'Survivalist Specialization Tree (Base of Operations)',
      availableMods: [
        { slot: 'Payload (Survivalist)', name: 'Healing', maxBonus: '+7.5% Healing' },
        { slot: 'Drive', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Drive', name: 'Health', maxBonus: '+10.0% Health' },
      ],
    },
    {
      id: 'seeker_blackout',
      name: 'Blackout Seeker Mine',
      roleTag: 'Central Park Homing Blind CC',
      description:
        'Autonomously rolls toward hostiles and detonates in a disorienting flash-blast that deals Skill Damage and inflicts a prolonged Blind status effect across nearby enemies.',
      acquiredFrom: 'Echoes of Central Park DLC — Central Park Guardian Boss Unlock',
      availableMods: [
        { slot: 'Payload', name: 'Damage', maxBonus: '+5.0% Damage' },
        { slot: 'Targeting', name: 'Blast Radius', maxBonus: '+7.5% Blast Radius' },
        { slot: 'Drive', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Drive', name: 'Health', maxBonus: '+10.0% Health' },
      ],
    },
  ],

  shd_shield: [
    {
      id: 'shield_crusader',
      name: 'Crusader Ballistic Shield',
      roleTag: 'Aggressive Primary Weapon Shield',
      description:
        'Lightweight half-body ballistic shield allowing full use of Assault Rifles, SMGs, Rifles, and Shotguns while blocking frontal gunfire—the universal DPS & Hybrid shield.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Hardened Casing / Circuit Board', name: 'Shield Health', maxBonus: '+5.0% Shield Health' },
        { slot: 'Circuit Board / Thermo-Optic', name: 'Active Regeneration', maxBonus: '+5.0% Active Regeneration' },
        { slot: 'Hardened Casing', name: 'Holster Regeneration', maxBonus: '+5.0% Holster Regeneration' },
      ],
    },
    {
      id: 'shield_bulwark',
      name: 'Bulwark Ballistic Shield',
      roleTag: 'Full-Body Tank Fortress',
      description:
        'Massive full-body ballistic shield with enormous HP scaling from Blue & Yellow cores, restricting the agent to Sidearms (Liberty / Regulus) while soaking Legendary boss fire.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Hardened Casing / Circuit Board', name: 'Shield Health', maxBonus: '+5.0% Shield Health' },
        { slot: 'Circuit Board / Thermo-Optic', name: 'Active Regeneration', maxBonus: '+5.0% Active Regeneration' },
        { slot: 'Hardened Casing', name: 'Holster Regeneration', maxBonus: '+5.0% Holster Regeneration' },
      ],
    },
    {
      id: 'shield_deflector',
      name: 'Deflector Ballistic Shield',
      roleTag: 'Ricochet Damage Shield',
      description:
        'Coated with reactive micro-actuators that ricochet incoming enemy bullets back toward a targeted hostile in front of you, scaling deflected damage with Skill Tier and Skill Damage.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Thermo-Optic', name: 'Deflector Damage', maxBonus: '+5.0% Deflector Damage' },
        { slot: 'Hardened Casing / Circuit Board', name: 'Shield Health', maxBonus: '+5.0% Shield Health' },
        { slot: 'Circuit Board / Thermo-Optic', name: 'Active Regeneration', maxBonus: '+5.0% Active Regeneration' },
        { slot: 'Hardened Casing', name: 'Holster Regeneration', maxBonus: '+5.0% Holster Regeneration' },
      ],
    },
    {
      id: 'shield_striker',
      name: 'Striker Ballistic Shield',
      roleTag: 'Firewall Damage-Amp Shield',
      description:
        'Upgraded Crusader variant that emits a frontal damage-amplification cone granting stacking Amplified Weapon Damage per enemy standing in front of your shield (and allows Flamethrower use).',
      acquiredFrom: 'Firewall Specialization Tree (Base of Operations)',
      availableMods: [
        { slot: 'Thermo-Optic (Firewall)', name: 'Damage Bonus per Enemy', maxBonus: '+1.0% Damage Bonus per Enemy' },
        { slot: 'Hardened Casing / Circuit Board', name: 'Shield Health', maxBonus: '+5.0% Shield Health' },
        { slot: 'Circuit Board / Thermo-Optic', name: 'Active Regeneration', maxBonus: '+5.0% Active Regeneration' },
        { slot: 'Hardened Casing', name: 'Holster Regeneration', maxBonus: '+5.0% Holster Regeneration' },
      ],
    },
  ],

  shd_firefly: [
    {
      id: 'firefly_blinder',
      name: 'Blinder Firefly',
      roleTag: 'Multi-Target Blind CC',
      description:
        'Flies across the battlefield tagging multiple enemies with high-intensity flashbangs, blinding entire waves for extended crowd control.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Targeting', name: 'Max Targets', maxBonus: '+1 Max Target' },
        { slot: 'Payload', name: 'Blind Effect Duration', maxBonus: '+7.5% Blind Effect Duration' },
        { slot: 'Propulsion', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Propulsion', name: 'Speed', maxBonus: '+7.5% Speed' },
      ],
    },
    {
      id: 'firefly_demolisher',
      name: 'Demolisher Firefly',
      roleTag: 'Instant Weakpoint Breaker',
      description:
        'Automatically seeks out and destroys enemy weakpoints, ammo belts, grenadier pouches, and hostile skill proxies—essential for shutting down Legendary Heavy gunners and Medics.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Targeting', name: 'Max Targets', maxBonus: '+1 Max Target' },
        { slot: 'Payload', name: 'Damage', maxBonus: '+7.5% Damage' },
        { slot: 'Propulsion', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Propulsion', name: 'Speed', maxBonus: '+7.5% Speed' },
      ],
    },
    {
      id: 'firefly_burster',
      name: 'Burster Firefly',
      roleTag: 'Proximity Chain Explosives',
      description:
        'Attaches proximity explosive charges to multiple enemies that trigger chain detonations whenever tagged targets move near each other.',
      acquiredFrom: 'Quartermaster Skill Unlock (White House / Haven)',
      availableMods: [
        { slot: 'Targeting', name: 'Max Targets', maxBonus: '+1 Max Target' },
        { slot: 'Payload', name: 'Damage', maxBonus: '+7.5% Damage' },
        { slot: 'Propulsion', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
        { slot: 'Propulsion', name: 'Speed', maxBonus: '+7.5% Speed' },
      ],
    },
  ],

  shd_sticky_bomb: [
    {
      id: 'sticky_explosive',
      name: 'Explosive Sticky Bomb',
      roleTag: 'Precision Explosive Nuke',
      description:
        'Launches an adhesive high-explosive warhead onto an enemy or surface that detonates on command for huge single-target Explosive Damage and Bleed.',
      acquiredFrom: 'Warlords of New York Campaign (Javier Kajika — Pathway Park)',
      availableMods: [
        { slot: 'Payload', name: 'Damage', maxBonus: '+7.5% Damage' },
        { slot: 'Launcher', name: 'Blast Radius', maxBonus: '+7.5% Blast Radius' },
        { slot: 'Timer', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
    {
      id: 'sticky_burn',
      name: 'Burn Sticky Bomb',
      roleTag: 'High-Intensity Single-Target Burn',
      description:
        'Attaches a thermite warhead that triggers the strongest single-target Burn tick in the game—detonate on a red bar with Eclipse Protocol to ignite an entire room instantly.',
      acquiredFrom: 'Warlords of New York Campaign (Vivian Conley — Stranded Tanker)',
      availableMods: [
        { slot: 'Payload', name: 'Damage', maxBonus: '+7.5% Damage' },
        { slot: 'Timer', name: 'Burn Duration', maxBonus: '+7.5% Burn Duration' },
        { slot: 'Launcher', name: 'Blast Radius', maxBonus: '+7.5% Blast Radius' },
        { slot: 'Timer', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
    {
      id: 'sticky_emp',
      name: 'EMP Sticky Bomb',
      roleTag: 'Targeted Robotics & Skill Lock',
      description:
        'Sticks to a Warhound, Mini-Tank, or hostile agent and emits a continuous localized EMP pulse before detonation, keeping robotics permanently locked down.',
      acquiredFrom: 'Jupiter Legacy Manhunt Mission (Roosevelt Island)',
      availableMods: [
        { slot: 'Timer', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Launcher', name: 'Blast Radius', maxBonus: '+7.5% Blast Radius' },
        { slot: 'Timer', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
  ],

  shd_decoy: [
    {
      id: 'decoy_holo',
      name: 'Holographic Distraction Decoy',
      roleTag: 'Aggro Redirect & Nameplate Cloak',
      description:
        'Projects a high-threat holographic agent that pulls enemy fire, sniper locks, and Chungas away from you while hiding your nameplate in PvP—instantly resets on headshot kills with Mantis.',
      acquiredFrom: 'Warlords of New York Campaign (Theo Parnell — The Tombs)',
      availableMods: [
        { slot: 'Power', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Housing', name: 'Health', maxBonus: '+10.0% Health' },
        { slot: 'Projector', name: 'Deflect / Threat', maxBonus: '+7.5% Deflect / Threat' },
        { slot: 'Power', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
  ],

  shd_trap: [
    {
      id: 'trap_shock',
      name: 'Shock Trap',
      roleTag: 'Area Shock Minefield',
      description:
        'Deploys a wide arc of proximity shock nodes that electrocute advancing enemies, freezing Hunters, Rogue Agents, and rushers in place across chokepoints.',
      acquiredFrom: 'Warlords of New York Campaign (James Dragov — Wall Street)',
      availableMods: [
        { slot: 'Charge', name: 'Shock Duration', maxBonus: '+7.5% Shock Duration' },
        { slot: 'Housing', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Emitter', name: 'Radius', maxBonus: '+7.5% Radius' },
        { slot: 'Emitter', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
    {
      id: 'trap_repair',
      name: 'Repair Trap',
      roleTag: 'Ground Healing Field',
      description:
        'Scatters restorative repair mines across cover positions that burst to mend allied Armor when teammates step over them.',
      acquiredFrom: 'Hornet Legacy Manhunt Mission (Tidal Basin)',
      availableMods: [
        { slot: 'Charge', name: 'Repair', maxBonus: '+7.5% Repair' },
        { slot: 'Housing', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Emitter', name: 'Radius', maxBonus: '+7.5% Radius' },
        { slot: 'Emitter', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
    {
      id: 'trap_shrapnel',
      name: 'Shrapnel Trap',
      roleTag: 'Explosive Bleed Ambush',
      description:
        'Lays a field of proximity fragmentation mines that detonate for heavy Explosive Damage and Bleed when enemies push into range.',
      acquiredFrom: 'Bardon Schaeffer Legacy Manhunt Mission (Coney Island Amusement Park)',
      availableMods: [
        { slot: 'Charge', name: 'Damage', maxBonus: '+7.5% Damage' },
        { slot: 'Housing', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Emitter', name: 'Radius', maxBonus: '+7.5% Radius' },
        { slot: 'Emitter', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
    {
      id: 'trap_corrosive',
      name: 'Corrosive Trap',
      roleTag: 'Central Park Armor-Stripping Cloud',
      description:
        'Scatters proximity chemical mines that rupture into lingering corrosive gas clouds when triggered, continuously eating away enemy armor plates while hostiles remain inside the zone.',
      acquiredFrom: 'Echoes of Central Park DLC — Central Park Guardian Boss Unlock',
      availableMods: [
        { slot: 'Charge', name: 'Damage', maxBonus: '+7.5% Damage' },
        { slot: 'Housing', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Emitter', name: 'Radius', maxBonus: '+7.5% Radius' },
        { slot: 'Emitter', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
  ],

  shd_smart_cover: [
    {
      id: 'smart_cover_precision',
      name: 'Precision Smart Cover',
      roleTag: 'Offensive Cover Buff',
      description:
        'Reinforces targeted cover with tactical telemetry, granting allies in cover increased Weapon Handling, Critical Hit Damage, and Damage to Targets Out of Cover.',
      acquiredFrom: 'Battle for Brooklyn Campaign / Quartermaster Skill Unlock',
      availableMods: [
        { slot: 'Emitter', name: 'Weapon Handling', maxBonus: '+5.0% Weapon Handling' },
        { slot: 'Battery', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Emitter', name: 'Radius', maxBonus: '+7.5% Radius' },
        { slot: 'Battery', name: 'Skill Haste', maxBonus: '+6.0% Skill Haste' },
      ],
    },
    {
      id: 'smart_cover_fortified',
      name: 'Fortified Smart Cover',
      roleTag: 'Defensive Bonus Armor Buff',
      description:
        'Hardens allied cover positions to grant Bonus Armor, Pulse Resistance, and Explosive Damage Resistance while holding defensive lanes.',
      acquiredFrom: 'Battle for Brooklyn Campaign / Quartermaster Skill Unlock',
      availableMods: [
        { slot: 'Reinforcer', name: 'Bonus Armor', maxBonus: '+5.0% Bonus Armor' },
        { slot: 'Reinforcer', name: 'Health', maxBonus: '+10.0% Health' },
        { slot: 'Battery', name: 'Duration', maxBonus: '+7.5% Duration' },
        { slot: 'Emitter', name: 'Radius / Skill Haste', maxBonus: '+7.5% Radius / +6.0% Skill Haste' },
      ],
    },
  ],
};

export function getSkillVariations(skillId: string): SkillVariationDetail[] {
  return SKILL_VARIATIONS_BY_ID[skillId] ?? [];
}
