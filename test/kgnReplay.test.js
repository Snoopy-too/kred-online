import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAndReplayKgn } from '../src/domain/kgnReplay.js';

test('parseAndReplayKgn emits granular sub-steps (dishonest -> reset -> honest -> penalty -> reward) with animations', () => {
  const kgn = `
[Format "KGN 1.0"]
[Date "2026-12-02"]
[Players "3"]
[A "Josh"]
[B "Vance"]
[C "Thorne"]
[Result "A"]

1.A m>A4 @B
2.B m>B4 @C! [-4_] C7>c +m>C7
3.C A4>c @A B? [-3_]
4.A m>A6 @C B! [-4_] C5>c +B7>h
$1.A(24) A3>h A3>p A3>A1 +2
$2.B(12) +1
5.A m>A8 @B # A
`;

  const replay = parseAndReplayKgn(kgn);
  assert.equal(replay.warnings.length, 0);
  assert.equal(replay.numPlayers, 3);
  assert.deepEqual(replay.playerNames, ['Josh', 'Vance', 'Thorne']);

  // Helper to find step by label
  const byLabel = (lbl) => replay.steps.find((s) => s.label === lbl);

  // Step 0: Initial board
  assert.equal(replay.steps[0].label, 'Initial Board');
  assert.equal(replay.steps[0].G.boardState.p1_4, null);

  // Turn 1: Quiet is Kept (1 step with play animation)
  const t1 = byLabel('1.A m>A4 @B');
  assert.ok(t1);
  assert.equal(t1.G.boardState.p1_4?.type, 'Mark');
  assert.equal(t1.anim?.kind, 'play');
  assert.equal(t1.anim?.movesMade.length, 1);

  // Turn 2: Whistle Blow -> 4 granular sub-steps:
  //   a) Dishonest move: 2.B m>B4 @C
  const t2Play = byLabel('2.B m>B4 @C');
  assert.ok(t2Play);
  assert.equal(t2Play.G.boardState.p2_4?.type, 'Mark');
  assert.equal(t2Play.anim?.kind, 'play');
  // backupBoard must stay isolated from subsequent re-execution/reward mutations
  assert.deepEqual(t2Play.anim.backupBoard, t1.G.boardState);

  //   b) Reset / Expose: ! [-4_]
  const t2Reset = byLabel('! [-4_]');
  assert.ok(t2Reset);
  assert.equal(t2Reset.G.boardState.p2_4, null); // undone!
  assert.equal(t2Reset.G.players['1'].credibilityNotchesLost, 1);
  assert.equal(t2Reset.G.players['2'].bank[0]?.tileId, '-4_');
  assert.equal(t2Reset.G.players['2'].bank[0]?.faceDown, false);

  //   c) Honest re-execution: C7>c
  const t2Honest = byLabel('C7>c');
  assert.ok(t2Honest);
  assert.equal(t2Honest.G.boardState.p3_7, null);
  assert.equal(t2Honest.anim?.kind, 'moves');

  //   d) Receiver reward: +m>C7
  const t2Reward = byLabel('+m>C7');
  assert.ok(t2Reward);
  assert.equal(t2Reward.G.boardState.p3_7?.type, 'Mark');
  assert.equal(t2Reward.anim?.kind, 'moves');

  // Turn 3: Witch Hunt -> play step then B? [-3_]
  const t3Wh = byLabel('B? [-3_]');
  assert.ok(t3Wh);
  assert.equal(t3Wh.G.boardState.p1_4, null);
  assert.equal(t3Wh.G.players['1'].credibilityNotchesLost, 2);

  // Turn 4: Smoking Gun -> play, reset, honest, +B7>h promotion
  const t4Reward = byLabel('+B7>h');
  assert.ok(t4Reward);
  assert.equal(t4Reward.G.boardState.p2_7?.type, 'Heel');
  assert.equal(t4Reward.G.players['0'].credibilityNotchesLost, 1);
  assert.equal(t4Reward.G.players['2'].credibilityNotchesLost, 1);

  // Bureaucracy $1.A(24): per-action sub-steps A3>h, A3>p, A3>A1 (animated), +2
  const bMove = byLabel('A3>A1');
  assert.ok(bMove);
  assert.equal(bMove.G.boardState.p1_3, null);
  assert.equal(bMove.G.boardState.p1_1?.type, 'Pawn');
  assert.equal(bMove.anim?.kind, 'moves');

  const bCred = byLabel('+2');
  assert.ok(bCred);
  assert.equal(bCred.G.players['0'].credibilityNotchesLost, 0);

  // Final step: winner A
  const last = replay.steps[replay.steps.length - 1];
  assert.equal(last.G.winner, '0');
  assert.equal(last.G.boardState.p1_8?.type, 'Mark');
});

test('parseAndReplayKgn uses separate pieces when Withdraw to community is followed by Assist from community', () => {
  const kgn = `
[Players "3"]
1.A A5>c m>B4 @B
`;
  const replay = parseAndReplayKgn(kgn);
  const t1 = replay.steps[1];
  assert.equal(t1.anim.movesMade.length, 2);
  assert.equal(t1.anim.movesMade[0].type, 'Withdraw');
  assert.equal(t1.anim.movesMade[1].type, 'Assist');
  assert.notEqual(t1.anim.movesMade[0].pieceId, t1.anim.movesMade[1].pieceId);
});
