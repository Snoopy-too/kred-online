/**
 * Spatial Domain Graph & Support Rule Enforcer for KRED
 */
import { INITIAL_PIECE_COUNTS } from './types.js';

// Returns valid receiver playerIDs for moverId's tile play:
// Must target someone who will still have a tile to continue with, unless it's the last tile of the campaign.
export function getValidReceivers(G, moverId) {
  if (!G || !G.players) return [];
  const mId = String(moverId);
  const allIds = Object.keys(G.players);
  const np = G.numPlayers || allIds.length || 3;
  const tilesPerPlayer = (INITIAL_PIECE_COUNTS[np] || INITIAL_PIECE_COUNTS[3]).TILES_PER_PLAYER;

  const bankLen = (p) => {
    const pl = G.players[p];
    return typeof pl?.bankCount === 'number' ? pl.bankCount : (pl?.bank || []).length;
  };
  const handLen = (p) => {
    const pl = G.players[p];
    return typeof pl?.handCount === 'number' ? pl.handCount : (pl?.hand || []).length;
  };
  const hasOpenSlot = (p) => bankLen(p) < tilesPerPlayer;
  const totalRemainingTiles = allIds.reduce((sum, p) => sum + handLen(p), 0);
  const isLastTileOfCampaign = totalRemainingTiles <= 1;

  if (!isLastTileOfCampaign) {
    const oppWithTiles = allIds.filter((p) => p !== mId && hasOpenSlot(p) && handLen(p) > 0);
    if (oppWithTiles.length > 0) return oppWithTiles;
    if (hasOpenSlot(mId) && handLen(mId) > 1) return [mId];
  }

  const openOpps = allIds.filter((p) => p !== mId && hasOpenSlot(p));
  if (openOpps.length > 0) return openOpps;
  return hasOpenSlot(mId) ? [mId] : [];
}

// Helper to extract player ID and space info from location string like "p1_0", "p2_1", "p3_8"
// Per-domain coordinates: 0 = Office, 1 = Left Rostrum, 2 = Right Rostrum, 3..8 = Seats (left to right)
export function parseLocation(loc) {
  if (!loc) return null;
  if (loc === 'community' || loc.startsWith('community_')) return { type: 'community' };
  const match = loc.match(/^p(\d+)_([0-8])$/);
  if (!match) return null;
  const domainNum = parseInt(match[1], 10);
  const playerId = String(domainNum - 1); // p1 -> '0', p2 -> '1', p3 -> '2'
  const index = parseInt(match[2], 10);
  const type = index === 0 ? 'office' : index <= 2 ? 'rostrum' : 'seat';
  return {
    domainNum,
    playerId,
    type,
    index
  };
}

// Clockwise player order array based on numPlayers ('0', '1', '2'...)
export function getClockwiseOrder(numPlayers) {
  const order = [];
  for (let i = 0; i < numPlayers; i++) {
    order.push(String(i));
  }
  return order;
}

export function getNextPlayer(currentId, numPlayers) {
  const order = getClockwiseOrder(numPlayers);
  const idx = order.indexOf(String(currentId));
  return order[(idx + 1) % order.length];
}

export function getPrevPlayer(currentId, numPlayers) {
  const order = getClockwiseOrder(numPlayers);
  const idx = order.indexOf(String(currentId));
  return order[(idx - 1 + order.length) % order.length];
}

// Ordered list of eligible challengers starting clockwise from receiverId
export function getOrderedChallengers(G) {
  if (!G || !G.pendingPlay) return [];
  const np = G.numPlayers || 3;
  const recIdx = parseInt(G.pendingPlay.receiverId, 10);
  const list = [];
  for (let i = 1; i < np; i++) {
    const candidateIdx = (recIdx + i) % np;
    const candidateId = String(candidateIdx);
    if (
      candidateId !== G.pendingPlay.moverId &&
      candidateId !== G.pendingPlay.receiverId &&
      (G.players[candidateId]?.credibilityNotchesLost || 0) < 3
    ) {
      list.push(candidateId);
    }
  }
  return list;
}

