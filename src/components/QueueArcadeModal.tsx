import React, { useMemo, useState } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  ArrowLeft,
  Bot,
  Users,
  Send,
  Trophy,
  RefreshCw,
} from 'lucide-react';
import {
  getArcadeMuted,
  playSelectBlip,
  setArcadeMuted,
} from '../lib/arcadeAudio';
import {
  PixelBattleshipSprite,
  PixelConnect4Sprite,
  PixelEightBallSprite,
  PixelGamepadIcon,
  PixelMarkO,
  PixelMarkX,
  PixelTetrisSprite,
} from './ArcadePixelSprites';
import { ArcadeBattleshipGame } from './ArcadeBattleshipGame';
import { ArcadeConnect4Game } from './ArcadeConnect4Game';
import { ArcadePoolGame } from './ArcadePoolGame';
import { ArcadeTetrisGame } from './ArcadeTetrisGame';
import { ArcadeTicTacToeGame } from './ArcadeTicTacToeGame';
import type {
  AgentProfile,
  ArcadeGameType,
  ArcadeRecord,
  FriendRecord,
} from '../types/lootwatch';

export interface ActiveArcadeMatchConfig {
  gameType: ArcadeGameType;
  mode: 'ai' | 'friend';
  friend: FriendRecord | null;
  invitedFriends?: FriendRecord[];
  aiCount?: number;
  roomId: string | null;
  isHost: boolean;
}

interface QueueArcadeModalProps {
  initialMatch: ActiveArcadeMatchConfig | null;
  profile: AgentProfile;
  friends: FriendRecord[];
  arcadeRecords: ArcadeRecord[];
  isLoggedIn: boolean;
  inviteFeedback: string | null;
  onLaunchGamePopout?: (matchConfig: ActiveArcadeMatchConfig) => Promise<boolean> | boolean;
  onSendFriendInvite: (
    friend: FriendRecord | FriendRecord[],
    gameType: ArcadeGameType
  ) => Promise<ActiveArcadeMatchConfig>;
  onInviteFriendToRoom?: (
    friend: FriendRecord,
    roomId: string,
    gameType: ArcadeGameType
  ) => Promise<{ ok: boolean; error?: string }>;
  onMatchComplete: (params: {
    friendId: string;
    gameType: ArcadeGameType;
    didWin: boolean;
    updateBothViaRpc: boolean;
  }) => Promise<void>;
  onClose: () => void;
}

