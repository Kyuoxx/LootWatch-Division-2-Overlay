import React, { useMemo, useState } from 'react';
import { ArrowLeft, Minus, RefreshCw, Volume2, VolumeX, X } from 'lucide-react';
import {
  getArcadeMuted,
  playSelectBlip,
  setArcadeMuted,
} from '../lib/arcadeAudio';
import {
  setWindowOpacity,
  startWindowDragging,
} from '../lib/tauriOverlay';
import { PixelGamepadIcon } from './ArcadePixelSprites';
import { ArcadeBattleshipGame } from './ArcadeBattleshipGame';
import { ArcadeConnect4Game } from './ArcadeConnect4Game';
import { ArcadePoolGame } from './ArcadePoolGame';
import { ArcadeTetrisGame } from './ArcadeTetrisGame';
import { ArcadeTicTacToeGame } from './ArcadeTicTacToeGame';
import { resolveThemeAccent } from '../lib/themeAccents';
import type { ActiveArcadeMatchConfig } from './QueueArcadeModal';
import type {
  AgentProfile,
  ArcadeGameType,
  ArcadeRecord,
  FriendRecord,
  ThemeAccentId,
} from '../types/lootwatch';

interface ArcadeGamePopoutWindowProps {
  match: ActiveArcadeMatchConfig;
  profile: AgentProfile;
  friends?: FriendRecord[];
  arcadeRecords: ArcadeRecord[];
  isLoggedIn: boolean;
  inviteFeedback?: string | null;
  embedded?: boolean;
  fullViewport?: boolean;
  initialOpacity?: number;
  themeAccent?: ThemeAccentId;
  customThemeColor?: string;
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
  onBack?: () => void;
  onMinimize?: () => void;
  onClose: () => void;
  onMouseDownDrag?: (e: React.MouseEvent<HTMLElement>) => void;
}

