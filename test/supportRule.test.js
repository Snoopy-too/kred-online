import test from 'node:test';
import assert from 'node:assert/strict';
import { Client } from 'boardgame.io/dist/esm/client.js';
import { createKredGame } from '../src/game.js';
import { buildBotObservation } from '../src/ai/observation.js';
import { decideAction } from '../src/ai/decisions.js';
import { PIECE_TYPES } from '../src/domain/types.js';

function createCampaignClient(setupMutator) {
  const baseGame = createKredGame(3, true);
  const game = {
    ...baseGame,
    setup: (args, setupData) => {
      const G = baseGame.setup(args, setupData);
      if (setupMutator) setupMutator(G);
      return G;
    }
  };
  const client = Client({ game, numPlayers: 3 });
  client.start();
  return client;
}

function resolveQuietIsKept(client, receiverId, challengerId) {
  client.updatePlayerID(receiverId);
  client.moves.acceptTile();
  client.updatePlayerID(challengerId);
  client.moves.passChallenge();
}

test('Office piece with no rostrum support waits until Quiet is Kept, then lets owner choose Rostrum 1 or 2', () => {
  const client = createCampaignClient((G) => {
    G.nextMoverId = '0';
    G.players['0'].hand = ['_6-', '-2+']; // '_6-' is Withdraw
    G.boardState.p1_0 = { id: 'p1_pawn', type: PIECE_TYPES.PAWN };
    G.boardState.p1_1 = { id: 'p1_heel1', type: PIECE_TYPES.HEEL };
    G.boardState.p1_2 = null;
    G.boardState.p1_3 = { id: 's3', type: PIECE_TYPES.MARK };
    G.boardState.p1_4 = null;
    G.boardState.p1_5 = null;
    G.boardState.p1_6 = { id: 's6', type: PIECE_TYPES.MARK };
  });

  // Player 0 withdraws Rostrum 1 -> Seat 4, leaving Office unsupported
  client.updatePlayerID('0');
  client.moves.submitTurnMovesAndTile({
    tileId: '_6-',
    receiverId: '1',
    moves: [{ type: 'Withdraw', from: 'p1_1', to: 'p1_4' }]
  });

  // Support drop must NOT trigger before tile resolves
  let state = client.getState();
  assert.equal(state.G.pendingSupport, null);
  assert.equal(state.G.pendingPlay.step, 'receipt');
  assert.equal(state.ctx.currentPlayer, '1');

  // Quiet is Kept -> now Player 0 chooses Rostrum 1 or 2
  resolveQuietIsKept(client, '1', '2');
  state = client.getState();
  assert.equal(state.ctx.currentPlayer, '0');
  assert.ok(state.G.pendingSupport);
  assert.equal(state.G.pendingSupport.ownerId, '0');
  assert.equal(state.G.pendingSupport.from, 'p1_0');
  assert.deepEqual(state.G.pendingSupport.validDestinations, ['p1_1', 'p1_2']);

  // Owner chooses Rostrum 2
  client.updatePlayerID('0');
  client.moves.resolveSupportDrop('p1_2');
  state = client.getState();
  assert.equal(state.G.pendingSupport, null);
  assert.equal(state.G.boardState.p1_0, null);
  assert.equal(state.G.boardState.p1_2?.id, 'p1_pawn');
  assert.equal(state.ctx.currentPlayer, '1');
});

test('Cascading drop after Witch Hunt: Office -> unsupported Rostrum 1 -> owner chooses Seat 3, 4, or 5', () => {
  const client = createCampaignClient((G) => {
    G.nextMoverId = '0';
    G.players['0'].hand = ['_6-', '-2+']; // '_6-' is honest Withdraw
    G.boardState.p1_0 = { id: 'p1_pawn', type: PIECE_TYPES.PAWN };
    G.boardState.p1_1 = null;
    G.boardState.p1_2 = { id: 'p1_heel2', type: PIECE_TYPES.HEEL };
    G.boardState.p1_3 = null;
    G.boardState.p1_4 = null;
    G.boardState.p1_5 = null;
    G.boardState.p1_6 = null;
    G.boardState.p1_7 = { id: 's7', type: PIECE_TYPES.MARK };
    G.boardState.p1_8 = null;
  });

  client.updatePlayerID('0');
  client.moves.submitTurnMovesAndTile({
    tileId: '_6-',
    receiverId: '1',
    moves: [{ type: 'Withdraw', from: 'p1_2', to: 'p1_6' }]
  });

  // Receiver accepts, Player 2 challenges an honest play -> Witch Hunt!
  client.updatePlayerID('1');
  client.moves.acceptTile();
  client.updatePlayerID('2');
  client.moves.challengeTile();

  // Now Player 0 picks Rostrum 1 (whose seats 3-5 are empty -> cascades!)
  client.updatePlayerID('0');
  client.moves.resolveSupportDrop('p1_1');
  let state = client.getState();
  assert.ok(state.G.pendingSupport);
  assert.equal(state.G.pendingSupport.from, 'p1_1');
  assert.deepEqual(state.G.pendingSupport.validDestinations, ['p1_3', 'p1_4', 'p1_5']);

  // Owner chooses Seat 5
  client.moves.resolveSupportDrop('p1_5');
  state = client.getState();
  assert.equal(state.G.pendingSupport, null);
  assert.equal(state.G.boardState.p1_1, null);
  assert.equal(state.G.boardState.p1_5?.id, 'p1_pawn');
  assert.equal(state.ctx.currentPlayer, '1');
});

