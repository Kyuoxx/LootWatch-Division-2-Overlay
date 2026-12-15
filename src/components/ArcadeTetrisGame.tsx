import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bot, Play, RotateCcw, Send, Users, Wifi } from 'lucide-react';
import { supabase } from '../services/supabase';
import {
  playDefeatJingle,
  playSelectBlip,
  playTetrisEliminated,
  playTetrisGarbageAttack,
  playTetrisHardDrop,
  playTetrisLineClear,
  playTetrisMove,
  playTetrisRotate,
  playVictoryFanfare,
} from '../lib/arcadeAudio';
import { PixelDefeatSprite, PixelTrophySprite } from './ArcadePixelSprites';
import type { AgentProfile, ArcadeGameType, FriendRecord } from '../types/lootwatch';

const BOARD_COLS = 10;
const BOARD_ROWS = 20;

type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
type CellCode = PieceType | 'G' | null; // 'G' = garbage row

const PIECE_COLORS: Record<
  PieceType | 'G',
  { fill: string; highlight: string; border: string }
> = {
  I: { fill: '#06B6D4', highlight: '#67E8F9', border: '#0891B2' },
  O: { fill: '#FACC15', highlight: '#FEF08A', border: '#CA8A04' },
  T: { fill: '#A855F7', highlight: '#D8B4FE', border: '#7E22CE' },
  S: { fill: '#22C55E', highlight: '#86EFAC', border: '#15803D' },
  Z: { fill: '#EF4444', highlight: '#FCA5A5', border: '#B91C1C' },
  J: { fill: '#3B82F6', highlight: '#93C5FD', border: '#1D4ED8' },
  L: { fill: '#FF6B00', highlight: '#FDBA74', border: '#C2410C' },
  G: { fill: '#475569', highlight: '#64748B', border: '#334155' },
};

const CHAR_TO_CELL: Record<string, CellCode> = {
  '.': null,
  I: 'I',
  O: 'O',
  T: 'T',
  S: 'S',
  Z: 'Z',
  J: 'J',
  L: 'L',
  G: 'G',
};

