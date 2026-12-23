import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Wifi } from 'lucide-react';
import { supabase } from '../services/supabase';
import {
  playConnect4ColumnTick,
  playConnect4DiscDrop,
  playDefeatJingle,
  playSelectBlip,
  playVictoryFanfare,
} from '../lib/arcadeAudio';
import { PixelDefeatSprite, PixelTrophySprite } from './ArcadePixelSprites';
import type { AgentProfile, ArcadeGameType, FriendRecord } from '../types/lootwatch';

const ROWS = 6;
const COLS = 7;

type DiscSide = 'R' | 'Y'; // R = SHD Orange (#FF6B00), Y = Hunter Cyan (#06B6D4)
type BoardCell = DiscSide | null;

interface Connect4Eval {
  winner: DiscSide | 'DRAW' | null;
  line: Array<[number, number]> | null;
}

interface ArcadeConnect4GameProps {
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

function createEmptyBoard(): BoardCell[][] {
  return Array.from({ length: ROWS }, () => Array<BoardCell>(COLS).fill(null));
}

function cloneBoard(board: BoardCell[][]): BoardCell[][] {
  return board.map((row) => [...row]);
}

function getDropRow(board: BoardCell[][], col: number): number {
  if (col < 0 || col >= COLS) return -1;
  for (let r = ROWS - 1; r >= 0; r -= 1) {
    if (board[r][col] === null) return r;
  }
  return -1;
}

function evaluateConnect4(board: BoardCell[][]): Connect4Eval {
  const dirs: Array<[number, number]> = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];

  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const side = board[r][c];
      if (!side) continue;
      for (const [dr, dc] of dirs) {
        const line: Array<[number, number]> = [[r, c]];
        let ok = true;
        for (let k = 1; k < 4; k += 1) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || board[nr][nc] !== side) {
            ok = false;
            break;
          }
          line.push([nr, nc]);
        }
        if (ok) {
          return { winner: side, line };
        }
      }
    }
  }

  let hasEmpty = false;
  for (let c = 0; c < COLS; c += 1) {
    if (board[0][c] === null) {
      hasEmpty = true;
      break;
    }
  }
  return { winner: hasEmpty ? null : 'DRAW', line: null };
}

function scoreWindow(windowCells: BoardCell[], aiSide: DiscSide): number {
  const oppSide: DiscSide = aiSide === 'Y' ? 'R' : 'Y';
  let aiCount = 0;
  let oppCount = 0;
  let emptyCount = 0;
  for (const cell of windowCells) {
    if (cell === aiSide) aiCount += 1;
    else if (cell === oppSide) oppCount += 1;
    else emptyCount += 1;
  }
  if (aiCount === 4) return 10000;
  if (oppCount === 4) return -10000;
  if (aiCount === 3 && emptyCount === 1) return 45;
  if (aiCount === 2 && emptyCount === 2) return 8;
  if (oppCount === 3 && emptyCount === 1) return -65;
  if (oppCount === 2 && emptyCount === 2) return -6;
  return 0;
}

function scoreBoardHeuristic(board: BoardCell[][], aiSide: DiscSide): number {
  let score = 0;
  const centerCol = Math.floor(COLS / 2);
  let centerCount = 0;
  for (let r = 0; r < ROWS; r += 1) {
    if (board[r][centerCol] === aiSide) centerCount += 1;
  }
  score += centerCount * 6;

  // Horizontal windows
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c <= COLS - 4; c += 1) {
      score += scoreWindow(
        [board[r][c], board[r][c + 1], board[r][c + 2], board[r][c + 3]],
        aiSide
      );
    }
  }
  // Vertical windows
  for (let c = 0; c < COLS; c += 1) {
    for (let r = 0; r <= ROWS - 4; r += 1) {
      score += scoreWindow(
        [board[r][c], board[r + 1][c], board[r + 2][c], board[r + 3][c]],
        aiSide
      );
    }
  }
  // Diagonals
  for (let r = 0; r <= ROWS - 4; r += 1) {
    for (let c = 0; c <= COLS - 4; c += 1) {
      score += scoreWindow(
        [board[r][c], board[r + 1][c + 1], board[r + 2][c + 2], board[r + 3][c + 3]],
        aiSide
      );
      score += scoreWindow(
        [
          board[r + 3][c],
          board[r + 2][c + 1],
          board[r + 1][c + 2],
          board[r][c + 3],
        ],
        aiSide
      );
    }
  }
  return score;
}

