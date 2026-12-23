import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCw, Shuffle, Check, Crosshair, Shield } from 'lucide-react';
import { supabase } from '../services/supabase';
import {
  playDefeatJingle,
  playHitExplosion,
  playSelectBlip,
  playShipSunk,
  playVictoryFanfare,
  playWaterSplash,
} from '../lib/arcadeAudio';
import {
  PixelBattleshipSprite,
  PixelDefeatSprite,
  PixelExplosionSprite,
  PixelSplashSprite,
  PixelTrophySprite,
  type ShipTypeId,
} from './ArcadePixelSprites';
import {
  ARCADE_ACK_RETRY_MS,
  computeFleetHash,
  createReliableTurnSender,
  getArcadeRoomChannelName,
  shouldApplyIncomingTurn,
  type AckTurnPayload,
  type FleetReadyAckPayload,
  type FleetReadyPayload,
  type ReliableTurnSender,
  type ResyncRequestPayload,
  type StateSyncPayload,
} from '../lib/arcadeSync';
import type { AgentProfile, ArcadeGameType, FriendRecord } from '../types/lootwatch';

const GRID_SIZE = 10;
const COL_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

interface ShipDef {
  id: ShipTypeId;
  name: string;
  size: number;
}

const FLEET_DEFS: ShipDef[] = [
  { id: 'carrier', name: 'Carrier', size: 5 },
  { id: 'battleship', name: 'Battleship', size: 4 },
  { id: 'cruiser', name: 'Cruiser', size: 3 },
  { id: 'submarine', name: 'Submarine', size: 3 },
  { id: 'destroyer', name: 'Destroyer', size: 2 },
];

interface PlacedShip {
  id: ShipTypeId;
  name: string;
  size: number;
  row: number;
  col: number;
  orientation: 'H' | 'V';
}

interface BattleshipLastShot {
  shooterId: string;
  r: number;
  c: number;
  result: ShotResult;
  sunkShipId: ShipTypeId | null;
  sunkShipName?: string;
}

interface BattleshipSyncState {
  phase: 'PLAYING' | 'GAME_OVER';
  shotsByPlayer: Record<string, Record<string, ShotResult>>;
  sunkByPlayer: Record<string, ShipTypeId[]>;
  fleetHashes: Record<string, string>;
  winnerId: string | null;
  lastShot: BattleshipLastShot | null;
}

type ShotResult = 'hit' | 'miss';
type Phase = 'PLACEMENT' | 'WAITING_OPPONENT' | 'PLAYING' | 'GAME_OVER';

function getShipCells(ship: PlacedShip): Array<{ r: number; c: number }> {
  const cells: Array<{ r: number; c: number }> = [];
  for (let i = 0; i < ship.size; i++) {
    cells.push({
      r: ship.orientation === 'V' ? ship.row + i : ship.row,
      c: ship.orientation === 'H' ? ship.col + i : ship.col,
    });
  }
  return cells;
}

function cellKey(r: number, c: number): string {
  return `${r},${c}`;
}

function canPlaceShip(
  fleet: PlacedShip[],
  shipId: ShipTypeId,
  size: number,
  row: number,
  col: number,
  orientation: 'H' | 'V'
): boolean {
  if (row < 0 || col < 0) return false;
  if (orientation === 'H' && col + size > GRID_SIZE) return false;
  if (orientation === 'V' && row + size > GRID_SIZE) return false;

  const occupied = new Set<string>();
  for (const s of fleet) {
    if (s.id === shipId) continue;
    for (const cell of getShipCells(s)) {
      occupied.add(cellKey(cell.r, cell.c));
    }
  }

  for (let i = 0; i < size; i++) {
    const r = orientation === 'V' ? row + i : row;
    const c = orientation === 'H' ? col + i : col;
    if (occupied.has(cellKey(r, c))) return false;
  }
  return true;
}

function generateRandomFleet(): PlacedShip[] {
  const placed: PlacedShip[] = [];
  for (const def of FLEET_DEFS) {
    let ok = false;
    for (let attempt = 0; attempt < 200; attempt++) {
      const orientation: 'H' | 'V' = Math.random() < 0.5 ? 'H' : 'V';
      const maxR = orientation === 'V' ? GRID_SIZE - def.size : GRID_SIZE - 1;
      const maxC = orientation === 'H' ? GRID_SIZE - def.size : GRID_SIZE - 1;
      const row = Math.floor(Math.random() * (maxR + 1));
      const col = Math.floor(Math.random() * (maxC + 1));
      if (canPlaceShip(placed, def.id, def.size, row, col, orientation)) {
        placed.push({ ...def, row, col, orientation });
        ok = true;
        break;
      }
    }
    if (!ok) {
      // Deterministic fallback row placement
      placed.push({ ...def, row: placed.length * 2, col: 0, orientation: 'H' });
    }
  }
  return placed;
}

function getSunkShipIds(
  fleet: PlacedShip[],
  shots: Record<string, ShotResult>
): Set<ShipTypeId> {
  const sunk = new Set<ShipTypeId>();
  for (const ship of fleet) {
    const allHit = getShipCells(ship).every(
      (cell) => shots[cellKey(cell.r, cell.c)] === 'hit'
    );
    if (allHit) sunk.add(ship.id);
  }
  return sunk;
}

export interface ArcadeBattleshipGameProps {
  mode: 'ai' | 'friend';
  friend: FriendRecord | null;
  roomId: string | null;
  isHost: boolean;
  profile: AgentProfile;
  isLoggedIn: boolean;
  resyncNonce?: number;
  onMatchComplete: (params: {
    friendId: string;
    gameType: ArcadeGameType;
    didWin: boolean;
    updateBothViaRpc: boolean;
  }) => Promise<void>;
  onExit: () => void;
}

