import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../services/supabase';
import {
  playDefeatJingle,
  playDrawChime,
  playPlacePiece,
  playSelectBlip,
  playVictoryFanfare,
} from '../lib/arcadeAudio';
import {
  PixelDefeatSprite,
  PixelMarkO,
  PixelMarkX,
  PixelTrophySprite,
} from './ArcadePixelSprites';
import type { AgentProfile, ArcadeGameType, FriendRecord } from '../types/lootwatch';

type Mark = 'X' | 'O' | null;

const WIN_LINES: Array<{
  indices: [number, number, number];
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}> = [
  { indices: [0, 1, 2], x1: 8, y1: 16.6, x2: 92, y2: 16.6 },
  { indices: [3, 4, 5], x1: 8, y1: 50, x2: 92, y2: 50 },
  { indices: [6, 7, 8], x1: 8, y1: 83.3, x2: 92, y2: 83.3 },
  { indices: [0, 3, 6], x1: 16.6, y1: 8, x2: 16.6, y2: 92 },
  { indices: [1, 4, 7], x1: 50, y1: 8, x2: 50, y2: 92 },
  { indices: [2, 5, 8], x1: 83.3, y1: 8, x2: 83.3, y2: 92 },
  { indices: [0, 4, 8], x1: 10, y1: 10, x2: 90, y2: 90 },
  { indices: [2, 4, 6], x1: 90, y1: 10, x2: 10, y2: 90 },
];

function evaluateWinner(board: Mark[]): {
  winner: 'X' | 'O' | 'DRAW' | null;
  lineIndex: number | null;
} {
  for (let i = 0; i < WIN_LINES.length; i++) {
    const [a, b, c] = WIN_LINES[i].indices;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], lineIndex: i };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'DRAW', lineIndex: null };
  }
  return { winner: null, lineIndex: null };
}

/** Smart Minimax AI for 8-Bit Tic-Tac-Toe */
function pickBestAiMove(board: Mark[], aiMark: 'X' | 'O'): number {
  const humanMark: 'X' | 'O' = aiMark === 'X' ? 'O' : 'X';

  const minimax = (
    state: Mark[],
    depth: number,
    isMaximizing: boolean
  ): number => {
    const { winner } = evaluateWinner(state);
    if (winner === aiMark) return 10 - depth;
    if (winner === humanMark) return depth - 10;
    if (winner === 'DRAW') return 0;

    if (isMaximizing) {
      let best = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (!state[i]) {
          state[i] = aiMark;
          best = Math.max(best, minimax(state, depth + 1, false));
          state[i] = null;
        }
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < 9; i++) {
        if (!state[i]) {
          state[i] = humanMark;
          best = Math.min(best, minimax(state, depth + 1, true));
          state[i] = null;
        }
      }
      return best;
    }
  };

  let bestScore = -Infinity;
  const bestMoves: number[] = [];
  const copy = [...board];
  for (let i = 0; i < 9; i++) {
    if (!copy[i]) {
      copy[i] = aiMark;
      const score = minimax(copy, 0, false);
      copy[i] = null;
      if (score > bestScore) {
        bestScore = score;
        bestMoves.length = 0;
        bestMoves.push(i);
      } else if (score === bestScore) {
        bestMoves.push(i);
      }
    }
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)] ?? -1;
}

export interface ArcadeTicTacToeGameProps {
  mode: 'ai' | 'friend';
  friend: FriendRecord | null;
  roomId: string | null;
  isHost: boolean;
  profile: AgentProfile;
  isLoggedIn: boolean;
  onMatchComplete: (params: {
    friendId: string;
    gameType: ArcadeGameType;
    didWin: boolean;
    updateBothViaRpc: boolean;
  }) => Promise<void>;
  onExit: () => void;
}