test('Opponent owns unsupported Rostrum piece and chooses seat after Quiet is Kept', () => {
  const client = createCampaignClient((G) => {
    G.nextMoverId = '0';
    G.players['0'].hand = ['-3_', '-2+']; // '-3_' is Remove
    G.boardState.p2_1 = { id: 'p2_heel', type: PIECE_TYPES.HEEL };
    G.boardState.p2_3 = { id: 'p2_m3', type: PIECE_TYPES.MARK };
    G.boardState.p2_4 = null;
    G.boardState.p2_5 = null;
  });

  // Player 0 Removes Player 1's last supporting seat Mark
  client.updatePlayerID('0');
  client.moves.submitTurnMovesAndTile({
    tileId: '-3_',
    receiverId: '2',
    moves: [{ type: 'Remove', from: 'p2_3', to: 'community' }]
  });

  // Not triggered yet during receipt/challenge
  assert.equal(client.getState().G.pendingSupport, null);

  // Quiet is Kept (receiver 2 accepts, challenger 1 passes)
  resolveQuietIsKept(client, '2', '1');

  let state = client.getState();
  assert.ok(state.G.pendingSupport);
  assert.equal(state.G.pendingSupport.ownerId, '1');
  assert.equal(state.ctx.currentPlayer, '1');
  assert.deepEqual(state.G.pendingSupport.validDestinations, ['p2_3', 'p2_4', 'p2_5']);

  // Player 1 (owner) chooses Seat 4
  client.updatePlayerID('1');
  client.moves.resolveSupportDrop('p2_4');

  state = client.getState();
  assert.equal(state.G.pendingSupport, null);
  assert.equal(state.G.boardState.p2_1, null);
  assert.equal(state.G.boardState.p2_4?.id, 'p2_heel');
  assert.equal(state.ctx.currentPlayer, '2');
});

test('AI prefers supported Rostrum over unsupported Rostrum when dropping from Office', () => {
  const client = createCampaignClient((G) => {
    G.nextMoverId = '0';
    G.players['0'].hand = ['_6-', '-2+'];
    G.boardState.p1_0 = { id: 'p1_pawn', type: PIECE_TYPES.PAWN };
    G.boardState.p1_1 = null;
    G.boardState.p1_2 = { id: 'p1_heel2', type: PIECE_TYPES.HEEL };
    G.boardState.p1_3 = null;
    G.boardState.p1_4 = null;
    G.boardState.p1_5 = null;
    G.boardState.p1_6 = { id: 's6', type: PIECE_TYPES.MARK };
    G.boardState.p1_7 = null;
    G.boardState.p1_8 = null;
  });

  client.updatePlayerID('0');
  client.moves.submitTurnMovesAndTile({
    tileId: '_6-',
    receiverId: '1',
    moves: [{ type: 'Withdraw', from: 'p1_2', to: 'p1_7' }]
  });
  resolveQuietIsKept(client, '1', '2');

  const state = client.getState();
  const obs = buildBotObservation(state.G, state.ctx, '0');
  const decision = decideAction(obs, {});
  assert.equal(decision.move, 'resolveSupportDrop');
  assert.equal(decision.args[0], 'p1_2');
});

test('Winning setup skips unsupported piece rule and announces winner immediately', () => {
  const client = createCampaignClient((G) => {
    G.nextMoverId = '0';
    G.players['0'].hand = ['-3_', '-2+']; // '-3_' is Remove
    // Player 0 already has a winning setup
    G.boardState.p1_0 = { id: 'p1_pawn', type: PIECE_TYPES.PAWN };
    G.boardState.p1_1 = { id: 'p1_h1', type: PIECE_TYPES.HEEL };
    G.boardState.p1_2 = { id: 'p1_h2', type: PIECE_TYPES.HEEL };
    for (let s = 3; s <= 8; s++) {
      G.boardState[`p1_${s}`] = { id: `p1_m${s}`, type: PIECE_TYPES.MARK };
    }
    // Player 1 has a Heel on Rostrum 1 supported only by Seat 3
    G.boardState.p2_1 = { id: 'p2_heel', type: PIECE_TYPES.HEEL };
    G.boardState.p2_3 = { id: 'p2_m3', type: PIECE_TYPES.MARK };
    G.boardState.p2_4 = null;
    G.boardState.p2_5 = null;
  });

  // Player 0 removes Player 1's last supporting seat Mark, leaving p2_1 unsupported
  client.updatePlayerID('0');
  client.moves.submitTurnMovesAndTile({
    tileId: '-3_',
    receiverId: '2',
    moves: [{ type: 'Remove', from: 'p2_3', to: 'community' }]
  });

  resolveQuietIsKept(client, '2', '1');

  const state = client.getState();
  assert.equal(state.G.pendingSupport, null);
  assert.equal(state.G.winner, '0');
  assert.deepEqual(state.ctx.gameover, { winner: '0' });
});