const COLUMN_ORDER = [3, 2, 4, 1, 5, 0, 6];

function minimaxConnect4(
  board: BoardCell[][],
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  aiSide: DiscSide
): { col: number; score: number } {
  const oppSide: DiscSide = aiSide === 'Y' ? 'R' : 'Y';
  const validCols = COLUMN_ORDER.filter((c) => getDropRow(board, c) !== -1);
  const evalResult = evaluateConnect4(board);

  if (evalResult.winner === aiSide) {
    return { col: -1, score: 100000 + depth * 100 };
  }
  if (evalResult.winner === oppSide) {
    return { col: -1, score: -100000 - depth * 100 };
  }
  if (evalResult.winner === 'DRAW' || validCols.length === 0) {
    return { col: -1, score: 0 };
  }
  if (depth === 0) {
    return { col: -1, score: scoreBoardHeuristic(board, aiSide) };
  }

  let bestCol = validCols[0];

  if (maximizing) {
    let bestScore = -Infinity;
    for (const col of validCols) {
      const row = getDropRow(board, col);
      const next = cloneBoard(board);
      next[row][col] = aiSide;
      const { score } = minimaxConnect4(next, depth - 1, alpha, beta, false, aiSide);
      if (score > bestScore) {
        bestScore = score;
        bestCol = col;
      }
      alpha = Math.max(alpha, bestScore);
      if (alpha >= beta) break;
    }
    return { col: bestCol, score: bestScore };
  }

  let bestScore = Infinity;
  for (const col of validCols) {
    const row = getDropRow(board, col);
    const next = cloneBoard(board);
    next[row][col] = oppSide;
    const { score } = minimaxConnect4(next, depth - 1, alpha, beta, true, aiSide);
    if (score < bestScore) {
      bestScore = score;
      bestCol = col;
    }
    beta = Math.min(beta, bestScore);
    if (alpha >= beta) break;
  }
  return { col: bestCol, score: bestScore };
}

function getBestConnect4Column(board: BoardCell[][], aiSide: DiscSide): number {
  const validCols = COLUMN_ORDER.filter((c) => getDropRow(board, c) !== -1);
  if (validCols.length === 0) return -1;

  // Instant win check
  for (const col of validCols) {
    const r = getDropRow(board, col);
    const test = cloneBoard(board);
    test[r][col] = aiSide;
    if (evaluateConnect4(test).winner === aiSide) return col;
  }
  // Instant block check
  const humanSide: DiscSide = aiSide === 'Y' ? 'R' : 'Y';
  for (const col of validCols) {
    const r = getDropRow(board, col);
    const test = cloneBoard(board);
    test[r][col] = humanSide;
    if (evaluateConnect4(test).winner === humanSide) return col;
  }

  const { col } = minimaxConnect4(board, 5, -Infinity, Infinity, true, aiSide);
  return col >= 0 ? col : validCols[0];
}