export function ArcadeBattleshipGame({
  mode,
  friend,
  roomId,
  isHost,
  profile,
  isLoggedIn,
  resyncNonce = 0,
  onMatchComplete,
  onExit,
}: ArcadeBattleshipGameProps) {
  const [phase, setPhase] = useState<Phase>('PLACEMENT');
  const [myFleet, setMyFleet] = useState<PlacedShip[]>(() => generateRandomFleet());
  const [aiFleet, setAiFleet] = useState<PlacedShip[]>(() => generateRandomFleet());

  // Placement interaction state
  const [selectedShipId, setSelectedShipId] = useState<ShipTypeId>('carrier');
  const [draggingShipId, setDraggingShipId] = useState<ShipTypeId | null>(null);
  const [hoverCell, setHoverCell] = useState<{ r: number; c: number } | null>(null);

  // Battle state
  const [myShotsOnEnemy, setMyShotsOnEnemy] = useState<Record<string, ShotResult>>({});
  const [enemyShotsOnMe, setEnemyShotsOnMe] = useState<Record<string, ShotResult>>({});
  const [sunkEnemyShipIds, setSunkEnemyShipIds] = useState<ShipTypeId[]>([]);
  const [myTurn, setMyTurn] = useState<boolean>(mode === 'ai' ? true : isHost);
  const [activeBoardView, setActiveBoardView] = useState<'enemy' | 'mine'>('enemy');

  // Turn banner & sunk callout pop-ups
  const [turnBanner, setTurnBanner] = useState<{
    text: string;
    tone: 'player' | 'enemy' | 'sunk';
  } | null>(null);
  const [winner, setWinner] = useState<'me' | 'opponent' | null>(null);
  const [mpStatus, setMpStatus] = useState<string>(
    mode === 'friend'
      ? isLoggedIn && supabase
        ? `Linked with ${friend?.display_name ?? 'Friend'} — place your fleet`
        : 'Offline Local Mode — AI opponent stands in'
      : 'Deploy & rotate your 5-ship SHD fleet'
  );
  const [opponentReady, setOpponentReady] = useState(false);

  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>['channel']> | null>(null);
  const myFleetRef = useRef(myFleet);
  const myShotsRef = useRef(myShotsOnEnemy);
  const enemyShotsRef = useRef(enemyShotsOnMe);
  const sunkEnemyRef = useRef(sunkEnemyShipIds);
  const myReadyRef = useRef(false);
  const opponentReadyRef = useRef(false);
  const opponentFleetRef = useRef<PlacedShip[] | null>(null);
  const myFleetHashRef = useRef<string | null>(null);
  const opponentFleetHashRef = useRef<string | null>(null);
  const fleetReadyRetryRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const turnNumberRef = useRef(0);
  const lastAppliedTurnRef = useRef(0);
  const activePlayerIdRef = useRef<string>('');
  const turnSenderRef = useRef<ReliableTurnSender<BattleshipSyncState> | null>(null);
  const reportedRef = useRef(false);
  const aiTargetsRef = useRef<Array<{ r: number; c: number }>>([]);
  const pendingTimerRef = useRef<number | null>(null);
  const turnSwitchTimerRef = useRef<number | null>(null);

  myFleetRef.current = myFleet;
  myShotsRef.current = myShotsOnEnemy;
  enemyShotsRef.current = enemyShotsOnMe;
  sunkEnemyRef.current = sunkEnemyShipIds;

  const opponentId = friend?.friend_user_id ?? '';
  const isLiveMultiplayer =
    mode === 'friend' && Boolean(friend) && Boolean(roomId) && Boolean(supabase) && isLoggedIn;

  const flashBanner = useCallback(
    (text: string, tone: 'player' | 'enemy' | 'sunk', ms = 1350) => {
      setTurnBanner({ text, tone });
      window.setTimeout(() => {
        setTurnBanner((cur) => (cur?.text === text ? null : cur));
      }, ms);
    },
    []
  );

  const selectedShip = useMemo(
    () => myFleet.find((s) => s.id === selectedShipId) ?? myFleet[0],
    [myFleet, selectedShipId]
  );

  const sunkMyShipIds = useMemo(
    () => getSunkShipIds(myFleet, enemyShotsOnMe),
    [myFleet, enemyShotsOnMe]
  );

  const finishMatch = useCallback(
    (didIWin: boolean) => {
      if (reportedRef.current) return;
      reportedRef.current = true;
      setWinner(didIWin ? 'me' : 'opponent');
      setPhase('GAME_OVER');

      if (didIWin) playVictoryFanfare();
      else playDefeatJingle();

      if (mode === 'friend' && friend) {
        void onMatchComplete({
          friendId: friend.friend_user_id,
          gameType: 'battleship',
          didWin: didIWin,
          updateBothViaRpc: isLiveMultiplayer ? didIWin : true,
        });
      }
    },
    [friend, isLiveMultiplayer, mode, onMatchComplete]
  );

  // Ship rotation helper (button or keyboard R)
  const handleRotateSelected = useCallback(() => {
    if (phase !== 'PLACEMENT') return;
    setMyFleet((prev) => {
      const target = prev.find((s) => s.id === selectedShipId);
      if (!target) return prev;
      const nextOrientation: 'H' | 'V' = target.orientation === 'H' ? 'V' : 'H';

      // Try in-place first, then clamp inside 10x10 if near edge
      const clampedR =
        nextOrientation === 'V'
          ? Math.min(target.row, GRID_SIZE - target.size)
          : target.row;
      const clampedC =
        nextOrientation === 'H'
          ? Math.min(target.col, GRID_SIZE - target.size)
          : target.col;

      if (canPlaceShip(prev, target.id, target.size, clampedR, clampedC, nextOrientation)) {
        playSelectBlip(720);
        return prev.map((s) =>
          s.id === target.id
            ? { ...s, row: clampedR, col: clampedC, orientation: nextOrientation }
            : s
        );
      }

      // Search nearby cells within radius 2 so Rotate almost always succeeds cleanly
      for (let dist = 1; dist <= 3; dist++) {
        for (let dr = -dist; dr <= dist; dr++) {
          for (let dc = -dist; dc <= dist; dc++) {
            const nr = target.row + dr;
            const nc = target.col + dc;
            if (canPlaceShip(prev, target.id, target.size, nr, nc, nextOrientation)) {
              playSelectBlip(720);
              return prev.map((s) =>
                s.id === target.id
                  ? { ...s, row: nr, col: nc, orientation: nextOrientation }
                  : s
              );
            }
          }
        }
      }

      playSelectBlip(220);
      return prev;
    });
  }, [phase, selectedShipId]);

  // Keyboard 'R' shortcut to rotate selected ship during Placement
  useEffect(() => {
    if (phase !== 'PLACEMENT') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault();
        handleRotateSelected();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleRotateSelected]);

  const moveShipTo = useCallback(
    (shipId: ShipTypeId, row: number, col: number): boolean => {
      let moved = false;
      setMyFleet((prev) => {
        const target = prev.find((s) => s.id === shipId);
        if (!target) return prev;
        if (!canPlaceShip(prev, target.id, target.size, row, col, target.orientation)) {
          return prev;
        }
        moved = true;
        return prev.map((s) => (s.id === target.id ? { ...s, row, col } : s));
      });
      if (moved) playSelectBlip(580);
      else playSelectBlip(200);
      return moved;
    },
    []
  );

  const clearFleetRetry = useCallback(() => {
    if (fleetReadyRetryRef.current !== null) {
      clearInterval(fleetReadyRetryRef.current);
      fleetReadyRetryRef.current = null;
    }
  }, []);

  const broadcastFleetReady = useCallback(() => {
    if (!channelRef.current || !roomId || !myReadyRef.current || !myFleetHashRef.current) {
      return;
    }
    const payload: FleetReadyPayload<PlacedShip> = {
      matchId: roomId,
      senderId: profile.id,
      fleet: myFleetRef.current,
      fleetHash: myFleetHashRef.current,
    };
    void channelRef.current.send({
      type: 'broadcast',
      event: 'FLEET_READY',
      payload,
    });
  }, [profile.id, roomId]);

  const startMultiplayerTurnOne = useCallback(() => {
    if (!roomId || !opponentId) return;
    if (turnNumberRef.current >= 1) return;

    const starterId = isHost ? profile.id : opponentId;
    turnNumberRef.current = 1;
    activePlayerIdRef.current = starterId;
    setPhase('PLAYING');
    setMyTurn(starterId === profile.id);
    setActiveBoardView(starterId === profile.id ? 'enemy' : 'mine');
    flashBanner(
      starterId === profile.id ? 'YOUR TURN — FIRE!' : 'ENEMY TURN — INCOMING...',
      starterId === profile.id ? 'player' : 'enemy'
    );

    if (isHost) {
      lastAppliedTurnRef.current = 1;
      const initialState: BattleshipSyncState = {
        phase: 'PLAYING',
        shotsByPlayer: {
          [profile.id]: {},
          [opponentId]: {},
        },
        sunkByPlayer: {
          [profile.id]: [],
          [opponentId]: [],
        },
        fleetHashes: {
          [profile.id]: myFleetHashRef.current ?? '',
          [opponentId]: opponentFleetHashRef.current ?? '',
        },
        winnerId: null,
        lastShot: null,
      };
      turnSenderRef.current?.send({
        matchId: roomId,
        turnNumber: 1,
        nextActivePlayerId: profile.id,
        senderId: profile.id,
        fullState: initialState,
      });
    }
  }, [flashBanner, isHost, opponentId, profile.id, roomId]);

  const resetMatchState = useCallback(() => {
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
    if (turnSwitchTimerRef.current !== null) {
      window.clearTimeout(turnSwitchTimerRef.current);
      turnSwitchTimerRef.current = null;
    }
    clearFleetRetry();
    turnSenderRef.current?.cancel();
    reportedRef.current = false;
    myReadyRef.current = false;
    opponentReadyRef.current = false;
    opponentFleetRef.current = null;
    myFleetHashRef.current = null;
    opponentFleetHashRef.current = null;
    turnNumberRef.current = 0;
    lastAppliedTurnRef.current = 0;
    activePlayerIdRef.current = '';
    aiTargetsRef.current = [];
    setOpponentReady(false);
    setMyFleet(generateRandomFleet());
    setAiFleet(generateRandomFleet());
    setMyShotsOnEnemy({});
    setEnemyShotsOnMe({});
    setSunkEnemyShipIds([]);
    setWinner(null);
    setTurnBanner(null);
    setActiveBoardView('enemy');
    setMyTurn(mode === 'ai' ? true : isHost);
    setPhase('PLACEMENT');
    playSelectBlip(660);
  }, [clearFleetRetry, isHost, mode]);

  // Supabase Realtime Broadcast channel for Live 2-Player Battleship
  useEffect(() => {
    if (!isLiveMultiplayer || !supabase || !roomId || !opponentId) return;
    const client = supabase;
    const ch = client.channel(getArcadeRoomChannelName(roomId), {
      config: { broadcast: { self: false } },
    });

    const sendStateSync = (payload: StateSyncPayload<BattleshipSyncState>) => {
      void ch.send({
        type: 'broadcast',
        event: 'STATE_SYNC',
        payload,
      });
    };

    const sendAck = (turnNumber: number) => {
      const ack: AckTurnPayload = {
        matchId: roomId,
        turnNumber,
        senderId: profile.id,
      };
      void ch.send({
        type: 'broadcast',
        event: 'ACK_TURN',
        payload: ack,
      });
    };

    turnSenderRef.current = createReliableTurnSender<BattleshipSyncState>(
      sendStateSync,
      ARCADE_ACK_RETRY_MS
    );

    ch.on('broadcast', { event: 'FLEET_READY' }, ({ payload }) => {
      const p = payload as FleetReadyPayload<PlacedShip> | undefined;
      if (!p || p.matchId !== roomId || p.senderId === profile.id) return;
      if (!Array.isArray(p.fleet) || typeof p.fleetHash !== 'string') return;
      if (computeFleetHash(p.fleet) !== p.fleetHash) return;

      opponentFleetRef.current = p.fleet;
      opponentFleetHashRef.current = p.fleetHash;
      opponentReadyRef.current = true;
      setOpponentReady(true);
      setMpStatus(`${friend?.display_name ?? 'Opponent'} locked fleet!`);

      const ackPayload: FleetReadyAckPayload = {
        matchId: roomId,
        senderId: profile.id,
        fleetHash: p.fleetHash,
      };
      void ch.send({
        type: 'broadcast',
        event: 'FLEET_READY_ACK',
        payload: ackPayload,
      });

      if (myReadyRef.current && turnNumberRef.current === 0) {
        startMultiplayerTurnOne();
      }
    })
      .on('broadcast', { event: 'FLEET_READY_ACK' }, ({ payload }) => {
        const p = payload as FleetReadyAckPayload | undefined;
        if (!p || p.matchId !== roomId || p.senderId === profile.id) return;
        if (myFleetHashRef.current && p.fleetHash === myFleetHashRef.current) {
          clearFleetRetry();
        }
      })
      .on('broadcast', { event: 'STATE_SYNC' }, ({ payload }) => {
        const p = payload as StateSyncPayload<BattleshipSyncState> | undefined;
        if (!p || p.matchId !== roomId || p.senderId === profile.id) return;

        // Always ACK valid turn packets so the sender stops 1.5s retries even on duplicates
        if (Number.isFinite(p.turnNumber) && p.turnNumber >= 1) {
          sendAck(p.turnNumber);
        }
        if (!shouldApplyIncomingTurn(p.turnNumber, lastAppliedTurnRef.current)) {
          return;
        }

        const state = p.fullState;
        if (!state || !state.shotsByPlayer || !state.sunkByPlayer) return;

        // Cancel any older pending retries we might have had
        turnSenderRef.current?.ack(p.turnNumber);
        turnSenderRef.current?.rememberState(p);

        lastAppliedTurnRef.current = p.turnNumber;
        turnNumberRef.current = p.turnNumber;
        activePlayerIdRef.current = p.nextActivePlayerId;

        const nextMyShots = state.shotsByPlayer[profile.id] ?? {};
        const nextEnemyShots = state.shotsByPlayer[opponentId] ?? {};
        const nextSunkEnemy = state.sunkByPlayer[profile.id] ?? [];

        setMyShotsOnEnemy(nextMyShots);
        setEnemyShotsOnMe(nextEnemyShots);
        setSunkEnemyShipIds(nextSunkEnemy);

        if (state.lastShot && state.lastShot.shooterId !== profile.id) {
          if (state.lastShot.sunkShipId) {
            playShipSunk();
            flashBanner(
              `OUR ${(state.lastShot.sunkShipName ?? state.lastShot.sunkShipId).toUpperCase()} SUNK!`,
              'sunk',
              1500
            );
          } else if (state.lastShot.result === 'hit') {
            playHitExplosion();
          } else {
            playWaterSplash();
          }
          setActiveBoardView('mine');
        }

        if (state.phase === 'GAME_OVER' && state.winnerId) {
          setMyTurn(false);
          finishMatch(state.winnerId === profile.id);
          return;
        }

        setPhase('PLAYING');
        const isNowMyTurn = p.nextActivePlayerId === profile.id;
        setMyTurn(isNowMyTurn);
        setMpStatus(`Turn ${p.turnNumber} synced`);

        if (turnSwitchTimerRef.current !== null) {
          window.clearTimeout(turnSwitchTimerRef.current);
          turnSwitchTimerRef.current = null;
        }

        if (isNowMyTurn) {
          if (state.lastShot && state.lastShot.shooterId !== profile.id) {
            turnSwitchTimerRef.current = window.setTimeout(() => {
              setActiveBoardView('enemy');
              flashBanner('YOUR TURN — FIRE!', 'player');
            }, 850);
          } else {
            setActiveBoardView('enemy');
            flashBanner('YOUR TURN — FIRE!', 'player');
          }
        } else {
          flashBanner('ENEMY TURN — INCOMING...', 'enemy');
        }
      })
      .on('broadcast', { event: 'ACK_TURN' }, ({ payload }) => {
        const p = payload as AckTurnPayload | undefined;
        if (!p || p.matchId !== roomId || p.senderId === profile.id) return;
        turnSenderRef.current?.ack(p.turnNumber);
      })
      .on('broadcast', { event: 'RESYNC_REQUEST' }, ({ payload }) => {
        const p = payload as ResyncRequestPayload | undefined;
        if (!p || p.matchId !== roomId || p.senderId === profile.id) return;
        const resent = turnSenderRef.current?.resendCurrent() ?? false;
        if (!resent && myReadyRef.current && turnNumberRef.current === 0) {
          broadcastFleetReady();
        }
      })
      .on('broadcast', { event: 'bs_rematch' }, () => {
        resetMatchState();
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setMpStatus(`Connected to ${friend?.display_name ?? 'Friend'} — place ships`);
        }
      });

    channelRef.current = ch;
    return () => {
      clearFleetRetry();
      turnSenderRef.current?.cancel();
      turnSenderRef.current = null;
      if (turnSwitchTimerRef.current !== null) {
        window.clearTimeout(turnSwitchTimerRef.current);
        turnSwitchTimerRef.current = null;
      }
      channelRef.current = null;
      void client.removeChannel(ch);
    };
  }, [
    broadcastFleetReady,
    clearFleetRetry,
    finishMatch,
    flashBanner,
    friend?.display_name,
    isLiveMultiplayer,
    opponentId,
    profile.id,
    resetMatchState,
    roomId,
    startMultiplayerTurnOne,
  ]);

  // Manual "Resync Match" button from Arcade header
  useEffect(() => {
    if (!isLiveMultiplayer || !roomId || resyncNonce <= 0) return;
    const ch = channelRef.current;
    if (!ch) return;

    const resent = turnSenderRef.current?.resendCurrent() ?? false;
    if (myReadyRef.current && turnNumberRef.current === 0) {
      broadcastFleetReady();
    }
    const req: ResyncRequestPayload = {
      matchId: roomId,
      senderId: profile.id,
      knownTurnNumber: turnNumberRef.current,
    };
    void ch.send({
      type: 'broadcast',
      event: 'RESYNC_REQUEST',
      payload: req,
    });
    setMpStatus(resent ? `Resynced turn ${turnNumberRef.current}` : 'Requested match resync...');
    flashBanner('RESYNCING MATCH...', 'player', 900);
  }, [broadcastFleetReady, flashBanner, isLiveMultiplayer, profile.id, resyncNonce, roomId]);

  // Clean up any AI timer on unmount
  useEffect(() => {
    return () => {
      clearFleetRetry();
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
      }
      if (turnSwitchTimerRef.current !== null) {
        window.clearTimeout(turnSwitchTimerRef.current);
      }
    };
  }, [clearFleetRetry]);

  const handleLockFleet = () => {
    playSelectBlip(820);
    myReadyRef.current = true;
    if (isLiveMultiplayer) {
      myFleetHashRef.current = computeFleetHash(myFleetRef.current);
      broadcastFleetReady();
      clearFleetRetry();
      fleetReadyRetryRef.current = setInterval(() => {
        if (myReadyRef.current && turnNumberRef.current === 0) {
          broadcastFleetReady();
        } else {
          clearFleetRetry();
        }
      }, ARCADE_ACK_RETRY_MS);

      if (opponentReadyRef.current && opponentFleetRef.current) {
        startMultiplayerTurnOne();
      } else {
        setPhase('WAITING_OPPONENT');
        setMpStatus(`Waiting for ${friend?.display_name ?? 'Friend'} to lock fleet...`);
      }
      return;
    }

    // VS AI (or offline local simulation)
    setPhase('PLAYING');
    setMyTurn(true);
    setActiveBoardView('enemy');
    flashBanner('YOUR TURN — FIRE!', 'player');
  };

  // Smart Hunt-and-Target AI turn
  const executeAiTurn = useCallback(
    (currentEnemyShots: Record<string, ShotResult>) => {
      setActiveBoardView('mine');
      flashBanner('ENEMY TURN — INCOMING...', 'enemy', 1000);

      pendingTimerRef.current = window.setTimeout(() => {
        let target: { r: number; c: number } | undefined;

        while (aiTargetsRef.current.length > 0 && !target) {
          const cand = aiTargetsRef.current.shift()!;
          if (
            cand.r >= 0 &&
            cand.r < GRID_SIZE &&
            cand.c >= 0 &&
            cand.c < GRID_SIZE &&
            !currentEnemyShots[cellKey(cand.r, cand.c)]
          ) {
            target = cand;
          }
        }

        if (!target) {
          const open: Array<{ r: number; c: number }> = [];
          for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
              if (!currentEnemyShots[cellKey(r, c)]) {
                open.push({ r, c });
              }
            }
          }
          if (open.length === 0) return;
          // Prefer checkerboard parity for efficient naval hunting
          const parity = open.filter((p) => (p.r + p.c) % 2 === 0);
          const pool = parity.length > 0 ? parity : open;
          target = pool[Math.floor(Math.random() * pool.length)];
        }

        const key = cellKey(target.r, target.c);
        const hitShip = myFleetRef.current.find((s) =>
          getShipCells(s).some((cell) => cell.r === target!.r && cell.c === target!.c)
        );
        const result: ShotResult = hitShip ? 'hit' : 'miss';
        const nextEnemyShots: Record<string, ShotResult> = {
          ...currentEnemyShots,
          [key]: result,
        };
        setEnemyShotsOnMe(nextEnemyShots);

        if (hitShip) {
          const isNowSunk = getShipCells(hitShip).every(
            (cell) => nextEnemyShots[cellKey(cell.r, cell.c)] === 'hit'
          );
          if (isNowSunk) {
            playShipSunk();
            flashBanner(`OUR ${hitShip.name.toUpperCase()} SUNK!`, 'sunk', 1400);
          } else {
            playHitExplosion();
            aiTargetsRef.current.push(
              { r: target.r - 1, c: target.c },
              { r: target.r + 1, c: target.c },
              { r: target.r, c: target.c - 1 },
              { r: target.r, c: target.c + 1 }
            );
          }
        } else {
          playWaterSplash();
        }

        const totalCells = FLEET_DEFS.reduce((acc, s) => acc + s.size, 0);
        const enemyHits = Object.values(nextEnemyShots).filter((v) => v === 'hit').length;
        if (enemyHits >= totalCells) {
          finishMatch(false);
          return;
        }

        pendingTimerRef.current = window.setTimeout(() => {
          setMyTurn(true);
          setActiveBoardView('enemy');
          flashBanner('YOUR TURN — FIRE!', 'player');
        }, 780);
      }, 650);
    },
    [finishMatch, flashBanner]
  );

  // Fire shot at Enemy Waters
  const handleFireAtEnemy = (r: number, c: number) => {
    if (phase !== 'PLAYING' || !myTurn) return;
    const key = cellKey(r, c);
    if (myShotsOnEnemy[key]) return;

    if (isLiveMultiplayer) {
      const oppFleet = opponentFleetRef.current;
      if (!oppFleet || !roomId || !opponentId) {
        setMpStatus('Waiting for opponent fleet sync...');
        return;
      }
      if (activePlayerIdRef.current && activePlayerIdRef.current !== profile.id) {
        return;
      }

      const hitShip = oppFleet.find((s) =>
        getShipCells(s).some((cell) => cell.r === r && cell.c === c)
      );
      const result: ShotResult = hitShip ? 'hit' : 'miss';
      const nextMyShots: Record<string, ShotResult> = {
        ...myShotsRef.current,
        [key]: result,
      };
      setMyShotsOnEnemy(nextMyShots);

      let sunkShipId: ShipTypeId | null = null;
      let nextSunkEnemy = sunkEnemyRef.current;
      if (hitShip) {
        const isNowSunk = getShipCells(hitShip).every(
          (cell) => nextMyShots[cellKey(cell.r, cell.c)] === 'hit'
        );
        if (isNowSunk) {
          sunkShipId = hitShip.id;
          nextSunkEnemy = nextSunkEnemy.includes(hitShip.id)
            ? nextSunkEnemy
            : [...nextSunkEnemy, hitShip.id];
          setSunkEnemyShipIds(nextSunkEnemy);
          playShipSunk();
          flashBanner(`ENEMY ${hitShip.name.toUpperCase()} SUNK!`, 'sunk', 1500);
        } else {
          playHitExplosion();
        }
      } else {
        playWaterSplash();
      }

      const totalCells = FLEET_DEFS.reduce((acc, s) => acc + s.size, 0);
      const myHits = Object.values(nextMyShots).filter((v) => v === 'hit').length;
      const iWon = myHits >= totalCells;

      const nextTurn = turnNumberRef.current + 1;
      const nextActivePlayerId = iWon ? '' : opponentId;
      turnNumberRef.current = nextTurn;
      lastAppliedTurnRef.current = nextTurn;
      activePlayerIdRef.current = nextActivePlayerId;
      setMyTurn(false);

      const nextSunkByOpponent = Array.from(
        getSunkShipIds(myFleetRef.current, enemyShotsRef.current)
      );
      const fullState: BattleshipSyncState = {
        phase: iWon ? 'GAME_OVER' : 'PLAYING',
        shotsByPlayer: {
          [profile.id]: nextMyShots,
          [opponentId]: enemyShotsRef.current,
        },
        sunkByPlayer: {
          [profile.id]: nextSunkEnemy,
          [opponentId]: nextSunkByOpponent,
        },
        fleetHashes: {
          [profile.id]: myFleetHashRef.current ?? '',
          [opponentId]: opponentFleetHashRef.current ?? '',
        },
        winnerId: iWon ? profile.id : null,
        lastShot: {
          shooterId: profile.id,
          r,
          c,
          result,
          sunkShipId,
          sunkShipName: hitShip?.name,
        },
      };

      turnSenderRef.current?.send({
        matchId: roomId,
        turnNumber: nextTurn,
        nextActivePlayerId,
        senderId: profile.id,
        fullState,
      });

      if (iWon) {
        finishMatch(true);
      } else {
        setMpStatus(`Turn ${nextTurn} sent — awaiting enemy`);
        flashBanner('ENEMY TURN — INCOMING...', 'enemy');
      }
      return;
    }

    // VS AI resolution
    const hitShip = aiFleet.find((s) =>
      getShipCells(s).some((cell) => cell.r === r && cell.c === c)
    );
    const result: ShotResult = hitShip ? 'hit' : 'miss';
    const nextShots: Record<string, ShotResult> = {
      ...myShotsOnEnemy,
      [key]: result,
    };
    setMyShotsOnEnemy(nextShots);

    if (hitShip) {
      const isNowSunk = getShipCells(hitShip).every(
        (cell) => nextShots[cellKey(cell.r, cell.c)] === 'hit'
      );
      if (isNowSunk) {
        playShipSunk();
        setSunkEnemyShipIds((prev) =>
          prev.includes(hitShip.id) ? prev : [...prev, hitShip.id]
        );
        flashBanner(`ENEMY ${hitShip.name.toUpperCase()} SUNK!`, 'sunk', 1400);
      } else {
        playHitExplosion();
      }
    } else {
      playWaterSplash();
    }

    const totalCells = FLEET_DEFS.reduce((acc, s) => acc + s.size, 0);
    const myHits = Object.values(nextShots).filter((v) => v === 'hit').length;
    if (myHits >= totalCells) {
      finishMatch(true);
      return;
    }

    setMyTurn(false);
    pendingTimerRef.current = window.setTimeout(() => {
      executeAiTurn(enemyShotsRef.current);
    }, 620);
  };

  // Hover preview cells during ship placement
  const previewPlacement = useMemo(() => {
    if (phase !== 'PLACEMENT' || !hoverCell) return null;
    const activeId = draggingShipId ?? selectedShipId;
    const ship = myFleet.find((s) => s.id === activeId);
    if (!ship) return null;
    const valid = canPlaceShip(
      myFleet,
      ship.id,
      ship.size,
      hoverCell.r,
      hoverCell.c,
      ship.orientation
    );
    const cells = new Set<string>();
    for (let i = 0; i < ship.size; i++) {
      const rr = ship.orientation === 'V' ? hoverCell.r + i : hoverCell.r;
      const cc = ship.orientation === 'H' ? hoverCell.c + i : hoverCell.c;
      if (rr >= 0 && rr < GRID_SIZE && cc >= 0 && cc < GRID_SIZE) {
        cells.add(cellKey(rr, cc));
      }
    }
    return { valid, cells };
  }, [draggingShipId, hoverCell, myFleet, phase, selectedShipId]);

  const handlePlayAgain = () => {
    if (isLiveMultiplayer) {
      void channelRef.current?.send({
        type: 'broadcast',
        event: 'bs_rematch',
        payload: {},
      });
    }
    resetMatchState();
  };

  const myShipsLeft = FLEET_DEFS.length - sunkMyShipIds.size;
  const enemyShipsLeft = FLEET_DEFS.length - sunkEnemyShipIds.length;

  return (
    <div className="relative space-y-2.5 select-none">
      {/* Turn / Sunk Floating 8-Bit Banner Pop-Up */}
      {turnBanner && phase === 'PLAYING' && (
        <div className="pointer-events-none fixed sm:absolute inset-x-3 top-14 z-20 flex justify-center">
          <div
            className={`animate-pixel-banner px-3 py-2 border-2 font-pixel text-[9px] text-center shadow-xl ${
              turnBanner.tone === 'player'
                ? 'bg-[#0C121E]/95 border-[#FF6B00] text-[#FF8C3A]'
                : turnBanner.tone === 'sunk'
                  ? 'bg-[#220B10]/95 border-amber-400 text-amber-300'
                  : 'bg-[#0B1722]/95 border-cyan-400 text-cyan-300'
            }`}
          >
            {turnBanner.text}
          </div>
        </div>
      )}

      {/* Top Tactical Score / Status Strip */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-2 bg-[#091220] border-2 border-[#1E3A5F] text-[10px]">
        <div className="min-w-0">
          <div className="font-pixel text-[8px] text-[#FF8C3A] truncate">
            {phase === 'PLACEMENT'
              ? 'DEPLOY FLEET (DRAG OR CLICK)'
              : phase === 'WAITING_OPPONENT'
                ? 'FLEET LOCKED — STANDBY'
                : phase === 'GAME_OVER'
                  ? winner === 'me'
                    ? 'VICTORY ACHIEVED'
                    : 'FLEET DESTROYED'
                  : myTurn
                    ? 'YOUR TURN — FIRE!'
                    : 'ENEMY TURN — INCOMING'}
          </div>
          <div className="text-[10px] text-slate-400 truncate mt-0.5">
            {phase === 'PLACEMENT'
              ? mpStatus
              : `Your Ships: ${myShipsLeft}/5 · ${
                  mode === 'friend' && friend ? friend.display_name : 'AI Fleet'
                }: ${enemyShipsLeft}/5`}
          </div>
        </div>

        {phase === 'PLAYING' && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                playSelectBlip(520);
                setActiveBoardView('enemy');
              }}
              className={`px-2 py-1 border font-pixel text-[7px] transition-colors flex items-center gap-1 ${
                activeBoardView === 'enemy'
                  ? 'bg-[#FF6B00] text-[#090D16] border-[#FF8C3A]'
                  : 'bg-[#0F172A] text-slate-300 border-white/15 hover:text-white'
              }`}
            >
              <Crosshair className="w-2.5 h-2.5" />
              <span>RADAR</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playSelectBlip(520);
                setActiveBoardView('mine');
              }}
              className={`px-2 py-1 border font-pixel text-[7px] transition-colors flex items-center gap-1 ${
                activeBoardView === 'mine'
                  ? 'bg-cyan-400 text-[#090D16] border-cyan-200'
                  : 'bg-[#0F172A] text-slate-300 border-white/15 hover:text-white'
              }`}
            >
              <Shield className="w-2.5 h-2.5" />
              <span>FLEET</span>
            </button>
          </div>
        )}
      </div>

      {/* ===== 10×10 8-BIT PIXEL OCEAN GRID ===== */}
      <div className="p-2 bg-[#07111F] border-2 border-[#1D4E89] pixel-frame">
        {/* Column Headers A-J */}
        <div className="grid grid-cols-[16px_1fr] gap-1 mb-1">
          <div />
          <div className="grid grid-cols-10">
            {COL_LABELS.map((lbl) => (
              <div
                key={lbl}
                className="text-center font-pixel text-[7px] text-sky-400/80"
              >
                {lbl}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-[16px_1fr] gap-1 items-stretch">
          {/* Row Headers 1-10 */}
          <div className="grid grid-rows-10">
            {Array.from({ length: GRID_SIZE }, (_, idx) => (
              <div
                key={idx}
                className="flex items-center justify-center font-pixel text-[7px] text-sky-400/80"
              >
                {idx + 1}
              </div>
            ))}
          </div>

          {/* 10x10 Ocean Canvas with Overlaid Pixel Ships */}
          <div
            className="relative aspect-square w-full bg-[#0A2540] border-2 border-[#38BDF8]/40 overflow-hidden"
            onMouseLeave={() => setHoverCell(null)}
          >
            {/* Grid Cells */}
            <div className="grid grid-cols-10 grid-rows-10 w-full h-full">
              {Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => {
                const r = Math.floor(index / GRID_SIZE);
                const c = index % GRID_SIZE;
                const key = cellKey(r, c);
                const showingMyBoard =
                  phase === 'PLACEMENT' ||
                  phase === 'WAITING_OPPONENT' ||
                  activeBoardView === 'mine';

                const shot = showingMyBoard
                  ? enemyShotsOnMe[key]
                  : myShotsOnEnemy[key];

                const isPreviewCell =
                  phase === 'PLACEMENT' && previewPlacement?.cells.has(key);
                const previewValid = previewPlacement?.valid ?? false;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      if (phase === 'PLACEMENT') {
                        // If clicking an existing ship, select it; otherwise move selected ship here
                        const clickedShip = myFleet.find((s) =>
                          getShipCells(s).some((cell) => cell.r === r && cell.c === c)
                        );
                        if (clickedShip && clickedShip.id !== selectedShipId) {
                          setSelectedShipId(clickedShip.id);
                          playSelectBlip(640);
                          return;
                        }
                        moveShipTo(selectedShipId, r, c);
                      } else if (phase === 'PLAYING' && activeBoardView === 'enemy') {
                        handleFireAtEnemy(r, c);
                      }
                    }}
                    onMouseEnter={() => {
                      if (phase === 'PLACEMENT') setHoverCell({ r, c });
                    }}
                    onDragOver={(e) => {
                      if (phase !== 'PLACEMENT') return;
                      e.preventDefault();
                      setHoverCell({ r, c });
                    }}
                    onDrop={(e) => {
                      if (phase !== 'PLACEMENT') return;
                      e.preventDefault();
                      const rawId =
                        (e.dataTransfer.getData('text/plain') as ShipTypeId) ||
                        draggingShipId ||
                        selectedShipId;
                      if (rawId) {
                        setSelectedShipId(rawId);
                        moveShipTo(rawId, r, c);
                      }
                      setDraggingShipId(null);
                      setHoverCell(null);
                    }}
                    aria-label={`${COL_LABELS[c]}${r + 1}`}
                    className={`relative border border-[#174068]/70 transition-colors p-0.5 ${
                      (r + c) % 2 === 0 ? 'bg-[#0C2D4D]' : 'bg-[#0A2540]'
                    } ${
                      isPreviewCell
                        ? previewValid
                          ? '!bg-emerald-500/40 !border-emerald-300'
                          : '!bg-red-500/45 !border-red-400'
                        : !showingMyBoard && phase === 'PLAYING' && myTurn && !shot
                          ? 'hover:bg-[#FF6B00]/30 hover:border-[#FF6B00] cursor-crosshair'
                          : phase === 'PLACEMENT'
                            ? 'hover:bg-sky-400/20 cursor-pointer'
                            : ''
                    }`}
                  >
                    {/* Animated 8-bit ocean pixel wave shimmer */}
                    {!shot && (r * 3 + c) % 4 === 0 && (
                      <span
                        className="pixel-wave pointer-events-none absolute left-[22%] top-[44%] w-[48%] h-[2px] bg-[#38BDF8]/55"
                        style={{ animationDelay: `${((r + c) % 4) * 350}ms` }}
                      />
                    )}

                    {/* Hit Explosion / Miss Water Splash Sprite */}
                    {shot === 'hit' && (
                      <span className="relative z-20 block w-full h-full">
                        <PixelExplosionSprite />
                      </span>
                    )}
                    {shot === 'miss' && (
                      <span className="relative z-20 block w-full h-full">
                        <PixelSplashSprite />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Overlaid Detailed 8-Bit Pixel-Art Battleships (on Your Board during Placement/Fleet view) */}
            {(phase === 'PLACEMENT' ||
              phase === 'WAITING_OPPONENT' ||
              activeBoardView === 'mine') &&
              myFleet.map((ship) => {
                const isSunk = sunkMyShipIds.has(ship.id);
                const isSelected = phase === 'PLACEMENT' && selectedShipId === ship.id;
                const widthPct =
                  ship.orientation === 'H' ? ship.size * 10 : 10;
                const heightPct =
                  ship.orientation === 'V' ? ship.size * 10 : 10;

                return (
                  <div
                    key={ship.id}
                    draggable={phase === 'PLACEMENT'}
                    onDragStart={(e) => {
                      if (phase !== 'PLACEMENT') return;
                      setSelectedShipId(ship.id);
                      setDraggingShipId(ship.id);
                      e.dataTransfer.setData('text/plain', ship.id);
                      e.dataTransfer.effectAllowed = 'move';
                      playSelectBlip(600);
                    }}
                    onDragEnd={() => {
                      setDraggingShipId(null);
                      setHoverCell(null);
                    }}
                    onClick={(e) => {
                      if (phase !== 'PLACEMENT') return;
                      e.stopPropagation();
                      setSelectedShipId(ship.id);
                      playSelectBlip(640);
                    }}
                    style={{
                      left: `${ship.col * 10}%`,
                      top: `${ship.row * 10}%`,
                      width: `${widthPct}%`,
                      height: `${heightPct}%`,
                    }}
                    title={
                      phase === 'PLACEMENT'
                        ? `${ship.name} [${ship.size}] — Drag or click cell to move, R to rotate`
                        : `${ship.name} [${ship.size}]`
                    }
                    className={`absolute z-10 p-[1px] ${
                      phase === 'PLACEMENT'
                        ? 'cursor-grab active:cursor-grabbing'
                        : 'pointer-events-none'
                    }`}
                  >
                    <PixelBattleshipSprite
                      shipId={ship.id}
                      length={ship.size}
                      orientation={ship.orientation}
                      sunk={isSunk}
                      selected={isSelected}
                    />
                  </div>
                );
              })}

            {/* Show Sunk Enemy Ships on Enemy Radar (in VS AI mode) */}
            {phase !== 'PLACEMENT' &&
              activeBoardView === 'enemy' &&
              !isLiveMultiplayer &&
              aiFleet
                .filter((s) => sunkEnemyShipIds.includes(s.id))
                .map((ship) => (
                  <div
                    key={ship.id}
                    style={{
                      left: `${ship.col * 10}%`,
                      top: `${ship.row * 10}%`,
                      width: `${ship.orientation === 'H' ? ship.size * 10 : 10}%`,
                      height: `${ship.orientation === 'V' ? ship.size * 10 : 10}%`,
                    }}
                    className="absolute z-10 p-[1px] pointer-events-none opacity-80"
                  >
                    <PixelBattleshipSprite
                      shipId={ship.id}
                      length={ship.size}
                      orientation={ship.orientation}
                      sunk
                    />
                  </div>
                ))}
          </div>
        </div>
      </div>

      {/* ===== PLACEMENT CONTROLS OR COMBAT FLEET TRACKER ===== */}
      {phase === 'PLACEMENT' ? (
        <div className="space-y-2">
          {/* 5 Selectable Pixel Ship Dock */}
          <div className="grid grid-cols-5 gap-1">
            {myFleet.map((ship) => {
              const active = selectedShipId === ship.id;
              return (
                <button
                  key={ship.id}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    setSelectedShipId(ship.id);
                    setDraggingShipId(ship.id);
                    e.dataTransfer.setData('text/plain', ship.id);
                    playSelectBlip(600);
                  }}
                  onDragEnd={() => {
                    setDraggingShipId(null);
                    setHoverCell(null);
                  }}
                  onClick={() => {
                    setSelectedShipId(ship.id);
                    playSelectBlip(640);
                  }}
                  className={`px-1 py-1.5 border text-center transition-colors ${
                    active
                      ? 'bg-[#FF6B00]/20 border-[#FACC15] text-white'
                      : 'bg-[#0E1624] border-white/12 text-slate-300 hover:border-white/30'
                  }`}
                >
                  <div className="font-pixel text-[6.5px] truncate">{ship.name}</div>
                  <div className="font-mono text-[9px] text-sky-300 mt-0.5">
                    [{ship.size}] {ship.orientation}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Rotate (R), Randomize Fleet, and Lock Fleet / Ready */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={handleRotateSelected}
              className="pixel-btn py-2 px-2 bg-[#162235] hover:bg-[#1E2F4A] border border-sky-400/50 text-sky-200 font-pixel text-[7.5px] flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <RotateCw className="w-3 h-3 shrink-0" />
              <span>ROTATE (R)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMyFleet(generateRandomFleet());
                playSelectBlip(700);
              }}
              className="pixel-btn py-2 px-2 bg-[#162235] hover:bg-[#1E2F4A] border border-white/20 text-slate-200 font-pixel text-[7.5px] flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <Shuffle className="w-3 h-3 shrink-0" />
              <span>RANDOMIZE</span>
            </button>

            <button
              type="button"
              onClick={handleLockFleet}
              className="pixel-btn py-2 px-2 bg-[#FF6B00] hover:bg-[#ff7f24] border border-amber-300 text-[#0B0F17] font-pixel text-[7.5px] flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <Check className="w-3 h-3 shrink-0" />
              <span>LOCK FLEET</span>
            </button>
          </div>
          <div className="text-[10px] text-slate-400 text-center">
            Selected: <strong className="text-amber-300">{selectedShip?.name}</strong> · Drag
            ships on the ocean or tap any tile to move.
          </div>
        </div>
      ) : (
        /* Combat Fleet Status Strip */
        <div className="p-2 bg-[#091220] border border-white/12 space-y-1.5">
          <div className="flex items-center justify-between text-[9.5px] font-mono text-slate-400">
            <span>ENEMY FLEET STATUS</span>
            <span>
              {opponentReady && phase === 'WAITING_OPPONENT'
                ? 'Syncing...'
                : `${sunkEnemyShipIds.length}/5 SUNK`}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {FLEET_DEFS.map((def) => {
              const sunk = sunkEnemyShipIds.includes(def.id);
              return (
                <div
                  key={def.id}
                  className={`px-1 py-1 border text-center ${
                    sunk
                      ? 'bg-red-500/20 border-red-500/50 text-red-300 line-through'
                      : 'bg-[#0F1A2C] border-white/10 text-slate-300'
                  }`}
                >
                  <div className="font-pixel text-[6px] truncate">{def.name}</div>
                  <div className="font-mono text-[8.5px] text-slate-400">{def.size}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===== 8-BIT VICTORY / DEFEAT MODAL POP-UP ===== */}
      {phase === 'GAME_OVER' && winner && (
        <div className="absolute inset-0 z-30 bg-[#050810]/85 flex items-center justify-center p-4">
          <div
            className={`animate-pixel-banner w-full max-w-[290px] p-4 bg-[#0D1321] border-2 text-center space-y-3 ${
              winner === 'me'
                ? 'border-[#FF6B00] pixel-frame'
                : 'border-red-500'
            }`}
          >
            <div className="flex justify-center">
              {winner === 'me' ? <PixelTrophySprite /> : <PixelDefeatSprite />}
            </div>

            <div className="space-y-1">
              <div
                className={`font-pixel text-sm ${
                  winner === 'me' ? 'text-[#FF8C3A]' : 'text-red-400'
                }`}
              >
                {winner === 'me' ? 'YOU WIN!' : 'YOU LOSE!'}
              </div>
              <div className="font-pixel text-[9px] text-emerald-400">
                {mode === 'friend'
                  ? winner === 'me'
                    ? '+1 W RECORDED'
                    : '+1 L RECORDED'
                  : winner === 'me'
                    ? 'AI FLEET ELIMINATED'
                    : 'FLEET LOST TO AI'}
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
