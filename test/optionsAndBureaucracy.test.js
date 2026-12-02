import test from 'node:test';
import assert from 'node:assert/strict';
import { Client } from 'boardgame.io/dist/esm/client.js';
import { createKredGame, filterSoloPlayerView } from '../src/game.js';
import { validateMoveCombination } from '../src/domain/moves.js';
import { getRemainingAllowedMoveTypes } from '../src/domain/moveRulesUtils.js';
import { MOVE_TYPES } from '../src/domain/types.js';
import { TILES } from '../src/domain/types.js';

function runServerSetup(setupData = {}, numPlayers = 3) {
  const game = createKredGame();
  return game.setup(
    { ctx: { numPlayers }, random: { Shuffle: (arr) => [...arr] } },
    setupData
  );
}

test('game options default to false and work independently via setupData', () => {
  const def = runServerSetup({});
  assert.equal(def.players['0'].hand.length, 0);
  assert.ok(def.draftPacks['0'].length > 0);
  assert.equal(def.expertMode, false);

  const skipOnly = runServerSetup({ skipDraft: true, expertMode: false });
  assert.ok(skipOnly.players['0'].hand.length > 0);
  assert.equal(skipOnly.draftPacks['0'].length, 0);
  assert.equal(skipOnly.expertMode, false);

  const expertOnly = runServerSetup({ skipDraft: false, expertMode: true });
  assert.equal(expertOnly.players['0'].hand.length, 0);
  assert.ok(expertOnly.draftPacks['0'].length > 0);
  assert.equal(expertOnly.expertMode, true);

  const both = runServerSetup({ skipDraft: true, expertMode: true });
  assert.ok(both.players['0'].hand.length > 0);
  assert.equal(both.draftPacks['0'].length, 0);
  assert.equal(both.expertMode, true);
});

test('submitBureaucracyTurn applies batched actions, records replay, and rolls back invalid batches', () => {
  const fundedTiles = Object.keys(TILES).filter((id) => (TILES[id]?.funding || 0) >= 2).slice(0, 6);
  const game = createKredGame(3, true);
  const origSetup = game.setup;
  game.setup = (args, setupData) => {
    const G = origSetup(args, setupData);
    for (const pId of Object.keys(G.players)) {
      G.players[pId].hand = [];
      G.players[pId].bank = pId === '0'
        ? fundedTiles.map((tileId) => ({ tileId, faceDown: true }))
        : [];
    }
    G.players['0'].credibilityNotchesLost = 1;
    return G;
  };

  const client = Client({ game, numPlayers: 3 });
  client.start();
  let state = client.getState();
  assert.equal(state.ctx.phase, 'bureaucracy');
  assert.equal(state.ctx.currentPlayer, '0');
  const startFunding = state.G.players['0'].funding;
  assert.ok(startFunding >= 8, `Expected funding >= 8, got ${startFunding}`);

  // Invalid batch must roll back completely
  client.moves.submitBureaucracyTurn([
    { actionType: 'RESTORE_CRED' },
    { actionType: 'PROMOTE_OFFICE', targetLoc: 'p1_0' }
  ]);
  state = client.getState();
  assert.equal(state.ctx.currentPlayer, '0');
  assert.equal(state.G.players['0'].funding, startFunding);
  assert.equal(state.G.players['0'].credibilityNotchesLost, 1);

  // Valid batch: restore credibility + organize Mark from p1_7 to p1_8
  client.moves.submitBureaucracyTurn([
    { actionType: 'RESTORE_CRED' },
    { actionType: 'BASIC_ACTION', subAction: { type: 'Organize', from: 'p1_7', to: 'p1_8' } }
  ]);
  state = client.getState();
  assert.equal(state.G.players['0'].credibilityNotchesLost, 0);
  assert.equal(state.G.boardState['p1_7'], null);
  assert.equal(state.G.boardState['p1_8']?.type, 'Mark');
  assert.equal(state.G.lastBureaucracyReplay?.playerId, '0');
  assert.equal(state.G.lastBureaucracyReplay?.movesMade?.length, 1);
  assert.notEqual(state.ctx.currentPlayer, '0');
});