export function ArcadeConnect4Game({
  mode,
  friend,
  roomId,
  isHost,
  profile,
  isLoggedIn,
  onMatchComplete,
  onExit,
}: ArcadeConnect4GameProps) {
  const mySide: DiscSide = mode === 'ai' ? 'R' : isHost ? 'R' : 'Y';
  const oppSide: DiscSide = mySide === 'R' ? 'Y' : 'R';
  const myUserId = profile.id || 'local-agent';

  const [board, setBoard] = useState<BoardCell[][]>(() => createEmptyBoard());
  const [startingSide, setStartingSide] = useState<DiscSide>('R');
  const [turn, setTurn] = useState<DiscSide>('R');
  const [hoverCol, setHoverCol] = useState<number>(3);
  const [lastDrop, setLastDrop] = useState<{
    row: number;
    col: number;
    side: DiscSide;
    seq: number;
  } | null>(null);

  const [peerConnected, setPeerConnected] = useState(mode === 'ai');
  const [rematchRequestedByMe, setRematchRequestedByMe] = useState(false);
  const [rematchRequestedByPeer, setRematchRequestedByPeer] = useState(false);
  const [sessionScore, setSessionScore] = useState({ me: 0, opp: 0, draws: 0 });
  const [showEndPopup, setShowEndPopup] = useState(false);

  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>['channel']> | null>(
    null
  );
  const moveSeqRef = useRef(0);
  const recordedRoundRef = useRef(false);
  const aiTimerRef = useRef<number | null>(null);
  const endPopupTimerRef = useRef<number | null>(null);

  const evalResult = useMemo(() => evaluateConnect4(board), [board]);
  const winner = evalResult.winner;
  const winLine = evalResult.line;

  const winningSet = useMemo(() => {
    const s = new Set<string>();
    if (winLine) {
      for (const [r, c] of winLine) s.add(`${r}:${c}`);
    }
    return s;
  }, [winLine]);

  const resetRound = useCallback((nextStarter: DiscSide) => {
    if (aiTimerRef.current) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    if (endPopupTimerRef.current) {
      window.clearTimeout(endPopupTimerRef.current);
      endPopupTimerRef.current = null;
    }
    moveSeqRef.current = 0;
    recordedRoundRef.current = false;
    setBoard(createEmptyBoard());
    setStartingSide(nextStarter);
    setTurn(nextStarter);
    setLastDrop(null);
    setRematchRequestedByMe(false);
    setRematchRequestedByPeer(false);
    setShowEndPopup(false);
  }, []);

  // Subscribe to Supabase Realtime Broadcast for 2P Connect 4
  useEffect(() => {
    if (mode !== 'friend' || !roomId || !supabase) return;

    const client = supabase;
    const channel = client
      .channel(`arcade-room:${roomId}`, {
        config: { broadcast: { self: false }, presence: { key: myUserId } },
      })
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        setPeerConnected(Object.keys(state).length >= 2);
      })
      .on('broadcast', { event: 'c4_move' }, ({ payload }) => {
        const p = payload as {
          senderId: string;
          col: number;
          side: DiscSide;
          seq: number;
        };
        if (!p || p.senderId === myUserId || p.seq <= moveSeqRef.current) return;
        moveSeqRef.current = p.seq;
        setBoard((prev) => {
          const dropRow = getDropRow(prev, p.col);
          if (dropRow === -1) return prev;
          const next = cloneBoard(prev);
          next[dropRow][p.col] = p.side;
          setLastDrop({ row: dropRow, col: p.col, side: p.side, seq: p.seq });
          return next;
        });
        playConnect4DiscDrop(p.side === 'R');
        setTurn(p.side === 'R' ? 'Y' : 'R');
      })
      .on('broadcast', { event: 'c4_rematch_req' }, ({ payload }) => {
        const p = payload as { senderId: string; nextStarter: DiscSide };
        if (!p || p.senderId === myUserId) return;
        playSelectBlip(840);
        setRematchRequestedByPeer(true);
      })
      .on('broadcast', { event: 'c4_rematch_acc' }, ({ payload }) => {
        const p = payload as { senderId: string; nextStarter: DiscSide };
        if (!p || p.senderId === myUserId) return;
        playSelectBlip(920);
        resetRound(p.nextStarter);
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          void channel.track({
            userId: myUserId,
            name: profile.display_name,
            joinedAt: Date.now(),
          });
        }
      });

    channelRef.current = channel;
    return () => {
      if (aiTimerRef.current) window.clearTimeout(aiTimerRef.current);
      if (endPopupTimerRef.current) window.clearTimeout(endPopupTimerRef.current);
      channelRef.current = null;
      void client.removeChannel(channel);
    };
  }, [mode, myUserId, profile.display_name, resetRound, roomId]);

  // Handle round conclusion: SFX, score tally, popup, and Supabase W/L once per match
  useEffect(() => {
    if (!winner || recordedRoundRef.current) return;
    recordedRoundRef.current = true;

    if (winner === 'DRAW') {
      setSessionScore((s) => ({ ...s, draws: s.draws + 1 }));
    } else if (winner === mySide) {
      setSessionScore((s) => ({ ...s, me: s.me + 1 }));
      playVictoryFanfare();
      if (mode === 'friend' && friend) {
        void onMatchComplete({
          friendId: friend.friend_user_id,
          gameType: 'connect4',
          didWin: true,
          updateBothViaRpc: true,
        });
      }
    } else {
      setSessionScore((s) => ({ ...s, opp: s.opp + 1 }));
      playDefeatJingle();
      if (mode === 'friend' && friend && (!isLoggedIn || !supabase)) {
        void onMatchComplete({
          friendId: friend.friend_user_id,
          gameType: 'connect4',
          didWin: false,
          updateBothViaRpc: false,
        });
      }
    }

    endPopupTimerRef.current = window.setTimeout(() => {
      setShowEndPopup(true);
    }, 520);

    return () => {
      if (endPopupTimerRef.current) window.clearTimeout(endPopupTimerRef.current);
    };
  }, [friend, isLoggedIn, mode, mySide, onMatchComplete, winner]);

  const handleDropColumn = useCallback(
    (col: number) => {
      if (winner || turn !== mySide) return;
      const dropRow = getDropRow(board, col);
      if (dropRow === -1) return;

      const nextSeq = moveSeqRef.current + 1;
      moveSeqRef.current = nextSeq;

      const nextBoard = cloneBoard(board);
      nextBoard[dropRow][col] = mySide;
      setBoard(nextBoard);
      setLastDrop({ row: dropRow, col, side: mySide, seq: nextSeq });
      playConnect4DiscDrop(mySide === 'R');
      setTurn(oppSide);

      if (mode === 'friend' && channelRef.current) {
        void channelRef.current.send({
          type: 'broadcast',
          event: 'c4_move',
          payload: {
            senderId: myUserId,
            col,
            side: mySide,
            seq: nextSeq,
          },
        });
      }
    },
    [board, mode, mySide, myUserId, oppSide, turn, winner]
  );

  // Minimax AI turn
  useEffect(() => {
    if (mode !== 'ai' || winner || turn !== oppSide) return;

    aiTimerRef.current = window.setTimeout(() => {
      const col = getBestConnect4Column(board, oppSide);
      if (col < 0) return;
      const dropRow = getDropRow(board, col);
      if (dropRow === -1) return;

      const nextSeq = moveSeqRef.current + 1;
      moveSeqRef.current = nextSeq;
      setBoard((prev) => {
        const r = getDropRow(prev, col);
        if (r === -1) return prev;
        const next = cloneBoard(prev);
        next[r][col] = oppSide;
        setLastDrop({ row: r, col, side: oppSide, seq: nextSeq });
        return next;
      });
      playConnect4DiscDrop(oppSide === 'R');
      setTurn(mySide);
    }, 390);

    return () => {
      if (aiTimerRef.current) window.clearTimeout(aiTimerRef.current);
    };
  }, [board, mode, mySide, oppSide, turn, winner]);

  // Keyboard navigation (Left/Right + Space/Enter + 1-7)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (winner) return;
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setHoverCol((c) => {
          const next = (c + COLS - 1) % COLS;
          playConnect4ColumnTick();
          return next;
        });
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setHoverCol((c) => {
          const next = (c + 1) % COLS;
          playConnect4ColumnTick();
          return next;
        });
      } else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') {
        e.preventDefault();
        handleDropColumn(hoverCol);
      } else if (/^[1-7]$/.test(e.key)) {
        const colIdx = Number(e.key) - 1;
        setHoverCol(colIdx);
        handleDropColumn(colIdx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDropColumn, hoverCol, winner]);

  const handleRequestRematch = () => {
    playSelectBlip(780);
    const nextStarter: DiscSide = startingSide === 'R' ? 'Y' : 'R';
    if (mode === 'ai') {
      resetRound(nextStarter);
      return;
    }
    if (rematchRequestedByPeer) {
      void channelRef.current?.send({
        type: 'broadcast',
        event: 'c4_rematch_acc',
        payload: { senderId: myUserId, nextStarter },
      });
      resetRound(nextStarter);
    } else {
      setRematchRequestedByMe(true);
      void channelRef.current?.send({
        type: 'broadcast',
        event: 'c4_rematch_req',
        payload: { senderId: myUserId, nextStarter },
      });
    }
  };

  const oppName = mode === 'ai' ? 'ISAC BOT' : friend?.display_name || 'OPPONENT';
  const myTurnNow = !winner && turn === mySide;
  const laserCoords = useMemo(() => {
    if (!winLine || winLine.length < 4) return null;
    const [r1, c1] = winLine[0];
    const [r2, c2] = winLine[winLine.length - 1];
    return {
      x1: ((c1 + 0.5) / COLS) * 100,
      y1: ((r1 + 0.5) / ROWS) * 100,
      x2: ((c2 + 0.5) / COLS) * 100,
      y2: ((r2 + 0.5) / ROWS) * 100,
    };
  }, [winLine]);

  return (
    <div className="relative space-y-2.5 select-none">
      {/* Top Scoreboard & Turn HUD */}
      <div className="grid grid-cols-3 gap-1.5 bg-[#090F1A] border border-white/10 p-2">
        <div
          className={`px-2 py-1.5 border ${
            myTurnNow
              ? 'bg-[#FF6B00]/15 border-[#FF6B00]/75'
              : 'bg-[#0C1422] border-white/10'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                mySide === 'R' ? 'bg-[#FF6B00]' : 'bg-cyan-400'
              }`}
            />
            <span className="font-pixel text-[7.5px] text-white truncate">YOU</span>
          </div>
          <div className="font-mono text-sm font-bold tabular-nums text-white mt-0.5">
            {sessionScore.me}
          </div>
        </div>

        <div className="px-2 py-1.5 bg-[#0C1422] border border-white/10 text-center">
          <div className="font-pixel text-[7px] text-slate-400">DRAWS</div>
          <div className="font-mono text-sm font-bold tabular-nums text-slate-200 mt-0.5">
            {sessionScore.draws}
          </div>
        </div>

        <div
          className={`px-2 py-1.5 border text-right ${
            !winner && turn === oppSide
              ? 'bg-cyan-500/15 border-cyan-400/75'
              : 'bg-[#0C1422] border-white/10'
          }`}
        >
          <div className="flex items-center justify-end gap-1.5">
            <span className="font-pixel text-[7.5px] text-cyan-200 truncate">
              {oppName}
            </span>
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                oppSide === 'R' ? 'bg-[#FF6B00]' : 'bg-cyan-400'
              }`}
            />
          </div>
          <div className="font-mono text-sm font-bold tabular-nums text-white mt-0.5">
            {sessionScore.opp}
          </div>
        </div>
      </div>

      {/* Turn / Connection Bar */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#0D1422] border border-white/10">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2 h-2 rounded-full ${
              winner
                ? 'bg-emerald-400'
                : myTurnNow
                  ? 'bg-[#FF6B00] animate-pulse'
                  : 'bg-cyan-400 animate-pulse'
            }`}
          />
          <span className="font-pixel text-[8px] tracking-wide truncate text-slate-100">
            {winner
              ? winner === 'DRAW'
                ? 'GRID LOCKED — DRAW!'
                : winner === mySide
                  ? '4-IN-A-ROW VICTORY!'
                  : `${oppName} CONNECTED 4!`
              : myTurnNow
                ? 'YOUR TURN — DROP DISC'
                : mode === 'ai'
                  ? 'ISAC THINKING...'
                  : `${oppName} TURNING...`}
          </span>
        </div>

        {mode === 'friend' && (
          <span
            className={`inline-flex items-center gap-1 text-[9.5px] font-mono shrink-0 ${
              peerConnected ? 'text-emerald-400' : 'text-amber-300'
            }`}
          >
            <Wifi className="w-3 h-3" />
            <span>{peerConnected ? 'LIVE' : 'WAITING'}</span>
          </span>
        )}
      </div>

      {/* Floating Disc Drop Preview Row */}
      <div className="px-3">
        <div className="grid grid-cols-7 gap-1.5 h-7 items-center">
          {Array.from({ length: COLS }).map((_, c) => {
            const canDrop = myTurnNow && getDropRow(board, c) !== -1;
            const active = hoverCol === c && canDrop;
            return (
              <button
                key={`preview-${c}`}
                type="button"
                disabled={!canDrop}
                onMouseEnter={() => setHoverCol(c)}
                onClick={() => handleDropColumn(c)}
                aria-label={`Drop disc in column ${c + 1}`}
                className="h-full flex items-center justify-center focus:outline-none"
              >
                <span
                  className={`w-6 h-6 rounded-full transition-all duration-100 ${
                    active
                      ? mySide === 'R'
                        ? 'bg-[#FF6B00] ring-2 ring-amber-300 shadow-[0_0_12px_rgba(255,107,0,0.8)] scale-100 opacity-95'
                        : 'bg-cyan-400 ring-2 ring-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.8)] scale-100 opacity-95'
                      : 'scale-50 opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* 7x6 Pixel Tactical Connect 4 Board */}
        <div className="relative bg-[#0E2646] border-2 border-cyan-400/45 p-2 shadow-[0_14px_30px_rgba(0,0,0,0.6)]">
          {/* 4-in-a-row Laser Line */}
          {laserCoords && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] z-20"
            >
              <line
                x1={laserCoords.x1}
                y1={laserCoords.y1}
                x2={laserCoords.x2}
                y2={laserCoords.y2}
                stroke={winner === mySide ? '#FDE047' : '#38BDF8'}
                strokeWidth="2.6"
                strokeLinecap="round"
                className="animate-pulse"
              />
            </svg>
          )}

          <div className="grid grid-cols-7 gap-1.5 relative z-10">
            {board.map((rowArr, r) =>
              rowArr.map((cell, c) => {
                const isColHover = hoverCol === c && myTurnNow && getDropRow(board, c) !== -1;
                const isWinningCell = winningSet.has(`${r}:${c}`);
                const isNewest =
                  lastDrop !== null && lastDrop.row === r && lastDrop.col === c;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={Boolean(winner) || !myTurnNow || getDropRow(board, c) === -1}
                    onMouseEnter={() => {
                      if (hoverCol !== c) {
                        setHoverCol(c);
                        if (myTurnNow) playConnect4ColumnTick();
                      }
                    }}
                    onClick={() => handleDropColumn(c)}
                    aria-label={`Column ${c + 1} Row ${r + 1}`}
                    className={`aspect-square rounded-full flex items-center justify-center p-1 transition-colors ${
                      isColHover
                        ? 'bg-[#071122] ring-1 ring-white/25 cursor-pointer'
                        : 'bg-[#060C18]'
                    }`}
                  >
                    {cell && (
                      <div
                        key={isNewest ? `drop-${lastDrop.seq}` : `cell-${r}-${c}`}
                        className={`w-full h-full rounded-full transition-transform ${
                          isNewest ? 'animate-[c4drop_210ms_cubic-bezier(0.22,0.9,0.36,1)]' : ''
                        } ${
                          cell === 'R'
                            ? 'bg-[#FF6B00] border-2 border-[#FDBA74] shadow-[inset_0_-3px_0_rgba(154,52,18,0.85),0_0_10px_rgba(255,107,0,0.45)]'
                            : 'bg-cyan-400 border-2 border-cyan-100 shadow-[inset_0_-3px_0_rgba(14,116,144,0.85),0_0_10px_rgba(6,182,212,0.45)]'
                        } ${
                          isWinningCell
                            ? 'ring-2 ring-yellow-300 scale-105'
                            : ''
                        }`}
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Keyframe style for falling disc */}
      <style>{`
        @keyframes c4drop {
          0% { transform: translateY(-280%); opacity: 0.85; }
          80% { transform: translateY(4%); opacity: 1; }
          100% { transform: translateY(0%); opacity: 1; }
        }
      `}</style>

      {/* Bottom Controls */}
      <div className="flex items-center justify-between gap-2 px-1 pt-0.5 text-[10px] text-slate-400">
        <span>Click column or press ←/→ + Space (or 1–7)</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleRequestRematch}
            disabled={mode === 'friend' && rematchRequestedByMe}
            className="pixel-btn px-2.5 py-1 bg-[#172236] hover:bg-[#22324F] border border-white/15 text-slate-100 font-pixel text-[7px] flex items-center gap-1 disabled:opacity-50"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>
              {rematchRequestedByPeer
                ? 'ACCEPT REMATCH'
                : rematchRequestedByMe
                  ? 'WAITING...'
                  : 'NEW ROUND'}
            </span>
          </button>
          <button
            type="button"
            onClick={onExit}
            className="pixel-btn px-2.5 py-1 bg-[#141A26] hover:bg-[#1E2738] border border-white/15 text-slate-300 font-pixel text-[7px]"
          >
            EXIT
          </button>
        </div>
      </div>

      {/* Victory / Defeat / Draw Animated Pop-Up */}
      {showEndPopup && winner && (
        <div className="absolute inset-0 z-30 bg-black/80 flex items-center justify-center p-4 animate-pixel-pop">
          <div
            className={`w-full max-w-[290px] bg-[#0B101C] border-2 p-4 text-center space-y-3 pixel-frame ${
              winner === mySide
                ? 'border-[#FF6B00]'
                : winner === 'DRAW'
                  ? 'border-amber-400'
                  : 'border-red-500/80'
            }`}
          >
            <div className="flex justify-center">
              {winner === mySide ? (
                <PixelTrophySprite className="w-11 h-11" />
              ) : (
                <PixelDefeatSprite className="w-11 h-11" />
              )}
            </div>
            <div>
              <div
                className={`font-pixel text-[11px] ${
                  winner === mySide
                    ? 'text-[#FF8C3A]'
                    : winner === 'DRAW'
                      ? 'text-amber-300'
                      : 'text-red-400'
                }`}
              >
                {winner === mySide
                  ? 'VICTORY!'
                  : winner === 'DRAW'
                    ? 'DRAW GAME'
                    : 'DEFEATED'}
              </div>
              <p className="text-[11px] text-slate-300 mt-1">
                {winner === mySide
                  ? mode === 'friend' && friend
                    ? `You connected 4 against ${friend.display_name}!`
                    : '4-in-a-row tactical link established!'
                  : winner === 'DRAW'
                    ? 'All 42 grid slots filled with no 4-in-a-row.'
                    : `${oppName} completed a 4-in-a-row strike.`}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleRequestRematch}
                disabled={mode === 'friend' && rematchRequestedByMe}
                className="pixel-btn py-2 px-2 bg-[#FF6B00] hover:bg-[#ff7f24] text-[#090D16] font-pixel text-[8px] disabled:opacity-50"
              >
                {rematchRequestedByPeer
                  ? 'ACCEPT'
                  : rematchRequestedByMe
                    ? 'WAITING'
                    : 'PLAY AGAIN'}
              </button>
              <button
                type="button"
                onClick={onExit}
                className="pixel-btn py-2 px-2 bg-[#162033] hover:bg-[#202E47] border border-white/15 text-slate-200 font-pixel text-[8px]"
              >
                ARCADE HUB
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