export function ArcadeTicTacToeGame({
  mode,
  friend,
  roomId,
  isHost,
  profile,
  isLoggedIn,
  onMatchComplete,
  onExit,
}: ArcadeTicTacToeGameProps) {
  const myMark: 'X' | 'O' = mode === 'ai' ? 'X' : isHost ? 'X' : 'O';
  const opponentMark: 'X' | 'O' = myMark === 'X' ? 'O' : 'X';

  const [board, setBoard] = useState<Mark[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [turnBanner, setTurnBanner] = useState<{
    text: string;
    tone: 'player' | 'enemy';
  } | null>(null);
  const [sessionScore, setSessionScore] = useState({ me: 0, opp: 0, draws: 0 });

  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>['channel']> | null>(null);
  const reportedRef = useRef(false);
  const aiTimerRef = useRef<number | null>(null);

  const isLiveMultiplayer =
    mode === 'friend' && Boolean(friend) && Boolean(roomId) && Boolean(supabase) && isLoggedIn;

  const { winner, lineIndex } = useMemo(() => evaluateWinner(board), [board]);
  const isMyTurn = winner === null && turn === myMark;

  const flashBanner = useCallback((text: string, tone: 'player' | 'enemy') => {
    setTurnBanner({ text, tone });
    window.setTimeout(() => {
      setTurnBanner((cur) => (cur?.text === text ? null : cur));
    }, 1150);
  }, []);

  // Show initial turn banner cleanly
  useEffect(() => {
    flashBanner(
      myMark === 'X' ? 'YOUR TURN' : "OPPONENT'S TURN",
      myMark === 'X' ? 'player' : 'enemy'
    );
  }, [flashBanner, myMark]);

  // Handle match completion SFX + Supabase arcade_records sync ONCE per finished game
  useEffect(() => {
    if (!winner || reportedRef.current) return;
    reportedRef.current = true;

    if (winner === 'DRAW') {
      playDrawChime();
      setSessionScore((prev) => ({ ...prev, draws: prev.draws + 1 }));
      return;
    }

    const didIWin = winner === myMark;
    if (didIWin) {
      playVictoryFanfare();
      setSessionScore((prev) => ({ ...prev, me: prev.me + 1 }));
    } else {
      playDefeatJingle();
      setSessionScore((prev) => ({ ...prev, opp: prev.opp + 1 }));
    }

    if (mode === 'friend' && friend) {
      void onMatchComplete({
        friendId: friend.friend_user_id,
        gameType: 'tictactoe',
        didWin: didIWin,
        updateBothViaRpc: isLiveMultiplayer ? didIWin : true,
      });
    }
  }, [friend, isLiveMultiplayer, mode, myMark, onMatchComplete, winner]);

  const resetBoard = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    reportedRef.current = false;
    setBoard(Array(9).fill(null));
    setTurn('X');
    playSelectBlip(680);
    flashBanner(
      myMark === 'X' ? 'YOUR TURN' : "OPPONENT'S TURN",
      myMark === 'X' ? 'player' : 'enemy'
    );
  }, [flashBanner, myMark]);

  // Live 2-player Supabase Realtime Broadcast channel
  useEffect(() => {
    if (!isLiveMultiplayer || !supabase || !roomId) return;
    const client = supabase;
    const ch = client
      .channel(`arcade-match-${roomId}`, {
        config: { broadcast: { self: false } },
      })
      .on('broadcast', { event: 'ttt_move' }, ({ payload }) => {
        const p = payload as { index: number; mark: 'X' | 'O' };
        if (typeof p?.index !== 'number' || (p.mark !== 'X' && p.mark !== 'O')) return;
        setBoard((prev) => {
          if (prev[p.index] !== null) return prev;
          const next = [...prev];
          next[p.index] = p.mark;
          playPlacePiece(p.mark === 'X');
          const res = evaluateWinner(next);
          if (!res.winner) {
            const nextTurn = p.mark === 'X' ? 'O' : 'X';
            setTurn(nextTurn);
            if (nextTurn === myMark) {
              flashBanner('YOUR TURN', 'player');
            }
          }
          return next;
        });
      })
      .on('broadcast', { event: 'ttt_rematch' }, () => {
        resetBoard();
      })
      .subscribe();

    channelRef.current = ch;
    return () => {
      channelRef.current = null;
      void client.removeChannel(ch);
    };
  }, [flashBanner, isLiveMultiplayer, myMark, resetBoard, roomId]);

  // Smart Minimax AI turn (when in VS AI mode or offline friend fallback)
  useEffect(() => {
    if (isLiveMultiplayer || winner !== null || turn !== opponentMark) return;

    aiTimerRef.current = window.setTimeout(() => {
      const moveIdx = pickBestAiMove(board, opponentMark);
      if (moveIdx < 0) return;
      setBoard((prev) => {
        if (prev[moveIdx] !== null) return prev;
        const next = [...prev];
        next[moveIdx] = opponentMark;
        playPlacePiece(opponentMark === 'X');
        const evalRes = evaluateWinner(next);
        if (!evalRes.winner) {
          setTurn(myMark);
          flashBanner('YOUR TURN', 'player');
        }
        return next;
      });
    }, 520);

    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
      }
    };
  }, [board, flashBanner, isLiveMultiplayer, myMark, opponentMark, turn, winner]);

  const handleCellClick = (index: number) => {
    if (!isMyTurn || board[index] !== null) return;
    const next = [...board];
    next[index] = myMark;
    setBoard(next);
    playPlacePiece(myMark === 'X');

    const evalRes = evaluateWinner(next);
    if (!evalRes.winner) {
      setTurn(opponentMark);
      flashBanner("OPPONENT'S TURN", 'enemy');
    }

    if (isLiveMultiplayer) {
      void channelRef.current?.send({
        type: 'broadcast',
        event: 'ttt_move',
        payload: { index, mark: myMark, by: profile.id },
      });
    }
  };

  const handlePlayAgain = () => {
    if (isLiveMultiplayer) {
      void channelRef.current?.send({
        type: 'broadcast',
        event: 'ttt_rematch',
        payload: {},
      });
    }
    resetBoard();
  };

  const winningLine = lineIndex !== null ? WIN_LINES[lineIndex] : null;
  const winningCells = new Set<number>(winningLine ? winningLine.indices : []);

  return (
    <div className="relative space-y-3 select-none">
      {/* Turn Pop-Up Banner */}
      {turnBanner && winner === null && (
        <div className="pointer-events-none absolute inset-x-3 top-12 z-20 flex justify-center">
          <div
            className={`animate-pixel-banner px-3 py-1.5 border-2 font-pixel text-[8.5px] shadow-xl ${
              turnBanner.tone === 'player'
                ? 'bg-[#121622]/95 border-[#FF6B00] text-[#FF8C3A]'
                : 'bg-[#0B1722]/95 border-cyan-400 text-cyan-300'
            }`}
          >
            {turnBanner.text}
          </div>
        </div>
      )}

      {/* Scoreboard Header */}
      <div className="grid grid-cols-3 gap-1.5 p-2 bg-[#090F1B] border-2 border-cyan-500/35 text-center">
        <div className="p-1.5 bg-[#121928] border border-[#FF6B00]/40">
          <div className="font-pixel text-[6.5px] text-[#FF8C3A] truncate">
            YOU ({myMark})
          </div>
          <div className="font-pixel text-xs text-white mt-1 tabular-nums">
            {sessionScore.me}
          </div>
        </div>
        <div className="p-1.5 bg-[#121928] border border-white/10">
          <div className="font-pixel text-[6.5px] text-slate-400">DRAWS</div>
          <div className="font-pixel text-xs text-slate-200 mt-1 tabular-nums">
            {sessionScore.draws}
          </div>
        </div>
        <div className="p-1.5 bg-[#121928] border border-cyan-400/40">
          <div className="font-pixel text-[6.5px] text-cyan-300 truncate">
            {mode === 'friend' && friend ? friend.display_name : 'ISAC AI'} ({opponentMark})
          </div>
          <div className="font-pixel text-xs text-white mt-1 tabular-nums">
            {sessionScore.opp}
          </div>
        </div>
      </div>

      {/* Turn Indicator */}
      <div className="flex items-center justify-between px-2.5 py-1.5 bg-[#0E1422] border border-white/10 text-[10px]">
        <span className="font-pixel text-[8px] text-slate-200">
          {winner === null
            ? isMyTurn
              ? `YOUR TURN (${myMark})`
              : `WAITING FOR ${
                  mode === 'friend' && friend ? friend.display_name.toUpperCase() : 'AI'
                }...`
            : winner === 'DRAW'
              ? 'DRAW — STALEMATE'
              : winner === myMark
                ? 'VICTORY!'
                : 'DEFEAT!'}
        </span>
        <span className="font-mono text-[9.5px] text-slate-400">
          {isLiveMultiplayer ? 'Live 2P' : 'Minimax AI'}
        </span>
      </div>

      {/* ===== 3×3 RETRO 8-BIT PIXEL GRID ===== */}
      <div className="relative mx-auto w-full max-w-[296px] aspect-square p-2.5 bg-[#070B14] border-2 border-cyan-400/45 pixel-frame-cyan">
        <div className="relative grid grid-cols-3 grid-rows-3 gap-2 w-full h-full">
          {board.map((cell, idx) => {
            const isWinCell = winningCells.has(idx);
            const canClick = isMyTurn && cell === null;

            return (
              <button
                key={idx}
                type="button"
                disabled={!canClick}
                onClick={() => handleCellClick(idx)}
                aria-label={`Grid cell ${idx + 1}${cell ? `: ${cell}` : ''}`}
                className={`relative flex items-center justify-center border-2 transition-colors ${
                  isWinCell
                    ? winner === 'X'
                      ? 'bg-[#FF6B00]/22 border-[#FF8C3A]'
                      : 'bg-cyan-400/22 border-cyan-300'
                    : canClick
                      ? 'bg-[#101829] border-white/15 hover:border-[#FF6B00] hover:bg-[#162038] cursor-pointer'
                      : 'bg-[#0C1220] border-white/10'
                }`}
              >
                {cell === 'X' && (
                  <PixelMarkX
                    className="w-12 h-12 animate-pixel-banner"
                    dim={winner !== null && !isWinCell}
                  />
                )}
                {cell === 'O' && (
                  <PixelMarkO
                    className="w-12 h-12 animate-pixel-banner"
                    dim={winner !== null && !isWinCell}
                  />
                )}
              </button>
            );
          })}

          {/* Animated Winning Line Laser Overlay */}
          {winningLine && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full z-10"
            >
              <line
                x1={winningLine.x1}
                y1={winningLine.y1}
                x2={winningLine.x2}
                y2={winningLine.y2}
                stroke={winner === 'X' ? '#FF6B00' : '#22D3EE'}
                strokeWidth="4.5"
                strokeLinecap="square"
                className="animate-pixel-banner"
                style={{
                  filter:
                    winner === 'X'
                      ? 'drop-shadow(0 0 6px #FF6B00)'
                      : 'drop-shadow(0 0 6px #22D3EE)',
                }}
              />
              <line
                x1={winningLine.x1}
                y1={winningLine.y1}
                x2={winningLine.x2}
                y2={winningLine.y2}
                stroke="#FFFFFF"
                strokeWidth="1.5"
                strokeLinecap="square"
                className="animate-pixel-banner"
              />
            </svg>
          )}
        </div>
      </div>

      {/* ===== 8-BIT WINNER / LOSER / DRAW MODAL POP-UP ===== */}
      {winner !== null && (
        <div className="absolute inset-0 z-30 bg-[#050810]/85 flex items-center justify-center p-4">
          <div
            className={`animate-pixel-banner w-full max-w-[285px] p-4 bg-[#0D1321] border-2 text-center space-y-3 ${
              winner === 'DRAW'
                ? 'border-cyan-400 pixel-frame-cyan'
                : winner === myMark
                  ? 'border-[#FF6B00] pixel-frame'
                  : 'border-red-500'
            }`}
          >
            <div className="flex justify-center">
              {winner === 'DRAW' ? (
                <div className="flex items-center gap-2">
                  <PixelMarkX className="w-8 h-8" />
                  <PixelMarkO className="w-8 h-8" />
                </div>
              ) : winner === myMark ? (
                <PixelTrophySprite />
              ) : (
                <PixelDefeatSprite />
              )}
            </div>

            <div className="space-y-1">
              <div
                className={`font-pixel text-sm ${
                  winner === 'DRAW'
                    ? 'text-cyan-300'
                    : winner === myMark
                      ? 'text-[#FF8C3A]'
                      : 'text-red-400'
                }`}
              >
                {winner === 'DRAW'
                  ? 'DRAW!'
                  : winner === myMark
                    ? 'YOU WIN!'
                    : 'YOU LOSE!'}
              </div>
              <div className="font-pixel text-[8.5px] text-emerald-400">
                {winner === 'DRAW'
                  ? 'STALEMATE — NO W/L CHANGE'
                  : mode === 'friend'
                    ? winner === myMark
                      ? '+1 W RECORDED'
                      : '+1 L RECORDED'
                    : winner === myMark
                      ? 'ISAC AI DEFEATED'
                      : 'OUTPLAYED BY AI'}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handlePlayAgain}
                className="pixel-btn py-2 px-2 bg-[#FF6B00] hover:bg-[#ff7f24] text-[#0A0E17] font-pixel text-[8px] whitespace-nowrap"
              >
                PLAY AGAIN
              </button>
              <button
                type="button"
                onClick={onExit}
                className="pixel-btn py-2 px-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-pixel text-[8px] whitespace-nowrap"
              >
                ARCADE MENU
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