export function getActiveChallenger(G) {
  if (!G || !G.pendingPlay || G.pendingPlay.step !== 'challenge') return null;
  const challengers = getOrderedChallengers(G);
  const remaining = challengers.filter(
    id => !(G.pendingPlay.challengesPassed || []).includes(id)
  );
  return remaining.length > 0 ? remaining[0] : null;
}

export function getPendingPlayActivePlayer(G) {
  if (!G || !G.pendingPlay) return null;
  const { step, receiverId, moverId, successfulChallengerId } = G.pendingPlay;
  if (step === 'receipt') return receiverId;
  if (step === 'challenge') return getActiveChallenger(G);
  if (step === 'reexecute' || step === 'penaltyWithdraw') return moverId;
  if (step === 'receiverReward' || step === 'freeAdvance') return receiverId;
  if (step === 'challengerReward') return successfulChallengerId;
  return null;
}

// Checks if seat A and seat B are adjacent
export function areSeatsAdjacent(locA, locB, numPlayers) {
  const pA = parseLocation(locA);
  const pB = parseLocation(locB);
  if (!pA || !pB || pA.type !== 'seat' || pB.type !== 'seat') return false;

  // Same domain
  if (pA.playerId === pB.playerId) {
    return Math.abs(pA.index - pB.index) === 1;
  }

  // Cross-domain wrapping (nextP is clockwise / to the left; prevP is counter-clockwise / to the right)
  const nextP = getNextPlayer(pA.playerId, numPlayers);
  const prevP = getPrevPlayer(pA.playerId, numPlayers);

  if (pB.playerId === nextP && pA.index === 3 && pB.index === 8) return true;
  if (pB.playerId === prevP && pA.index === 8 && pB.index === 3) return true;

  return false;
}

// Checks if rostrum A and rostrum B are adjacent
export function areRostrumsAdjacent(locA, locB, numPlayers) {
  const pA = parseLocation(locA);
  const pB = parseLocation(locB);
  if (!pA || !pB || pA.type !== 'rostrum' || pB.type !== 'rostrum') return false;

  // Rostrums within same domain are NOT adjacent
  if (pA.playerId === pB.playerId) return false;

  const nextP = getNextPlayer(pA.playerId, numPlayers);
  const prevP = getPrevPlayer(pA.playerId, numPlayers);

  if (pB.playerId === nextP && pA.index === 1 && pB.index === 2) return true;
  if (pB.playerId === prevP && pA.index === 2 && pB.index === 1) return true;

  return false;
}

// Interactive Support Rule Detector — returns first unsupported piece & its legal drop spots
export function findUnsupportedPiece(boardState, numPlayers) {
  if (!boardState) return null;
  for (let p = 0; p < numPlayers; p++) {
    const domainKey = `p${p + 1}`;
    const ownerId = String(p);
    const officeLoc = `${domainKey}_0`;
    const r1Loc = `${domainKey}_1`;
    const r2Loc = `${domainKey}_2`;

    if (boardState[officeLoc] && !boardState[r1Loc] && !boardState[r2Loc]) {
      return { ownerId, from: officeLoc, validDestinations: [r1Loc, r2Loc] };
    }

    const r1Seats = [`${domainKey}_3`, `${domainKey}_4`, `${domainKey}_5`];
    if (boardState[r1Loc] && r1Seats.every(s => !boardState[s])) {
      return { ownerId, from: r1Loc, validDestinations: r1Seats };
    }

    const r2Seats = [`${domainKey}_6`, `${domainKey}_7`, `${domainKey}_8`];
    if (boardState[r2Loc] && r2Seats.every(s => !boardState[s])) {
      return { ownerId, from: r2Loc, validDestinations: r2Seats };
    }
  }
  return null;
}