export function ArcadeGamePopoutWindow({
  match,
  profile,
  friends = [],
  arcadeRecords,
  isLoggedIn,
  inviteFeedback,
  embedded = false,
  fullViewport = false,
  initialOpacity = 0.96,
  themeAccent = 'shd-orange',
  customThemeColor,
  onInviteFriendToRoom,
  onMatchComplete,
  onBack,
  onMinimize,
  onClose,
  onMouseDownDrag,
}: ArcadeGamePopoutWindowProps) {
  const [muted, setMuted] = useState<boolean>(() => getArcadeMuted());
  const [resyncNonce, setResyncNonce] = useState(0);

  React.useEffect(() => {
    setResyncNonce(0);
  }, [match.roomId, match.gameType]);

  React.useEffect(() => {
    if (!fullViewport || embedded) return;
    void setWindowOpacity(Math.min(1, Math.max(0.85, initialOpacity)));
  }, [embedded, fullViewport, initialOpacity]);

  const resolvedTheme = resolveThemeAccent(themeAccent, customThemeColor);
  const accentColor = resolvedTheme.hex;

  const activeRecord = useMemo(() => {
    if (match.mode !== 'friend' || !match.friend) return undefined;
    return arcadeRecords.find((r) => r.friend_id === match.friend!.friend_user_id);
  }, [arcadeRecords, match.friend, match.mode]);

  const wins =
    match.gameType === 'battleship'
      ? activeRecord?.battleship_wins ?? 0
      : match.gameType === 'pool'
        ? activeRecord?.pool_wins ?? 0
        : match.gameType === 'tetris'
          ? activeRecord?.tetris_wins ?? 0
          : match.gameType === 'connect4'
            ? activeRecord?.connect4_wins ?? 0
            : activeRecord?.tictactoe_wins ?? 0;

  const losses =
    match.gameType === 'battleship'
      ? activeRecord?.battleship_losses ?? 0
      : match.gameType === 'pool'
        ? activeRecord?.pool_losses ?? 0
        : match.gameType === 'tetris'
          ? activeRecord?.tetris_losses ?? 0
          : match.gameType === 'connect4'
            ? activeRecord?.connect4_losses ?? 0
            : activeRecord?.tictactoe_losses ?? 0;

  const gameTitle =
    match.gameType === 'battleship'
      ? '8-BIT BATTLESHIP'
      : match.gameType === 'pool'
        ? '3D PIXEL 8-BALL POOL'
        : match.gameType === 'tetris'
          ? '8-BIT TETRIS VS'
          : match.gameType === 'connect4'
            ? '8-BIT CONNECT 4'
            : '8-BIT TIC-TAC-TOE';

  const subtitle =
    match.mode === 'friend' && match.friend
      ? match.gameType === 'tetris' && (match.invitedFriends?.length ?? 0) > 1
        ? `Squad Arena (${(match.invitedFriends?.length ?? 1) + 1}P) · ${wins}W - ${losses}L`
        : `vs ${match.friend.display_name} · ${wins}W - ${losses}L`
      : match.gameType === 'battleship'
        ? 'SHD Naval Command · vs AI'
        : match.gameType === 'pool'
          ? 'SHD Billiards · 3D Pixel Table vs AI'
          : match.gameType === 'tetris'
            ? `Block Attack Arena · ${match.aiCount === 1 ? '1v1 Bot' : '4-Player FFA'}`
            : match.gameType === 'connect4'
              ? 'Tactical 7×6 Grid · vs Minimax AI'
              : 'ISAC Grid · vs Minimax AI';

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setArcadeMuted(next);
    if (!next) playSelectBlip(720);
  };

  const innerMaxWidthClass =
    match.gameType === 'tetris'
      ? 'max-w-[650px]'
      : match.gameType === 'pool'
        ? 'max-w-[580px]'
        : match.gameType === 'battleship'
          ? 'max-w-[460px]'
          : match.gameType === 'connect4'
            ? 'max-w-[430px]'
            : 'max-w-[400px]';

  const handleBack = () => {
    playSelectBlip(500);
    if (onBack) {
      onBack();
    } else {
      onClose();
    }
  };

  const handleCloseAll = () => {
    playSelectBlip(420);
    onClose();
  };

  return (
    <div
      className={`flex flex-col overflow-hidden ${
        embedded
          ? 'w-full h-full'
          : fullViewport
            ? 'w-screen h-screen rounded-[8px] border box-border'
            : 'w-[760px] max-w-[calc(100vw-24px)] h-[620px] max-h-[calc(100vh-24px)] rounded-md border-2'
      }`}
      style={
        embedded
          ? ({
              ...resolvedTheme.cssVars,
              backgroundColor: '#0D0F14',
            } as React.CSSProperties)
          : ({
              ...resolvedTheme.cssVars,
              borderColor: resolvedTheme.borderColor,
              boxShadow: `0 20px 45px rgba(0, 0, 0, 0.7), ${resolvedTheme.glowShadow}`,
              backgroundColor: '#0D0F14',
            } as React.CSSProperties)
      }
    >
      {/* Top 2px Tactical Accent Edge (when standalone) */}
      {!embedded && (
        <div
          className="h-[2px] w-full shrink-0"
          style={{ backgroundColor: accentColor }}
        />
      )}

      {/* Focused Draggable Titlebar with Prominent Back & Close Controls */}
      <header
        data-tauri-drag-region
        onMouseDown={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          if (onMouseDownDrag) {
            onMouseDownDrag(e);
          } else {
            void startWindowDragging();
          }
        }}
        className="px-3.5 py-2 bg-[#070B14] border-b border-white/10 flex items-center justify-between gap-2 shrink-0 select-none cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center gap-2.5 min-w-0 pointer-events-none">
          <PixelGamepadIcon className="w-5 h-4 shrink-0" />
          <div className="min-w-0">
            <div className="font-pixel text-[9.5px] text-[#FF8C3A] truncate leading-tight">
              {gameTitle}
            </div>
            <div className="text-[10.5px] text-slate-400 truncate mt-0.5">
              {subtitle}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {match.mode === 'friend' &&
            (match.gameType === 'battleship' || match.gameType === 'pool') && (
              <button
                type="button"
                onClick={() => {
                  playSelectBlip(680);
                  setResyncNonce((n) => n + 1);
                }}
                title="Broadcast or request an immediate authoritative match state resync"
                aria-label="Resync Match"
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-cyan-400/50 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 font-pixel text-[7px] whitespace-nowrap transition-colors cursor-pointer"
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
            className={`p-1.5 rounded border transition-colors cursor-pointer ${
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

          {onBack && (
            <button
              type="button"
              onClick={handleBack}
              title="Back to Arcade Menu and restore overlay width"
              aria-label="Back to Arcade"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-white/25 bg-white/[0.08] hover:bg-white/15 text-[11px] font-semibold text-slate-100 whitespace-nowrap transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Back to Arcade</span>
            </button>
          )}

          {onMinimize && (
            <button
              type="button"
              onClick={onMinimize}
              title="Minimize Window"
              aria-label="Minimize Window"
              className="p-1.5 rounded border border-white/15 bg-white/[0.05] text-slate-300 hover:text-white hover:bg-white/15 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleCloseAll}
            title="Exit Arcade Game and restore overlay width"
            aria-label="Exit Game"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-400/75 bg-rose-500/25 hover:bg-rose-500 text-rose-100 hover:text-white text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Exit Game</span>
          </button>
        </div>
      </header>

      {inviteFeedback && (
        <div className="px-3.5 py-1.5 bg-[#FF6B00]/15 border-b border-[#FF6B00]/40 text-[10.5px] font-mono text-amber-200 shrink-0">
          {inviteFeedback}
        </div>
      )}

      {/* Spacious Centered Game Canvas */}
      <main className="flex-1 min-h-0 overflow-y-auto hud-scroll p-3.5 flex items-start justify-center">
        <div className={`w-full ${innerMaxWidthClass} mx-auto my-auto`}>
          {match.gameType === 'battleship' ? (
            <ArcadeBattleshipGame
              mode={match.mode}
              friend={match.friend}
              roomId={match.roomId}
              isHost={match.isHost}
              profile={profile}
              isLoggedIn={isLoggedIn}
              resyncNonce={resyncNonce}
              onMatchComplete={onMatchComplete}
              onExit={handleBack}
            />
          ) : match.gameType === 'pool' ? (
            <ArcadePoolGame
              mode={match.mode}
              friend={match.friend}
              roomId={match.roomId}
              isHost={match.isHost}
              profile={profile}
              isLoggedIn={isLoggedIn}
              resyncNonce={resyncNonce}
              onMatchComplete={onMatchComplete}
              onExit={handleBack}
            />
          ) : match.gameType === 'tetris' ? (
            <ArcadeTetrisGame
              mode={match.mode}
              friend={match.friend}
              invitedFriends={match.invitedFriends}
              friends={friends}
              initialAiCount={match.aiCount}
              roomId={match.roomId}
              isHost={match.isHost}
              profile={profile}
              isLoggedIn={isLoggedIn}
              onInviteFriendToRoom={onInviteFriendToRoom}
              onMatchComplete={onMatchComplete}
              onExit={handleBack}
            />
          ) : match.gameType === 'connect4' ? (
            <ArcadeConnect4Game
              mode={match.mode}
              friend={match.friend}
              roomId={match.roomId}
              isHost={match.isHost}
              profile={profile}
              isLoggedIn={isLoggedIn}
              onMatchComplete={onMatchComplete}
              onExit={handleBack}
            />
          ) : (
            <ArcadeTicTacToeGame
              mode={match.mode}
              friend={match.friend}
              roomId={match.roomId}
              isHost={match.isHost}
              profile={profile}
              isLoggedIn={isLoggedIn}
              onMatchComplete={onMatchComplete}
              onExit={handleBack}
            />
          )}
        </div>
      </main>
    </div>
  );
}
