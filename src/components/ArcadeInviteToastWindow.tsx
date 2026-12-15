import React, { useEffect, useRef, useState } from 'react';
import { playChallengeChime, playSelectBlip } from '../lib/arcadeAudio';
import { PixelGamepadIcon } from './ArcadePixelSprites';
import type { ArcadeChallengeInvite } from '../types/lootwatch';

const TOAST_LIFETIME_SEC = 25;

interface ArcadeInviteToastWindowProps {
  invite: ArcadeChallengeInvite;
  fullViewport?: boolean;
  onAccept: (invite: ArcadeChallengeInvite) => void;
  onDecline: (invite: ArcadeChallengeInvite) => void;
}

/**
 * Sleek, frameless 340×115 8-bit challenge notification card shown at the bottom of
 * the screen (as a dedicated always-on-top Tauri WebviewWindow `arcade-invite-toast`
 * on Windows or floating bottom toast in web preview) even if the main HUD is hidden.
 */
export function ArcadeInviteToastWindow({
  invite,
  fullViewport = false,
  onAccept,
  onDecline,
}: ArcadeInviteToastWindowProps) {
  const [secondsLeft, setSecondsLeft] = useState(TOAST_LIFETIME_SEC);
  const onDeclineRef = useRef(onDecline);
  onDeclineRef.current = onDecline;
  const expiredInviteIdRef = useRef<string | null>(null);

  // Play subtle 8-bit challenge chime and start 25-second auto-close countdown
  useEffect(() => {
    expiredInviteIdRef.current = null;
    setSecondsLeft(TOAST_LIFETIME_SEC);
    playChallengeChime();

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [invite.inviteId]);

  // Trigger parent onDecline outside render/updater once countdown reaches 0
  useEffect(() => {
    if (secondsLeft === 0 && expiredInviteIdRef.current !== invite.inviteId) {
      expiredInviteIdRef.current = invite.inviteId;
      onDeclineRef.current(invite);
    }
  }, [secondsLeft, invite]);

  const gameLabel =
    invite.gameType === 'battleship'
      ? '8-Bit Battleship'
      : invite.gameType === 'pool'
        ? '3D Pixel 8-Ball Pool'
        : invite.gameType === 'tetris'
          ? invite.maxPlayers && invite.maxPlayers > 2
            ? '8-Bit Tetris VS (4P)'
            : '8-Bit Tetris VS'
          : invite.gameType === 'connect4'
            ? '8-Bit Connect 4'
            : '8-Bit Tic-Tac-Toe';
  const pct = Math.max(0, Math.min(100, (secondsLeft / TOAST_LIFETIME_SEC) * 100));

  return (
    <div
      role="alertdialog"
      aria-label={`Arcade challenge from ${invite.fromDisplayName}`}
      className={`animate-pixel-toast overflow-hidden bg-[#0B101C]/96 border-2 border-[#FF6B00] pixel-frame select-none flex flex-col justify-between ${
        fullViewport ? 'w-screen h-screen' : 'w-[340px] h-[115px] shadow-2xl'
      }`}
    >
      {/* Main Content */}
      <div className="px-3 pt-2.5 pb-1.5 flex items-start gap-2.5 min-w-0">
        <div className="p-1.5 bg-[#151D30] border border-[#FF6B00]/55 shrink-0 mt-0.5">
          <PixelGamepadIcon className="w-5 h-4" />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-pixel text-[7.5px] text-[#FF8C3A] truncate">
              INCOMING CHALLENGE
            </span>
            <span className="font-mono text-[9.5px] tabular-nums text-slate-400 shrink-0">
              {secondsLeft}s
            </span>
          </div>
          <p className="text-[11px] font-semibold text-white leading-snug line-clamp-2">
            <span className="text-amber-300">{invite.fromDisplayName}</span>{' '}
            challenged you to{' '}
            <span className="text-cyan-300">{gameLabel}</span>!
          </p>
        </div>
      </div>

      {/* Action Buttons + 25s Auto-Dismiss Progress Bar */}
      <div className="space-y-1.5">
        <div className="px-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playSelectBlip(880);
              onAccept(invite);
            }}
            className="pixel-btn flex-1 py-1.5 px-2 bg-[#FF6B00] hover:bg-[#ff7f24] text-[#0A0E17] font-pixel text-[8px] whitespace-nowrap"
          >
            ACCEPT
          </button>
          <button
            type="button"
            onClick={() => {
              playSelectBlip(320);
              onDecline(invite);
            }}
            className="pixel-btn flex-1 py-1.5 px-2 bg-[#161E2E] hover:bg-[#222D45] text-slate-200 border border-white/15 font-pixel text-[8px] whitespace-nowrap"
          >
            DECLINE
          </button>
        </div>

        <div className="h-[3px] w-full bg-white/10">
          <div
            className="h-full bg-[#FF6B00] transition-[width] duration-1000 linear"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
