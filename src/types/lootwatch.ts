export type HudTab =
  | 'happening'
  | 'search'
  | 'wishlist'
  | 'workbench'
  | 'walkthroughs'
  | 'maps'
  | 'news'
  | 'settings';

export type GameId = 'division2' | 'destiny2' | 'diablo4';

export type ThemeAccentId =
  | 'shd-orange'
  | 'rogue-crimson'
  | 'hunter-cyan'
  | 'black-tusk'
  | 'hyenas'
  | 'outcasts'
  | 'true-sons'
  | 'cleaners'
  | 'custom';

export type DensityMode = 'standard' | 'compact';

export type WindowSizePreset = 'compact' | 'standard' | 'wide';

export const WINDOW_SIZE_PRESETS: Record<
  WindowSizePreset,
  { id: WindowSizePreset; label: string; width: number; height: number; fullHeight?: boolean }
> = {
  compact: { id: 'compact', label: 'Compact', width: 380, height: 640 },
  standard: { id: 'standard', label: 'Standard', width: 540, height: 1040, fullHeight: true },
  wide: { id: 'wide', label: 'Wide', width: 640, height: 920 },
};

export type CatalogCategory =
  | 'exotic'
  | 'weapon'
  | 'named_gear'
  | 'gear_set'
  | 'brand'
  | 'talent'
  | 'specialization'
  | 'skill'
  | 'gear_mod'
  | 'weapon_mod'
  | 'skill_mod'
  | 'cache';

export type ModAttributeColor = 'red' | 'blue' | 'yellow';

export type ItemCoreType = 'Red' | 'Blue' | 'Yellow' | 'Omni';

export interface CatalogStat {
  label: string;
  value: string;
  rerollable?: boolean;
}

export interface DivisionCatalogItem {
  id: string;
  name: string;
  category: CatalogCategory;
  subtype: string;
  slot?: string;
  rarity:
    | 'Exotic'
    | 'Named'
    | 'Gear Set'
    | 'High-End'
    | 'Talent'
    | 'Specialization'
    | 'Skill'
    | 'Gear Mod'
    | 'Weapon Mod'
    | 'Skill Mod'
    | 'Prototype Cache';
  modColor?: ModAttributeColor;
  coreType?: ItemCoreType;
  maxLv40Roll?: string;
  classifiedMaxRoll?: string;
  stats?: CatalogStat[];
  talentName?: string;
  perfectName?: string;
  perfectItems?: string[];
  bonusTiers?: CatalogStat[];
  description: string;
  obtainGuide: string;
  dropLocations: string[];
  sources?: string[];
  exclusiveTag?: string;
  iconUrl?: string;
  tags: string[];
}

export interface VendorItem {
  id: string;
  name: string;
  rarity: 'Exotic' | 'Named' | 'Gear Set' | 'High-End' | 'Mod';
  slot: string;
  rolls: string;
  talent?: string;
  price: string;
  highlight?: boolean;
}

export interface VendorEntry {
  id: string;
  vendorName: string;
  location: string;
  currency: string;
  items: VendorItem[];
}

export interface ProtoTrackMission {
  id: string;
  missionName: string;
  faction: string;
  targetLoot: string;
  targetCategory: CatalogCategory;
  modColor?: ModAttributeColor;
  iconUrl?: string;
  difficulty: string;
  rewardNote: string;
  lastSeen?: string;
  appearances?: string;
}

export interface ProtoTrackCache {
  id: string;
  name: string;
  vendor: string;
  contents: string;
  cost: string;
  resetCycle: 'Daily' | 'Weekly';
  iconUrl?: string;
  lastSeen?: string;
  appearances?: string;
}

export interface DivGamingSeasonTrack {
  seasonName: string;
  activeEvent: string;
  eventWindow: string;
  milestones: Array<{ level: string; reward: string; type: string }>;
}

export interface DivGamingCommunityBuild {
  id: string;
  title: string;
  author: string;
  role: 'DPS' | 'Tank' | 'Skill' | 'Hybrid' | 'Healer';
  specialization: string;
  primaryWeapon: string;
  secondaryWeapon?: string;
  sidearm?: string;
  mask?: string;
  chest?: string;
  holster?: string;
  backpack?: string;
  gloves?: string;
  kneepads?: string;
  skill1?: string;
  skill2?: string;
  gearSummary: string;
  keyItems?: string[];
  coreRed: number;
  coreBlue: number;
  coreYellow: number;
  notes: string;
  activities?: string[];
  rank?: number;
  votes?: number;
  updatedAt?: string;
  buildUrl?: string;
  videoUrl?: string;
}

export interface DivGamingNewsArticle {
  id: string;
  title: string;
  date: string;
  publishedAtMs?: number;
  sourceName?: string;
  category: 'SHD Wire' | 'Patch Notes' | 'Targeted Loot' | 'Event';
  summary: string;
  url?: string;
}

export interface FeedSyncStatus {
  source: 'prototrack' | 'divgaming' | 'supabase';
  live: boolean;
  label: string;
  lastSyncedAt: string | null;
  detail: string;
  sourceUrl?: string;
  rawSnippet?: string;
}

export interface FeaturedProfileItem {
  id: string;
  name: string;
  source: 'build' | 'wishlist';
  category: string;
  subtitle: string;
}

export type FavoriteRole = 'Tank' | 'DPS' | 'Support' | 'Healer';