test('Expert Mode commits piece moves and tile drops live to server and locks them', () => {
  const game = createKredGame(3, true, { expertMode: true });
  const client = Client({ game, numPlayers: 3 });
  client.start();
  let state = client.getState();
  const mover = state.ctx.currentPlayer;
  const receiver = String((Number(mover) + 1) % 3);
  const otherReceiver = String((Number(mover) + 2) % 3);
  const moverDomain = `p${Number(mover) + 1}`;
  const tileId = state.G.players[mover].hand[0];

  // Piece move commits live immediately
  client.moves.commitExpertMove({ type: 'Organize', from: `${moverDomain}_7`, to: `${moverDomain}_8` });
  state = client.getState();
  assert.equal(state.G.boardState[`${moverDomain}_7`], null);
  assert.equal(state.G.boardState[`${moverDomain}_8`]?.type, 'Mark');
  assert.equal(state.G.liveTurn?.moves?.length, 1);

  // Tile drop immediately finalizes the turn and passes to receiver
  client.moves.commitExpertTileDrop({ tileId, receiverId: receiver });
  state = client.getState();
  assert.equal(state.G.liveTurn, null);
  assert.equal(state.G.players[mover].hand.includes(tileId), false);
  assert.equal(state.G.pendingPlay?.step, 'receipt');
  assert.equal(state.G.pendingPlay?.receiverId, receiver);
  assert.equal(state.G.pendingPlay?.alreadyAnimatedLive, true);
  assert.equal(state.ctx.currentPlayer, receiver);
});

test('playing a tile to yourself auto-accepts and goes straight to challenge (or bank if no challengers)', () => {
  const game = createKredGame(3, true);
  const origSetup = game.setup;
  game.setup = (args, setupData) => {
    const G = origSetup(args, setupData);
    // Make player 0 the only valid receiver (opponents have empty hands)
    G.players['1'].hand = [];
    G.players['2'].hand = [];
    G.nextMoverId = '0';
    return G;
  };
  const client = Client({ game, numPlayers: 3 });
  client.start();
  let state = client.getState();
  const tileId = state.G.players['0'].hand[0];

  client.moves.submitTurnMovesAndTile({ tileId, receiverId: '0', moves: [] });
  state = client.getState();
  assert.equal(state.G.pendingPlay?.step, 'challenge');
  assert.notEqual(state.ctx.currentPlayer, '0');
});

test('Expert Mode last-tile drop stays in campaign until finished and challenged', () => {
  const game = createKredGame(3, true, { expertMode: true });
  const origSetup = game.setup;
  game.setup = (args, setupData) => {
    const G = origSetup(args, setupData);
    G.players['0'].hand = [G.players['0'].hand[0]];
    G.players['1'].hand = [];
    G.players['2'].hand = [];
    G.nextMoverId = '0';
    return G;
  };
  const client = Client({ game, numPlayers: 3 });
  client.start();
  let state = client.getState();
  const lastTile = state.G.players['0'].hand[0];

  client.moves.commitExpertTileDrop({ tileId: lastTile, receiverId: '1' });
  state = client.getState();
  assert.equal(state.ctx.phase, 'campaign');
  assert.equal(state.G.liveTurn, null);
  assert.equal(state.G.pendingPlay?.step, 'receipt');
  assert.equal(state.ctx.currentPlayer, '1');

  client.moves.acceptTile();
  state = client.getState();
  assert.equal(state.ctx.phase, 'campaign');
  assert.equal(state.G.pendingPlay?.step, 'challenge');
  assert.equal(state.ctx.currentPlayer, '2');

  client.moves.passChallenge();
  state = client.getState();
  assert.equal(state.G.players['1'].bank.some(b => b.tileId === lastTile), true);
  assert.equal(state.ctx.phase, 'bureaucracy');
});

