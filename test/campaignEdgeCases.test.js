import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from 'boardgame.io/dist/esm/client.js';
import { Local } from 'boardgame.io/dist/esm/multiplayer.js';
import { createKredGame, filterSoloPlayerView } from '../src/game.js';
import { classifyPlay, validateSingleMove } from '../src/domain/moves.js';
import { inferMoveType } from '../src/domain/moveRulesUtils.js';
import { executeBureaucracyActionPayload, getPromotionTargetType, initBureaucracy } from '../src/domain/bureaucracy.js';
import { appendGameLog, expandHistoryPeek } from '../src/domain/gameLog.js';
import { enumerateAffordableBureaucracyOptions } from '../src/ai/bureaucracyDecisions.js';
import { parseLocation, areSeatsAdjacent, areRostrumsAdjacent } from '../src/domain/board.js';
import { computeHotspots } from '../src/components/hotspots/ComputeHotspots.js';
import {
  formatKgnLoc,
  logKgnPhase,
  logKgnCampaignPlay,
  logKgnOutcome,
  logKgnSubLine,
  logKgnReward,
  logKgnBureaucracyAction,
  logKgnBureaucracyEnd,
  logKgnResult,
  exportKgnDocument
} from '../src/domain/kgn.js';

function makeLocalClients(game, matchID) {
  const multiplayer = Local();
  const c0 = Client({ game, numPlayers: 3, matchID, playerID: '0', multiplayer });
  const c1 = Client({ game, numPlayers: 3, matchID, playerID: '1', multiplayer });
  const c2 = Client({ game, numPlayers: 3, matchID, playerID: '2', multiplayer });
  c0.start();
  c1.start();
  c2.start();
  return [c0, c1, c2];
}