// Automatic Support Rule Enforcement (used by AI board simulation)
export function enforceSupportRule(boardState, numPlayers) {
  let changed = false;
  const newBoard = JSON.parse(JSON.stringify(boardState));

  for (let p = 0; p < numPlayers; p++) {
    const domainKey = `p${p + 1}`;
    const officeLoc = `${domainKey}_0`;
    const r1Loc = `${domainKey}_1`;
    const r2Loc = `${domainKey}_2`;

    // 1. Office Check: If Office has piece but BOTH rostrums empty -> move Office piece to Rostrum 1
    if (newBoard[officeLoc] && !newBoard[r1Loc] && !newBoard[r2Loc]) {
      newBoard[r1Loc] = newBoard[officeLoc];
      newBoard[officeLoc] = null;
      changed = true;
    }

    // 2. Rostrum 1 Check: If Rostrum 1 has piece but Seats 3, 4, 5 ALL empty -> move to Seat 3
    const f1Seats = [`${domainKey}_3`, `${domainKey}_4`, `${domainKey}_5`].map(s => newBoard[s]);
    if (newBoard[r1Loc] && f1Seats.every(s => s === null)) {
      newBoard[`${domainKey}_3`] = newBoard[r1Loc];
      newBoard[r1Loc] = null;
      changed = true;
    }

    // 3. Rostrum 2 Check: If Rostrum 2 has piece but Seats 6, 7, 8 ALL empty -> move to Seat 6
    const f2Seats = [`${domainKey}_6`, `${domainKey}_7`, `${domainKey}_8`].map(s => newBoard[s]);
    if (newBoard[r2Loc] && f2Seats.every(s => s === null)) {
      newBoard[`${domainKey}_6`] = newBoard[r2Loc];
      newBoard[r2Loc] = null;
      changed = true;
    }
  }

  if (changed) {
    // Recursively enforce if cascades occur
    return enforceSupportRule(newBoard, numPlayers);
  }

  return newBoard;
}

// Victory Condition Checker (Section 8.1)
export function checkVictory(boardState, pId) {
  const domainKey = `p${parseInt(pId, 10) + 1}`;
  const seatsOccupied = [3, 4, 5, 6, 7, 8].every(i => boardState[`${domainKey}_${i}`] !== null);
  const rostrum1Heel = boardState[`${domainKey}_1`]?.type === 'Heel';
  const rostrum2Heel = boardState[`${domainKey}_2`]?.type === 'Heel';
  const officePawn = boardState[`${domainKey}_0`]?.type === 'Pawn';

  return seatsOccupied && rostrum1Heel && rostrum2Heel && officePawn;
}

export function isPlayerActionRequired(pId, gameState) {
  if (!gameState || !gameState.G || !gameState.ctx) return false;

  const { G, ctx } = gameState;
  const pStr = String(pId);

  // 0. Pending Support Drop (owner must move unsupported Office/Rostrum piece down)
  if (G.pendingSupport) {
    return String(G.pendingSupport.ownerId) === pStr;
  }

  // 1. Pending Play Action (Receipt accept/expose, Challenge/pass, Re-execute honest, Penalty withdraw, Free advance)
  if (G.pendingPlay) {
    const activePendingPlayer = getPendingPlayActivePlayer(G);
    return activePendingPlayer !== null && String(activePendingPlayer) === pStr;
  }

  // 2. Draft Phase
  if (ctx.phase === 'draft') {
    const playerPack = G.draftPacks ? G.draftPacks[pStr] : null;
    const hasTilesInPack = Array.isArray(playerPack) && playerPack.length > 0;
    const hasNotSelectedThisRound = !G.draftSelectionsThisRound?.[pStr];
    return hasTilesInPack && hasNotSelectedThisRound;
  }

  // 3. Turn-based Phase (Campaign, Bureaucracy)
  if (ctx.currentPlayer !== undefined && ctx.currentPlayer !== null) {
    return String(ctx.currentPlayer) === pStr;
  }

  return false;
}