test('Remove+Withdraw and Influence+Organize are disallowed as illegal move combinations', () => {
  const game = createKredGame(3, true);
  const G = game.setup({ ctx: { numPlayers: 3 }, random: { Shuffle: (a) => [...a] } });
  assert.equal(
    validateMoveCombination(
      [
        { type: MOVE_TYPES.REMOVE, from: 'p2_7', to: 'community' },
        { type: MOVE_TYPES.WITHDRAW, from: 'p1_7', to: 'community' }
      ],
      '0',
      G.boardState,
      G.community,
      3
    ).valid,
    false
  );
  assert.equal(
    validateMoveCombination(
      [
        { type: MOVE_TYPES.INFLUENCE, from: 'p2_7', to: 'p2_8' },
        { type: MOVE_TYPES.ORGANIZE, from: 'p1_7', to: 'p1_8' }
      ],
      '0',
      G.boardState,
      G.community,
      3
    ).valid,
    false
  );
  assert.equal(getRemainingAllowedMoveTypes('', [{ type: MOVE_TYPES.REMOVE }]).includes(MOVE_TYPES.WITHDRAW), false);
  assert.equal(getRemainingAllowedMoveTypes('', [{ type: MOVE_TYPES.INFLUENCE }]).includes(MOVE_TYPES.ORGANIZE), false);
});

test('Challenged dishonest self-play keeps tile face-down (funding) and applies penalty withdraw at 0 cred', () => {
  const game = createKredGame(3, true);
  const origSetup = game.setup;
  game.setup = (args, setupData) => {
    const G = origSetup(args, setupData);
    G.players['0'].hand = ['_6-', '_2+']; // '_6-' is Withdraw; playing 0 moves is Dishonest
    G.players['0'].credibilityNotchesLost = 3; // 0 credibility
    G.players['1'].hand = [];
    G.players['2'].hand = [];
    G.nextMoverId = '0';
    return G;
  };
  const client = Client({ game, numPlayers: 3 });
  client.start();
  client.moves.submitTurnMovesAndTile({ tileId: '_6-', receiverId: '0', moves: [] });
  let state = client.getState();
  assert.equal(state.G.pendingPlay?.step, 'challenge');

  client.moves.challengeTile();
  state = client.getState();
  const banked = state.G.players['0'].bank.find(b => b.tileId === '_6-');
  assert.equal(banked?.faceDown, true);
  assert.equal(state.G.players['0'].pendingPenaltyWithdraw, true);
});

test('submitBureaucracyTurn logs per-action promotion piece types before later moves vacate the spot', () => {
  const game = createKredGame(3, true);
  const origSetup = game.setup;
  game.setup = (args, setupData) => {
    const G = origSetup(args, setupData);
    for (const pId of Object.keys(G.players)) {
      G.players[pId].hand = [];
      G.players[pId].bank = pId === '0'
        ? ['+9-', '_8-', '+7-', '_6-'].map((tileId) => ({ tileId, faceDown: true }))
        : [];
    }
    G.boardState.p1_3 = { id: 'm3', type: 'Mark' };
    G.boardState.p1_4 = { id: 'm4', type: 'Mark' };
    G.boardState.p1_1 = null;
    G.players['0'].credibilityNotchesLost = 3;
    return G;
  };

  const client = Client({ game, numPlayers: 3 });
  client.start();
  client.updatePlayerID('0');
  client.moves.submitBureaucracyTurn([
    { actionType: 'PROMOTE_SEAT', targetLoc: 'p1_3' },
    { actionType: 'PROMOTE_SEAT', targetLoc: 'p1_3' },
    { actionType: 'BASIC_ACTION', subAction: { type: 'Advance', from: 'p1_3', to: 'p1_1' } },
    { actionType: 'RESTORE_CRED' },
    { actionType: 'RESTORE_CRED' },
    { actionType: 'RESTORE_CRED' }
  ]);

  const state = client.getState();
  const kgnLine = state.G.kgnLines[state.G.kgnLines.length - 1]?.text || '';
  assert.equal(kgnLine, '$1.A(30) A3>h A3>p A3>A1 +3');
});
