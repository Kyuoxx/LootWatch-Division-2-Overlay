/**
 * Shared reliable acknowledged turn protocol for LootWatch Arcade multiplayer
 * over Supabase Realtime Broadcast (`arcade-room:<matchId>`).
 */

export const ARCADE_ACK_RETRY_MS = 1500;
export const POOL_FRAME_THROTTLE_MS = 50; // 20fps
export const POOL_SHOT_WATCHDOG_MS = 12000; // 12s max simulation cap

export function getArcadeRoomChannelName(matchId: string): string {
  return `arcade-room:${matchId}`;
}

export interface StateSyncPayload<TState> {
  matchId: string;
  turnNumber: number;
  nextActivePlayerId: string;
  senderId: string;
  fullState: TState;
}

export interface AckTurnPayload {
  matchId: string;
  turnNumber: number;
  senderId: string;
}

export interface ResyncRequestPayload {
  matchId: string;
  senderId: string;
  knownTurnNumber: number;
}

export interface ShipPlacementLike {
  id: string;
  size: number;
  row: number;
  col: number;
  orientation: 'H' | 'V';
}

export interface FleetReadyPayload<TShip extends ShipPlacementLike> {
  matchId: string;
  senderId: string;
  fleet: TShip[];
  fleetHash: string;
}

export interface FleetReadyAckPayload {
  matchId: string;
  senderId: string;
  fleetHash: string;
}

export interface PoolFrameBall {
  id: number;
  u: number;
  v: number;
  potted: boolean;
}

export interface PoolShotFramePayload {
  matchId: string;
  turnNumber: number;
  senderId: string;
  seq: number;
  balls: PoolFrameBall[];
  shotStarted?: boolean;
  power?: number;
}

/**
 * Guard against duplicate or stale out-of-order turn packets.
 * Strictly ignores packets with `incomingTurnNumber <= lastAppliedTurn`.
 */
export function shouldApplyIncomingTurn(
  incomingTurnNumber: number,
  lastAppliedTurn: number
): boolean {
  if (!Number.isFinite(incomingTurnNumber) || incomingTurnNumber < 1) {
    return false;
  }
  return incomingTurnNumber > lastAppliedTurn;
}

/**
 * Deterministic 32-bit FNV-1a hash of a Battleship fleet placement so both
 * peers can confirm identical, tamper-free fleet layouts before Turn 1.
 */
export function computeFleetHash(fleet: ShipPlacementLike[]): string {
  const canonical = [...fleet]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((s) => `${s.id}:${s.size}:${s.row},${s.col}:${s.orientation}`)
    .join('|');
  let hash = 0x811c9dc5;
  for (let i = 0; i < canonical.length; i++) {
    hash ^= canonical.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export interface ReliableTurnSender<TState> {
  send: (payload: StateSyncPayload<TState>) => void;
  ack: (turnNumber: number) => void;
  resendCurrent: () => boolean;
  rememberState: (payload: StateSyncPayload<TState>) => void;
  getCurrentPayload: () => StateSyncPayload<TState> | null;
  hasPendingAck: () => boolean;
  cancel: () => void;
}

/**
 * Repeats `STATE_SYNC` every `retryMs` (default 1500ms) until an `ACK_TURN`
 * matching the pending `turnNumber` arrives (or a newer turn supersedes it).
 */
export function createReliableTurnSender<TState>(
  broadcastFn: (payload: StateSyncPayload<TState>) => void,
  retryMs: number = ARCADE_ACK_RETRY_MS
): ReliableTurnSender<TState> {
  let retryTimer: ReturnType<typeof setInterval> | null = null;
  let pendingTurn: number | null = null;
  let currentPayload: StateSyncPayload<TState> | null = null;

  const stopTimer = () => {
    if (retryTimer !== null) {
      clearInterval(retryTimer);
      retryTimer = null;
    }
  };

  return {
    send(payload) {
      stopTimer();
      currentPayload = payload;
      pendingTurn = payload.turnNumber;
      broadcastFn(payload);
      retryTimer = setInterval(() => {
        if (currentPayload && pendingTurn === currentPayload.turnNumber) {
          broadcastFn(currentPayload);
        } else {
          stopTimer();
        }
      }, retryMs);
    },
    ack(turnNumber) {
      if (pendingTurn !== null && turnNumber >= pendingTurn) {
        pendingTurn = null;
        stopTimer();
      }
    },
    resendCurrent() {
      if (!currentPayload) return false;
      broadcastFn(currentPayload);
      return true;
    },
    rememberState(payload) {
      if (!currentPayload || payload.turnNumber >= currentPayload.turnNumber) {
        currentPayload = payload;
      }
    },
    getCurrentPayload() {
      return currentPayload;
    },
    hasPendingAck() {
      return pendingTurn !== null;
    },
    cancel() {
      pendingTurn = null;
      currentPayload = null;
      stopTimer();
    },
  };
}