describe('campaign edge cases & solo playerView hardening', () => {
  it('resolves 0-cred receiver play directly when no eligible challengers exist', () => {
    const base = createKredGame(3, true);
    const customGame = {
      ...base,
      setup: (arg) => {
        const G = base.setup(arg);
        G.players['0'].hand = ['^0+', '^1+'];
        G.players['1'].credibilityNotchesLost = 3;
        G.players['2'].credibilityNotchesLost = 3;
        G.nextMoverId = '0';
        return G;
      }
    };
    const clients = makeLocalClients(customGame, 'zero-cred-all');
    try {
      clients[0].moves.submitTurnMovesAndTile({
        tileId: '^0+',
        receiverId: '1',
        moves: []
      });
      const state = clients[0].getState();
      assert.equal(state.G.pendingPlay, null);
      assert.equal(state.G.players['1'].bank.length, 1);
      assert.equal(state.G.players['1'].bank[0].faceDown, true);
      assert.equal(state.ctx.currentPlayer, '1');
    } finally {
      clients.forEach(c => c.stop());
    }
  });

  it('allows no-op penaltyWithdraw only when mover has zero legal withdraws', () => {
    const base = createKredGame(3, true);
    const customGame = {
      ...base,
      setup: (arg) => {
        const G = base.setup(arg);
        Object.keys(G.boardState).forEach((k) => {
          if (k.startsWith('p1_')) G.boardState[k] = null;
        });
        G.players['0'].credibilityNotchesLost = 3;
        G.players['0'].pendingPenaltyWithdraw = true;
        G.nextMoverId = '0';
        G.pendingPlay = {
          moverId: '0',
          receiverId: '1',
          tileIdPlayed: '_2+',
          reexecuteTileId: '_2+',
          movesMade: [],
          playType: 'Dishonest',
          whistleblownByReceiver: false,
          successfulChallengerId: '2',
          step: 'penaltyWithdraw',
          challengesPassed: []
        };
        return G;
      }
    };
    const clients = makeLocalClients(customGame, 'noop-withdraw');
    try {
      assert.equal(clients[0].getState().ctx.currentPlayer, '0');
      clients[0].moves.executePenaltyWithdraw(null);
      const state = clients[0].getState();
      assert.equal(state.G.pendingPlay, null);
      assert.equal(state.G.players['0'].pendingPenaltyWithdraw, false);
    } finally {
      clients.forEach(c => c.stop());
    }
  });

  it('rejects null penaltyWithdraw when a legal withdraw exists', () => {
    const base = createKredGame(3, true);
    const customGame = {
      ...base,
      setup: (arg) => {
        const G = base.setup(arg);
        G.players['0'].credibilityNotchesLost = 3;
        G.players['0'].pendingPenaltyWithdraw = true;
        G.nextMoverId = '0';
        G.pendingPlay = {
          moverId: '0',
          receiverId: '1',
          tileIdPlayed: '_2+',
          reexecuteTileId: '_2+',
          movesMade: [],
          playType: 'Dishonest',
          whistleblownByReceiver: false,
          step: 'penaltyWithdraw',
          challengesPassed: []
        };
        return G;
      }
    };
    const clients = makeLocalClients(customGame, 'reject-noop-withdraw');
    try {
      clients[0].moves.executePenaltyWithdraw(null);
      const state = clients[0].getState();
      assert.equal(state.G.pendingPlay?.step, 'penaltyWithdraw');
      assert.equal(state.G.players['0'].pendingPenaltyWithdraw, true);
    } finally {
      clients.forEach(c => c.stop());
    }
  });

  it('ends game cleanly with ctx.gameover when victory is achieved in bureaucracy onEnd', () => {
    const base = createKredGame(3, true);
    const customGame = {
      ...base,
      setup: (arg) => {
        const G = base.setup(arg);
        G.players['0'].hand = [];
        G.players['1'].hand = [];
        G.players['2'].hand = [];
        G.players['0'].bank = [{ tileId: '+9-', faceDown: true }];
        for (let s = 3; s <= 8; s++) {
          G.boardState[`p1_${s}`] = { id: `m_${s}`, type: 'Mark' };
        }
        G.boardState.p1_1 = { id: 'h_1', type: 'Heel' };
        G.boardState.p1_2 = { id: 'h_2', type: 'Heel' };
        G.boardState.p1_0 = { id: 'p_1', type: 'Pawn' };
        return G;
      }
    };
    const clients = makeLocalClients(customGame, 'bureaucracy-win');
    try {
      assert.equal(clients[0].getState().ctx.phase, 'bureaucracy');
      clients[0].moves.endBureaucracyTurn();
      clients[1].moves.endBureaucracyTurn();
      clients[2].moves.endBureaucracyTurn();
      const finalState = clients[0].getState();
      assert.equal(finalState.G.winner, '0');
      assert.deepEqual(finalState.ctx.gameover, { winner: '0' });
    } finally {
      clients.forEach(c => c.stop());
    }
  });

  it('filterSoloPlayerView hides opponent hands, packs, and face-down bank tiles without mutating G', () => {
    const raw = {
      players: {
        '0': { hand: ['-1+'], bank: [{ tileId: '-2+', faceDown: true }], credibilityNotchesLost: 0 },
        '1': { hand: ['^0+', '^1+'], bank: [{ tileId: '_2+', faceDown: true }, { tileId: '_3+', faceDown: false }], credibilityNotchesLost: 0 },
        '2': { hand: ['+4+'], bank: [], credibilityNotchesLost: 3 }
      },
      draftPacks: { '0': ['+5+'], '1': ['-1^', '-2^'], '2': ['^4_'] },
      pendingPlay: {
        moverId: '1',
        receiverId: '2',
        tileIdPlayed: '_5^',
        playType: 'Dishonest',
        step: 'receipt'
      }
    };
    const v0 = filterSoloPlayerView(raw, '0');
    assert.deepEqual(v0.players['0'].hand, ['-1+']);
    assert.deepEqual(v0.players['1'].hand, ['HIDDEN', 'HIDDEN']);
    assert.equal(v0.players['1'].bank[0].tileId, 'HIDDEN');
    assert.equal(v0.players['1'].bank[1].tileId, '_3+');
    assert.deepEqual(v0.draftPacks['1'], ['HIDDEN', 'HIDDEN']);
    assert.equal(v0.pendingPlay.tileIdPlayed, 'HIDDEN');
    assert.equal(v0.pendingPlay.playType, 'HIDDEN');

    // Original G unchanged
    assert.deepEqual(raw.players['1'].hand, ['^0+', '^1+']);
    assert.equal(raw.pendingPlay.tileIdPlayed, '_5^');

    // 0-cred receiver cannot inspect pending tile
    const v2 = filterSoloPlayerView(raw, '2');
    assert.equal(v2.pendingPlay.tileIdPlayed, 'HIDDEN');
  });

  it('classifyPlay treats 1-move subset as Honest when that move eliminates the sole target for the 2nd move', () => {
    const boardState = {};
    for (let p = 1; p <= 3; p++) {
      boardState[`p${p}_0`] = null;
      boardState[`p${p}_1`] = { id: `r1_${p}`, type: 'Mark' };
      boardState[`p${p}_2`] = { id: `r2_${p}`, type: 'Mark' };
      for (let s = 3; s <= 8; s++) {
        boardState[`p${p}_${s}`] = (p === 3 && s === 3)
          ? null
          : { id: `m_${p}_${s}`, type: 'Mark' };
      }
    }
    boardState.community_1 = { id: 'cm_1', type: 'Mark' };
    const community = { marks: 1, heels: 3, pawns: 3 };

    const assistOnly = [{ type: 'Assist', from: 'community_1', to: 'p3_3' }];
    assert.equal(classifyPlay(assistOnly, '+5^', '1', boardState, community, 3), 'Honest');
    assert.equal(classifyPlay([], '+5^', '1', boardState, community, 3), 'Dishonest');
    assert.equal(classifyPlay([{ type: 'Withdraw', from: 'p2_8', to: 'community' }], '+5^', '1', boardState, community, 3), 'Dishonest');
  });

  it('allows Advance to gain a Pawn from community only when no Marks or Heels remain (and respects Max 1 Pawn)', () => {
    const board = { p1_3: null, p1_0: null, community_1: { id: 'cp1', type: 'Pawn' }, community_2: { id: 'ch1', type: 'Heel' } };
    // Heel still in community -> Pawn blocked
    assert.equal(validateSingleMove({ type: 'Advance', from: 'community_1', to: 'p1_3' }, '0', board, { marks: 0, heels: 1, pawns: 1 }, 3).valid, false);
    // Remove Heel (no Marks or Heels left) -> Pawn allowed
    board.community_2 = null;
    assert.equal(validateSingleMove({ type: 'Advance', from: 'community_1', to: 'p1_3' }, '0', board, { marks: 0, heels: 0, pawns: 1 }, 3).valid, true);
    // Already owns a Pawn -> blocked by Max 1 Pawn rule
    board.p1_0 = { id: 'existing_pawn', type: 'Pawn' };
    assert.equal(validateSingleMove({ type: 'Advance', from: 'community_1', to: 'p1_3' }, '0', board, { marks: 0, heels: 0, pawns: 1 }, 3).valid, false);
  });

  it('initBureaucracy records bureaucracyInitialFunding for all players', () => {
    const G = {
      boardState: {},
      players: {
        '0': { bank: [{ tileId: '-1+', faceDown: true }, { tileId: '-2+', faceDown: false }], credibilityNotchesLost: 0 },
        '1': { bank: [{ tileId: '^4-', faceDown: true }], credibilityNotchesLost: 0 }
      }
    };
    initBureaucracy(G);
    assert.equal(G.players['0'].bureaucracyInitialFunding, G.players['0'].funding);
    assert.equal(G.players['1'].bureaucracyInitialFunding, G.players['1'].funding);
    assert.ok(G.players['1'].bureaucracyInitialFunding > 0);
  });

  it('records and exports concise inline KGN with community piece codes, outcomes, and bureaucracy turns', () => {
    const G = {
      numPlayers: 3,
      boardState: {
        p1_8: { id: 'm1', type: 'Mark' },
        p2_8: { id: 'h1', type: 'Heel' },
        p1_0: { id: 'p1', type: 'Pawn' },
        p1_2: { id: 'h2', type: 'Heel' }
      },
      players: {
        '0': { funding: 18, bureaucracyInitialFunding: 18 },
        '1': { funding: 12, bureaucracyInitialFunding: 12 },
        '2': { funding: 6, bureaucracyInitialFunding: 6 }
      },
      history: []
    };
    logKgnPhase(G, 'campaign');
    logKgnCampaignPlay(G, '0', '1', [{ type: 'Advance', from: 'community_1', to: 'p1_8' }]);
    logKgnOutcome(G, 'Q');
    logKgnCampaignPlay(G, '1', '2', [{ type: 'Advance', from: 'community_2', to: 'p2_8' }]);
    logKgnOutcome(G, 'B', { receiverId: '2', tileId: '+9-' });
    logKgnSubLine(G, 'B8>c');
    logKgnSubLine(G, '-B5>c');
    logKgnReward(G, '2');
    logKgnCampaignPlay(G, '2', '0', [{ type: 'Remove', from: 'p1_8', to: 'community' }]);
    logKgnOutcome(G, 'W', { challengerId: '1', tileId: '-3_' });
    logKgnCampaignPlay(G, '0', '2', [{ type: 'Advance', from: 'community_2', to: 'p1_8' }]);
    logKgnOutcome(G, 'G', { challengerId: '1', tileId: '-4_' });
    logKgnSubLine(G, 'C7>c');
    logKgnReward(G, 'B7>h');
    logKgnPhase(G, 'bureaucracy');
    logKgnBureaucracyAction(G, '0', { actionType: 'PROMOTE_SEAT', targetLoc: 'p1_8', pieceType: 'Heel' });
    logKgnBureaucracyAction(G, '0', { actionType: 'PROMOTE_ROSTRUM', targetLoc: 'p1_2', pieceType: 'Pawn' });
    logKgnBureaucracyAction(G, '0', { actionType: 'PROMOTE_OFFICE', targetLoc: 'p1_0', pieceType: 'Pawn' });
    logKgnBureaucracyEnd(G, '0');
    logKgnPhase(G, 'bureaucracy');
    logKgnBureaucracyEnd(G, '1');
    G.winner = '0';
    logKgnResult(G);

    const doc = exportKgnDocument(G, (id) => ['Josh', 'Vance', 'Thorne'][parseInt(id, 10)]);
    assert.ok(doc.includes('[Format "KGN 1.0"]'));
    assert.ok(doc.includes('[A "Josh"]'));
    assert.ok(doc.includes('[Result "A"]'));
    assert.ok(doc.includes('1.A m>A8 @B'));
    assert.ok(doc.includes('2.B h>B8 @C! [+9-] B8>c -B5>c +2'));
    assert.ok(doc.includes('3.C A8>c @A B? [-3_]'));
    assert.ok(doc.includes('4.A m>A8 @C B! [-4_] C7>c +B7>h'));
    assert.ok(doc.includes('$1.A(18) A8>h A2>p A0>p'));
    assert.ok(doc.includes('$2.B(12) # A'));
  });

  it('promotes a Mark directly to a Pawn for a single promotion cost when no Heels remain in community', () => {
    // When Heels exist in community, Mark promotes to Heel (not Pawn)
    assert.equal(getPromotionTargetType('Mark', { marks: 0, heels: 1, pawns: 1 }, false), 'Heel');
    // When no Heels remain, Mark promotes directly to Pawn (respecting Max 1 Pawn and community Pawns)
    assert.equal(getPromotionTargetType('Mark', { marks: 0, heels: 0, pawns: 1 }, false), 'Pawn');
    assert.equal(getPromotionTargetType('Mark', { marks: 0, heels: 0, pawns: 1 }, true), null);
    assert.equal(getPromotionTargetType('Mark', { marks: 0, heels: 0, pawns: 0 }, false), null);

    // Executing PROMOTE_SEAT / PROMOTE_ROSTRUM / PROMOTE_OFFICE swaps Mark with community Pawn and updates counts
    for (const [actionType, loc] of [['PROMOTE_SEAT', 'p1_3'], ['PROMOTE_ROSTRUM', 'p1_1'], ['PROMOTE_OFFICE', 'p1_0']]) {
      const G = {
        numPlayers: 3,
        players: { '0': { funding: 18 } },
        community: { marks: 2, heels: 0, pawns: 1 },
        boardState: {
          [loc]: { id: 'm1', type: 'Mark' },
          community_1: { id: 'cp1', type: 'Pawn' }
        }
      };
      assert.equal(executeBureaucracyActionPayload(G, '0', { actionType, targetLoc: loc }), true);
      assert.equal(G.boardState[loc].type, 'Pawn');
      assert.equal(G.boardState.community_1.type, 'Mark');
      assert.deepEqual(G.community, { marks: 3, heels: 0, pawns: 0 });
    }

    // AI enumerator includes direct Mark -> Pawn promotion at single seat promotion price
    const opts = enumerateAffordableBureaucracyOptions({
      botId: '0',
      numPlayers: 3,
      players: { '0': { funding: 6, credibilityNotchesLost: 0 } },
      community: { marks: 0, heels: 0, pawns: 1 },
      boardState: {
        p1_3: { id: 'm1', type: 'Mark' },
        community_1: { id: 'cp1', type: 'Pawn' }
      }
    }, 'funding');
    const promo = opts.find(o => o.payload.actionType === 'PROMOTE_SEAT' && o.payload.targetLoc === 'p1_3');
    assert.ok(promo);
    assert.equal(promo.meta.fromType, 'Mark');
    assert.equal(promo.meta.toType, 'Pawn');
    assert.equal(promo.meta.cost, 6);
  });

  it('game log snapshots capture hands, banks, and drop zones and respect filterSoloPlayerView', () => {
    const G = {
      boardState: { p1_3: { id: 'm1', type: 'Mark' } },
      players: {
        '0': { hand: ['+9-', '-1+'], bank: [{ tileId: '^1+', faceDown: true }], credibilityNotchesLost: 1 },
        '1': { hand: ['_8-'], bank: [{ tileId: '+5+', faceDown: true }, { tileId: '-3_', faceDown: false }], credibilityNotchesLost: 0 }
      },
      pendingPlay: { step: 'receipt', moverId: '0', receiverId: '1', tileIdPlayed: '+6^' },
      history: []
    };
    appendGameLog(G, 'Player 0 played a tile to Player 1.', 'play');

    // Mutate live state afterwards and verify peek restores the snapshot
    G.players['0'].hand = [];
    G.players['1'].bank = [];
    G.pendingPlay = null;

    const filtered = filterSoloPlayerView(G, '0');
    const peek = expandHistoryPeek(filtered, 1);
    assert.equal(peek.active, true);
    assert.equal(peek.hasTiles, true);
    assert.deepEqual(peek.G.players['0'].hand, ['+9-', '-1+']);
    assert.deepEqual(peek.G.players['1'].hand, ['HIDDEN']);
    assert.deepEqual(peek.G.players['1'].bank, [
      { tileId: 'HIDDEN', faceDown: true },
      { tileId: '-3_', faceDown: false }
    ]);
    assert.deepEqual(peek.G.pendingPlay, { step: 'receipt', receiverId: '1' });
  });

  it('inferMoveType respects stagedMoves when a Withdraw returns a Mark before a Heel Assist', () => {
    const boardAfterWithdraw = {
      p1_3: null,
      p2_4: null,
      community_1: { id: 'm_withdrawn', type: 'Mark' },
      community_2: { id: 'h_avail', type: 'Heel' }
    };
    const staged = [{ type: 'Withdraw', from: 'p1_3', to: 'community_1', pieceId: 'm_withdrawn' }];
    const inferred = inferMoveType('community_2', 'p2_4', '0', boardAfterWithdraw, { marks: 1, heels: 1, pawns: 0 }, 3, staged, '+8-', true);
    assert.equal(inferred, 'Assist');
  });

  it('single-digit domain coordinates (0=office, 1-2=rostrums L/R, 3-8=seats L->R) align across rules, KGN, and 3P/4P/5P hotspots', () => {
    assert.deepEqual(parseLocation('p1_0'), { domainNum: 1, playerId: '0', type: 'office', index: 0 });
    assert.deepEqual(parseLocation('p1_1'), { domainNum: 1, playerId: '0', type: 'rostrum', index: 1 });
    assert.deepEqual(parseLocation('p1_2'), { domainNum: 1, playerId: '0', type: 'rostrum', index: 2 });
    assert.deepEqual(parseLocation('p2_3'), { domainNum: 2, playerId: '1', type: 'seat', index: 3 });
    assert.deepEqual(parseLocation('p3_8'), { domainNum: 3, playerId: '2', type: 'seat', index: 8 });
    assert.equal(parseLocation('p1_office'), null);
    assert.equal(parseLocation('p1_seat1'), null);

    // KGN formatting
    assert.equal(formatKgnLoc('p1_0'), 'A0');
    assert.equal(formatKgnLoc('p1_1'), 'A1');
    assert.equal(formatKgnLoc('p1_2'), 'A2');
    assert.equal(formatKgnLoc('p1_8'), 'A8');
    assert.equal(formatKgnLoc('p3_3'), 'C3');
    assert.equal(formatKgnLoc('community_1'), 'c');

    // Adjacency (nextP is to the left, prevP is to the right)
    assert.equal(areSeatsAdjacent('p1_3', 'p1_4', 3), true);
    assert.equal(areSeatsAdjacent('p1_3', 'p1_5', 3), false);
    assert.equal(areSeatsAdjacent('p1_3', 'p2_8', 3), true);
    assert.equal(areSeatsAdjacent('p1_8', 'p3_3', 3), true);
    assert.equal(areSeatsAdjacent('p1_8', 'p2_3', 3), false);
    assert.equal(areRostrumsAdjacent('p1_1', 'p1_2', 3), false);
    assert.equal(areRostrumsAdjacent('p1_1', 'p2_2', 3), true);
    assert.equal(areRostrumsAdjacent('p1_2', 'p3_1', 3), true);

    // Physical left-to-right verification on bottom-facing domains of 3P (p3), 4P (p3), 5P (p4)
    for (const [np, bottomDomain] of [[3, 'p3'], [4, 'p3'], [5, 'p4']]) {
      const hs = computeHotspots(np);
      const x = (k) => parseFloat(hs[k].left);
      assert.ok(x(`${bottomDomain}_1`) < x(`${bottomDomain}_2`), `${np}P: left rostrum (1) must be left of right rostrum (2)`);
      for (let s = 3; s < 8; s++) {
        assert.ok(x(`${bottomDomain}_${s}`) < x(`${bottomDomain}_${s + 1}`), `${np}P: seat ${s} must be left of seat ${s + 1}`);
      }
    }
  });

  it('player holding ^0+ starts the next campaign after bureaucracy regardless of previous nextMoverId', () => {
    const baseGame = createKredGame(3, true);
    const customGame = {
      ...baseGame,
      setup: (args, setupData) => {
        const G = baseGame.setup(args, setupData);
        G.nextMoverId = '0';
        G.players['0'].hand = [];
        G.players['1'].hand = [];
        G.players['2'].hand = [];
        G.players['0'].bank = [{ tileId: '_2+', faceDown: true }];
        G.players['1'].bank = [{ tileId: '_3+', faceDown: true }];
        G.players['2'].bank = [{ tileId: '^0+', faceDown: true }];
        return G;
      }
    };

    const client = Client({ game: customGame, numPlayers: 3 });
    client.start();
    assert.equal(client.getState().ctx.phase, 'bureaucracy');

    for (let i = 0; i < 3; i++) {
      const actor = client.getState().ctx.currentPlayer;
      client.updatePlayerID(actor);
      client.moves.endBureaucracyTurn();
    }

    const after = client.getState();
    assert.equal(after.ctx.phase, 'campaign');
    assert.equal(after.G.nextMoverId, '2');
    assert.equal(after.ctx.currentPlayer, '2');
  });
});