export function QueueArcadeModal({
  initialMatch,
  profile,
  friends,
  arcadeRecords,
  isLoggedIn,
  inviteFeedback,
  onLaunchGamePopout,
  onSendFriendInvite,
  onInviteFriendToRoom,
  onMatchComplete,
  onClose,
}: QueueArcadeModalProps) {
  const [activeMatch, setActiveMatch] = useState<ActiveArcadeMatchConfig | null>(
    initialMatch
  );
  const [friendPickerGame, setFriendPickerGame] =
    useState<ArcadeGameType | null>(null);
  const [selectedTetrisFriendIds, setSelectedTetrisFriendIds] = useState<string[]>([]);
  const [sendingToFriendId, setSendingToFriendId] = useState<string | null>(null);
  const [muted, setMuted] = useState<boolean>(() => getArcadeMuted());
  const [resyncNonce, setResyncNonce] = useState(0);

  React.useEffect(() => {
    if (initialMatch) {
      setActiveMatch(initialMatch);
      setFriendPickerGame(null);
      setResyncNonce(0);
    }
  }, [initialMatch]);

  const acceptedFriends = useMemo(
    () => friends.filter((f) => f.status === 'accepted'),
    [friends]
  );

  const recordByFriendId = useMemo(() => {
    const map = new Map<string, ArcadeRecord>();
    for (const r of arcadeRecords) {
      map.set(r.friend_id, r);
    }
    return map;
  }, [arcadeRecords]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setArcadeMuted(next);
    if (!next) playSelectBlip(720);
  };

  const handleStartVsAi = async (gameType: ArcadeGameType, aiCount?: number) => {
    playSelectBlip(760);
    setFriendPickerGame(null);
    const matchConfig: ActiveArcadeMatchConfig = {
      gameType,
      mode: 'ai',
      friend: null,
      aiCount,
      roomId: null,
      isHost: true,
    };
    const launchedExpanded = onLaunchGamePopout
      ? await onLaunchGamePopout(matchConfig)
      : false;
    if (!launchedExpanded) {
      setActiveMatch(matchConfig);
    }
  };

  const handlePickFriendToInvite = async (
    friend: FriendRecord,
    gameType: ArcadeGameType
  ) => {
    playSelectBlip(840);
    setSendingToFriendId(friend.id);
    const matchConfig = await onSendFriendInvite(friend, gameType);
    setSendingToFriendId(null);
    setFriendPickerGame(null);
    const launchedExpanded = onLaunchGamePopout
      ? await onLaunchGamePopout(matchConfig)
      : false;
    if (!launchedExpanded) {
      setActiveMatch(matchConfig);
    }
  };

  const handleInviteTetrisSquad = async () => {
    const picked = acceptedFriends
      .filter((f) => selectedTetrisFriendIds.includes(f.id))
      .slice(0, 3);
    if (picked.length === 0) return;
    playSelectBlip(860);
    setSendingToFriendId('tetris-multi');
    const matchConfig = await onSendFriendInvite(picked, 'tetris');
    setSendingToFriendId(null);
    setFriendPickerGame(null);
    setSelectedTetrisFriendIds([]);
    const launchedExpanded = onLaunchGamePopout
      ? await onLaunchGamePopout(matchConfig)
      : false;
    if (!launchedExpanded) {
      setActiveMatch(matchConfig);
    }
  };

  const activeRecord =
    activeMatch?.mode === 'friend' && activeMatch.friend
      ? recordByFriendId.get(activeMatch.friend.friend_user_id)
      : undefined;

  const activeWins =
    activeMatch?.gameType === 'battleship'
      ? activeRecord?.battleship_wins ?? 0
      : activeMatch?.gameType === 'pool'
        ? activeRecord?.pool_wins ?? 0
        : activeMatch?.gameType === 'tetris'
          ? activeRecord?.tetris_wins ?? 0
          : activeMatch?.gameType === 'connect4'
            ? activeRecord?.connect4_wins ?? 0
            : activeRecord?.tictactoe_wins ?? 0;

  const activeLosses =
    activeMatch?.gameType === 'battleship'
      ? activeRecord?.battleship_losses ?? 0
      : activeMatch?.gameType === 'pool'
        ? activeRecord?.pool_losses ?? 0
        : activeMatch?.gameType === 'tetris'
          ? activeRecord?.tetris_losses ?? 0
          : activeMatch?.gameType === 'connect4'
            ? activeRecord?.connect4_losses ?? 0
            : activeRecord?.tictactoe_losses ?? 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="8-Bit Queue Arcade"
      className="absolute inset-0 z-40 bg-black/85 flex items-center justify-center p-2.5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[398px] max-h-[96%] flex flex-col bg-[#0B101C] border-2 border-[#FF6B00]/65 pixel-frame overflow-hidden animate-modal-in">
        {/* Top 8-Bit Arcade Header */}
        <div className="px-3 py-2 bg-[#070B14] border-b-2 border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {activeMatch ? (
              <button
                type="button"
                onClick={() => {
                  playSelectBlip(480);
                  setActiveMatch(null);
                }}
                title="Back to Arcade Menu"
                aria-label="Back to Arcade Menu"
                className="p-1 bg-white/[0.06] hover:bg-white/15 text-slate-200 border border-white/15 shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            ) : (
              <PixelGamepadIcon className="w-5 h-4" />
            )}

            <div className="min-w-0">
              <div className="font-pixel text-[9px] text-[#FF8C3A] truncate leading-tight">
                {activeMatch
                  ? activeMatch.gameType === 'battleship'
                    ? '8-BIT BATTLESHIP'
                    : activeMatch.gameType === 'pool'
                      ? '3D PIXEL 8-BALL POOL'
                      : activeMatch.gameType === 'tetris'
                        ? '8-BIT TETRIS VS'
                        : activeMatch.gameType === 'connect4'
                          ? '8-BIT CONNECT 4'
                          : '8-BIT TIC-TAC-TOE'
                  : '8-BIT QUEUE ARCADE'}
              </div>
              <div className="text-[10px] text-slate-400 truncate mt-0.5">
                {activeMatch
                  ? activeMatch.mode === 'friend' && activeMatch.friend
                    ? `vs ${activeMatch.friend.display_name} · ${activeWins}W - ${activeLosses}L`
                    : activeMatch.gameType === 'battleship'
                      ? 'SHD Naval Command · vs AI'
                      : activeMatch.gameType === 'pool'
                        ? 'SHD Billiards · 3D Pixel Table vs AI'
                        : activeMatch.gameType === 'tetris'
                          ? `Block Attack · ${activeMatch.aiCount === 1 ? '1v1 Bot' : '4-Player FFA'}`
                          : activeMatch.gameType === 'connect4'
                            ? 'Tactical 7×6 Grid · vs Minimax AI'
                            : 'ISAC Grid · vs Minimax AI'
                  : 'Retro Pixel Minigames · VS AI or Squad'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {activeMatch &&
              activeMatch.mode === 'friend' &&
              (activeMatch.gameType === 'battleship' ||
                activeMatch.gameType === 'pool') && (
                <button
                  type="button"
                  onClick={() => {
                    playSelectBlip(680);
                    setResyncNonce((n) => n + 1);
                  }}
                  title="Broadcast or request an immediate authoritative match state resync"
                  aria-label="Resync Match"
                  className="px-2 py-1 border border-cyan-400/50 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 font-pixel text-[7px] flex items-center gap-1 whitespace-nowrap transition-colors"
                >
                  <RefreshCw className="w-3 h-3 shrink-0" />
                  <span>Resync Match</span>
                </button>
              )}

            <button
              type="button"
              onClick={toggleMute}
              title={muted ? 'Unmute 8-Bit SFX' : 'Mute 8-Bit SFX'}
              aria-label={muted ? 'Unmute 8-Bit sound effects' : 'Mute 8-Bit sound effects'}
              className={`p-1.5 border transition-colors ${
                muted
                  ? 'bg-red-500/15 border-red-500/40 text-red-300'
                  : 'bg-white/[0.05] border-white/15 text-slate-200 hover:text-white'
              }`}
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Queue Arcade"
              className="p-1.5 border border-white/15 bg-white/[0.05] text-slate-300 hover:text-white hover:bg-white/15"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Invite status banner if challenger received feedback */}
        {inviteFeedback && (
          <div className="px-3 py-1.5 bg-[#FF6B00]/15 border-b border-[#FF6B00]/40 text-[10px] font-mono text-amber-200 shrink-0">
            {inviteFeedback}
          </div>
        )}

        {/* Body: Arcade Hub Menu OR Active 8-Bit Game */}
        <div className="flex-1 overflow-y-auto hud-scroll p-3">
          {!activeMatch ? (
            <div className="space-y-3">
              {/* GAME 1: 8-BIT BATTLESHIP */}
              <section className="p-3 bg-[#0E1626] border-2 border-[#1D4E89] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-pixel text-[9.5px] text-[#FF8C3A] leading-snug">
                      8-BIT BATTLESHIP
                    </h3>
                    <div className="text-[10.5px] text-sky-300 font-medium mt-0.5">
                      SHD Naval Command · 10×10 Ocean Grid
                    </div>
                  </div>
                  <div className="w-[74px] h-[20px] shrink-0 bg-[#0A2540] border border-sky-400/40 p-0.5">
                    <PixelBattleshipSprite
                      shipId="battleship"
                      length={4}
                      orientation="H"
                    />
                  </div>
                </div>

                <p className="text-[10.5px] text-slate-400 leading-snug">
                  Drag, click, and rotate (R) all 5 pixel warships before battle. Includes
                  retro explosions, water splashes, and live head-to-head sync.
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleStartVsAi('battleship')}
                    className="pixel-btn py-2 px-2.5 bg-[#FF6B00] hover:bg-[#ff7f24] text-[#090D16] font-pixel text-[8px] flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Bot className="w-3.5 h-3.5 shrink-0" />
                    <span>VS AI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSelectBlip(660);
                      setFriendPickerGame((cur) =>
                        cur === 'battleship' ? null : 'battleship'
                      );
                    }}
                    className={`pixel-btn py-2 px-2.5 border font-pixel text-[8px] flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                      friendPickerGame === 'battleship'
                        ? 'bg-sky-400 text-[#090D16] border-sky-200'
                        : 'bg-[#162338] hover:bg-[#1E314F] text-sky-200 border-sky-400/50'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 shrink-0" />
                    <span>INVITE FRIEND</span>
                  </button>
                </div>

                {friendPickerGame === 'battleship' && (
                  <FriendInvitePicker
                    gameType="battleship"
                    friends={acceptedFriends}
                    recordByFriendId={recordByFriendId}
                    sendingToFriendId={sendingToFriendId}
                    isLoggedIn={isLoggedIn}
                    onSelect={(friend) =>
                      void handlePickFriendToInvite(friend, 'battleship')
                    }
                  />
                )}
              </section>

              {/* GAME 2: 8-BIT TIC-TAC-TOE */}
              <section className="p-3 bg-[#0E1626] border-2 border-cyan-500/45 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-pixel text-[9.5px] text-cyan-300 leading-snug">
                      8-BIT TIC-TAC-TOE
                    </h3>
                    <div className="text-[10.5px] text-slate-300 font-medium mt-0.5">
                      ISAC Grid · 3×3 Tactical Clash
                    </div>
                  </div>
                  <div className="flex items-center gap-1 px-1.5 py-1 bg-[#070B14] border border-cyan-400/35 shrink-0">
                    <PixelMarkX className="w-4 h-4" />
                    <PixelMarkO className="w-4 h-4" />
                  </div>
                </div>

                <p className="text-[10.5px] text-slate-400 leading-snug">
                  Fast retro 3×3 tactical duels with glowing SHD Orange X &amp; Cyan O
                  sprites, winning laser animation, and Minimax AI or 2P Broadcast.
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleStartVsAi('tictactoe')}
                    className="pixel-btn py-2 px-2.5 bg-cyan-400 hover:bg-cyan-300 text-[#090D16] font-pixel text-[8px] flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Bot className="w-3.5 h-3.5 shrink-0" />
                    <span>VS AI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSelectBlip(660);
                      setFriendPickerGame((cur) =>
                        cur === 'tictactoe' ? null : 'tictactoe'
                      );
                    }}
                    className={`pixel-btn py-2 px-2.5 border font-pixel text-[8px] flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                      friendPickerGame === 'tictactoe'
                        ? 'bg-[#FF6B00] text-[#090D16] border-amber-300'
                        : 'bg-[#162338] hover:bg-[#1E314F] text-amber-200 border-[#FF6B00]/50'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 shrink-0" />
                    <span>INVITE FRIEND</span>
                  </button>
                </div>

                {friendPickerGame === 'tictactoe' && (
                  <FriendInvitePicker
                    gameType="tictactoe"
                    friends={acceptedFriends}
                    recordByFriendId={recordByFriendId}
                    sendingToFriendId={sendingToFriendId}
                    isLoggedIn={isLoggedIn}
                    onSelect={(friend) =>
                      void handlePickFriendToInvite(friend, 'tictactoe')
                    }
                  />
                )}
              </section>

              {/* GAME 3: 3D PIXEL-ART 8-BALL POOL */}
              <section className="p-3 bg-[#0E1626] border-2 border-emerald-500/45 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-pixel text-[9.5px] text-emerald-300 leading-snug">
                      3D PIXEL 8-BALL POOL
                    </h3>
                    <div className="text-[10.5px] text-slate-300 font-medium mt-0.5">
                      SHD Billiards · Angled 3D Pixel Table
                    </div>
                  </div>
                  <div className="p-1 bg-[#071510] border border-emerald-400/40 shrink-0">
                    <PixelEightBallSprite className="w-8 h-8" />
                  </div>
                </div>

                <p className="text-[10.5px] text-slate-400 leading-snug">
                  Angled 3D pixel-art felt table with pull-back cue stick power, aiming
                  guideline, realistic ball physics, Solids/Stripes rules, and 8-bit SFX.
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleStartVsAi('pool')}
                    className="pixel-btn py-2 px-2.5 bg-emerald-400 hover:bg-emerald-300 text-[#090D16] font-pixel text-[8px] flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Bot className="w-3.5 h-3.5 shrink-0" />
                    <span>VS AI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSelectBlip(660);
                      setFriendPickerGame((cur) => (cur === 'pool' ? null : 'pool'));
                    }}
                    className={`pixel-btn py-2 px-2.5 border font-pixel text-[8px] flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                      friendPickerGame === 'pool'
                        ? 'bg-[#FF6B00] text-[#090D16] border-amber-300'
                        : 'bg-[#162338] hover:bg-[#1E314F] text-emerald-200 border-emerald-400/50'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 shrink-0" />
                    <span>INVITE FRIEND</span>
                  </button>
                </div>

                {friendPickerGame === 'pool' && (
                  <FriendInvitePicker
                    gameType="pool"
                    friends={acceptedFriends}
                    recordByFriendId={recordByFriendId}
                    sendingToFriendId={sendingToFriendId}
                    isLoggedIn={isLoggedIn}
                    onSelect={(friend) => void handlePickFriendToInvite(friend, 'pool')}
                  />
                )}
              </section>

              {/* GAME 4: 8-BIT TETRIS VS (1-4 PLAYERS) */}
              <section className="p-3 bg-[#0E1626] border-2 border-purple-500/45 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-pixel text-[9.5px] text-purple-300 leading-snug">
                      8-BIT TETRIS VS (1–4P)
                    </h3>
                    <div className="text-[10.5px] text-slate-300 font-medium mt-0.5">
                      Block Attack Arena · 7-Bag + Garbage Lines
                    </div>
                  </div>
                  <div className="p-1 bg-[#070B14] border border-purple-400/40 shrink-0">
                    <PixelTetrisSprite className="w-8 h-8" />
                  </div>
                </div>

                <p className="text-[10.5px] text-slate-400 leading-snug">
                  Battle 1v1 or 4-player FFA with live mini-boards, hold/ghost pieces,
                  and 2–4 line garbage attacks via ISAC bots or 2–4P Squad Lobby.
                </p>

                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleStartVsAi('tetris', 1)}
                    className="pixel-btn py-2 px-1.5 bg-purple-400 hover:bg-purple-300 text-[#090D16] font-pixel text-[7.5px] flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <Bot className="w-3 h-3 shrink-0" />
                    <span>1V1 AI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStartVsAi('tetris', 3)}
                    className="pixel-btn py-2 px-1.5 bg-[#FF6B00] hover:bg-[#ff7f24] text-[#090D16] font-pixel text-[7.5px] flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <Bot className="w-3 h-3 shrink-0" />
                    <span>4P FFA AI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSelectBlip(660);
                      setFriendPickerGame((cur) => (cur === 'tetris' ? null : 'tetris'));
                    }}
                    className={`pixel-btn py-2 px-1.5 border font-pixel text-[7.5px] flex items-center justify-center gap-1 whitespace-nowrap transition-colors ${
                      friendPickerGame === 'tetris'
                        ? 'bg-purple-300 text-[#090D16] border-purple-100'
                        : 'bg-[#162338] hover:bg-[#1E314F] text-purple-200 border-purple-400/50'
                    }`}
                  >
                    <Users className="w-3 h-3 shrink-0" />
                    <span>2–4P SQUAD</span>
                  </button>
                </div>

                {friendPickerGame === 'tetris' && (
                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-semibold text-slate-200 flex items-center gap-1">
                        <Trophy className="w-3 h-3 text-purple-300" />
                        <span>Select 1–3 Friends for Lobby</span>
                      </span>
                      <span className="font-mono text-[9px] text-slate-400">
                        {selectedTetrisFriendIds.length}/3 picked
                      </span>
                    </div>

                    {acceptedFriends.length === 0 ? (
                      <p className="text-[10.5px] text-slate-400 py-1">
                        Add friends in the Friends drawer to host a 2–4P Tetris VS lobby.
                      </p>
                    ) : (
                      <>
                        <div className="space-y-1 max-h-[128px] overflow-y-auto hud-scroll pr-0.5">
                          {acceptedFriends.map((friend) => {
                            const rec = recordByFriendId.get(friend.friend_user_id);
                            const wins = rec?.tetris_wins ?? 0;
                            const losses = rec?.tetris_losses ?? 0;
                            const checked = selectedTetrisFriendIds.includes(friend.id);
                            const disabled =
                              !checked && selectedTetrisFriendIds.length >= 3;
                            return (
                              <button
                                key={friend.id}
                                type="button"
                                disabled={disabled}
                                onClick={() => {
                                  playSelectBlip(620);
                                  setSelectedTetrisFriendIds((prev) =>
                                    prev.includes(friend.id)
                                      ? prev.filter((id) => id !== friend.id)
                                      : prev.length < 3
                                        ? [...prev, friend.id]
                                        : prev
                                  );
                                }}
                                className={`w-full px-2 py-1.5 border flex items-center justify-between gap-2 text-left transition-colors disabled:opacity-45 ${
                                  checked
                                    ? 'bg-purple-500/20 border-purple-400/70'
                                    : 'bg-[#090E18] hover:bg-[#131C2F] border-white/12'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="text-[11px] font-semibold text-white truncate">
                                    {friend.display_name}
                                  </div>
                                  <div className="text-[9.5px] font-mono tabular-nums text-slate-400">
                                    {friend.is_playing_division_2 ? 'In Division 2' : 'Away'} ·{' '}
                                    <span className="text-emerald-400">{wins}W</span>-
                                    <span className="text-amber-400">{losses}L</span>
                                  </div>
                                </div>
                                <span
                                  className={`px-2 py-0.5 font-pixel text-[7px] shrink-0 border ${
                                    checked
                                      ? 'bg-purple-400 text-[#090D16] border-purple-200'
                                      : 'bg-[#12192A] text-slate-300 border-white/15'
                                  }`}
                                >
                                  {checked ? 'ADDED' : 'SELECT'}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          disabled={
                            selectedTetrisFriendIds.length === 0 ||
                            sendingToFriendId === 'tetris-multi'
                          }
                          onClick={() => void handleInviteTetrisSquad()}
                          className="pixel-btn w-full py-2 px-3 bg-purple-400 hover:bg-purple-300 text-[#090D16] font-pixel text-[8px] flex items-center justify-center gap-1.5 disabled:opacity-45"
                        >
                          <Send className="w-3 h-3" />
                          <span>
                            {sendingToFriendId === 'tetris-multi'
                              ? 'CREATING LOBBY...'
                              : `OPEN LOBBY & INVITE (${selectedTetrisFriendIds.length})`}
                          </span>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </section>

              {/* GAME 5: 8-BIT CONNECT 4 (2 PLAYERS) */}
              <section className="p-3 bg-[#0E1626] border-2 border-amber-500/45 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-pixel text-[9.5px] text-amber-300 leading-snug">
                      8-BIT CONNECT 4
                    </h3>
                    <div className="text-[10.5px] text-slate-300 font-medium mt-0.5">
                      SHD vs Hunter · 7×6 Disc Drop
                    </div>
                  </div>
                  <div className="p-1 bg-[#070B14] border border-amber-400/40 shrink-0">
                    <PixelConnect4Sprite className="w-8 h-8" />
                  </div>
                </div>

                <p className="text-[10.5px] text-slate-400 leading-snug">
                  Tactical 7×6 grid duel with falling SHD Orange &amp; Hunter Cyan discs,
                  8-bit drop clinks, 4-in-a-row laser highlight, and Minimax AI or 2P sync.
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleStartVsAi('connect4')}
                    className="pixel-btn py-2 px-2.5 bg-amber-400 hover:bg-amber-300 text-[#090D16] font-pixel text-[8px] flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Bot className="w-3.5 h-3.5 shrink-0" />
                    <span>VS AI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSelectBlip(660);
                      setFriendPickerGame((cur) => (cur === 'connect4' ? null : 'connect4'));
                    }}
                    className={`pixel-btn py-2 px-2.5 border font-pixel text-[8px] flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                      friendPickerGame === 'connect4'
                        ? 'bg-[#FF6B00] text-[#090D16] border-amber-200'
                        : 'bg-[#162338] hover:bg-[#1E314F] text-amber-200 border-amber-400/50'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 shrink-0" />
                    <span>INVITE FRIEND</span>
                  </button>
                </div>

                {friendPickerGame === 'connect4' && (
                  <FriendInvitePicker
                    gameType="connect4"
                    friends={acceptedFriends}
                    recordByFriendId={recordByFriendId}
                    sendingToFriendId={sendingToFriendId}
                    isLoggedIn={isLoggedIn}
                    onSelect={(friend) => void handlePickFriendToInvite(friend, 'connect4')}
                  />
                )}
              </section>
            </div>
          ) : activeMatch.gameType === 'battleship' ? (
            <ArcadeBattleshipGame
              mode={activeMatch.mode}
              friend={activeMatch.friend}
              roomId={activeMatch.roomId}
              isHost={activeMatch.isHost}
              profile={profile}
              isLoggedIn={isLoggedIn}
              resyncNonce={resyncNonce}
              onMatchComplete={onMatchComplete}
              onExit={() => {
                playSelectBlip(500);
                setResyncNonce(0);
                setActiveMatch(null);
              }}
            />
          ) : activeMatch.gameType === 'pool' ? (
            <ArcadePoolGame
              mode={activeMatch.mode}
              friend={activeMatch.friend}
              roomId={activeMatch.roomId}
              isHost={activeMatch.isHost}
              profile={profile}
              isLoggedIn={isLoggedIn}
              resyncNonce={resyncNonce}
              onMatchComplete={onMatchComplete}
              onExit={() => {
                playSelectBlip(500);
                setResyncNonce(0);
                setActiveMatch(null);
              }}
            />
          ) : activeMatch.gameType === 'tetris' ? (
            <ArcadeTetrisGame
              mode={activeMatch.mode}
              friend={activeMatch.friend}
              invitedFriends={activeMatch.invitedFriends}
              friends={acceptedFriends}
              initialAiCount={activeMatch.aiCount}
              roomId={activeMatch.roomId}
              isHost={activeMatch.isHost}
              profile={profile}
              isLoggedIn={isLoggedIn}
              onInviteFriendToRoom={onInviteFriendToRoom}
              onMatchComplete={onMatchComplete}
              onExit={() => {
                playSelectBlip(500);
                setActiveMatch(null);
              }}
            />
          ) : activeMatch.gameType === 'connect4' ? (
            <ArcadeConnect4Game
              mode={activeMatch.mode}
              friend={activeMatch.friend}
              roomId={activeMatch.roomId}
              isHost={activeMatch.isHost}
              profile={profile}
              isLoggedIn={isLoggedIn}
              onMatchComplete={onMatchComplete}
              onExit={() => {
                playSelectBlip(500);
                setActiveMatch(null);
              }}
            />
          ) : (
            <ArcadeTicTacToeGame
              mode={activeMatch.mode}
              friend={activeMatch.friend}
              roomId={activeMatch.roomId}
              isHost={activeMatch.isHost}
              profile={profile}
              isLoggedIn={isLoggedIn}
              onMatchComplete={onMatchComplete}
              onExit={() => {
                playSelectBlip(500);
                setActiveMatch(null);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function FriendInvitePicker({
  gameType,
  friends,
  recordByFriendId,
  sendingToFriendId,
  isLoggedIn,
  onSelect,
}: {
  gameType: ArcadeGameType;
  friends: FriendRecord[];
  recordByFriendId: Map<string, ArcadeRecord>;
  sendingToFriendId: string | null;
  isLoggedIn: boolean;
  onSelect: (friend: FriendRecord) => void;
}) {
  return (
    <div className="pt-2 border-t border-white/10 space-y-1.5">
      <div className="flex items-center justify-between text-[10px]">
        <span className="font-semibold text-slate-200 flex items-center gap-1">
          <Trophy className="w-3 h-3 text-[#FF8C3A]" />
          <span>Select Squadmate to Challenge</span>
        </span>
        <span className="font-mono text-[9px] text-slate-400">
          {isLoggedIn ? 'Live Broadcast' : 'Offline Mode'}
        </span>
      </div>

      {friends.length === 0 ? (
        <p className="text-[10.5px] text-slate-400 py-1.5">
          Add friends in the Friends drawer to send live challenges.
        </p>
      ) : (
        <div className="space-y-1 max-h-[140px] overflow-y-auto hud-scroll pr-0.5">
          {friends.map((friend) => {
            const rec = recordByFriendId.get(friend.friend_user_id);
            const wins =
              gameType === 'battleship'
                ? rec?.battleship_wins ?? 0
                : gameType === 'pool'
                  ? rec?.pool_wins ?? 0
                  : gameType === 'tetris'
                    ? rec?.tetris_wins ?? 0
                    : gameType === 'connect4'
                      ? rec?.connect4_wins ?? 0
                      : rec?.tictactoe_wins ?? 0;
            const losses =
              gameType === 'battleship'
                ? rec?.battleship_losses ?? 0
                : gameType === 'pool'
                  ? rec?.pool_losses ?? 0
                  : gameType === 'tetris'
                    ? rec?.tetris_losses ?? 0
                    : gameType === 'connect4'
                      ? rec?.connect4_losses ?? 0
                      : rec?.tictactoe_losses ?? 0;
            const isSending = sendingToFriendId === friend.id;

            return (
              <button
                key={friend.id}
                type="button"
                disabled={Boolean(sendingToFriendId)}
                onClick={() => onSelect(friend)}
                className="w-full px-2 py-1.5 bg-[#090E18] hover:bg-[#131C2F] border border-white/12 hover:border-[#FF6B00]/60 flex items-center justify-between gap-2 text-left transition-colors disabled:opacity-50"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-white truncate">
                    {friend.display_name}
                  </div>
                  <div className="text-[9.5px] font-mono tabular-nums text-slate-400">
                    {friend.is_playing_division_2 ? 'In Division 2' : 'Away'} ·{' '}
                    <span className="text-emerald-400">{wins}W</span>-
                    <span className="text-amber-400">{losses}L</span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#FF6B00] text-[#090D16] font-pixel text-[7px] shrink-0">
                  <Send className="w-2.5 h-2.5" />
                  <span>{isSending ? 'SENT' : 'INVITE'}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