export interface AgentProfile {
  id: string;
  discord_id?: string;
  username: string;
  display_name: string;
  avatar_url?: string;
  friend_code?: string;
  is_playing_division_2?: boolean;
  last_played_at?: string;
  current_activity?: string;
  active_build_name?: string;
  favorite_activity?: string;
  favorite_role?: FavoriteRole;
  favorite_weapon?: string;
  favorite_gear?: string;
  app_tag?: 'DEV' | 'TESTER' | null;
  ubisoft_connect?: string | null;
  banner_theme?: string | null;
  pinned_tags?: string[];
  showcased_build_ids: string[];
  featured_items: FeaturedProfileItem[];
  updated_at?: string;
}

export interface WishlistRecord {
  id: string;
  user_id?: string;
  item_id?: string;
  item_name: string;
  category: string;
  rarity?: string;
  drop_source: string;
  notes?: string;
  acquired: boolean;
  icon_url?: string;
  created_at?: string;
}

export interface CapturedCharacterStats {
  weaponDamage?: number;
  criticalHitChance?: number;
  criticalHitDamage?: number;
  headshotDamage?: number;
  totalArmor?: number;
  health?: number;
  skillTier?: number;
  skillDamage?: number;
  skillHaste?: number;
  capturedAt?: string;
}

export interface BuildRecord {
  id: string;
  user_id?: string;
  name: string;
  specialization: string;
  role: 'DPS' | 'Tank' | 'Skill' | 'Hybrid' | 'Healer';
  primary_weapon: string;
  secondary_weapon?: string;
  sidearm?: string;
  mask?: string;
  chest?: string;
  holster?: string;
  backpack?: string;
  gloves?: string;
  kneepads?: string;
  skill_1?: string;
  skill_2?: string;
  gear_summary: string;
  core_red: number;
  core_blue: number;
  core_yellow: number;
  notes?: string;
  captured_stats?: CapturedCharacterStats;
  mode_tag?: string;
  is_public?: boolean;
  is_showcased?: boolean;
  updated_at?: string;
}

export interface FriendRecord {
  id: string;
  friend_user_id: string;
  username: string;
  display_name: string;
  avatar_url?: string;
  friend_code?: string;
  is_playing_division_2?: boolean;
  last_played_at?: string;
  current_activity?: string;
  active_build_name?: string;
  favorite_activity?: string;
  favorite_role?: FavoriteRole;
  favorite_weapon?: string;
  favorite_gear?: string;
  app_tag?: 'DEV' | 'TESTER' | null;
  ubisoft_connect?: string | null;
  banner_theme?: string | null;
  pinned_tags?: string[];
  status: 'accepted' | 'pending';
  is_incoming?: boolean;
}

export interface SharedBuildRecord {
  id: string;
  sender_id: string;
  sender_name: string;
  recipient_id: string;
  recipient_name: string;
  build_id?: string;
  build_snapshot: BuildRecord;
  message?: string;
  created_at: string;
}

export type ArcadeGameType =
  | 'battleship'
  | 'tictactoe'
  | 'pool'
  | 'tetris'
  | 'connect4';

export interface ArcadeRecord {
  id: string;
  user_id: string;
  friend_id: string;
  battleship_wins: number;
  battleship_losses: number;
  tictactoe_wins: number;
  tictactoe_losses: number;
  pool_wins?: number;
  pool_losses?: number;
  tetris_wins?: number;
  tetris_losses?: number;
  connect4_wins?: number;
  connect4_losses?: number;
  updated_at?: string;
}

export interface ArcadeChallengeInvite {
  inviteId: string;
  roomId: string;
  gameType: ArcadeGameType;
  fromUserId: string;
  fromDisplayName: string;
  fromUsername?: string;
  toUserId: string;
  toDisplayName: string;
  maxPlayers?: number;
  createdAt: string;
}

export interface ArcadeChallengeResponse {
  inviteId: string;
  roomId: string;
  gameType: ArcadeGameType;
  accepted: boolean;
  fromUserId: string;
  fromDisplayName: string;
  toUserId: string;
}

export type GameExitAction = 'hide' | 'exit';

export interface OverlaySettings {
  settingsVersion?: number;
  themeAccent: ThemeAccentId;
  colorMode?: 'dark' | 'light';
  customThemeColor?: string;
  festiveTheme?: boolean;
  holidayThemeOverride?: 'auto' | 'christmas' | 'new-year' | 'valentines' | 'anniversary' | 'independence' | 'halloween' | 'thanksgiving';
  lastAutoHolidayId?: 'christmas' | 'new-year' | 'valentines' | 'anniversary' | 'independence' | 'halloween' | 'thanksgiving' | null;
  mapPinDragEditorEnabled?: boolean;
  opacity: number;
  uiScale: number;
  windowPreset: WindowSizePreset;
  density: DensityMode;
  reduceAnimations?: boolean;
  staticTimerBar: boolean;
  autoRefreshOnReset: boolean;
  showLockedGameplayStrip: boolean;
  divGamingApiKeyOverride: string;
  toggleHotkey: string;
  startWithWindows: boolean;
  autoLaunchWithGame: boolean;
  autoOpenOnGameStart: boolean;
  autoHideOnGameFocus: boolean;
  onGameExitAction: GameExitAction;
  minimizeToTrayOnClose: boolean;
  discordRichPresenceEnabled: boolean;
  discordClientId: string;
  discordActivityStatus: string;
  discordActivityDetail?: string;
}