const SHAPES: Record<PieceType, number[][][]> = {
  I: [
    [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 0, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 1, 0],
    ],
    [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
    ],
    [
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
    ],
  ],
  O: [
    [
      [1, 1],
      [1, 1],
    ],
    [
      [1, 1],
      [1, 1],
    ],
    [
      [1, 1],
      [1, 1],
    ],
    [
      [1, 1],
      [1, 1],
    ],
  ],
  T: [
    [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 1, 0],
      [0, 1, 1],
      [0, 1, 0],
    ],
    [
      [0, 0, 0],
      [1, 1, 1],
      [0, 1, 0],
    ],
    [
      [0, 1, 0],
      [1, 1, 0],
      [0, 1, 0],
    ],
  ],
  S: [
    [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    [
      [0, 1, 0],
      [0, 1, 1],
      [0, 0, 1],
    ],
    [
      [0, 0, 0],
      [0, 1, 1],
      [1, 1, 0],
    ],
    [
      [1, 0, 0],
      [1, 1, 0],
      [0, 1, 0],
    ],
  ],
  Z: [
    [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
    [
      [0, 0, 0],
      [1, 1, 0],
      [0, 1, 1],
    ],
    [
      [0, 1, 0],
      [1, 1, 0],
      [1, 0, 0],
    ],
  ],
  J: [
    [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 1, 1],
      [0, 1, 0],
      [0, 1, 0],
    ],
    [
      [0, 0, 0],
      [1, 1, 1],
      [0, 0, 1],
    ],
    [
      [0, 1, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
  ],
  L: [
    [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 1, 0],
      [0, 1, 0],
      [0, 1, 1],
    ],
    [
      [0, 0, 0],
      [1, 1, 1],
      [1, 0, 0],
    ],
    [
      [1, 1, 0],
      [0, 1, 0],
      [0, 1, 0],
    ],
  ],
};

interface ActivePiece {
  type: PieceType;
  rot: number;
  x: number;
  y: number;
}

interface ParticipantSlot {
  id: string;
  name: string;
  isAi: boolean;
  isHuman: boolean;
  alive: boolean;
  rank: number | null; // 1 = winner
  lines: number;
  garbageSent: number;
  boardEncoded: string;
  pendingGarbage: number;
}

interface BotState {
  id: string;
  name: string;
  board: CellCode[][];
  bag: PieceType[];
  lines: number;
  garbageSent: number;
  pendingGarbage: number;
  alive: boolean;
}

interface ArcadeTetrisGameProps {
  mode: 'ai' | 'friend';
  friend: FriendRecord | null;
  invitedFriends?: FriendRecord[];
  friends?: FriendRecord[];
  initialAiCount?: number;
  roomId: string | null;
  isHost: boolean;
  profile: AgentProfile;
  isLoggedIn: boolean;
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
  onExit: () => void;
}

function createEmptyGrid(): CellCode[][] {
  return Array.from({ length: BOARD_ROWS }, () =>
    Array<CellCode>(BOARD_COLS).fill(null)
  );
}

function encodeGrid(grid: CellCode[][]): string {
  let out = '';
  for (let r = 0; r < BOARD_ROWS; r += 1) {
    for (let c = 0; c < BOARD_COLS; c += 1) {
      out += grid[r][c] ?? '.';
    }
  }
  return out;
}

function decodeGrid(encoded: string): CellCode[][] {
  const grid = createEmptyGrid();
  for (let r = 0; r < BOARD_ROWS; r += 1) {
    for (let c = 0; c < BOARD_COLS; c += 1) {
      const ch = encoded[r * BOARD_COLS + c] ?? '.';
      grid[r][c] = CHAR_TO_CELL[ch] ?? null;
    }
  }
  return grid;
}

function createShuffledBag(): PieceType[] {
  const bag: PieceType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
  for (let i = bag.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = bag[i];
    bag[i] = bag[j];
    bag[j] = tmp;
  }
  return bag;
}

function spawnPiece(type: PieceType): ActivePiece {
  const x = type === 'O' ? 4 : 3;
  return { type, rot: 0, x, y: 0 };
}

function getMatrix(type: PieceType, rot: number): number[][] {
  return SHAPES[type][((rot % 4) + 4) % 4];
}

function collides(grid: CellCode[][], piece: ActivePiece): boolean {
  const mat = getMatrix(piece.type, piece.rot);
  for (let r = 0; r < mat.length; r += 1) {
    for (let c = 0; c < mat[r].length; c += 1) {
      if (!mat[r][c]) continue;
      const gx = piece.x + c;
      const gy = piece.y + r;
      if (gx < 0 || gx >= BOARD_COLS || gy >= BOARD_ROWS) return true;
      if (gy >= 0 && grid[gy][gx] !== null) return true;
    }
  }
  return false;
}

function lockPieceAndClear(
  grid: CellCode[][],
  piece: ActivePiece
): { nextGrid: CellCode[][]; cleared: number } {
  const next = grid.map((row) => [...row]);
  const mat = getMatrix(piece.type, piece.rot);
  for (let r = 0; r < mat.length; r += 1) {
    for (let c = 0; c < mat[r].length; c += 1) {
      if (!mat[r][c]) continue;
      const gx = piece.x + c;
      const gy = piece.y + r;
      if (gy >= 0 && gy < BOARD_ROWS && gx >= 0 && gx < BOARD_COLS) {
        next[gy][gx] = piece.type;
      }
    }
  }

  let cleared = 0;
  const kept: CellCode[][] = [];
  for (let r = 0; r < BOARD_ROWS; r += 1) {
    if (next[r].every((cell) => cell !== null)) {
      cleared += 1;
    } else {
      kept.push(next[r]);
    }
  }
  while (kept.length < BOARD_ROWS) {
    kept.unshift(Array<CellCode>(BOARD_COLS).fill(null));
  }
  return { nextGrid: kept, cleared };
}

function applyGarbageRows(
  grid: CellCode[][],
  count: number
): { nextGrid: CellCode[][]; toppedOut: boolean } {
  if (count <= 0) return { nextGrid: grid, toppedOut: false };
  const rowsToAdd = Math.min(10, count);
  let toppedOut = false;
  for (let r = 0; r < rowsToAdd; r += 1) {
    if (grid[r].some((cell) => cell !== null)) {
      toppedOut = true;
      break;
    }
  }
  const holeCol = Math.floor(Math.random() * BOARD_COLS);
  const shifted = grid.slice(rowsToAdd);
  for (let i = 0; i < rowsToAdd; i += 1) {
    const hole = Math.random() < 0.72 ? holeCol : Math.floor(Math.random() * BOARD_COLS);
    const garbageRow = Array<CellCode>(BOARD_COLS).fill('G');
    garbageRow[hole] = null;
    shifted.push(garbageRow);
  }
  return { nextGrid: shifted, toppedOut };
}

function garbageFromLines(cleared: number): number {
  if (cleared === 2) return 1;
  if (cleared === 3) return 2;
  if (cleared >= 4) return 4;
  return 0;
}

function evaluateBotPlacement(grid: CellCode[][], cleared: number): number {
  const heights = new Array<number>(BOARD_COLS).fill(0);
  let holes = 0;
  for (let c = 0; c < BOARD_COLS; c += 1) {
    let seenBlock = false;
    for (let r = 0; r < BOARD_ROWS; r += 1) {
      if (grid[r][c] !== null) {
        if (!seenBlock) {
          heights[c] = BOARD_ROWS - r;
          seenBlock = true;
        }
      } else if (seenBlock) {
        holes += 1;
      }
    }
  }
  const aggHeight = heights.reduce((a, b) => a + b, 0);
  let bumpiness = 0;
  for (let c = 0; c < BOARD_COLS - 1; c += 1) {
    bumpiness += Math.abs(heights[c] - heights[c + 1]);
  }
  return cleared * 125 - holes * 36 - aggHeight * 4.4 - bumpiness * 5.2;
}

function pickBestBotMove(grid: CellCode[][], type: PieceType): ActivePiece | null {
  let bestScore = -Infinity;
  let bestPiece: ActivePiece | null = null;
  for (let rot = 0; rot < 4; rot += 1) {
    for (let x = -2; x < BOARD_COLS; x += 1) {
      const candidate: ActivePiece = { type, rot, x, y: 0 };
      if (collides(grid, candidate)) continue;
      while (!collides(grid, { ...candidate, y: candidate.y + 1 })) {
        candidate.y += 1;
      }
      const { nextGrid, cleared } = lockPieceAndClear(grid, candidate);
      const score = evaluateBotPlacement(nextGrid, cleared);
      if (score > bestScore) {
        bestScore = score;
        bestPiece = candidate;
      }
    }
  }
  return bestPiece;
}

const EMPTY_ENCODED = '.'.repeat(BOARD_COLS * BOARD_ROWS);
const AI_BOT_NAMES = ['ISAC-ALPHA', 'ISAC-BRAVO', 'ISAC-CHARLIE'];

export function ArcadeTetrisGame({
  mode,
  friend,
  invitedFriends = [],
  friends = [],
  initialAiCount = 3,
  roomId,
  isHost,
  profile,
  isLoggedIn,
  onInviteFriendToRoom,
  onMatchComplete,
  onExit,
}: ArcadeTetrisGameProps) {
  const myUserId = profile.id || 'local-agent';
  const myName = profile.display_name || profile.username || 'You';

  const [aiBotCount, setAiBotCount] = useState<number>(
    initialAiCount === 1 ? 1 : 3
  );
  const [fillEmptyWithBots, setFillEmptyWithBots] = useState(false);
  const [phase, setPhase] = useState<'LOBBY' | 'PLAYING' | 'FINISHED'>(() =>
    mode === 'friend' ? 'LOBBY' : 'PLAYING'
  );

  // Lobby & Live Opponents
  const [lobbyHumans, setLobbyHumans] = useState<
    Array<{ userId: string; name: string }>
  >(() => [{ userId: myUserId, name: myName }]);
  const [invitedIds, setInvitedIds] = useState<string[]>(() =>
    invitedFriends.map((f) => f.friend_user_id)
  );
  const [inviteStatusText, setInviteStatusText] = useState<string | null>(null);

  // Own Board State
  const [grid, setGrid] = useState<CellCode[][]>(() => createEmptyGrid());
  const bagRef = useRef<PieceType[]>(createShuffledBag());
  const [activePiece, setActivePiece] = useState<ActivePiece>(() => {
    const first = bagRef.current.shift() ?? 'T';
    return spawnPiece(first);
  });
  const [nextQueue, setNextQueue] = useState<PieceType[]>(() => {
    if (bagRef.current.length < 4) {
      bagRef.current.push(...createShuffledBag());
    }
    return bagRef.current.slice(0, 3);
  });
  const [holdPiece, setHoldPiece] = useState<PieceType | null>(null);
  const [holdUsed, setHoldUsed] = useState(false);
  const [myLines, setMyLines] = useState(0);
  const [myGarbageSent, setMyGarbageSent] = useState(0);
  const [pendingGarbage, setPendingGarbage] = useState(0);
  const [myAlive, setMyAlive] = useState(true);
  const [myRank, setMyRank] = useState<number | null>(null);
  const [attackBanner, setAttackBanner] = useState<string | null>(null);

  // Opponents map (bots + real friends)
  const [opponents, setOpponents] = useState<ParticipantSlot[]>([]);

  // Refs to prevent stale closures in intervals & realtime listeners
  const gridRef = useRef(grid);
  gridRef.current = grid;
  const activePieceRef = useRef(activePiece);
  activePieceRef.current = activePiece;
  const pendingGarbageRef = useRef(pendingGarbage);
  pendingGarbageRef.current = pendingGarbage;
  const myAliveRef = useRef(myAlive);
  myAliveRef.current = myAlive;
  const myLinesRef = useRef(myLines);
  myLinesRef.current = myLines;
  const myGarbageSentRef = useRef(myGarbageSent);
  myGarbageSentRef.current = myGarbageSent;
  const opponentsRef = useRef(opponents);
  opponentsRef.current = opponents;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const botsRef = useRef<BotState[]>([]);
  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>['channel']> | null>(
    null
  );
  const recordedMatchRef = useRef(false);
  const lastBroadcastAtRef = useRef(0);

  const drawNextPieceFromBag = useCallback((): {
    type: PieceType;
    preview: PieceType[];
  } => {
    if (bagRef.current.length < 5) {
      bagRef.current.push(...createShuffledBag());
    }
    const next = bagRef.current.shift()!;
    return { type: next, preview: bagRef.current.slice(0, 3) };
  }, []);

  const flashAttack = useCallback((msg: string) => {
    setAttackBanner(msg);
    window.setTimeout(() => {
      setAttackBanner((cur) => (cur === msg ? null : cur));
    }, 1600);
  }, []);

  const buildInitialOpponents = useCallback(
    (
      humanPeers: Array<{ userId: string; name: string }>,
      numBots: number
    ): { slots: ParticipantSlot[]; botStates: BotState[] } => {
      const slots: ParticipantSlot[] = [];
      const botStates: BotState[] = [];

      for (const h of humanPeers) {
        if (h.userId === myUserId) continue;
        slots.push({
          id: h.userId,
          name: h.name,
          isAi: false,
          isHuman: true,
          alive: true,
          rank: null,
          lines: 0,
          garbageSent: 0,
          boardEncoded: EMPTY_ENCODED,
          pendingGarbage: 0,
        });
      }

      const maxOpps = 3;
      const botsToAdd = Math.max(0, Math.min(maxOpps - slots.length, numBots));
      for (let i = 0; i < botsToAdd; i += 1) {
        const botId = `bot-${i + 1}`;
        const botName = AI_BOT_NAMES[i] ?? `ISAC-${i + 1}`;
        slots.push({
          id: botId,
          name: botName,
          isAi: true,
          isHuman: false,
          alive: true,
          rank: null,
          lines: 0,
          garbageSent: 0,
          boardEncoded: EMPTY_ENCODED,
          pendingGarbage: 0,
        });
        botStates.push({
          id: botId,
          name: botName,
          board: createEmptyGrid(),
          bag: createShuffledBag(),
          lines: 0,
          garbageSent: 0,
          pendingGarbage: 0,
          alive: true,
        });
      }
      return { slots, botStates };
    },
    [myUserId]
  );

  const resetLocalMatch = useCallback(
    (humanPeers: Array<{ userId: string; name: string }>, numBots: number) => {
      const freshBag = createShuffledBag();
      const first = freshBag.shift()!;
      freshBag.push(...createShuffledBag());
      bagRef.current = freshBag;

      const empty = createEmptyGrid();
      gridRef.current = empty;
      const firstPiece = spawnPiece(first);
      activePieceRef.current = firstPiece;
      pendingGarbageRef.current = 0;
      myAliveRef.current = true;
      myLinesRef.current = 0;
      myGarbageSentRef.current = 0;
      recordedMatchRef.current = false;

      const { slots, botStates } = buildInitialOpponents(humanPeers, numBots);
      botsRef.current = botStates;
      opponentsRef.current = slots;

      setGrid(empty);
      setActivePiece(firstPiece);
      setNextQueue(freshBag.slice(0, 3));
      setHoldPiece(null);
      setHoldUsed(false);
      setMyLines(0);
      setMyGarbageSent(0);
      setPendingGarbage(0);
      setMyAlive(true);
      setMyRank(null);
      setOpponents(slots);
      setPhase('PLAYING');
    },
    [buildInitialOpponents]
  );

  // Initialize VS AI opponents on mount or bot count change in AI mode
  useEffect(() => {
    if (mode !== 'ai') return;
    resetLocalMatch([], aiBotCount);
  }, [aiBotCount, mode, resetLocalMatch]);

  // Helper to evaluate if match is over (<= 1 living player among total >= 2)
  const checkVictoryOrElimination = useCallback(
    (nextOpps: ParticipantSlot[], selfAlive: boolean) => {
      const totalPlayers = 1 + nextOpps.length;
      if (totalPlayers < 2) return;
      const aliveOpps = nextOpps.filter((o) => o.alive);
      const aliveTotal = (selfAlive ? 1 : 0) + aliveOpps.length;

      if (selfAlive && aliveOpps.length === 0 && phaseRef.current === 'PLAYING') {
        setMyRank(1);
        setPhase('FINISHED');
        playVictoryFanfare();
      } else if (!selfAlive && aliveTotal <= 1 && phaseRef.current === 'PLAYING') {
        setPhase('FINISHED');
        playDefeatJingle();
      }
    },
    []
  );

  // Broadcast throttled state snapshot
  const broadcastMyState = useCallback(
    (force = false, gridOverride?: CellCode[][], aliveOverride?: boolean, linesOverride?: number) => {
      if (mode !== 'friend' || !channelRef.current) return;
      const now = Date.now();
      if (!force && now - lastBroadcastAtRef.current < 105) return;
      lastBroadcastAtRef.current = now;
      void channelRef.current.send({
        type: 'broadcast',
        event: 'tetris_state',
        payload: {
          senderId: myUserId,
          grid: encodeGrid(gridOverride ?? gridRef.current),
          lines: linesOverride ?? myLinesRef.current,
          garbageSent: myGarbageSentRef.current,
          alive: aliveOverride ?? myAliveRef.current,
        },
      });
    },
    [mode, myUserId]
  );

  // Supabase Realtime Room Subscription (Lobby Presence + Live 2-4P Sync)
  useEffect(() => {
    if (mode !== 'friend' || !roomId || !supabase) return;
    const client = supabase;

    const channel = client
      .channel(`arcade-room:${roomId}`, {
        config: { broadcast: { self: false }, presence: { key: myUserId } },
      })
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState() as Record<
          string,
          Array<{ userId?: string; name?: string; joinedAt?: number }>
        >;
        const present: Array<{ userId: string; name: string }> = [];
        const seen = new Set<string>();
        for (const entries of Object.values(state)) {
          for (const entry of entries) {
            const uid = entry.userId;
            if (!uid || seen.has(uid)) continue;
            seen.add(uid);
            present.push({
              userId: uid,
              name: entry.name || 'Agent',
            });
          }
        }
        if (!seen.has(myUserId)) {
          present.unshift({ userId: myUserId, name: myName });
        }
        setLobbyHumans(present.slice(0, 4));
      })
      .on('broadcast', { event: 'tetris_start' }, ({ payload }) => {
        const p = payload as {
          senderId: string;
          players: Array<{ id: string; name: string; isAi: boolean }>;
        };
        if (!p || p.senderId === myUserId) return;
        playSelectBlip(900);
        const humans = p.players
          .filter((pl) => !pl.isAi)
          .map((pl) => ({ userId: pl.id, name: pl.name }));
        const botsCount = p.players.filter((pl) => pl.isAi).length;
        resetLocalMatch(humans, botsCount);
      })
      .on('broadcast', { event: 'tetris_state' }, ({ payload }) => {
        const p = payload as {
          senderId: string;
          grid: string;
          lines: number;
          garbageSent: number;
          alive: boolean;
        };
        if (!p || p.senderId === myUserId) return;
        setOpponents((prev) => {
          const updated = prev.map((opp) =>
            opp.id === p.senderId
              ? {
                  ...opp,
                  boardEncoded: p.grid,
                  lines: p.lines,
                  garbageSent: p.garbageSent,
                  alive: p.alive,
                }
              : opp
          );
          opponentsRef.current = updated;
          checkVictoryOrElimination(updated, myAliveRef.current);
          return updated;
        });
      })
      .on('broadcast', { event: 'tetris_garbage' }, ({ payload }) => {
        const p = payload as {
          senderId: string;
          senderName: string;
          targetId: string;
          amount: number;
        };
        if (!p || p.senderId === myUserId || p.amount <= 0) return;
        if (p.targetId === myUserId && myAliveRef.current) {
          playTetrisGarbageAttack();
          flashAttack(`+${p.amount} GARBAGE FROM ${p.senderName}!`);
          setPendingGarbage((g) => {
            const next = Math.min(12, g + p.amount);
            pendingGarbageRef.current = next;
            return next;
          });
        }
      })
      .on('broadcast', { event: 'tetris_eliminated' }, ({ payload }) => {
        const p = payload as { senderId: string; rank: number };
        if (!p || p.senderId === myUserId) return;
        setOpponents((prev) => {
          const updated = prev.map((opp) =>
            opp.id === p.senderId ? { ...opp, alive: false, rank: p.rank } : opp
          );
          opponentsRef.current = updated;
          checkVictoryOrElimination(updated, myAliveRef.current);
          return updated;
        });
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          void channel.track({
            userId: myUserId,
            name: myName,
            joinedAt: Date.now(),
          });
        }
      });

    channelRef.current = channel;
    return () => {
      channelRef.current = null;
      void client.removeChannel(channel);
    };
  }, [
    checkVictoryOrElimination,
    flashAttack,
    mode,
    myName,
    myUserId,
    resetLocalMatch,
    roomId,
  ]);

  // Record finished friend match result once
  useEffect(() => {
    if (phase !== 'FINISHED' || mode !== 'friend' || recordedMatchRef.current) return;
    const humanOpps = opponents.filter((o) => o.isHuman);
    if (humanOpps.length === 0) return;
    recordedMatchRef.current = true;

    const didWin = myRank === 1;
    if (didWin) {
      // Winner records victory against each human opponent (or primary opponent)
      const target = humanOpps[0];
      void onMatchComplete({
        friendId: target.id,
        gameType: 'tetris',
        didWin: true,
        updateBothViaRpc: true,
      });
    } else if (!isLoggedIn || !supabase) {
      const target = humanOpps.find((o) => o.rank === 1 || o.alive) ?? humanOpps[0];
      void onMatchComplete({
        friendId: target.id,
        gameType: 'tetris',
        didWin: false,
        updateBothViaRpc: false,
      });
    }
  }, [isLoggedIn, mode, myRank, onMatchComplete, opponents, phase]);

  // Send garbage attack to a living opponent (bot or remote human)
  const dispatchGarbageAttack = useCallback(
    (amount: number, linesCleared: number) => {
      if (amount <= 0) return;
      const livingOpps = opponentsRef.current.filter((o) => o.alive);
      if (livingOpps.length === 0) return;
      const target = livingOpps[Math.floor(Math.random() * livingOpps.length)];

      playTetrisGarbageAttack();
      flashAttack(
        `${linesCleared >= 4 ? 'TETRIS! ' : ''}SENT +${amount} TO ${target.name}`
      );
      setMyGarbageSent((prev) => {
        const next = prev + amount;
        myGarbageSentRef.current = next;
        return next;
      });

      if (target.isAi) {
        const bot = botsRef.current.find((b) => b.id === target.id && b.alive);
        if (bot) {
          bot.pendingGarbage = Math.min(12, bot.pendingGarbage + amount);
        }
      } else if (mode === 'friend' && channelRef.current) {
        void channelRef.current.send({
          type: 'broadcast',
          event: 'tetris_garbage',
          payload: {
            senderId: myUserId,
            senderName: myName,
            targetId: target.id,
            amount,
          },
        });
      }
    },
    [flashAttack, mode, myName, myUserId]
  );

  // Eliminate self cleanly and compute placement rank
  const handleSelfEliminated = useCallback(() => {
    if (!myAliveRef.current) return;
    myAliveRef.current = false;
    setMyAlive(false);
    playTetrisEliminated();

    const livingOppsCount = opponentsRef.current.filter((o) => o.alive).length;
    const rank = livingOppsCount + 1;
    setMyRank(rank);
    setPhase('FINISHED');

    if (mode === 'friend' && channelRef.current) {
      broadcastMyState(true, gridRef.current, false, myLinesRef.current);
      void channelRef.current.send({
        type: 'broadcast',
        event: 'tetris_eliminated',
        payload: { senderId: myUserId, rank },
      });
    }
  }, [broadcastMyState, mode, myUserId]);

  // Lock current piece, clear lines, apply/cancel garbage, and spawn next piece
  const commitPieceLock = useCallback(
    (pieceToLock: ActivePiece) => {
      const { nextGrid, cleared } = lockPieceAndClear(gridRef.current, pieceToLock);
      let finalGrid = nextGrid;

      const updatedLines = myLinesRef.current + cleared;
      myLinesRef.current = updatedLines;
      setMyLines(updatedLines);

      let attackAmount = garbageFromLines(cleared);
      if (cleared > 0) {
        playTetrisLineClear(cleared);
      }

      // Cancel incoming pending garbage before attacking or taking damage
      if (pendingGarbageRef.current > 0) {
        if (attackAmount > 0) {
          const canceled = Math.min(pendingGarbageRef.current, attackAmount);
          pendingGarbageRef.current -= canceled;
          attackAmount -= canceled;
          setPendingGarbage(pendingGarbageRef.current);
        }
      }

      if (attackAmount > 0) {
        dispatchGarbageAttack(attackAmount, cleared);
      }

      // Apply remaining incoming garbage lines if no lines were cleared this turn
      let toppedFromGarbage = false;
      if (cleared === 0 && pendingGarbageRef.current > 0) {
        const applied = applyGarbageRows(finalGrid, pendingGarbageRef.current);
        finalGrid = applied.nextGrid;
        toppedFromGarbage = applied.toppedOut;
        pendingGarbageRef.current = 0;
        setPendingGarbage(0);
      }

      gridRef.current = finalGrid;
      setGrid(finalGrid);

      const { type: nextType, preview } = drawNextPieceFromBag();
      const nextSpawn = spawnPiece(nextType);
      const toppedOnSpawn = collides(finalGrid, nextSpawn);

      if (toppedFromGarbage || toppedOnSpawn) {
        broadcastMyState(true, finalGrid, false, updatedLines);
        handleSelfEliminated();
        return;
      }

      activePieceRef.current = nextSpawn;
      setActivePiece(nextSpawn);
      setNextQueue(preview);
      setHoldUsed(false);
      broadcastMyState(true, finalGrid, true, updatedLines);
    },
    [
      broadcastMyState,
      dispatchGarbageAttack,
      drawNextPieceFromBag,
      handleSelfEliminated,
    ]
  );

  // Player Movement Actions
  const moveHorizontal = useCallback((dx: number) => {
    if (phaseRef.current !== 'PLAYING' || !myAliveRef.current) return;
    const candidate = { ...activePieceRef.current, x: activePieceRef.current.x + dx };
    if (!collides(gridRef.current, candidate)) {
      activePieceRef.current = candidate;
      setActivePiece(candidate);
      playTetrisMove();
    }
  }, []);

  const rotatePiece = useCallback((dir: 1 | -1) => {
    if (phaseRef.current !== 'PLAYING' || !myAliveRef.current) return;
    const cur = activePieceRef.current;
    const nextRot = (cur.rot + dir + 4) % 4;
    const kicks = [0, -1, 1, -2, 2];
    for (const kickX of kicks) {
      const candidate: ActivePiece = {
        ...cur,
        rot: nextRot,
        x: cur.x + kickX,
      };
      if (!collides(gridRef.current, candidate)) {
        activePieceRef.current = candidate;
        setActivePiece(candidate);
        playTetrisRotate();
        return;
      }
    }
  }, []);

  const stepDown = useCallback(() => {
    if (phaseRef.current !== 'PLAYING' || !myAliveRef.current) return;
    const candidate = { ...activePieceRef.current, y: activePieceRef.current.y + 1 };
    if (!collides(gridRef.current, candidate)) {
      activePieceRef.current = candidate;
      setActivePiece(candidate);
    } else {
      commitPieceLock(activePieceRef.current);
    }
  }, [commitPieceLock]);

  const hardDrop = useCallback(() => {
    if (phaseRef.current !== 'PLAYING' || !myAliveRef.current) return;
    const dropped = { ...activePieceRef.current };
    while (!collides(gridRef.current, { ...dropped, y: dropped.y + 1 })) {
      dropped.y += 1;
    }
    playTetrisHardDrop();
    commitPieceLock(dropped);
  }, [commitPieceLock]);

  const triggerHold = useCallback(() => {
    if (phaseRef.current !== 'PLAYING' || !myAliveRef.current || holdUsed) return;
    playTetrisRotate();
    const currentType = activePieceRef.current.type;
    if (holdPiece) {
      const swapped = spawnPiece(holdPiece);
      setHoldPiece(currentType);
      activePieceRef.current = swapped;
      setActivePiece(swapped);
    } else {
      setHoldPiece(currentType);
      const { type, preview } = drawNextPieceFromBag();
      const next = spawnPiece(type);
      activePieceRef.current = next;
      setActivePiece(next);
      setNextQueue(preview);
    }
    setHoldUsed(true);
  }, [drawNextPieceFromBag, holdPiece, holdUsed]);

  // Gravity loop (cleans up automatically when not PLAYING or unmounted)
  const dropIntervalMs = Math.max(150, 690 - Math.floor(myLines / 6) * 48);
  useEffect(() => {
    if (phase !== 'PLAYING' || !myAlive) return;
    const timer = window.setInterval(() => {
      stepDown();
    }, dropIntervalMs);
    return () => window.clearInterval(timer);
  }, [dropIntervalMs, myAlive, phase, stepDown]);

  // Keyboard controls
  useEffect(() => {
    if (phase !== 'PLAYING' || !myAlive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          e.preventDefault();
          moveHorizontal(-1);
          break;
        case 'ArrowRight':
        case 'KeyD':
          e.preventDefault();
          moveHorizontal(1);
          break;
        case 'ArrowDown':
        case 'KeyS':
          e.preventDefault();
          stepDown();
          break;
        case 'ArrowUp':
        case 'KeyX':
        case 'KeyW':
          e.preventDefault();
          rotatePiece(1);
          break;
        case 'KeyZ':
          e.preventDefault();
          rotatePiece(-1);
          break;
        case 'Space':
          e.preventDefault();
          hardDrop();
          break;
        case 'KeyC':
        case 'ShiftLeft':
        case 'ShiftRight':
          e.preventDefault();
          triggerHold();
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hardDrop, moveHorizontal, myAlive, phase, rotatePiece, stepDown, triggerHold]);

  // ISAC Bots Simulation Ticker (runs only while PLAYING and bots exist)
  useEffect(() => {
    if (phase !== 'PLAYING' || botsRef.current.length === 0) return;

    const timer = window.setInterval(() => {
      if (phaseRef.current !== 'PLAYING') return;
      let anyChanged = false;
      const livingAllOpps = opponentsRef.current.filter((o) => o.alive);

      for (const bot of botsRef.current) {
        if (!bot.alive) continue;
        anyChanged = true;

        if (bot.bag.length < 3) {
          bot.bag.push(...createShuffledBag());
        }
        const pieceType = bot.bag.shift()!;
        const bestMove = pickBestBotMove(bot.board, pieceType);

        if (!bestMove) {
          bot.alive = false;
          continue;
        }

        const { nextGrid, cleared } = lockPieceAndClear(bot.board, bestMove);
        let updatedGrid = nextGrid;
        bot.lines += cleared;

        let attack = garbageFromLines(cleared);
        if (bot.pendingGarbage > 0 && attack > 0) {
          const canceled = Math.min(bot.pendingGarbage, attack);
          bot.pendingGarbage -= canceled;
          attack -= canceled;
        }

        if (attack > 0) {
          bot.garbageSent += attack;
          // Pick a living target (player or another bot/friend)
          const targets: Array<{ id: string; isHumanSelf: boolean; isBot: boolean; name: string }> =
            [];
          if (myAliveRef.current) {
            targets.push({ id: myUserId, isHumanSelf: true, isBot: false, name: myName });
          }
          for (const o of livingAllOpps) {
            if (o.id !== bot.id && o.alive) {
              targets.push({ id: o.id, isHumanSelf: false, isBot: o.isAi, name: o.name });
            }
          }
          if (targets.length > 0) {
            const chosen = targets[Math.floor(Math.random() * targets.length)];
            if (chosen.isHumanSelf) {
              playTetrisGarbageAttack();
              flashAttack(`+${attack} GARBAGE FROM ${bot.name ?? bot.id.toUpperCase()}!`);
              setPendingGarbage((g) => {
                const nxt = Math.min(12, g + attack);
                pendingGarbageRef.current = nxt;
                return nxt;
              });
            } else if (chosen.isBot) {
              const targetBot = botsRef.current.find((b) => b.id === chosen.id && b.alive);
              if (targetBot) {
                targetBot.pendingGarbage = Math.min(12, targetBot.pendingGarbage + attack);
              }
            }
          }
        }

        if (cleared === 0 && bot.pendingGarbage > 0) {
          const applied = applyGarbageRows(updatedGrid, bot.pendingGarbage);
          updatedGrid = applied.nextGrid;
          bot.pendingGarbage = 0;
          if (applied.toppedOut) {
            bot.alive = false;
          }
        }

        bot.board = updatedGrid;
      }

      if (anyChanged) {
        const nextOpps = opponentsRef.current.map((opp) => {
          if (!opp.isAi) return opp;
          const b = botsRef.current.find((bt) => bt.id === opp.id);
          if (!b) return opp;
          return {
            ...opp,
            alive: b.alive,
            lines: b.lines,
            garbageSent: b.garbageSent,
            boardEncoded: encodeGrid(b.board),
            rank: !b.alive && opp.rank === null ? opponentsRef.current.filter((o) => o.alive).length + (myAliveRef.current ? 1 : 0) : opp.rank,
          };
        });
        opponentsRef.current = nextOpps;
        setOpponents(nextOpps);
        checkVictoryOrElimination(nextOpps, myAliveRef.current);
      }
    }, 820);

    return () => window.clearInterval(timer);
  }, [checkVictoryOrElimination, flashAttack, myName, myUserId, phase]);

  // Ghost piece drop Y coordinate
  const ghostY = useMemo(() => {
    let y = activePiece.y;
    while (!collides(grid, { ...activePiece, y: y + 1 })) {
      y += 1;
    }
    return y;
  }, [activePiece, grid]);

  // Composite board (committed blocks + ghost + active falling piece)
  const displayGrid = useMemo(() => {
    const activeSet = new Set<string>();
    const ghostSet = new Set<string>();
    const mat = getMatrix(activePiece.type, activePiece.rot);

    for (let r = 0; r < mat.length; r += 1) {
      for (let c = 0; c < mat[r].length; c += 1) {
        if (!mat[r][c]) continue;
        const gx = activePiece.x + c;
        const ay = activePiece.y + r;
        const gy = ghostY + r;
        if (ay >= 0 && ay < BOARD_ROWS && gx >= 0 && gx < BOARD_COLS) {
          activeSet.add(`${ay}:${gx}`);
        }
        if (gy >= 0 && gy < BOARD_ROWS && gx >= 0 && gx < BOARD_COLS) {
          ghostSet.add(`${gy}:${gx}`);
        }
      }
    }

    return { activeSet, ghostSet };
  }, [activePiece, ghostY]);

  const handleHostStartLobby = () => {
    const botFillCount = fillEmptyWithBots
      ? Math.max(0, 4 - lobbyHumans.length)
      : 0;
    const totalPlayers = lobbyHumans.length + botFillCount;
    if (totalPlayers < 2) return;

    playSelectBlip(920);
    const playersPayload = [
      ...lobbyHumans.map((h) => ({ id: h.userId, name: h.name, isAi: false })),
      ...Array.from({ length: botFillCount }).map((_, idx) => ({
        id: `bot-${idx + 1}`,
        name: AI_BOT_NAMES[idx] ?? `ISAC-${idx + 1}`,
        isAi: true,
      })),
    ];

    void channelRef.current?.send({
      type: 'broadcast',
      event: 'tetris_start',
      payload: { senderId: myUserId, players: playersPayload },
    });

    resetLocalMatch(lobbyHumans, botFillCount);
  };

  const handleInviteExtraFriend = async (f: FriendRecord) => {
    if (!roomId || !onInviteFriendToRoom) return;
    playSelectBlip(840);
    setInvitedIds((prev) => Array.from(new Set([...prev, f.friend_user_id])));
    const res = await onInviteFriendToRoom(f, roomId, 'tetris');
    setInviteStatusText(
      res.ok
        ? `Invite sent to ${f.display_name}!`
        : `Lobby invite created for ${f.display_name}.`
    );
  };

  const uninvitedFriends = useMemo(
    () =>
      friends.filter(
        (f) =>
          f.status === 'accepted' &&
          !lobbyHumans.some((h) => h.userId === f.friend_user_id)
      ),
    [friends, lobbyHumans]
  );

  // LOBBY VIEW (for 2-4 Player Multiplayer)
  if (phase === 'LOBBY') {
    const botFillCount = fillEmptyWithBots ? Math.max(0, 4 - lobbyHumans.length) : 0;
    const canStart = isHost && lobbyHumans.length + botFillCount >= 2;

    return (
      <div className="space-y-3 select-none">
        <div className="p-3 bg-[#090F1B] border-2 border-[#FF6B00]/60 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-pixel text-[9.5px] text-[#FF8C3A]">
                TETRIS VS SQUAD LOBBY (2–4 PLAYERS)
              </div>
              <div className="text-[10.5px] text-slate-400 mt-0.5">
                Room <span className="font-mono text-cyan-300">{roomId?.slice(-8)}</span> ·{' '}
                {lobbyHumans.length}/4 Agents Connected
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[9.5px] font-mono text-emerald-400">
              <Wifi className="w-3 h-3" />
              <span>LIVE</span>
            </span>
          </div>

          {/* 4 Player Slots */}
          <div className="grid grid-cols-2 gap-2">
            {Array.from({ length: 4 }).map((_, slotIdx) => {
              const human = lobbyHumans[slotIdx];
              const isBotFilled =
                !human && fillEmptyWithBots && slotIdx < 4;
              return (
                <div
                  key={`slot-${slotIdx}`}
                  className={`px-2.5 py-2 border flex items-center justify-between gap-2 ${
                    human
                      ? 'bg-[#101B2E] border-emerald-400/50'
                      : isBotFilled
                        ? 'bg-[#121826] border-cyan-400/40'
                        : 'bg-[#070B13] border-white/10'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-pixel text-[7.5px] text-slate-400">
                      SLOT {slotIdx + 1}
                    </div>
                    <div className="text-[11px] font-semibold text-white truncate mt-0.5">
                      {human
                        ? human.name
                        : isBotFilled
                          ? AI_BOT_NAMES[slotIdx - lobbyHumans.length] ?? 'ISAC BOT'
                          : 'Open Slot'}
                    </div>
                  </div>
                  <span
                    className={`font-pixel text-[7px] px-1.5 py-0.5 shrink-0 ${
                      human
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                        : isBotFilled
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                          : 'text-slate-500'
                    }`}
                  >
                    {human
                      ? human.userId === myUserId
                        ? 'YOU'
                        : 'READY'
                      : isBotFilled
                        ? 'BOT'
                        : 'WAIT'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Host Controls: Fill Empty Slots + Invite More Friends */}
          {isHost && (
            <div className="pt-2 border-t border-white/10 space-y-2">
              <label className="flex items-center justify-between gap-2 text-[11px] text-slate-300 cursor-pointer">
                <span className="flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Fill open slots with ISAC Bots</span>
                </span>
                <input
                  type="checkbox"
                  checked={fillEmptyWithBots}
                  onChange={(e) => setFillEmptyWithBots(e.target.checked)}
                  className="accent-[#FF6B00] w-3.5 h-3.5"
                />
              </label>

              {uninvitedFriends.length > 0 && lobbyHumans.length < 4 && onInviteFriendToRoom && (
                <div className="space-y-1">
                  <div className="text-[10px] font-semibold text-slate-300 flex items-center gap-1">
                    <Users className="w-3 h-3 text-[#FF8C3A]" />
                    <span>Invite More Friends (up to 4P)</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-[82px] overflow-y-auto hud-scroll">
                    {uninvitedFriends.map((f) => {
                      const alreadySent = invitedIds.includes(f.friend_user_id);
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => void handleInviteExtraFriend(f)}
                          className={`px-2 py-1 border text-[10px] flex items-center gap-1 transition-colors ${
                            alreadySent
                              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                              : 'bg-[#121B2E] hover:bg-[#1B2A47] border-white/15 text-slate-100'
                          }`}
                        >
                          <Send className="w-2.5 h-2.5" />
                          <span>{f.display_name}</span>
                          {alreadySent && <span className="text-[9px]">(Sent)</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {inviteStatusText && (
                <div className="text-[10px] font-mono text-amber-300">
                  {inviteStatusText}
                </div>
              )}
            </div>
          )}

          {!isHost && (
            <div className="text-[10.5px] text-cyan-300 font-mono py-1 text-center">
              Connected to lobby! Waiting for host to start Tetris VS...
            </div>
          )}

          <div className="flex items-center gap-2 pt-1">
            {isHost && (
              <button
                type="button"
                disabled={!canStart}
                onClick={handleHostStartLobby}
                className="pixel-btn flex-1 py-2 px-3 bg-[#FF6B00] hover:bg-[#ff7f24] text-[#090D16] font-pixel text-[8.5px] flex items-center justify-center gap-1.5 disabled:opacity-45"
              >
                <Play className="w-3.5 h-3.5" />
                <span>START MATCH ({lobbyHumans.length + botFillCount}P)</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="pixel-btn py-2 px-3 bg-[#151D2E] hover:bg-[#1E2A42] border border-white/15 text-slate-200 font-pixel text-[8px]"
            >
              EXIT
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative space-y-2 select-none">
      {/* Top Status & AI Mode Switcher */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#090F1A] border border-white/10">
        <div className="flex items-center gap-3 min-w-0 font-mono text-[10.5px]">
          <span className="text-slate-300">
            LINES <strong className="text-white tabular-nums">{myLines}</strong>
          </span>
          <span className="text-slate-300">
            SENT <strong className="text-[#FF8C3A] tabular-nums">{myGarbageSent}</strong>
          </span>
          {pendingGarbage > 0 && (
            <span className="text-red-400 font-bold animate-pulse tabular-nums">
              +{pendingGarbage} INCOMING
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {mode === 'ai' && (
            <>
              <button
                type="button"
                onClick={() => {
                  playSelectBlip(680);
                  setAiBotCount(1);
                }}
                className={`px-2 py-0.5 border font-pixel text-[7px] ${
                  aiBotCount === 1
                    ? 'bg-[#FF6B00] text-[#090D16] border-amber-300'
                    : 'bg-[#12192A] text-slate-300 border-white/15'
                }`}
              >
                1V1
              </button>
              <button
                type="button"
                onClick={() => {
                  playSelectBlip(680);
                  setAiBotCount(3);
                }}
                className={`px-2 py-0.5 border font-pixel text-[7px] ${
                  aiBotCount === 3
                    ? 'bg-[#FF6B00] text-[#090D16] border-amber-300'
                    : 'bg-[#12192A] text-slate-300 border-white/15'
                }`}
              >
                4P FFA
              </button>
            </>
          )}
          {mode === 'friend' && (
            <span className="inline-flex items-center gap-1 text-[9.5px] font-mono text-emerald-400">
              <Wifi className="w-3 h-3" />
              <span>{1 + opponents.length}P LIVE</span>
            </span>
          )}
        </div>
      </div>

      {/* Main Arena: Hold/Next + 10x20 Board + Live Opponent Mini-Boards */}
      <div className="flex flex-wrap sm:flex-nowrap items-start justify-center gap-2.5">
        {/* Left Column: Hold + Main 10x20 Grid + Garbage Bar + Next */}
        <div className="flex items-start gap-2 shrink-0">
          {/* Hold & Incoming Garbage Meter */}
          <div className="flex flex-col items-center gap-2 w-[56px]">
            <div className="w-full p-1.5 bg-[#070B14] border border-white/15 text-center">
              <div className="font-pixel text-[6.5px] text-slate-400 mb-1">HOLD</div>
              <MiniPiecePreview type={holdPiece} />
            </div>

            {/* Incoming Garbage Meter */}
            <div className="w-4 h-[196px] bg-[#060911] border border-white/15 flex flex-col justify-end p-0.5">
              {Array.from({ length: Math.min(12, pendingGarbage) }).map((_, idx) => (
                <div
                  key={`g-${idx}`}
                  className="w-full h-[14px] mb-[1px] bg-red-500 border border-red-300/70 animate-pulse"
                />
              ))}
            </div>
          </div>

          {/* Main 10x20 Playfield */}
          <div className="relative bg-[#05080F] border-2 border-[#FF6B00]/65 p-1 shadow-[0_12px_28px_rgba(0,0,0,0.65)]">
            {attackBanner && (
              <div className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-20 px-2 py-0.5 bg-[#0B101C]/95 border border-[#FF6B00] font-pixel text-[6.5px] text-amber-200 whitespace-nowrap shadow">
                {attackBanner}
              </div>
            )}

            <div
              className="grid gap-[1px] bg-[#0D1322]"
              style={{
                gridTemplateColumns: `repeat(${BOARD_COLS}, minmax(0, 1fr))`,
                width: '190px',
                height: '380px',
              }}
            >
              {grid.map((rowArr, r) =>
                rowArr.map((cell, c) => {
                  const key = `${r}:${c}`;
                  const isActive = displayGrid.activeSet.has(key);
                  const isGhost = !isActive && displayGrid.ghostSet.has(key);
                  const renderType = isActive ? activePiece.type : cell;
                  const palette = renderType ? PIECE_COLORS[renderType] : null;

                  return (
                    <div
                      key={key}
                      className="w-full h-full"
                      style={{
                        backgroundColor: palette
                          ? palette.fill
                          : isGhost
                            ? `${PIECE_COLORS[activePiece.type].fill}28`
                            : '#070B14',
                        borderTop: palette
                          ? `2px solid ${palette.highlight}`
                          : isGhost
                            ? `1px dashed ${PIECE_COLORS[activePiece.type].fill}`
                            : 'none',
                        borderLeft: palette
                          ? `2px solid ${palette.highlight}`
                          : 'none',
                        borderRight: palette
                          ? `2px solid ${palette.border}`
                          : 'none',
                        borderBottom: palette
                          ? `2px solid ${palette.border}`
                          : 'none',
                      }}
                    />
                  );
                })
              )}
            </div>
          </div>

          {/* Right Strip: Next Queue */}
          <div className="flex flex-col gap-1.5 w-[56px]">
            <div className="p-1.5 bg-[#070B14] border border-white/15 text-center space-y-1.5">
              <div className="font-pixel text-[6.5px] text-slate-400">NEXT</div>
              {nextQueue.slice(0, 3).map((t, idx) => (
                <div key={`next-${idx}-${t}`} className="py-0.5">
                  <MiniPiecePreview type={t} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Opponents Mini-Board Column (up to 3 live opponents) */}
        <div className="flex-1 min-w-[205px] space-y-1.5">
          <div className="font-pixel text-[7px] text-slate-400 px-0.5">
            OPPONENTS ({opponents.filter((o) => o.alive).length}/{opponents.length} ALIVE)
          </div>
          <div
            className={`grid gap-1.5 ${
              opponents.length === 1 ? 'grid-cols-1' : 'grid-cols-3 sm:grid-cols-2'
            }`}
          >
            {opponents.map((opp) => (
              <OpponentMiniBoard key={opp.id} opponent={opp} />
            ))}
          </div>
        </div>
      </div>

      {/* Compact On-Screen Touch/Click Controls + Hotkey Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-0.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => moveHorizontal(-1)}
            className="pixel-btn px-2 py-1 bg-[#141D30] border border-white/15 text-slate-200 font-pixel text-[8px]"
            title="Move Left (A / ←)"
          >
            ◄
          </button>
          <button
            type="button"
            onClick={() => stepDown()}
            className="pixel-btn px-2 py-1 bg-[#141D30] border border-white/15 text-slate-200 font-pixel text-[8px]"
            title="Soft Drop (S / ↓)"
          >
            ▼
          </button>
          <button
            type="button"
            onClick={() => moveHorizontal(1)}
            className="pixel-btn px-2 py-1 bg-[#141D30] border border-white/15 text-slate-200 font-pixel text-[8px]"
            title="Move Right (D / →)"
          >
            ►
          </button>
          <button
            type="button"
            onClick={() => rotatePiece(1)}
            className="pixel-btn px-2 py-1 bg-[#141D30] border border-white/15 text-cyan-300 font-pixel text-[7.5px]"
            title="Rotate (↑ / X)"
          >
            ROT
          </button>
          <button
            type="button"
            onClick={() => triggerHold()}
            className="pixel-btn px-2 py-1 bg-[#141D30] border border-white/15 text-amber-300 font-pixel text-[7px]"
            title="Hold Piece (C / Shift)"
          >
            HOLD
          </button>
          <button
            type="button"
            onClick={() => hardDrop()}
            className="pixel-btn px-2.5 py-1 bg-[#FF6B00] text-[#090D16] font-pixel text-[7px]"
            title="Hard Drop (Space)"
          >
            DROP
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[9.5px] text-slate-400 hidden sm:inline">
            Arrows/WASD · Space Drop · C Hold
          </span>
          <button
            type="button"
            onClick={onExit}
            className="pixel-btn px-2 py-1 bg-[#141A26] hover:bg-[#1E2738] border border-white/15 text-slate-300 font-pixel text-[7px]"
          >
            EXIT
          </button>
        </div>
      </div>

      {/* Placement / Winner / Eliminated Pop-Up */}
      {phase === 'FINISHED' && (
        <div className="absolute inset-0 z-30 bg-black/80 flex items-center justify-center p-4 animate-pixel-pop">
          <div
            className={`w-full max-w-[300px] bg-[#0B101C] border-2 p-4 text-center space-y-3 pixel-frame ${
              myRank === 1 ? 'border-[#FF6B00]' : 'border-red-500/80'
            }`}
          >
            <div className="flex justify-center">
              {myRank === 1 ? (
                <PixelTrophySprite className="w-11 h-11" />
              ) : (
                <PixelDefeatSprite className="w-11 h-11" />
              )}
            </div>

            <div>
              <div
                className={`font-pixel text-[11px] ${
                  myRank === 1 ? 'text-[#FF8C3A]' : 'text-red-400'
                }`}
              >
                {myRank === 1 ? '#1 VICTORY!' : `#${myRank ?? 2} ELIMINATED`}
              </div>
              <p className="text-[11px] text-slate-300 mt-1">
                {myRank === 1
                  ? 'Last SHD agent standing in the Tetris VS arena!'
                  : 'Your stack topped out before the final knockout.'}
              </p>
              <div className="mt-2 flex items-center justify-center gap-4 text-[10.5px] font-mono text-slate-300">
                <span>
                  Lines: <strong className="text-white">{myLines}</strong>
                </span>
                <span>
                  Garbage Sent:{' '}
                  <strong className="text-[#FF8C3A]">{myGarbageSent}</strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  playSelectBlip(820);
                  if (mode === 'ai') {
                    resetLocalMatch([], aiBotCount);
                  } else {
                    setPhase('LOBBY');
                  }
                }}
                className="pixel-btn py-2 px-2 bg-[#FF6B00] hover:bg-[#ff7f24] text-[#090D16] font-pixel text-[7.5px] flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{mode === 'ai' ? 'PLAY AGAIN' : 'LOBBY'}</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="pixel-btn py-2 px-2 bg-[#162033] hover:bg-[#202E47] border border-white/15 text-slate-200 font-pixel text-[7.5px]"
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

function MiniPiecePreview({ type }: { type: PieceType | null }) {
  if (!type) {
    return <div className="h-7 flex items-center justify-center text-[9px] text-slate-600">—</div>;
  }
  const mat = SHAPES[type][0];
  const palette = PIECE_COLORS[type];
  return (
    <div className="flex items-center justify-center min-h-[26px]">
      <div
        className="grid gap-[1px]"
        style={{ gridTemplateColumns: `repeat(${mat[0].length}, 8px)` }}
      >
        {mat.flatMap((row, r) =>
          row.map((val, c) => (
            <div
              key={`${r}-${c}`}
              className="w-2 h-2"
              style={{
                backgroundColor: val ? palette.fill : 'transparent',
                borderTop: val ? `1px solid ${palette.highlight}` : 'none',
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}

function OpponentMiniBoard({ opponent }: { opponent: ParticipantSlot }) {
  const miniGrid = useMemo(
    () => decodeGrid(opponent.boardEncoded),
    [opponent.boardEncoded]
  );

  return (
    <div
      className={`p-1.5 bg-[#070B14] border space-y-1 ${
        opponent.alive ? 'border-white/15' : 'border-red-500/40 opacity-65'
      }`}
    >
      <div className="flex items-center justify-between gap-1 text-[9px]">
        <span className="font-semibold text-slate-200 truncate">{opponent.name}</span>
        <span
          className={`font-pixel text-[6.5px] shrink-0 ${
            opponent.alive ? 'text-emerald-400' : 'text-red-400'
          }`}
        >
          {opponent.alive ? `${opponent.lines}L` : 'KO'}
        </span>
      </div>

      <div
        className="mx-auto grid gap-[0.5px] bg-[#0B101D] border border-white/10"
        style={{
          gridTemplateColumns: `repeat(${BOARD_COLS}, minmax(0, 1fr))`,
          width: '60px',
          height: '120px',
        }}
      >
        {miniGrid.map((rowArr, r) =>
          rowArr.map((cell, c) => (
            <div
              key={`${r}-${c}`}
              style={{
                backgroundColor: cell ? PIECE_COLORS[cell].fill : '#060A13',
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}
