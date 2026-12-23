// 100% geometrically exact port of LootWatch Android Jetpack Compose Canvas emblems:
// - AutoDivision2BrandVectors.kt (all 38 Brand Sets)
// - AutoDivision2GearSetVectors.kt (all 30 Gear Sets)
// - AutoDivision2VectorSkillDrawings.kt (all 6 Specializations + 12 SHD Skill families & variants)
// - AutoDivision2VectorEquipmentDrawings.kt (Talents, Mods, Gear Slots, Weapon Classes, Sets, Activities, Caches)
// - GameEmblemIcons.kt (TD2 role/class emblems)

export type SvgPrimitive =
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number; sw: number; op?: number; c?: string }
  | { t: 'circle'; cx: number; cy: number; r: number; sw?: number; fill?: boolean; op?: number; c?: string }
  | { t: 'rect'; x: number; y: number; w: number; h: number; rx?: number; sw?: number; fill?: boolean; op?: number; c?: string }
  | { t: 'path'; d: string; sw?: number; fill?: boolean; op?: number; c?: string };

export type AutoDivision2IconKind = 'BRAND_UZINA_GETICA' | 'BRAND_BRAZOS_DE_ARCABUZ' | 'BRAND_PALISADE_STEELWORKS' | 'BRAND_ZWIADOWKA' | 'BRAND_BELSTONE_ARMORY' | 'BRAND_GILA_GUARD' | 'BRAND_BADGER_TUFF' | 'BRAND_MURAKAMI_INDUSTRIES' | 'BRAND_ALPS_SUMMIT' | 'BRAND_RICHTER_KAISER' | 'BRAND_AIRALDI_HOLDINGS' | 'BRAND_DOUGLAS_HARDING' | 'BRAND_SOKOLOV_CONCERN' | 'BRAND_WYVERN_WEAR' | 'BRAND_CHINA_LIGHT' | 'BRAND_GOLAN_GEAR' | 'BRAND_WALKER_HARRIS' | 'BRAND_HABSBURG_GUARD' | 'BRAND_ELECTRIQUE' | 'BRAND_LENGMO' | 'BRAND_PROVIDENCE_DEFENSE' | 'BRAND_GRUPO_SOMBRA' | 'BRAND_CESKA_VYROBA' | 'BRAND_FENRIS_GROUP' | 'BRAND_HANA_U' | 'BRAND_EMPRESS_INTERNATIONAL' | 'BRAND_PETROV_DEFENSE' | 'BRAND_OVERLORD_ARMAMENTS' | 'BRAND_YAAHL_GEAR' | 'BRAND_511_TACTICAL' | 'BRAND_IMMINENCE_ARMAMENTS' | 'BRAND_SHINY_MONKEY' | 'BRAND_UNIT_ALLOYS' | 'BRAND_LEGATUS' | 'BRAND_URBAN_LOOKOUT' | 'BRAND_ROYAL_WORKS' | 'BRAND_EDELWEISS' | 'BRAND_IMPROVISED' | 'GS_BREAKING_POINT' | 'GS_CAVALIER' | 'GS_STRIKER' | 'GS_HEARTBREAKER' | 'GS_HUNTERS_FURY' | 'GS_ECLIPSE_PROTOCOL' | 'GS_FUTURE_INITIATIVE' | 'GS_FOUNDRY_BULWARK' | 'GS_NEGOTIATORS_DILEMMA' | 'GS_TRUE_PATRIOT' | 'GS_ONGOING_DIRECTIVE' | 'GS_ACES_AND_EIGHTS' | 'GS_TIP_OF_THE_SPEAR' | 'GS_SYSTEM_CORRUPTION' | 'GS_RIGGER' | 'GS_UMBRA_INITIATIVE' | 'GS_HOTSHOT' | 'GS_ORTIZ_EXURO' | 'GS_AEGIS' | 'GS_REFACTOR' | 'GS_VIRTUOSO' | 'GS_HARD_WIRED' | 'GS_MEASURED_ASSEMBLY' | 'GS_TIPPING_SCALES' | 'GS_CONCENTRATED_COMPANY' | 'GS_APEX_PROTOCOL' | 'GS_CORE_STRENGTH' | 'GS_EMBER_ENGINE' | 'GS_FIELD_GENERAL' | 'GS_ORTIZ_REFICERE' | 'SPEC_GUNNER' | 'SPEC_FIREWALL' | 'SPEC_TECHNICIAN' | 'SPEC_SHARPSHOOTER' | 'SPEC_DEMOLITIONIST' | 'SPEC_SURVIVALIST' | 'SKILL_PULSE' | 'SKILL_PULSE_SCANNER' | 'SKILL_PULSE_BANSHEE' | 'SKILL_PULSE_JAMMER' | 'SKILL_PULSE_REMOTE' | 'SKILL_PULSE_ACHILLES' | 'SKILL_TURRET' | 'SKILL_TURRET_ASSAULT' | 'SKILL_TURRET_INCINERATOR' | 'SKILL_TURRET_SNIPER' | 'SKILL_TURRET_ARTILLERY' | 'SKILL_HIVE' | 'SKILL_HIVE_BOOSTER' | 'SKILL_HIVE_REVIVER' | 'SKILL_HIVE_RESTORER' | 'SKILL_HIVE_STINGER' | 'SKILL_HIVE_ARTIFICER' | 'SKILL_CHEM_LAUNCHER' | 'SKILL_CHEM_REINFORCER' | 'SKILL_CHEM_FIRESTARTER' | 'SKILL_CHEM_OXIDIZER' | 'SKILL_CHEM_RIOT_FOAM' | 'SKILL_DRONE' | 'SKILL_DRONE_STRIKER' | 'SKILL_DRONE_FIXER' | 'SKILL_DRONE_DEFENDER' | 'SKILL_DRONE_TACTICIAN' | 'SKILL_DRONE_BOMBARDIER' | 'SKILL_SEEKER_MINE' | 'SKILL_SEEKER_EXPLOSIVE' | 'SKILL_SEEKER_AIRBURST' | 'SKILL_SEEKER_MENDER' | 'SKILL_SEEKER_CLUSTER' | 'SKILL_SHIELD' | 'SKILL_SHIELD_CRUSADER' | 'SKILL_SHIELD_BULWARK' | 'SKILL_SHIELD_STRIKER' | 'SKILL_SHIELD_DEFLECTOR' | 'SKILL_FIREFLY' | 'SKILL_FIREFLY_BLINDER' | 'SKILL_FIREFLY_BURSTER' | 'SKILL_FIREFLY_DEMOLISHER' | 'SKILL_STICKY_BOMB' | 'SKILL_STICKY_BURN' | 'SKILL_STICKY_EXPLOSIVE' | 'SKILL_STICKY_EMP' | 'SKILL_DECOY' | 'SKILL_TRAP' | 'SKILL_TRAP_SHOCK' | 'SKILL_TRAP_SHRAPNEL' | 'SKILL_TRAP_REPAIR' | 'SKILL_SMART_COVER' | 'TALENT_WEAPON' | 'TALENT_CHEST' | 'TALENT_BACKPACK' | 'TALENT_EXOTIC' | 'TALENT_GEAR_SET' | 'MOD_GEAR_OFFENSIVE' | 'MOD_GEAR_DEFENSIVE' | 'MOD_GEAR_UTILITY' | 'MOD_SKILL_GENERIC' | 'MOD_WEAPON_OPTIC' | 'MOD_WEAPON_MUZZLE' | 'MOD_WEAPON_MAGAZINE' | 'MOD_WEAPON_UNDERBARREL' | 'GEAR_MASK' | 'GEAR_BACKPACK' | 'GEAR_CHEST' | 'GEAR_GLOVES' | 'GEAR_HOLSTER' | 'GEAR_KNEEPADS' | 'WEAPON_AR' | 'WEAPON_SMG' | 'WEAPON_LMG' | 'WEAPON_RIFLE' | 'WEAPON_MMR' | 'WEAPON_SHOTGUN' | 'WEAPON_PISTOL' | 'GEAR_SET' | 'BRAND_SET' | 'NAMED' | 'EXOTIC' | 'PROTOTYPE' | 'SCHEMATIC' | 'ACTIVITY_ESCALATION' | 'ACTIVITY_MISSION' | 'ACTIVITY_INCURSION' | 'ACTIVITY_RAID' | 'ACTIVITY_RETALIATION' | 'ACTIVITY_MANHUNT' | 'ACTIVITY_DARK_ZONE' | 'ACTIVITY_COUNTDOWN' | 'ACTIVITY_SUMMIT' | 'ACTIVITY_CONTROL_POINT' | 'ACTIVITY_DESCENT' | 'ACTIVITY_VENDOR' | 'LOOT_CACHE' | 'SHD_DEFAULT' | 'SKILL_SEEKER' | 'SKILL_STICKY' | 'ACTIVITY_LEGENDARY' | 'TD2_DPS' | 'TD2_TANK' | 'TD2_SKILL' | 'TD2_STATUS' | 'TD2_MARKSMAN' | 'TD2_SUPPORT';

export const ANDROID_VECTOR_EMBLEMS: Record<AutoDivision2IconKind, SvgPrimitive[]> = {
  "BRAND_UZINA_GETICA": [
    {
      "t": "path",
      "d": "M18 18 L18 62 L50 88 L82 62 L82 18",
      "sw": 10.63
    },
    {
      "t": "path",
      "d": "M36 22 L64 22 L50 64 Z",
      "fill": true,
      "op": 0.3
    },
    {
      "t": "path",
      "d": "M36 22 L64 22 L50 64 Z",
      "sw": 6.12
    }
  ],
  "BRAND_BRAZOS_DE_ARCABUZ": [
    {
      "t": "line",
      "x1": 16,
      "y1": 80,
      "x2": 84,
      "y2": 20,
      "sw": 9.77
    },
    {
      "t": "line",
      "x1": 84,
      "y1": 80,
      "x2": 16,
      "y2": 20,
      "sw": 9.77
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 14,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 36,
      "y1": 84,
      "x2": 64,
      "y2": 84,
      "sw": 8.5
    }
  ],
  "BRAND_PALISADE_STEELWORKS": [
    {
      "t": "path",
      "d": "M14 82 L14 24 L30 24 L30 40 L42 40 L42 20 L58 20 L58 40 L70 40 L70 24 L86 24 L86 82 Z",
      "fill": true,
      "op": 0.22
    },
    {
      "t": "path",
      "d": "M14 82 L14 24 L30 24 L30 40 L42 40 L42 20 L58 20 L58 40 L70 40 L70 24 L86 24 L86 82 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 24,
      "y1": 64,
      "x2": 76,
      "y2": 64,
      "sw": 7.23
    }
  ],
  "BRAND_ZWIADOWKA": [
    {
      "t": "path",
      "d": "M10 50 L50 22 L90 50 L50 78 Z",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M36 38 L64 38 L36 62 L64 62",
      "sw": 6.12
    }
  ],
  "BRAND_BELSTONE_ARMORY": [
    {
      "t": "path",
      "d": "M34 24 L66 24 L76 68 L84 78 L16 78 L24 68 Z",
      "fill": true,
      "op": 0.22
    },
    {
      "t": "path",
      "d": "M34 24 L66 24 L76 68 L84 78 L16 78 L24 68 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 16,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 86,
      "r": 8,
      "fill": true
    }
  ],
  "BRAND_GILA_GUARD": [
    {
      "t": "path",
      "d": "M50 12 L78 36 L68 82 L50 90 L32 82 L22 36 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 38,
      "cy": 42,
      "r": 7,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 62,
      "cy": 42,
      "r": 7,
      "fill": true
    },
    {
      "t": "line",
      "x1": 38,
      "y1": 66,
      "x2": 62,
      "y2": 66,
      "sw": 8.5
    }
  ],
  "BRAND_BADGER_TUFF": [
    {
      "t": "path",
      "d": "M20 20 L80 20 L86 56 L50 88 L14 56 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 34,
      "y1": 20,
      "x2": 40,
      "y2": 76,
      "sw": 9.35
    },
    {
      "t": "line",
      "x1": 66,
      "y1": 20,
      "x2": 60,
      "y2": 76,
      "sw": 9.35
    }
  ],
  "BRAND_MURAKAMI_INDUSTRIES": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 38,
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M26 66 L34 34 L50 56 L66 34 L74 66",
      "sw": 8.5
    }
  ],
  "BRAND_ALPS_SUMMIT": [
    {
      "t": "path",
      "d": "M10 80 L38 22 L54 54 L68 30 L90 80 Z",
      "fill": true,
      "op": 0.22
    },
    {
      "t": "path",
      "d": "M10 80 L38 22 L54 54 L68 30 L90 80 Z",
      "sw": 8.5
    }
  ],
  "BRAND_RICHTER_KAISER": [
    {
      "t": "rect",
      "x": 16,
      "y": 16,
      "w": 68,
      "h": 68,
      "rx": 4,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 36,
      "y1": 28,
      "x2": 36,
      "y2": 72,
      "sw": 9.35
    },
    {
      "t": "line",
      "x1": 64,
      "y1": 28,
      "x2": 38,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 38,
      "y1": 50,
      "x2": 66,
      "y2": 72,
      "sw": 8.5
    }
  ],
  "BRAND_AIRALDI_HOLDINGS": [
    {
      "t": "path",
      "d": "M14 30 L86 18 L66 44 L82 56 L44 82 L26 58 Z",
      "fill": true,
      "op": 0.24
    },
    {
      "t": "path",
      "d": "M14 30 L86 18 L66 44 L82 56 L44 82 L26 58 Z",
      "sw": 8.5
    }
  ],
  "BRAND_DOUGLAS_HARDING": [
    {
      "t": "line",
      "x1": 24,
      "y1": 18,
      "x2": 24,
      "y2": 82,
      "sw": 10.63
    },
    {
      "t": "line",
      "x1": 76,
      "y1": 18,
      "x2": 76,
      "y2": 82,
      "sw": 10.63
    },
    {
      "t": "line",
      "x1": 24,
      "y1": 50,
      "x2": 76,
      "y2": 50,
      "sw": 9.77
    },
    {
      "t": "path",
      "d": "M42 22 A22 28 0 0 1 42 78",
      "sw": 6.12
    }
  ],
  "BRAND_SOKOLOV_CONCERN": [
    {
      "t": "path",
      "d": "M10 30 L50 50 L90 30 L76 70 L50 58 L24 70 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 28,
      "r": 8,
      "fill": true
    }
  ],
  "BRAND_WYVERN_WEAR": [
    {
      "t": "path",
      "d": "M22 22 L78 22 L48 50 L80 58 L34 86 L22 64",
      "sw": 9.77
    },
    {
      "t": "circle",
      "cx": 34,
      "cy": 34,
      "r": 7,
      "fill": true
    }
  ],
  "BRAND_CHINA_LIGHT": [
    {
      "t": "line",
      "x1": 50,
      "y1": 12,
      "x2": 50,
      "y2": 88,
      "sw": 8.07
    },
    {
      "t": "line",
      "x1": 12,
      "y1": 50,
      "x2": 88,
      "y2": 50,
      "sw": 8.07
    },
    {
      "t": "line",
      "x1": 22,
      "y1": 22,
      "x2": 78,
      "y2": 78,
      "sw": 8.07
    },
    {
      "t": "line",
      "x1": 78,
      "y1": 22,
      "x2": 22,
      "y2": 78,
      "sw": 8.07
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 16,
      "fill": true
    }
  ],
  "BRAND_GOLAN_GEAR": [
    {
      "t": "path",
      "d": "M14 82 L26 50 L38 50 L44 22 L56 22 L62 50 L74 50 L86 82 Z",
      "fill": true,
      "op": 0.22
    },
    {
      "t": "path",
      "d": "M14 82 L26 50 L38 50 L44 22 L56 22 L62 50 L74 50 L86 82 Z",
      "sw": 8.5
    }
  ],
  "BRAND_WALKER_HARRIS": [
    {
      "t": "path",
      "d": "M12 24 L30 80 L50 40 L70 80 L88 24",
      "sw": 10.63
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 18,
      "r": 7,
      "fill": true
    }
  ],
  "BRAND_HABSBURG_GUARD": [
    {
      "t": "path",
      "d": "M24 32 L34 14 L50 26 L66 14 L76 32 Z",
      "fill": true
    },
    {
      "t": "path",
      "d": "M16 44 L50 38 L84 44 L68 84 L50 72 L32 84 Z",
      "sw": 8.5
    }
  ],
  "BRAND_ELECTRIQUE": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 40,
      "sw": 6.12
    },
    {
      "t": "path",
      "d": "M46 18 L28 52 L44 52 L36 82",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M66 18 L50 52 L68 52 L56 82",
      "sw": 8.5
    }
  ],
  "BRAND_LENGMO": [
    {
      "t": "path",
      "d": "M24 16 L24 80 L82 80",
      "sw": 11.05
    },
    {
      "t": "path",
      "d": "M44 22 L78 22 L78 56 L44 56 Z",
      "fill": true,
      "op": 0.25
    },
    {
      "t": "path",
      "d": "M44 22 L78 22 L78 56 L44 56 Z",
      "sw": 6.12
    }
  ],
  "BRAND_PROVIDENCE_DEFENSE": [
    {
      "t": "path",
      "d": "M50 14 L86 82 L14 82 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 58,
      "r": 11,
      "sw": 6.12
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 58,
      "r": 5,
      "fill": true
    }
  ],
  "BRAND_GRUPO_SOMBRA": [
    {
      "t": "path",
      "d": "M79.44 67 A34 34 0 1 1 79.44 33",
      "sw": 10.63
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 50,
      "x2": 86,
      "y2": 50,
      "sw": 10.2
    },
    {
      "t": "circle",
      "cx": 44,
      "cy": 50,
      "r": 16,
      "fill": true,
      "op": 0.3
    }
  ],
  "BRAND_CESKA_VYROBA": [
    {
      "t": "path",
      "d": "M74.04 74.04 A34 34 0 1 1 74.04 25.96",
      "sw": 11.05
    },
    {
      "t": "path",
      "d": "M60 34 L80 50 L60 66 L40 50 Z",
      "fill": true
    }
  ],
  "BRAND_FENRIS_GROUP": [
    {
      "t": "path",
      "d": "M22 16 L38 36 L62 36 L78 16 L82 54 L50 88 L18 54 Z",
      "fill": true,
      "op": 0.22
    },
    {
      "t": "path",
      "d": "M22 16 L38 36 L62 36 L78 16 L82 54 L50 88 L18 54 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 34,
      "y1": 54,
      "x2": 44,
      "y2": 58,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 66,
      "y1": 54,
      "x2": 56,
      "y2": 58,
      "sw": 8.5
    }
  ],
  "BRAND_HANA_U": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 30,
      "r": 18,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 30,
      "cy": 64,
      "r": 18,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 70,
      "cy": 64,
      "r": 18,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 54,
      "r": 8,
      "fill": true
    }
  ],
  "BRAND_EMPRESS_INTERNATIONAL": [
    {
      "t": "path",
      "d": "M16 74 L16 34 L36 52 L50 22 L64 52 L84 34 L84 74 Z",
      "fill": true,
      "op": 0.24
    },
    {
      "t": "path",
      "d": "M16 74 L16 34 L36 52 L50 22 L64 52 L84 34 L84 74 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 16,
      "y1": 84,
      "x2": 84,
      "y2": 84,
      "sw": 9.77
    }
  ],
  "BRAND_PETROV_DEFENSE": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 36,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 30,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 32,
      "cy": 46,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 68,
      "cy": 46,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 38,
      "cy": 68,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 62,
      "cy": 68,
      "r": 8,
      "fill": true
    }
  ],
  "BRAND_OVERLORD_ARMAMENTS": [
    {
      "t": "line",
      "x1": 50,
      "y1": 14,
      "x2": 50,
      "y2": 88,
      "sw": 9.77
    },
    {
      "t": "path",
      "d": "M22 22 L22 52 L78 52 L78 22",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 34,
      "y1": 74,
      "x2": 66,
      "y2": 74,
      "sw": 8.5
    }
  ],
  "BRAND_YAAHL_GEAR": [
    {
      "t": "path",
      "d": "M50 10 L90 50 L50 90 L10 50 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 34,
      "y1": 34,
      "x2": 50,
      "y2": 50,
      "sw": 9.35
    },
    {
      "t": "line",
      "x1": 66,
      "y1": 34,
      "x2": 50,
      "y2": 50,
      "sw": 9.35
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 50,
      "x2": 50,
      "y2": 74,
      "sw": 9.35
    }
  ],
  "BRAND_511_TACTICAL": [
    {
      "t": "rect",
      "x": 16,
      "y": 16,
      "w": 68,
      "h": 68,
      "rx": 5,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 10,
      "x2": 50,
      "y2": 90,
      "sw": 10.63
    },
    {
      "t": "line",
      "x1": 10,
      "y1": 50,
      "x2": 90,
      "y2": 50,
      "sw": 10.63
    }
  ],
  "BRAND_IMMINENCE_ARMAMENTS": [
    {
      "t": "path",
      "d": "M20 16 L80 16 L50 50 L80 84 L20 84 L50 50 Z",
      "fill": true,
      "op": 0.24
    },
    {
      "t": "path",
      "d": "M20 16 L80 16 L50 50 L80 84 L20 84 L50 50 Z",
      "sw": 8.5
    }
  ],
  "BRAND_SHINY_MONKEY": [
    {
      "t": "circle",
      "cx": 18,
      "cy": 44,
      "r": 12,
      "sw": 6.12
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 44,
      "r": 12,
      "sw": 6.12
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 28,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 40,
      "cy": 44,
      "r": 6,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 60,
      "cy": 44,
      "r": 6,
      "fill": true
    },
    {
      "t": "path",
      "d": "M63.52 61.33 A14 9 0 0 1 36.48 61.33",
      "sw": 6.12
    }
  ],
  "BRAND_UNIT_ALLOYS": [
    {
      "t": "path",
      "d": "M50 12 L65.84 21.36 L65.84 38.64 L50 48 L34.16 38.64 L34.16 21.36 Z",
      "sw": 6.12
    },
    {
      "t": "path",
      "d": "M32 46 L47.84 55.36 L47.84 72.64 L32 82 L16.16 72.64 L16.16 55.36 Z",
      "sw": 6.12
    },
    {
      "t": "path",
      "d": "M68 46 L83.84 55.36 L83.84 72.64 L68 82 L52.16 72.64 L52.16 55.36 Z",
      "sw": 6.12
    }
  ],
  "BRAND_LEGATUS": [
    {
      "t": "path",
      "d": "M30.17 80.81 A28 34 0 0 1 30.17 19.19",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M69.83 19.19 A28 34 0 0 1 69.83 80.81",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 14,
      "x2": 50,
      "y2": 84,
      "sw": 9.77
    },
    {
      "t": "line",
      "x1": 34,
      "y1": 64,
      "x2": 66,
      "y2": 64,
      "sw": 8.5
    }
  ],
  "BRAND_URBAN_LOOKOUT": [
    {
      "t": "path",
      "d": "M14 84 L14 46 L34 46 L34 22 L66 22 L66 54 L86 54 L86 84 Z",
      "fill": true,
      "op": 0.22
    },
    {
      "t": "path",
      "d": "M14 84 L14 46 L34 46 L34 22 L66 22 L66 54 L86 54 L86 84 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 38,
      "r": 8,
      "fill": true
    }
  ],
  "BRAND_ROYAL_WORKS": [
    {
      "t": "path",
      "d": "M50 12 L62 44 L50 70 L38 44 Z",
      "fill": true
    },
    {
      "t": "path",
      "d": "M15.98 61.93 A17 17 0 0 1 37.5 36.28",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M62.5 36.28 A17 17 0 0 1 84.02 61.93",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 26,
      "y1": 72,
      "x2": 74,
      "y2": 72,
      "sw": 9.35
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 72,
      "x2": 50,
      "y2": 88,
      "sw": 9.35
    }
  ],
  "BRAND_EDELWEISS": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 12,
      "fill": true
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 50,
      "x2": 50,
      "y2": 14,
      "sw": 9.77
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 14,
      "r": 6,
      "fill": true
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 50,
      "x2": 82,
      "y2": 32,
      "sw": 9.77
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 32,
      "r": 6,
      "fill": true
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 50,
      "x2": 82,
      "y2": 68,
      "sw": 9.77
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 68,
      "r": 6,
      "fill": true
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 50,
      "x2": 50,
      "y2": 86,
      "sw": 9.77
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 86,
      "r": 6,
      "fill": true
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 50,
      "x2": 18,
      "y2": 68,
      "sw": 9.77
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 68,
      "r": 6,
      "fill": true
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 50,
      "x2": 18,
      "y2": 32,
      "sw": 9.77
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 32,
      "r": 6,
      "fill": true
    }
  ],
  "BRAND_IMPROVISED": [
    {
      "t": "line",
      "x1": 22,
      "y1": 78,
      "x2": 78,
      "y2": 22,
      "sw": 10.63
    },
    {
      "t": "circle",
      "cx": 76,
      "cy": 24,
      "r": 14,
      "sw": 6.12
    },
    {
      "t": "line",
      "x1": 22,
      "y1": 22,
      "x2": 78,
      "y2": 78,
      "sw": 8.5
    },
    {
      "t": "rect",
      "x": 14,
      "y": 14,
      "w": 20,
      "h": 20,
      "rx": 3,
      "sw": 6.12
    }
  ],
  "GS_BREAKING_POINT": [
    {
      "t": "path",
      "d": "M16 20 L46 14 L38 46 L50 54 L36 86 L16 68 Z",
      "fill": true,
      "op": 0.22
    },
    {
      "t": "path",
      "d": "M58 14 L86 24 L84 72 L52 88 L64 52 L52 42 Z",
      "fill": true,
      "op": 0.22
    },
    {
      "t": "path",
      "d": "M16 20 L46 14 L38 46 L50 54 L36 86 L16 68 Z",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M58 14 L86 24 L84 72 L52 88 L64 52 L52 42 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 6,
      "fill": true
    }
  ],
  "GS_CAVALIER": [
    {
      "t": "path",
      "d": "M50 12 L78 26 L74 64 L50 88 L26 64 L22 26 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 28,
      "y1": 44,
      "x2": 72,
      "y2": 44,
      "sw": 9.35
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 24,
      "x2": 50,
      "y2": 74,
      "sw": 7.65
    },
    {
      "t": "line",
      "x1": 12,
      "y1": 86,
      "x2": 88,
      "y2": 14,
      "sw": 7.23
    }
  ],
  "GS_STRIKER": [
    {
      "t": "path",
      "d": "M20 20 L38 50 L20 80",
      "sw": 9.77
    },
    {
      "t": "path",
      "d": "M44 20 L62 50 L44 80",
      "sw": 9.77
    },
    {
      "t": "path",
      "d": "M68 20 L86 50 L68 80",
      "sw": 9.77
    }
  ],
  "GS_HEARTBREAKER": [
    {
      "t": "path",
      "d": "M50 84 L16 48 L24 22 L42 22 L50 34 L58 22 L76 22 L84 48 Z",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M22 52 L38 52 L46 36 L54 66 L62 52 L78 52",
      "sw": 6.12
    }
  ],
  "GS_HUNTERS_FURY": [
    {
      "t": "line",
      "x1": 18,
      "y1": 26,
      "x2": 44,
      "y2": 84,
      "sw": 10.63
    },
    {
      "t": "line",
      "x1": 38,
      "y1": 14,
      "x2": 64,
      "y2": 86,
      "sw": 11.48
    },
    {
      "t": "line",
      "x1": 58,
      "y1": 22,
      "x2": 84,
      "y2": 78,
      "sw": 10.63
    }
  ],
  "GS_ECLIPSE_PROTOCOL": [
    {
      "t": "circle",
      "cx": 46,
      "cy": 50,
      "r": 32,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 56,
      "cy": 50,
      "r": 22,
      "fill": true,
      "op": 0.35
    },
    {
      "t": "line",
      "x1": 10,
      "y1": 50,
      "x2": 20,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 10,
      "x2": 50,
      "y2": 18,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 82,
      "x2": 50,
      "y2": 90,
      "sw": 8.5
    }
  ],
  "GS_FUTURE_INITIATIVE": [
    {
      "t": "line",
      "x1": 50,
      "y1": 20,
      "x2": 50,
      "y2": 80,
      "sw": 11.48
    },
    {
      "t": "line",
      "x1": 26,
      "y1": 50,
      "x2": 74,
      "y2": 50,
      "sw": 11.48
    },
    {
      "t": "path",
      "d": "M24 32 L10 22 L16 58",
      "sw": 6.12
    },
    {
      "t": "path",
      "d": "M76 32 L90 22 L84 58",
      "sw": 6.12
    }
  ],
  "GS_FOUNDRY_BULWARK": [
    {
      "t": "path",
      "d": "M14 26 L86 26 L76 46 L68 62 L80 82 L20 82 L32 62 L24 46 Z",
      "fill": true,
      "op": 0.2
    },
    {
      "t": "path",
      "d": "M14 26 L86 26 L76 46 L68 62 L80 82 L20 82 L32 62 L24 46 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 34,
      "cy": 36,
      "r": 6,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 66,
      "cy": 36,
      "r": 6,
      "fill": true
    }
  ],
  "GS_NEGOTIATORS_DILEMMA": [
    {
      "t": "line",
      "x1": 24,
      "y1": 28,
      "x2": 76,
      "y2": 28,
      "sw": 7.65
    },
    {
      "t": "line",
      "x1": 24,
      "y1": 28,
      "x2": 50,
      "y2": 78,
      "sw": 7.65
    },
    {
      "t": "line",
      "x1": 76,
      "y1": 28,
      "x2": 50,
      "y2": 78,
      "sw": 7.65
    },
    {
      "t": "circle",
      "cx": 24,
      "cy": 28,
      "r": 11,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 76,
      "cy": 28,
      "r": 11,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 78,
      "r": 12,
      "sw": 8.5
    }
  ],
  "GS_TRUE_PATRIOT": [
    {
      "t": "path",
      "d": "M50 14 L58 34 L80 34 L62 48 L68 68 L50 56 L32 68 L38 48 L20 34 L42 34 Z",
      "fill": true
    },
    {
      "t": "line",
      "x1": 18,
      "y1": 76,
      "x2": 82,
      "y2": 76,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 26,
      "y1": 88,
      "x2": 74,
      "y2": 88,
      "sw": 8.5
    }
  ],
  "GS_ONGOING_DIRECTIVE": [
    {
      "t": "path",
      "d": "M50 12 L68 38 L68 84 L32 84 L32 38 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 32,
      "y1": 66,
      "x2": 68,
      "y2": 66,
      "sw": 7.23
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 46,
      "r": 8,
      "fill": true
    }
  ],
  "GS_ACES_AND_EIGHTS": [
    {
      "t": "path",
      "d": "M50 14 L78 52 L66 68 L54 62 L62 86 L38 86 L46 62 L34 68 L22 52 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 24,
      "r": 6,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 24,
      "r": 6,
      "fill": true
    }
  ],
  "GS_TIP_OF_THE_SPEAR": [
    {
      "t": "path",
      "d": "M50 10 L74 50 L50 66 L26 50 Z",
      "fill": true,
      "op": 0.25
    },
    {
      "t": "path",
      "d": "M50 10 L74 50 L50 66 L26 50 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 14,
      "x2": 50,
      "y2": 90,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 30,
      "y1": 76,
      "x2": 70,
      "y2": 76,
      "sw": 7.23
    }
  ],
  "GS_SYSTEM_CORRUPTION": [
    {
      "t": "path",
      "d": "M44 16 L18 16 L18 84 L44 84",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M56 16 L82 16 L82 84 L56 84",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 30,
      "y1": 40,
      "x2": 62,
      "y2": 40,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 38,
      "y1": 60,
      "x2": 70,
      "y2": 60,
      "sw": 8.5
    }
  ],
  "GS_RIGGER": [
    {
      "t": "circle",
      "cx": 42,
      "cy": 54,
      "r": 26,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 42,
      "cy": 54,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 72,
      "cy": 30,
      "r": 16,
      "sw": 6.12
    },
    {
      "t": "line",
      "x1": 42,
      "y1": 20,
      "x2": 42,
      "y2": 28,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 42,
      "y1": 80,
      "x2": 42,
      "y2": 88,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 10,
      "y1": 54,
      "x2": 16,
      "y2": 54,
      "sw": 8.5
    }
  ],
  "GS_UMBRA_INITIATIVE": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 36,
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M50 50 L50 18 A32 32 0 0 1 50 82 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 10,
      "x2": 50,
      "y2": 90,
      "sw": 7.65
    }
  ],
  "GS_HOTSHOT": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 58,
      "r": 28,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 58,
      "r": 9,
      "fill": true
    },
    {
      "t": "line",
      "x1": 12,
      "y1": 58,
      "x2": 34,
      "y2": 58,
      "sw": 7.23
    },
    {
      "t": "line",
      "x1": 66,
      "y1": 58,
      "x2": 88,
      "y2": 58,
      "sw": 7.23
    },
    {
      "t": "path",
      "d": "M36 34 L50 10 L64 34",
      "sw": 8.5
    }
  ],
  "GS_ORTIZ_EXURO": [
    {
      "t": "path",
      "d": "M50 12 L72 48 L58 54 L68 84 L50 68 L32 84 L42 54 L28 48 Z",
      "fill": true,
      "op": 0.26
    },
    {
      "t": "path",
      "d": "M50 12 L72 48 L58 54 L68 84 L50 68 L32 84 L42 54 L28 48 Z",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M86.71 76.14 A38 16 0 0 1 13.29 76.14",
      "sw": 6.12
    }
  ],
  "GS_AEGIS": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 36,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 20,
      "fill": true,
      "op": 0.25
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 14,
      "x2": 50,
      "y2": 86,
      "sw": 7.65
    },
    {
      "t": "line",
      "x1": 14,
      "y1": 50,
      "x2": 86,
      "y2": 50,
      "sw": 7.65
    }
  ],
  "GS_REFACTOR": [
    {
      "t": "path",
      "d": "M50 16 L78 78 L22 78 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 8,
      "y1": 54,
      "x2": 36,
      "y2": 46,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 62,
      "y1": 44,
      "x2": 92,
      "y2": 32,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 66,
      "y1": 56,
      "x2": 92,
      "y2": 64,
      "sw": 8.5
    }
  ],
  "GS_VIRTUOSO": [
    {
      "t": "path",
      "d": "M78.32 23.79 A18 32 0 0 1 78.32 76.21",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M21.68 76.21 A18 32 0 0 1 21.68 23.79",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M50 22 L64 50 L50 78 L36 50 Z",
      "fill": true
    }
  ],
  "GS_HARD_WIRED": [
    {
      "t": "path",
      "d": "M58 12 L26 52 L50 52 L42 88 L74 46 L50 46 Z",
      "fill": true
    },
    {
      "t": "circle",
      "cx": 20,
      "cy": 24,
      "r": 6,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 80,
      "cy": 76,
      "r": 6,
      "fill": true
    }
  ],
  "GS_MEASURED_ASSEMBLY": [
    {
      "t": "line",
      "x1": 50,
      "y1": 16,
      "x2": 22,
      "y2": 84,
      "sw": 9.35
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 16,
      "x2": 78,
      "y2": 84,
      "sw": 9.35
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 20,
      "r": 10,
      "fill": true
    },
    {
      "t": "path",
      "d": "M76.31 66.81 A28 17 0 0 1 23.69 66.81",
      "sw": 6.12
    }
  ],
  "GS_TIPPING_SCALES": [
    {
      "t": "line",
      "x1": 50,
      "y1": 18,
      "x2": 50,
      "y2": 84,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 32,
      "y1": 84,
      "x2": 68,
      "y2": 84,
      "sw": 9.35
    },
    {
      "t": "line",
      "x1": 16,
      "y1": 36,
      "x2": 84,
      "y2": 28,
      "sw": 9.35
    },
    {
      "t": "path",
      "d": "M38 54 A14 10 0 0 1 10 54",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M90 48 A14 10 0 0 1 62 48",
      "sw": 8.5
    }
  ],
  "GS_CONCENTRATED_COMPANY": [
    {
      "t": "line",
      "x1": 14,
      "y1": 14,
      "x2": 38,
      "y2": 38,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 86,
      "y1": 14,
      "x2": 62,
      "y2": 38,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 14,
      "y1": 86,
      "x2": 38,
      "y2": 62,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 86,
      "y1": 86,
      "x2": 62,
      "y2": 62,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 14,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 6,
      "fill": true
    }
  ],
  "GS_APEX_PROTOCOL": [
    {
      "t": "path",
      "d": "M14 78 L26 32 L40 52 L50 14 L60 52 L74 32 L86 78 Z",
      "fill": true,
      "op": 0.22
    },
    {
      "t": "path",
      "d": "M14 78 L26 32 L40 52 L50 14 L60 52 L74 32 L86 78 Z",
      "sw": 8.5
    }
  ],
  "GS_CORE_STRENGTH": [
    {
      "t": "rect",
      "x": 18,
      "y": 18,
      "w": 64,
      "h": 64,
      "rx": 14,
      "sw": 8.5
    },
    {
      "t": "rect",
      "x": 34,
      "y": 34,
      "w": 32,
      "h": 32,
      "rx": 4,
      "fill": true,
      "op": 0.3
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 10,
      "x2": 50,
      "y2": 90,
      "sw": 7.65
    }
  ],
  "GS_EMBER_ENGINE": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 20,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 7,
      "fill": true
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 10,
      "x2": 50,
      "y2": 28,
      "sw": 8.93
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 72,
      "x2": 50,
      "y2": 90,
      "sw": 8.93
    },
    {
      "t": "line",
      "x1": 14,
      "y1": 30,
      "x2": 30,
      "y2": 40,
      "sw": 8.93
    },
    {
      "t": "line",
      "x1": 70,
      "y1": 60,
      "x2": 86,
      "y2": 70,
      "sw": 8.93
    },
    {
      "t": "line",
      "x1": 86,
      "y1": 30,
      "x2": 70,
      "y2": 40,
      "sw": 8.93
    },
    {
      "t": "line",
      "x1": 30,
      "y1": 60,
      "x2": 14,
      "y2": 70,
      "sw": 8.93
    }
  ],
  "GS_FIELD_GENERAL": [
    {
      "t": "rect",
      "x": 20,
      "y": 16,
      "w": 60,
      "h": 68,
      "rx": 6,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 34,
      "r": 7,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 36,
      "cy": 56,
      "r": 7,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 64,
      "cy": 56,
      "r": 7,
      "fill": true
    },
    {
      "t": "line",
      "x1": 28,
      "y1": 72,
      "x2": 72,
      "y2": 72,
      "sw": 8.5
    }
  ],
  "GS_ORTIZ_REFICERE": [
    {
      "t": "path",
      "d": "M22.42 26.86 A36 36 0 0 1 83.83 37.69",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M77.58 73.14 A36 36 0 0 1 16.17 62.31",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 32,
      "x2": 50,
      "y2": 68,
      "sw": 9.77
    },
    {
      "t": "line",
      "x1": 32,
      "y1": 50,
      "x2": 68,
      "y2": 50,
      "sw": 9.77
    }
  ],
  "SPEC_GUNNER": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 43,
      "r": 28,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 34,
      "r": 7,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 37,
      "cy": 48,
      "r": 7,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 63,
      "cy": 48,
      "r": 7,
      "fill": true
    },
    {
      "t": "line",
      "x1": 24,
      "y1": 72,
      "x2": 24,
      "y2": 90,
      "sw": 9.77
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 72,
      "x2": 50,
      "y2": 90,
      "sw": 9.77
    },
    {
      "t": "line",
      "x1": 76,
      "y1": 72,
      "x2": 76,
      "y2": 90,
      "sw": 9.77
    }
  ],
  "SPEC_FIREWALL": [
    {
      "t": "path",
      "d": "M18 14 L82 14 L78 62 L50 92 L22 62 Z",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M50 26 Q70 48 58 72 L42 72 Q30 48 50 26 Z",
      "fill": true
    }
  ],
  "SPEC_TECHNICIAN": [
    {
      "t": "path",
      "d": "M50 12 L84 31 L84 69 L50 88 L16 69 L16 31 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 36,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 36,
      "cy": 60,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 64,
      "cy": 60,
      "r": 8,
      "fill": true
    }
  ],
  "SPEC_SHARPSHOOTER": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 34,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 9,
      "fill": true
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 5,
      "x2": 50,
      "y2": 28,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 72,
      "x2": 50,
      "y2": 95,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 5,
      "y1": 50,
      "x2": 28,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 72,
      "y1": 50,
      "x2": 95,
      "y2": 50,
      "sw": 8.5
    }
  ],
  "SPEC_DEMOLITIONIST": [
    {
      "t": "path",
      "d": "M50 6 L63 35 L94 50 L63 65 L50 94 L37 65 L6 50 L37 35 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 14,
      "fill": true
    }
  ],
  "SPEC_SURVIVALIST": [
    {
      "t": "path",
      "d": "M18.05 34.42 A34 28 0 0 1 81.95 34.42",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 10,
      "x2": 50,
      "y2": 88,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 34,
      "y1": 64,
      "x2": 66,
      "y2": 64,
      "sw": 8.5
    }
  ],
  "SKILL_PULSE": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 38,
      "sw": 6.12
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 23,
      "sw": 6.12,
      "op": 0.7
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 9,
      "fill": true
    }
  ],
  "SKILL_PULSE_SCANNER": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 38,
      "sw": 6.12
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 23,
      "sw": 6.12,
      "op": 0.7
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 9,
      "fill": true
    }
  ],
  "SKILL_PULSE_BANSHEE": [
    {
      "t": "circle",
      "cx": 22,
      "cy": 50,
      "r": 10,
      "fill": true
    },
    {
      "t": "path",
      "d": "M58.38 30.2 A26 28 0 0 1 58.38 69.8",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M78.78 19.36 A37 40 0 0 1 78.78 80.64",
      "sw": 8.5
    }
  ],
  "SKILL_PULSE_JAMMER": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 36,
      "sw": 6.12
    },
    {
      "t": "path",
      "d": "M56 22 L38 52 L54 52 L44 78",
      "sw": 8.5
    }
  ],
  "SKILL_PULSE_REMOTE": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 58,
      "r": 32,
      "sw": 6.12
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 14,
      "x2": 50,
      "y2": 58,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 16,
      "r": 10,
      "fill": true
    }
  ],
  "SKILL_PULSE_ACHILLES": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 34,
      "sw": 6.12
    },
    {
      "t": "path",
      "d": "M50 24 L72 50 L50 76 L28 50 Z",
      "fill": true
    }
  ],
  "SKILL_TURRET": [
    {
      "t": "rect",
      "x": 24,
      "y": 42,
      "w": 42,
      "h": 24,
      "rx": 4,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 66,
      "y1": 50,
      "x2": 90,
      "y2": 50,
      "sw": 9.77
    },
    {
      "t": "line",
      "x1": 34,
      "y1": 66,
      "x2": 20,
      "y2": 88,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 56,
      "y1": 66,
      "x2": 70,
      "y2": 88,
      "sw": 8.5
    }
  ],
  "SKILL_TURRET_ASSAULT": [
    {
      "t": "rect",
      "x": 24,
      "y": 42,
      "w": 42,
      "h": 24,
      "rx": 4,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 66,
      "y1": 50,
      "x2": 90,
      "y2": 50,
      "sw": 9.77
    },
    {
      "t": "line",
      "x1": 34,
      "y1": 66,
      "x2": 20,
      "y2": 88,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 56,
      "y1": 66,
      "x2": 70,
      "y2": 88,
      "sw": 8.5
    }
  ],
  "SKILL_TURRET_INCINERATOR": [
    {
      "t": "rect",
      "x": 18,
      "y": 58,
      "w": 64,
      "h": 22,
      "rx": 4,
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M50 14 Q74 36 60 54 L40 54 Q26 36 50 14 Z",
      "fill": true
    }
  ],
  "SKILL_TURRET_SNIPER": [
    {
      "t": "rect",
      "x": 18,
      "y": 46,
      "w": 34,
      "h": 20,
      "rx": 4,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 52,
      "y1": 52,
      "x2": 92,
      "y2": 52,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 34,
      "cy": 28,
      "r": 10,
      "sw": 6.12
    },
    {
      "t": "line",
      "x1": 26,
      "y1": 66,
      "x2": 18,
      "y2": 88,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 46,
      "y1": 66,
      "x2": 56,
      "y2": 88,
      "sw": 8.5
    }
  ],
  "SKILL_TURRET_ARTILLERY": [
    {
      "t": "rect",
      "x": 20,
      "y": 66,
      "w": 60,
      "h": 20,
      "rx": 4,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 38,
      "y1": 66,
      "x2": 68,
      "y2": 24,
      "sw": 11.9
    },
    {
      "t": "path",
      "d": "M31.75 24 A28 24 0 0 1 77.45 20.57",
      "sw": 6.12
    }
  ],
  "SKILL_HIVE": [
    {
      "t": "path",
      "d": "M50 12 L84 32 L84 68 L50 88 L16 68 L16 32 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 38,
      "r": 10,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 36,
      "cy": 60,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 64,
      "cy": 60,
      "r": 8,
      "fill": true
    }
  ],
  "SKILL_HIVE_BOOSTER": [
    {
      "t": "path",
      "d": "M50 12 L84 32 L84 68 L50 88 L16 68 L16 32 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 38,
      "r": 10,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 36,
      "cy": 60,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 64,
      "cy": 60,
      "r": 8,
      "fill": true
    }
  ],
  "SKILL_HIVE_REVIVER": [
    {
      "t": "path",
      "d": "M50 12 L84 32 L84 68 L50 88 L16 68 L16 32 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 34,
      "x2": 50,
      "y2": 66,
      "sw": 9.35
    },
    {
      "t": "line",
      "x1": 34,
      "y1": 50,
      "x2": 66,
      "y2": 50,
      "sw": 9.35
    }
  ],
  "SKILL_HIVE_RESTORER": [
    {
      "t": "path",
      "d": "M50 12 L84 32 L84 68 L50 88 L16 68 L16 32 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 34,
      "x2": 50,
      "y2": 66,
      "sw": 9.35
    },
    {
      "t": "line",
      "x1": 34,
      "y1": 50,
      "x2": 66,
      "y2": 50,
      "sw": 9.35
    }
  ],
  "SKILL_HIVE_STINGER": [
    {
      "t": "path",
      "d": "M50 14 L82 32 L82 68 L50 86 L18 68 L18 32 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 34,
      "y1": 62,
      "x2": 66,
      "y2": 36,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 66,
      "y1": 62,
      "x2": 34,
      "y2": 36,
      "sw": 8.5
    }
  ],
  "SKILL_HIVE_ARTIFICER": [
    {
      "t": "path",
      "d": "M50 12 L84 32 L84 68 L50 88 L16 68 L16 32 Z",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M50 32 L68 50 L50 68 L32 50 Z",
      "fill": true
    }
  ],
  "SKILL_CHEM_LAUNCHER": [
    {
      "t": "rect",
      "x": 18,
      "y": 38,
      "w": 48,
      "h": 24,
      "rx": 6,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 66,
      "y1": 50,
      "x2": 88,
      "y2": 50,
      "sw": 9.77
    },
    {
      "t": "line",
      "x1": 28,
      "y1": 62,
      "x2": 22,
      "y2": 84,
      "sw": 9.35
    },
    {
      "t": "circle",
      "cx": 78,
      "cy": 26,
      "r": 9,
      "fill": true
    }
  ],
  "SKILL_CHEM_REINFORCER": [
    {
      "t": "rect",
      "x": 18,
      "y": 38,
      "w": 48,
      "h": 24,
      "rx": 6,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 66,
      "y1": 50,
      "x2": 88,
      "y2": 50,
      "sw": 9.77
    },
    {
      "t": "line",
      "x1": 28,
      "y1": 62,
      "x2": 22,
      "y2": 84,
      "sw": 9.35
    },
    {
      "t": "line",
      "x1": 72,
      "y1": 20,
      "x2": 72,
      "y2": 36,
      "sw": 7.65
    },
    {
      "t": "line",
      "x1": 64,
      "y1": 28,
      "x2": 80,
      "y2": 28,
      "sw": 7.65
    }
  ],
  "SKILL_CHEM_FIRESTARTER": [
    {
      "t": "rect",
      "x": 18,
      "y": 38,
      "w": 48,
      "h": 24,
      "rx": 6,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 66,
      "y1": 50,
      "x2": 88,
      "y2": 50,
      "sw": 9.77
    },
    {
      "t": "line",
      "x1": 28,
      "y1": 62,
      "x2": 22,
      "y2": 84,
      "sw": 9.35
    },
    {
      "t": "circle",
      "cx": 78,
      "cy": 26,
      "r": 9,
      "fill": true
    }
  ],
  "SKILL_CHEM_OXIDIZER": [
    {
      "t": "rect",
      "x": 18,
      "y": 38,
      "w": 48,
      "h": 24,
      "rx": 6,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 66,
      "y1": 50,
      "x2": 88,
      "y2": 50,
      "sw": 9.77
    },
    {
      "t": "line",
      "x1": 28,
      "y1": 62,
      "x2": 22,
      "y2": 84,
      "sw": 9.35
    },
    {
      "t": "circle",
      "cx": 78,
      "cy": 26,
      "r": 9,
      "fill": true
    }
  ],
  "SKILL_CHEM_RIOT_FOAM": [
    {
      "t": "rect",
      "x": 18,
      "y": 38,
      "w": 48,
      "h": 24,
      "rx": 6,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 66,
      "y1": 50,
      "x2": 88,
      "y2": 50,
      "sw": 9.77
    },
    {
      "t": "line",
      "x1": 28,
      "y1": 62,
      "x2": 22,
      "y2": 84,
      "sw": 9.35
    },
    {
      "t": "circle",
      "cx": 78,
      "cy": 26,
      "r": 9,
      "fill": true
    }
  ],
  "SKILL_DRONE": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 16,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 20,
      "y1": 24,
      "x2": 38,
      "y2": 40,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 80,
      "y1": 24,
      "x2": 62,
      "y2": 40,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 20,
      "y1": 76,
      "x2": 38,
      "y2": 60,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 80,
      "y1": 76,
      "x2": 62,
      "y2": 60,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 22,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 22,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 78,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 78,
      "r": 8,
      "fill": true
    }
  ],
  "SKILL_DRONE_STRIKER": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 16,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 20,
      "y1": 24,
      "x2": 38,
      "y2": 40,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 80,
      "y1": 24,
      "x2": 62,
      "y2": 40,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 20,
      "y1": 76,
      "x2": 38,
      "y2": 60,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 80,
      "y1": 76,
      "x2": 62,
      "y2": 60,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 22,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 22,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 78,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 78,
      "r": 8,
      "fill": true
    }
  ],
  "SKILL_DRONE_FIXER": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 16,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 20,
      "y1": 24,
      "x2": 38,
      "y2": 40,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 80,
      "y1": 24,
      "x2": 62,
      "y2": 40,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 20,
      "y1": 76,
      "x2": 38,
      "y2": 60,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 80,
      "y1": 76,
      "x2": 62,
      "y2": 60,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 22,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 22,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 78,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 78,
      "r": 8,
      "fill": true
    }
  ],
  "SKILL_DRONE_DEFENDER": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 16,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 20,
      "y1": 24,
      "x2": 38,
      "y2": 40,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 80,
      "y1": 24,
      "x2": 62,
      "y2": 40,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 20,
      "y1": 76,
      "x2": 38,
      "y2": 60,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 80,
      "y1": 76,
      "x2": 62,
      "y2": 60,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 22,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 22,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 78,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 78,
      "r": 8,
      "fill": true
    }
  ],
  "SKILL_DRONE_TACTICIAN": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 16,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 20,
      "y1": 24,
      "x2": 38,
      "y2": 40,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 80,
      "y1": 24,
      "x2": 62,
      "y2": 40,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 20,
      "y1": 76,
      "x2": 38,
      "y2": 60,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 80,
      "y1": 76,
      "x2": 62,
      "y2": 60,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 22,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 22,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 78,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 78,
      "r": 8,
      "fill": true
    }
  ],
  "SKILL_DRONE_BOMBARDIER": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 16,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 20,
      "y1": 24,
      "x2": 38,
      "y2": 40,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 80,
      "y1": 24,
      "x2": 62,
      "y2": 40,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 20,
      "y1": 76,
      "x2": 38,
      "y2": 60,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 80,
      "y1": 76,
      "x2": 62,
      "y2": 60,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 22,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 22,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 18,
      "cy": 78,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 82,
      "cy": 78,
      "r": 8,
      "fill": true
    }
  ],
  "SKILL_SEEKER_MINE": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 32,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 11,
      "fill": true
    },
    {
      "t": "line",
      "x1": 24,
      "y1": 50,
      "x2": 76,
      "y2": 50,
      "sw": 6.38
    }
  ],
  "SKILL_SEEKER_EXPLOSIVE": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 32,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 11,
      "fill": true
    },
    {
      "t": "line",
      "x1": 24,
      "y1": 50,
      "x2": 76,
      "y2": 50,
      "sw": 6.38
    }
  ],
  "SKILL_SEEKER_AIRBURST": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 32,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 11,
      "fill": true
    },
    {
      "t": "line",
      "x1": 24,
      "y1": 50,
      "x2": 76,
      "y2": 50,
      "sw": 6.38
    }
  ],
  "SKILL_SEEKER_MENDER": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 32,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 11,
      "fill": true
    },
    {
      "t": "line",
      "x1": 24,
      "y1": 50,
      "x2": 76,
      "y2": 50,
      "sw": 6.38
    }
  ],
  "SKILL_SEEKER_CLUSTER": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 28,
      "r": 15,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 28,
      "cy": 70,
      "r": 15,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 72,
      "cy": 70,
      "r": 15,
      "sw": 8.5
    }
  ],
  "SKILL_SHIELD": [
    {
      "t": "path",
      "d": "M20 14 L80 14 L80 62 L50 90 L20 62 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 28,
      "x2": 50,
      "y2": 72,
      "sw": 8.5
    }
  ],
  "SKILL_SHIELD_CRUSADER": [
    {
      "t": "path",
      "d": "M20 14 L80 14 L80 62 L50 90 L20 62 Z",
      "sw": 8.5
    },
    {
      "t": "rect",
      "x": 32,
      "y": 24,
      "w": 36,
      "h": 14,
      "fill": true
    }
  ],
  "SKILL_SHIELD_BULWARK": [
    {
      "t": "path",
      "d": "M20 14 L80 14 L80 62 L50 90 L20 62 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 28,
      "x2": 50,
      "y2": 72,
      "sw": 8.5
    }
  ],
  "SKILL_SHIELD_STRIKER": [
    {
      "t": "path",
      "d": "M20 14 L80 14 L80 62 L50 90 L20 62 Z",
      "sw": 8.5
    },
    {
      "t": "rect",
      "x": 32,
      "y": 24,
      "w": 36,
      "h": 14,
      "fill": true
    }
  ],
  "SKILL_SHIELD_DEFLECTOR": [
    {
      "t": "path",
      "d": "M20 14 L80 14 L80 62 L50 90 L20 62 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 32,
      "y1": 36,
      "x2": 68,
      "y2": 54,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 68,
      "y1": 54,
      "x2": 38,
      "y2": 68,
      "sw": 8.5
    }
  ],
  "SKILL_FIREFLY": [
    {
      "t": "line",
      "x1": 14,
      "y1": 50,
      "x2": 86,
      "y2": 50,
      "sw": 9.35
    },
    {
      "t": "path",
      "d": "M34 50 L58 16 L70 32 M34 50 L58 84 L70 68",
      "sw": 8.5
    }
  ],
  "SKILL_FIREFLY_BLINDER": [
    {
      "t": "line",
      "x1": 14,
      "y1": 50,
      "x2": 86,
      "y2": 50,
      "sw": 9.35
    },
    {
      "t": "path",
      "d": "M34 50 L58 16 L70 32 M34 50 L58 84 L70 68",
      "sw": 8.5
    }
  ],
  "SKILL_FIREFLY_BURSTER": [
    {
      "t": "line",
      "x1": 14,
      "y1": 50,
      "x2": 86,
      "y2": 50,
      "sw": 9.35
    },
    {
      "t": "path",
      "d": "M34 50 L58 16 L70 32 M34 50 L58 84 L70 68",
      "sw": 8.5
    }
  ],
  "SKILL_FIREFLY_DEMOLISHER": [
    {
      "t": "line",
      "x1": 14,
      "y1": 50,
      "x2": 86,
      "y2": 50,
      "sw": 9.35
    },
    {
      "t": "path",
      "d": "M34 50 L58 16 L70 32 M34 50 L58 84 L70 68",
      "sw": 8.5
    }
  ],
  "SKILL_STICKY_BOMB": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 26,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 10,
      "x2": 50,
      "y2": 24,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 76,
      "x2": 50,
      "y2": 90,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 10,
      "y1": 50,
      "x2": 24,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 76,
      "y1": 50,
      "x2": 90,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 9,
      "fill": true
    }
  ],
  "SKILL_STICKY_BURN": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 26,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 10,
      "x2": 50,
      "y2": 24,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 76,
      "x2": 50,
      "y2": 90,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 10,
      "y1": 50,
      "x2": 24,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 76,
      "y1": 50,
      "x2": 90,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 9,
      "fill": true
    }
  ],
  "SKILL_STICKY_EXPLOSIVE": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 26,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 10,
      "x2": 50,
      "y2": 24,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 76,
      "x2": 50,
      "y2": 90,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 10,
      "y1": 50,
      "x2": 24,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 76,
      "y1": 50,
      "x2": 90,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 9,
      "fill": true
    }
  ],
  "SKILL_STICKY_EMP": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 26,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 10,
      "x2": 50,
      "y2": 24,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 76,
      "x2": 50,
      "y2": 90,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 10,
      "y1": 50,
      "x2": 24,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 76,
      "y1": 50,
      "x2": 90,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 9,
      "fill": true
    }
  ],
  "SKILL_DECOY": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 26,
      "r": 15,
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M22 84 Q50 44 78 84",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 14,
      "y1": 64,
      "x2": 86,
      "y2": 64,
      "sw": 5.53,
      "op": 0.6
    }
  ],
  "SKILL_TRAP": [
    {
      "t": "path",
      "d": "M50 14 L86 82 L14 82 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 58,
      "r": 9,
      "fill": true
    }
  ],
  "SKILL_TRAP_SHOCK": [
    {
      "t": "path",
      "d": "M50 14 L86 82 L14 82 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 58,
      "r": 9,
      "fill": true
    }
  ],
  "SKILL_TRAP_SHRAPNEL": [
    {
      "t": "path",
      "d": "M50 14 L86 82 L14 82 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 58,
      "r": 9,
      "fill": true
    }
  ],
  "SKILL_TRAP_REPAIR": [
    {
      "t": "path",
      "d": "M50 14 L86 82 L14 82 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 44,
      "x2": 50,
      "y2": 68,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 38,
      "y1": 56,
      "x2": 62,
      "y2": 56,
      "sw": 8.5
    }
  ],
  "SKILL_SMART_COVER": [
    {
      "t": "path",
      "d": "M14 78 L14 44 L34 30 L66 30 L86 44 L86 78 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 32,
      "y1": 56,
      "x2": 68,
      "y2": 56,
      "sw": 8.5
    }
  ],
  "TALENT_WEAPON": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 38,
      "sw": 6.12
    },
    {
      "t": "line",
      "x1": 28,
      "y1": 72,
      "x2": 72,
      "y2": 28,
      "sw": 9.77
    },
    {
      "t": "line",
      "x1": 28,
      "y1": 28,
      "x2": 72,
      "y2": 72,
      "sw": 9.77
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 8,
      "fill": true
    }
  ],
  "TALENT_CHEST": [
    {
      "t": "path",
      "d": "M28 16 L40 28 L60 28 L72 16 L84 42 L74 86 L26 86 L16 42 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 56,
      "r": 10,
      "fill": true
    }
  ],
  "TALENT_BACKPACK": [
    {
      "t": "rect",
      "x": 24,
      "y": 24,
      "w": 52,
      "h": 62,
      "rx": 6,
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M36 24 A14 14 0 0 1 64 24",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 24,
      "y1": 52,
      "x2": 76,
      "y2": 52,
      "sw": 7.23
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 68,
      "r": 8,
      "fill": true
    }
  ],
  "TALENT_EXOTIC": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 40,
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M50 16 L60 40 L84 50 L60 60 L50 84 L40 60 L16 50 L40 40 Z",
      "fill": true
    }
  ],
  "TALENT_GEAR_SET": [
    {
      "t": "path",
      "d": "M50 12 L84 30 L84 70 L50 88 L16 70 L16 30 Z",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M30 58 L50 36 L70 58",
      "sw": 8.5
    }
  ],
  "MOD_GEAR_OFFENSIVE": [
    {
      "t": "path",
      "d": "M22 12 L78 12 L88 22 L88 78 L78 88 L22 88 L12 78 L12 22 Z",
      "fill": true,
      "op": 0.18
    },
    {
      "t": "path",
      "d": "M22 12 L78 12 L88 22 L88 78 L78 88 L22 88 L12 78 L12 22 Z",
      "sw": 6.12
    },
    {
      "t": "path",
      "d": "M70.92 56.8 A22 22 0 0 1 56.8 70.92",
      "sw": 8.93
    },
    {
      "t": "path",
      "d": "M43.2 70.92 A22 22 0 0 1 29.08 56.8",
      "sw": 8.93
    },
    {
      "t": "path",
      "d": "M29.08 43.2 A22 22 0 0 1 43.2 29.08",
      "sw": 8.93
    },
    {
      "t": "path",
      "d": "M56.8 29.08 A22 22 0 0 1 70.92 43.2",
      "sw": 8.93
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 9,
      "fill": true
    }
  ],
  "MOD_GEAR_DEFENSIVE": [
    {
      "t": "path",
      "d": "M22 12 L78 12 L88 22 L88 78 L78 88 L22 88 L12 78 L12 22 Z",
      "fill": true,
      "op": 0.18
    },
    {
      "t": "path",
      "d": "M22 12 L78 12 L88 22 L88 78 L78 88 L22 88 L12 78 L12 22 Z",
      "sw": 6.12
    },
    {
      "t": "path",
      "d": "M30 28 L70 28 L70 56 L50 76 L30 56 Z",
      "fill": true,
      "op": 0.28
    },
    {
      "t": "path",
      "d": "M30 28 L70 28 L70 56 L50 76 L30 56 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 36,
      "x2": 50,
      "y2": 62,
      "sw": 6.38
    }
  ],
  "MOD_GEAR_UTILITY": [
    {
      "t": "path",
      "d": "M22 12 L78 12 L88 22 L88 78 L78 88 L22 88 L12 78 L12 22 Z",
      "fill": true,
      "op": 0.18
    },
    {
      "t": "path",
      "d": "M22 12 L78 12 L88 22 L88 78 L78 88 L22 88 L12 78 L12 22 Z",
      "sw": 6.12
    },
    {
      "t": "rect",
      "x": 41,
      "y": 24,
      "w": 18,
      "h": 8,
      "rx": 2,
      "fill": true
    },
    {
      "t": "rect",
      "x": 33,
      "y": 32,
      "w": 34,
      "h": 44,
      "rx": 3,
      "fill": true,
      "op": 0.25
    },
    {
      "t": "rect",
      "x": 33,
      "y": 32,
      "w": 34,
      "h": 44,
      "rx": 3,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 40,
      "y1": 46,
      "x2": 60,
      "y2": 46,
      "sw": 6.8
    },
    {
      "t": "line",
      "x1": 40,
      "y1": 60,
      "x2": 60,
      "y2": 60,
      "sw": 6.8
    }
  ],
  "MOD_SKILL_GENERIC": [
    {
      "t": "path",
      "d": "M50 14 L82 32 L82 68 L50 86 L18 68 L18 32 Z",
      "fill": true,
      "op": 0.16
    },
    {
      "t": "path",
      "d": "M50 14 L82 32 L82 68 L50 86 L18 68 L18 32 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 12,
      "fill": true
    }
  ],
  "MOD_WEAPON_OPTIC": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 44,
      "r": 26,
      "fill": true,
      "op": 0.18
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 44,
      "r": 26,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 24,
      "x2": 50,
      "y2": 34,
      "sw": 5.53,
      "c": "#B0BEC5"
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 54,
      "x2": 50,
      "y2": 64,
      "sw": 5.53,
      "c": "#B0BEC5"
    },
    {
      "t": "line",
      "x1": 30,
      "y1": 44,
      "x2": 40,
      "y2": 44,
      "sw": 5.53,
      "c": "#B0BEC5"
    },
    {
      "t": "line",
      "x1": 60,
      "y1": 44,
      "x2": 70,
      "y2": 44,
      "sw": 5.53,
      "c": "#B0BEC5"
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 44,
      "r": 6,
      "fill": true
    },
    {
      "t": "line",
      "x1": 20,
      "y1": 78,
      "x2": 80,
      "y2": 78,
      "sw": 9.77,
      "c": "#B0BEC5"
    },
    {
      "t": "line",
      "x1": 38,
      "y1": 70,
      "x2": 38,
      "y2": 78,
      "sw": 7.23
    },
    {
      "t": "line",
      "x1": 62,
      "y1": 70,
      "x2": 62,
      "y2": 78,
      "sw": 7.23
    }
  ],
  "MOD_WEAPON_MUZZLE": [
    {
      "t": "rect",
      "x": 14,
      "y": 36,
      "w": 62,
      "h": 28,
      "rx": 5,
      "fill": true,
      "op": 0.2
    },
    {
      "t": "rect",
      "x": 14,
      "y": 36,
      "w": 62,
      "h": 28,
      "rx": 5,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 32,
      "y1": 36,
      "x2": 32,
      "y2": 64,
      "sw": 6.8,
      "c": "#B0BEC5"
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 36,
      "x2": 50,
      "y2": 64,
      "sw": 6.8,
      "c": "#B0BEC5"
    },
    {
      "t": "line",
      "x1": 66,
      "y1": 42,
      "x2": 66,
      "y2": 58,
      "sw": 5.95,
      "c": "#B0BEC5"
    },
    {
      "t": "line",
      "x1": 76,
      "y1": 50,
      "x2": 90,
      "y2": 50,
      "sw": 8.93
    }
  ],
  "MOD_WEAPON_MAGAZINE": [
    {
      "t": "path",
      "d": "M30 16 L66 16 L72 84 L36 80 Z",
      "fill": true,
      "op": 0.2
    },
    {
      "t": "path",
      "d": "M30 16 L66 16 L72 84 L36 80 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 38,
      "y1": 38,
      "x2": 64,
      "y2": 38,
      "sw": 6.8,
      "c": "#B0BEC5"
    },
    {
      "t": "line",
      "x1": 38,
      "y1": 58,
      "x2": 66,
      "y2": 58,
      "sw": 6.8,
      "c": "#B0BEC5"
    },
    {
      "t": "line",
      "x1": 34,
      "y1": 80,
      "x2": 74,
      "y2": 84,
      "sw": 9.77,
      "c": "#B0BEC5"
    }
  ],
  "MOD_WEAPON_UNDERBARREL": [
    {
      "t": "line",
      "x1": 14,
      "y1": 26,
      "x2": 86,
      "y2": 26,
      "sw": 9.77,
      "c": "#B0BEC5"
    },
    {
      "t": "path",
      "d": "M32 26 L52 26 L44 82 L26 82 Z",
      "fill": true,
      "op": 0.22
    },
    {
      "t": "path",
      "d": "M32 26 L52 26 L44 82 L26 82 Z",
      "sw": 8.5
    },
    {
      "t": "rect",
      "x": 60,
      "y": 34,
      "w": 20,
      "h": 22,
      "rx": 3,
      "sw": 6.12,
      "c": "#B0BEC5"
    },
    {
      "t": "circle",
      "cx": 70,
      "cy": 45,
      "r": 6,
      "fill": true
    }
  ],
  "GEAR_MASK": [
    { "t": "path", "d": "M22 24 L38 18 L62 18 L78 24 L82 48 L66 78 L50 86 L34 78 L18 48 Z", "fill": true, "op": 0.24 },
    { "t": "path", "d": "M22 24 L38 18 L62 18 L78 24 L82 48 L66 78 L50 86 L34 78 L18 48 Z", "sw": 6.5 },
    { "t": "path", "d": "M28 40 L44 38 L44 50 L28 49 Z", "fill": true, "op": 0.9 },
    { "t": "path", "d": "M72 40 L56 38 L56 50 L72 49 Z", "fill": true, "op": 0.9 },
    { "t": "circle", "cx": 50, "cy": 68, "r": 10, "sw": 5.5 },
    { "t": "circle", "cx": 50, "cy": 68, "r": 4, "fill": true }
  ],
  "GEAR_BACKPACK": [
    { "t": "path", "d": "M36 22 A14 12 0 0 1 64 22", "sw": 6.5 },
    { "t": "path", "d": "M26 24 L74 24 L80 40 L80 82 L20 82 L20 40 Z", "fill": true, "op": 0.24 },
    { "t": "path", "d": "M26 24 L74 24 L80 40 L80 82 L20 82 L20 40 Z", "sw": 6.5 },
    { "t": "rect", "x": 30, "y": 54, "w": 40, "h": 20, "rx": 3, "sw": 5.5 },
    { "t": "line", "x1": 22, "y1": 42, "x2": 78, "y2": 42, "sw": 5.5 },
    { "t": "rect", "x": 45, "y": 38, "w": 10, "h": 10, "rx": 2, "fill": true }
  ],
  "GEAR_CHEST": [
    { "t": "path", "d": "M24 14 L38 14 L42 28 L58 28 L62 14 L76 14 L84 36 L74 44 L76 84 L24 84 L26 44 L16 36 Z", "fill": true, "op": 0.24 },
    { "t": "path", "d": "M24 14 L38 14 L42 28 L58 28 L62 14 L76 14 L84 36 L74 44 L76 84 L24 84 L26 44 L16 36 Z", "sw": 6.5 },
    { "t": "rect", "x": 34, "y": 48, "w": 32, "h": 24, "rx": 3, "sw": 5 },
    { "t": "line", "x1": 34, "y1": 60, "x2": 66, "y2": 60, "sw": 4.5, "op": 0.7 }
  ],
  "GEAR_GLOVES": [
    { "t": "path", "d": "M28 84 L28 52 L18 46 L18 36 L26 36 L30 44 L30 18 L39 18 L39 40 L43 40 L43 13 L53 13 L53 40 L57 40 L57 17 L66 17 L66 42 L70 42 L70 25 L79 25 L79 58 L70 74 L70 84 Z", "fill": true, "op": 0.24 },
    { "t": "path", "d": "M28 84 L28 52 L18 46 L18 36 L26 36 L30 44 L30 18 L39 18 L39 40 L43 40 L43 13 L53 13 L53 40 L57 40 L57 17 L66 17 L66 42 L70 42 L70 25 L79 25 L79 58 L70 74 L70 84 Z", "sw": 5.8 },
    { "t": "line", "x1": 28, "y1": 74, "x2": 70, "y2": 74, "sw": 5.5 }
  ],
  "GEAR_HOLSTER": [
    { "t": "rect", "x": 16, "y": 16, "w": 68, "h": 14, "rx": 3, "fill": true, "op": 0.3 },
    { "t": "rect", "x": 16, "y": 16, "w": 68, "h": 14, "rx": 3, "sw": 6 },
    { "t": "path", "d": "M30 30 L72 30 L66 64 L54 88 L36 88 L30 62 Z", "fill": true, "op": 0.24 },
    { "t": "path", "d": "M30 30 L72 30 L66 64 L54 88 L36 88 L30 62 Z", "sw": 6.5 },
    { "t": "line", "x1": 28, "y1": 62, "x2": 68, "y2": 62, "sw": 5.5 }
  ],
  "GEAR_KNEEPADS": [
    { "t": "path", "d": "M28 16 L72 16 L80 48 L68 84 L32 84 L20 48 Z", "fill": true, "op": 0.24 },
    { "t": "path", "d": "M28 16 L72 16 L80 48 L68 84 L32 84 L20 48 Z", "sw": 6.5 },
    { "t": "path", "d": "M30 40 L50 28 L70 40 L64 68 L50 74 L36 68 Z", "fill": true, "op": 0.45 },
    { "t": "line", "x1": 16, "y1": 34, "x2": 26, "y2": 34, "sw": 6 },
    { "t": "line", "x1": 74, "y1": 34, "x2": 84, "y2": 34, "sw": 6 },
    { "t": "line", "x1": 20, "y1": 66, "x2": 30, "y2": 66, "sw": 6 },
    { "t": "line", "x1": 70, "y1": 66, "x2": 80, "y2": 66, "sw": 6 }
  ],
  "WEAPON_AR": [
    { "t": "path", "d": "M8 42 L26 42 L30 37 L58 37 L64 41 L92 41 L92 47 L66 47 L62 52 L53 52 L58 76 L48 77 L43 52 L35 52 L29 68 L22 66 L26 52 L16 55 L10 64 L8 64 Z", "fill": true, "op": 0.85 },
    { "t": "path", "d": "M38 30 L52 30 L54 37 L36 37 Z", "fill": true, "op": 0.9 },
    { "t": "line", "x1": 66, "y1": 44, "x2": 93, "y2": 44, "sw": 4 }
  ],
  "WEAPON_SMG": [
    { "t": "path", "d": "M12 40 L26 40 L30 34 L62 34 L66 40 L86 40 L86 46 L68 46 L64 52 L55 52 L55 78 L47 78 L47 52 L36 52 L32 69 L25 68 L28 52 L18 52 L12 58 Z", "fill": true, "op": 0.85 },
    { "t": "line", "x1": 38, "y1": 29, "x2": 52, "y2": 29, "sw": 5 },
    { "t": "line", "x1": 70, "y1": 43, "x2": 88, "y2": 43, "sw": 4 }
  ],
  "WEAPON_LMG": [
    { "t": "path", "d": "M8 40 L22 40 L26 35 L66 35 L70 40 L92 40 L92 46 L70 46 L66 52 L38 52 L32 68 L25 66 L28 52 L16 54 L10 64 L8 64 Z", "fill": true, "op": 0.85 },
    { "t": "rect", "x": 42, "y": 51, "w": 20, "h": 24, "rx": 3, "fill": true, "op": 0.9 },
    { "t": "line", "x1": 72, "y1": 46, "x2": 80, "y2": 72, "sw": 5 },
    { "t": "line", "x1": 78, "y1": 46, "x2": 87, "y2": 70, "sw": 4, "op": 0.7 }
  ],
  "WEAPON_RIFLE": [
    { "t": "path", "d": "M8 50 L28 45 L32 41 L64 41 L94 41 L94 46 L64 46 L58 51 L48 51 L44 68 L36 67 L39 51 L26 53 L10 66 L8 58 Z", "fill": true, "op": 0.85 },
    { "t": "line", "x1": 66, "y1": 43, "x2": 95, "y2": 43, "sw": 3.8 }
  ],
  "WEAPON_MMR": [
    { "t": "path", "d": "M6 52 L24 47 L30 43 L60 43 L95 43 L95 47 L60 47 L56 53 L46 53 L43 68 L36 67 L38 53 L26 54 L8 67 L6 60 Z", "fill": true, "op": 0.85 },
    { "t": "rect", "x": 34, "y": 30, "w": 30, "h": 8, "rx": 3, "fill": true, "op": 0.95 },
    { "t": "line", "x1": 41, "y1": 38, "x2": 41, "y2": 43, "sw": 4 },
    { "t": "line", "x1": 57, "y1": 38, "x2": 57, "y2": 43, "sw": 4 },
    { "t": "line", "x1": 74, "y1": 47, "x2": 82, "y2": 72, "sw": 4.5 }
  ],
  "WEAPON_SHOTGUN": [
    { "t": "path", "d": "M8 46 L26 42 L32 40 L92 40 L92 47 L62 47 L58 54 L36 54 L30 68 L22 66 L26 52 L10 64 L8 56 Z", "fill": true, "op": 0.85 },
    { "t": "rect", "x": 54, "y": 48, "w": 22, "h": 9, "rx": 2, "fill": true, "op": 0.95 },
    { "t": "line", "x1": 54, "y1": 43.5, "x2": 92, "y2": 43.5, "sw": 3.5 }
  ],
  "WEAPON_PISTOL": [
    { "t": "path", "d": "M16 30 L84 30 L84 46 L52 46 L48 56 L36 56 L26 82 L14 78 L24 46 L16 46 Z", "fill": true, "op": 0.85 },
    { "t": "path", "d": "M46 46 L46 58 L34 58", "sw": 5 },
    { "t": "line", "x1": 24, "y1": 36, "x2": 76, "y2": 36, "sw": 4, "op": 0.35 }
  ],
  "GEAR_SET": [
    { "t": "path", "d": "M50 10 L86 30 L86 70 L50 90 L14 70 L14 30 Z", "fill": true, "op": 0.2 },
    { "t": "path", "d": "M50 10 L86 30 L86 70 L50 90 L14 70 L14 30 Z", "sw": 6.5 },
    { "t": "path", "d": "M30 49 L50 32 L70 49", "sw": 7.5 },
    { "t": "path", "d": "M30 69 L50 52 L70 69", "sw": 7.5 }
  ],
  "BRAND_SET": [
    { "t": "path", "d": "M50 10 L84 28 L76 68 L50 90 L24 68 L16 28 Z", "fill": true, "op": 0.2 },
    { "t": "path", "d": "M50 10 L84 28 L76 68 L50 90 L24 68 L16 28 Z", "sw": 6.5 },
    { "t": "path", "d": "M50 28 L68 48 L50 68 L32 48 Z", "fill": true, "op": 0.85 }
  ],
  "NAMED": [
    { "t": "path", "d": "M50 10 L84 28 L76 68 L50 90 L24 68 L16 28 Z", "fill": true, "op": 0.24 },
    { "t": "path", "d": "M50 10 L84 28 L76 68 L50 90 L24 68 L16 28 Z", "sw": 6.5 },
    { "t": "path", "d": "M50 25 L57 41 L74 43 L61 54 L65 71 L50 62 L35 71 L39 54 L26 43 L43 41 Z", "fill": true }
  ],
  "EXOTIC": [
    { "t": "circle", "cx": 50, "cy": 50, "r": 38, "fill": true, "op": 0.2 },
    { "t": "circle", "cx": 50, "cy": 50, "r": 38, "sw": 6.5 },
    { "t": "path", "d": "M50 16 L60 40 L84 50 L60 60 L50 84 L40 60 L16 50 L40 40 Z", "fill": true }
  ],
  "PROTOTYPE": [
    { "t": "path", "d": "M50 10 L90 50 L50 90 L10 50 Z", "fill": true, "op": 0.2 },
    { "t": "path", "d": "M50 10 L90 50 L50 90 L10 50 Z", "sw": 6.5 },
    { "t": "path", "d": "M50 28 L72 50 L50 72 L28 50 Z", "fill": true }
  ],
  "SCHEMATIC": [
    { "t": "path", "d": "M20 12 L62 12 L80 30 L80 88 L20 88 Z", "fill": true, "op": 0.2 },
    { "t": "path", "d": "M20 12 L62 12 L80 30 L80 88 L20 88 Z", "sw": 6.2 },
    { "t": "path", "d": "M62 12 L62 30 L80 30", "sw": 5.5 },
    { "t": "circle", "cx": 46, "cy": 52, "r": 14, "sw": 4.8 },
    { "t": "line", "x1": 46, "y1": 34, "x2": 46, "y2": 70, "sw": 4, "op": 0.75 },
    { "t": "line", "x1": 28, "y1": 52, "x2": 64, "y2": 52, "sw": 4, "op": 0.75 },
    { "t": "line", "x1": 30, "y1": 76, "x2": 68, "y2": 76, "sw": 4.8 }
  ],
  "ACTIVITY_ESCALATION": [
    {
      "t": "path",
      "d": "M16 32 L50 12 L84 32",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M16 56 L50 36 L84 56",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M16 80 L50 60 L84 80",
      "sw": 8.5
    }
  ],
  "ACTIVITY_MISSION": [
    {
      "t": "path",
      "d": "M50 10 L90 50 L50 90 L10 50 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 13,
      "fill": true
    }
  ],
  "ACTIVITY_INCURSION": [
    {
      "t": "line",
      "x1": 16,
      "y1": 84,
      "x2": 84,
      "y2": 16,
      "sw": 9.77
    },
    {
      "t": "line",
      "x1": 84,
      "y1": 84,
      "x2": 16,
      "y2": 16,
      "sw": 9.77
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 16,
      "sw": 8.5
    }
  ],
  "ACTIVITY_RAID": [
    {
      "t": "path",
      "d": "M16 16 L84 16 L80 62 L50 90 L20 62 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 46,
      "r": 14,
      "fill": true
    }
  ],
  "ACTIVITY_RETALIATION": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 34,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 10,
      "fill": true
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 6,
      "x2": 50,
      "y2": 26,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 74,
      "x2": 50,
      "y2": 94,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 6,
      "y1": 50,
      "x2": 26,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 74,
      "y1": 50,
      "x2": 94,
      "y2": 50,
      "sw": 8.5
    }
  ],
  "ACTIVITY_MANHUNT": [
    {
      "t": "path",
      "d": "M82.91 69 A38 38 0 1 1 82.91 31",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 15,
      "fill": true
    }
  ],
  "ACTIVITY_DARK_ZONE": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 10,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 28,
      "r": 18,
      "sw": 6.12
    },
    {
      "t": "circle",
      "cx": 30,
      "cy": 66,
      "r": 18,
      "sw": 6.12
    },
    {
      "t": "circle",
      "cx": 70,
      "cy": 66,
      "r": 18,
      "sw": 6.12
    }
  ],
  "ACTIVITY_COUNTDOWN": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 36,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 50,
      "x2": 50,
      "y2": 24,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 50,
      "x2": 68,
      "y2": 62,
      "sw": 8.5
    }
  ],
  "ACTIVITY_SUMMIT": [
    {
      "t": "path",
      "d": "M22 86 L36 18 L50 34 L64 14 L78 86 Z",
      "sw": 8.5
    }
  ],
  "ACTIVITY_CONTROL_POINT": [
    {
      "t": "line",
      "x1": 28,
      "y1": 14,
      "x2": 28,
      "y2": 88,
      "sw": 9.35
    },
    {
      "t": "path",
      "d": "M28 16 L82 30 L28 48 Z",
      "sw": 8.5
    }
  ],
  "ACTIVITY_DESCENT": [
    {
      "t": "path",
      "d": "M20 24 L50 42 L80 24",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M20 48 L50 66 L80 48",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M20 72 L50 90 L80 72",
      "sw": 8.5
    }
  ],
  "ACTIVITY_VENDOR": [
    {
      "t": "rect",
      "x": 18,
      "y": 28,
      "w": 64,
      "h": 56,
      "rx": 6,
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M34 28 A16 16 0 0 1 66 28",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 34,
      "y1": 56,
      "x2": 66,
      "y2": 56,
      "sw": 8.5
    }
  ],
  "LOOT_CACHE": [
    { "t": "path", "d": "M34 24 L34 15 L66 15 L66 24", "sw": 6 },
    { "t": "rect", "x": 14, "y": 24, "w": 72, "h": 58, "rx": 6, "fill": true, "op": 0.24 },
    { "t": "rect", "x": 14, "y": 24, "w": 72, "h": 58, "rx": 6, "sw": 6.5 },
    { "t": "line", "x1": 14, "y1": 46, "x2": 86, "y2": 46, "sw": 6 },
    { "t": "rect", "x": 40, "y": 38, "w": 20, "h": 16, "rx": 3, "fill": true, "op": 0.9 }
  ],
  "SHD_DEFAULT": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 38,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 22,
      "sw": 6.12,
      "op": 0.65
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 9,
      "fill": true
    }
  ],
  "SKILL_SEEKER": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 32,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 11,
      "fill": true
    },
    {
      "t": "line",
      "x1": 24,
      "y1": 50,
      "x2": 76,
      "y2": 50,
      "sw": 6.38
    }
  ],
  "SKILL_STICKY": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 26,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 10,
      "x2": 50,
      "y2": 24,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 76,
      "x2": 50,
      "y2": 90,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 10,
      "y1": 50,
      "x2": 24,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 76,
      "y1": 50,
      "x2": 90,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 9,
      "fill": true
    }
  ],
  "ACTIVITY_LEGENDARY": [
    {
      "t": "path",
      "d": "M50 12 L61 36 L88 39 L68 57 L73 84 L50 71 L27 84 L32 57 L12 39 L39 36 Z",
      "sw": 8
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 52,
      "r": 10,
      "fill": true
    }
  ],
  "TD2_DPS": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 34,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 10,
      "x2": 50,
      "y2": 32,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 68,
      "x2": 50,
      "y2": 90,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 10,
      "y1": 50,
      "x2": 32,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 68,
      "y1": 50,
      "x2": 90,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 9,
      "fill": true
    }
  ],
  "TD2_TANK": [
    {
      "t": "path",
      "d": "M20 14 L80 14 L80 62 L50 90 L20 62 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 28,
      "x2": 50,
      "y2": 72,
      "sw": 8.5
    }
  ],
  "TD2_SKILL": [
    {
      "t": "path",
      "d": "M50 12 L84 31 L84 69 L50 88 L16 69 L16 31 Z",
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 36,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 36,
      "cy": 60,
      "r": 8,
      "fill": true
    },
    {
      "t": "circle",
      "cx": 64,
      "cy": 60,
      "r": 8,
      "fill": true
    }
  ],
  "TD2_STATUS": [
    {
      "t": "path",
      "d": "M18 14 L82 14 L78 62 L50 92 L22 62 Z",
      "sw": 8.5
    },
    {
      "t": "path",
      "d": "M50 26 Q70 48 58 72 L42 72 Q30 48 50 26 Z",
      "fill": true
    }
  ],
  "TD2_MARKSMAN": [
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 34,
      "sw": 8.5
    },
    {
      "t": "circle",
      "cx": 50,
      "cy": 50,
      "r": 9,
      "fill": true
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 5,
      "x2": 50,
      "y2": 28,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 72,
      "x2": 50,
      "y2": 95,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 5,
      "y1": 50,
      "x2": 28,
      "y2": 50,
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 72,
      "y1": 50,
      "x2": 95,
      "y2": 50,
      "sw": 8.5
    }
  ],
  "TD2_SUPPORT": [
    {
      "t": "path",
      "d": "M50 12 L84 32 L84 68 L50 88 L16 68 L16 32 Z",
      "sw": 8.5
    },
    {
      "t": "line",
      "x1": 50,
      "y1": 34,
      "x2": 50,
      "y2": 66,
      "sw": 9.35
    },
    {
      "t": "line",
      "x1": 34,
      "y1": 50,
      "x2": 66,
      "y2": 50,
      "sw": 9.35
    }
  ]
};
