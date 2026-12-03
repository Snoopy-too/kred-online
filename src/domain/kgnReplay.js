import { INITIAL_PIECE_COUNTS, PIECE_TYPES } from './types.js';

const CODE_TO_TYPE = {
  m: PIECE_TYPES.MARK,
  h: PIECE_TYPES.HEEL,
  p: PIECE_TYPES.PAWN
};

const TYPE_TO_COMM_KEY = {
  [PIECE_TYPES.MARK]: 'marks',
  [PIECE_TYPES.HEEL]: 'heels',
  [PIECE_TYPES.PAWN]: 'pawns'
};

function letterToPlayerId(letter) {
  const code = String(letter || '').toUpperCase().charCodeAt(0) - 65;
  return code >= 0 && code < 5 ? String(code) : null;
}

function kgnLocToBoardKey(loc) {
  const m = /^([A-E])([0-8])$/.exec(loc);
  if (!m) return null;
  const pNum = m[1].charCodeAt(0) - 64;
  return `p${pNum}_${m[2]}`;
}

function createInitialState(numPlayers, playerNames) {
  const np = [3, 4, 5].includes(numPlayers) ? numPlayers : 3;
  const config = INITIAL_PIECE_COUNTS[np] || INITIAL_PIECE_COUNTS[3];

  const boardState = {};
  for (let p = 0; p < np; p++) {
    const dk = `p${p + 1}`;
    boardState[`${dk}_0`] = null;
    boardState[`${dk}_1`] = null;
    boardState[`${dk}_2`] = null;
    for (let s = 3; s <= 8; s++) {
      boardState[`${dk}_${s}`] = s % 2 === 1
        ? { id: `init_m_${dk}_s${s}`, type: PIECE_TYPES.MARK }
        : null;
    }
  }

  const commMarks = config.MARKS - np * 3;
  const commHeels = config.HEELS;
  const commPawns = config.PAWNS;
  const totalCommSpots = commMarks + commHeels + commPawns + 5;

  let cIdx = 1;
  for (let i = 0; i < commMarks; i++) {
    boardState[`community_${cIdx}`] = { id: `comm_mark_${cIdx}`, type: PIECE_TYPES.MARK };
    cIdx++;
  }
  for (let i = 0; i < commHeels; i++) {
    boardState[`community_${cIdx}`] = { id: `comm_heel_${cIdx}`, type: PIECE_TYPES.HEEL };
    cIdx++;
  }
  for (let i = 0; i < commPawns; i++) {
    boardState[`community_${cIdx}`] = { id: `comm_pawn_${cIdx}`, type: PIECE_TYPES.PAWN };
    cIdx++;
  }
  for (; cIdx <= totalCommSpots; cIdx++) {
    boardState[`community_${cIdx}`] = null;
  }

  const players = {};
  for (let p = 0; p < np; p++) {
    players[String(p)] = {
      credibilityNotchesLost: 0,
      hand: [],
      bank: [],
      funding: 0
    };
  }

  return {
    numPlayers: np,
    boardState,
    community: { marks: commMarks, heels: commHeels, pawns: commPawns },
    players,
    playerNames,
    winner: null
  };
}

let synthPieceCounter = 1;

function takeFromCommunity(G, pieceType, excludePieceIds = null) {
  const commKeys = Object.keys(G.boardState).filter((k) => k.startsWith('community_'));
  const foundKey =
    (excludePieceIds?.size
      ? commKeys.find((k) => G.boardState[k]?.type === pieceType && !excludePieceIds.has(G.boardState[k].id))
      : null) ||
    commKeys.find((k) => G.boardState[k]?.type === pieceType);
  const countKey = TYPE_TO_COMM_KEY[pieceType];
  if (foundKey) {
    const piece = G.boardState[foundKey];
    G.boardState[foundKey] = null;
    if (countKey) G.community[countKey] = Math.max(0, (G.community[countKey] || 0) - 1);
    return { piece, commKey: foundKey };
  }
  return {
    piece: { id: `kgn_${pieceType.toLowerCase()}_${synthPieceCounter++}`, type: pieceType },
    commKey: 'community'
  };
}

function returnToCommunity(G, piece) {
  if (!piece) return 'community';
  const commKeys = Object.keys(G.boardState)
    .filter((k) => k.startsWith('community_'))
    .sort((a, b) => Number(a.slice(10)) - Number(b.slice(10)));
  const emptyKey = commKeys.find((k) => G.boardState[k] === null);
  const targetKey = emptyKey || `community_${commKeys.length + 1}`;
  G.boardState[targetKey] = piece;
  const countKey = TYPE_TO_COMM_KEY[piece.type];
  if (countKey) G.community[countKey] = (G.community[countKey] || 0) + 1;
  return targetKey;
}

function spotTier(index) {
  if (index === 0) return 2;
  if (index <= 2) return 1;
  return 0;
}

/**
 * Applies a single KGN move or promotion token to G.
 * Returns a `{ type, from, to, pieceId }` descriptor for board-move animation & highlighting, or null for pass/promotion.
 */
function applyMoveToken(G, rawToken, actorId = null, excludePieceIds = null) {
  const token = String(rawToken || '').trim();
  if (!token || token === 'pass') return null;

  // Community -> Domain: m>A4, h>B7, p>C3
  let m = /^([mhp])>([A-E][0-8])$/.exec(token);
  if (m) {
    const toKey = kgnLocToBoardKey(m[2]);
    if (!toKey) return null;
    const { piece, commKey } = takeFromCommunity(G, CODE_TO_TYPE[m[1]], excludePieceIds);
    G.boardState[toKey] = piece;
    const toOwner = letterToPlayerId(m[2][0]);
    const type = actorId !== null && toOwner !== actorId ? 'Assist' : 'Advance';
    return { type, from: commKey, to: toKey, pieceId: piece.id };
  }

  // Domain -> Community: C7>c
  m = /^([A-E][0-8])>c$/.exec(token);
  if (m) {
    const fromKey = kgnLocToBoardKey(m[1]);
    if (!fromKey || !G.boardState[fromKey]) return null;
    const piece = G.boardState[fromKey];
    G.boardState[fromKey] = null;
    const toCommKey = returnToCommunity(G, piece);
    const fromOwner = letterToPlayerId(m[1][0]);
    const type = actorId !== null && fromOwner !== actorId ? 'Remove' : 'Withdraw';
    return { type, from: fromKey, to: toCommKey, pieceId: piece.id };
  }

  // Promotion: A8>h, A0>p (in-place swap, no walk animation)
  m = /^([A-E][0-8])>([mhp])$/.exec(token);
  if (m) {
    const locKey = kgnLocToBoardKey(m[1]);
    if (!locKey) return null;
    if (G.boardState[locKey]) returnToCommunity(G, G.boardState[locKey]);
    const { piece } = takeFromCommunity(G, CODE_TO_TYPE[m[2]]);
    G.boardState[locKey] = piece;
    return null;
  }

  // Domain -> Domain: A4>A1
  m = /^([A-E][0-8])>([A-E][0-8])$/.exec(token);
  if (m) {
    const fromKey = kgnLocToBoardKey(m[1]);
    const toKey = kgnLocToBoardKey(m[2]);
    if (!fromKey || !toKey || !G.boardState[fromKey]) return null;
    const piece = G.boardState[fromKey];
    G.boardState[toKey] = piece;
    G.boardState[fromKey] = null;
    const fromOwner = letterToPlayerId(m[1][0]);
    const fromTier = spotTier(parseInt(m[1][1], 10));
    const toTier = spotTier(parseInt(m[2][1], 10));
    let type = 'Organize';
    if (toTier > fromTier) type = 'Advance';
    else if (toTier < fromTier) type = 'Withdraw';
    else if (actorId !== null && fromOwner !== actorId) type = 'Influence';
    return { type, from: fromKey, to: toKey, pieceId: piece.id };
  }

  return null;
}

function cloneState(G) {
  return JSON.parse(JSON.stringify(G));
}

function parseWinnerToken(tokens) {
  const hashIdx = tokens.indexOf('#');
  if (hashIdx === -1) return { tokens, winner: null };
  const rawWinner = tokens[hashIdx + 1] || null;
  const winner = rawWinner === 'Draw' ? 'draw' : letterToPlayerId(rawWinner);
  return { tokens: tokens.slice(0, hashIdx), winner, winnerText: `# ${rawWinner}` };
}

export function parseAndReplayKgn(rawText) {
  const lines = String(rawText || '').replace(/\r\n/g, '\n').split('\n');
  const headers = {};
  const bodyLines = [];

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const hm = /^\[([A-Za-z0-9_]+)\s+"((?:\\"|[^"])*)"\]$/.exec(trimmed);
    if (hm) {
      headers[hm[1]] = hm[2].replace(/\\"/g, '"');
    } else {
      bodyLines.push(trimmed);
    }
  }

  // Infer player count from [Players], player headers, or body player letters
  let numPlayers = parseInt(headers.Players, 10);
  if (![3, 4, 5].includes(numPlayers)) {
    let maxIdx = 2;
    for (const k of Object.keys(headers)) {
      if (/^[A-E]$/.test(k)) maxIdx = Math.max(maxIdx, k.charCodeAt(0) - 65);
    }
    for (const bl of bodyLines) {
      for (const m of bl.matchAll(/\b([A-E])[0-8]\b|@([A-E])/g)) {
        const ch = m[1] || m[2];
        if (ch) maxIdx = Math.max(maxIdx, ch.charCodeAt(0) - 65);
      }
    }
    numPlayers = Math.min(5, Math.max(3, maxIdx + 1));
  }

  const playerNames = [];
  for (let i = 0; i < numPlayers; i++) {
    const letter = String.fromCharCode(65 + i);
    playerNames.push(headers[letter] || `Player ${i + 1}`);
  }

  const G = createInitialState(numPlayers, playerNames);
  const steps = [];
  const logLines = [];
  const warnings = [];
  let inBureaucracy = false;

  const pushStep = (lineGroup, label, phase, tone, anim = null) => {
    const step = {
      index: steps.length,
      lineIndex: lineGroup.lineIndex,
      label,
      phase,
      tone,
      anim: anim ? cloneState(anim) : null,
      G: cloneState(G)
    };
    steps.push(step);
    lineGroup.parts.push({ stepIndex: step.index, label, tone });
    return step;
  };

  const startGroup = { lineIndex: 0, phase: 'start', parts: [] };
  logLines.push(startGroup);
  pushStep(startGroup, 'Initial Board', 'start', 'phase', null);

  for (const rawLine of bodyLines) {
    const rawTokens = rawLine.split(/\s+/).filter(Boolean);
    const { tokens, winner, winnerText } = parseWinnerToken(rawTokens);

    if (tokens.length === 0 && winner) {
      G.winner = winner;
      const g = { lineIndex: logLines.length, phase: 'end', parts: [] };
      logLines.push(g);
      pushStep(g, winnerText, 'end', 'win', null);
      continue;
    }

    const head = tokens[0] || '';

    // Bureaucracy line: $1.A(21) ... or b1.A(21) ...
    const bMatch = /^[$b](\d+)\.([A-E])\((\d+)\)$/.exec(head);
    if (bMatch) {
      inBureaucracy = true;
      const pId = letterToPlayerId(bMatch[2]);
      if (pId && G.players[pId]) {
        G.players[pId].funding = parseInt(bMatch[3], 10) || 0;
      }
      const lineGroup = { lineIndex: logLines.length, phase: 'bureaucracy', prefix: head, parts: [] };
      logLines.push(lineGroup);

      if (tokens.length === 1) {
        if (winner) G.winner = winner;
        pushStep(lineGroup, winner ? `${head} ${winnerText}` : head, 'bureaucracy', winner ? 'win' : 'info', null);
        lineGroup.prefix = '';
        continue;
      }

      for (let i = 1; i < tokens.length; i++) {
        const tok = tokens[i];
        const isLast = i === tokens.length - 1;
        const backupBoard = cloneState(G.boardState);
        let moveDesc = null;

        const credMatch = /^\+(\d+)$/.exec(tok);
        if (credMatch && pId && G.players[pId]) {
          G.players[pId].credibilityNotchesLost = Math.max(
            0,
            G.players[pId].credibilityNotchesLost - parseInt(credMatch[1], 10)
          );
        } else if (tok.startsWith('-')) {
          moveDesc = applyMoveToken(G, tok.slice(1), pId);
        } else {
          moveDesc = applyMoveToken(G, tok, pId);
        }

        if (isLast && winner) G.winner = winner;
        const label = isLast && winner ? `${tok} ${winnerText}` : tok;
        const anim = moveDesc ? { kind: 'moves', movesMade: [moveDesc], backupBoard } : null;
        pushStep(lineGroup, label, 'bureaucracy', isLast && winner ? 'win' : 'info', anim);
      }
      continue;
    }

    // Campaign line: 8.A m>A4 @C! [-4_] C7>c -A5>c +m>C7
    const cMatch = /^(\d+)\.([A-E])$/.exec(head);
    if (cMatch) {
      if (inBureaucracy) {
        Object.values(G.players).forEach((p) => { p.bank = []; });
        inBureaucracy = false;
      }

      const moverId = letterToPlayerId(cMatch[2]);
      const atIdx = tokens.findIndex((t) => /^@[A-E]!?$/.test(t));
      if (atIdx === -1 || !moverId) {
        warnings.push(`Could not parse line: ${rawLine}`);
        continue;
      }

      const receiverTok = tokens[atIdx];
      const receiverId = letterToPlayerId(receiverTok[1]);
      const receiverBase = `@${receiverTok[1]}`;
      const initialMoveTokens = tokens.slice(1, atIdx);
      const afterAt = tokens.slice(atIdx + 1);

      let outcome = 'Q';
      let challengerId = null;
      let challengerLetter = null;
      let tileId = null;
      let rewardActorId = null;
      const followUpTokens = [];

      if (receiverTok.endsWith('!')) {
        outcome = 'B';
        rewardActorId = receiverId;
      }

      for (const tok of afterAt) {
        if (/^\[.+\]$/.test(tok)) {
          tileId = tok.slice(1, -1);
        } else if (/^([A-E])!$/.test(tok)) {
          outcome = 'G';
          challengerLetter = tok[0];
          challengerId = letterToPlayerId(tok[0]);
          rewardActorId = challengerId;
        } else if (/^([A-E])\?$/.test(tok)) {
          outcome = 'W';
          challengerLetter = tok[0];
          challengerId = letterToPlayerId(tok[0]);
        } else if (/^!([A-E])(\+.+)?$/.test(tok)) {
          const lm = /^!([A-E])(\+.+)?$/.exec(tok);
          const actor = letterToPlayerId(lm[1]);
          outcome = actor === receiverId ? 'B' : 'G';
          if (outcome === 'G') {
            challengerLetter = lm[1];
            challengerId = actor;
          }
          rewardActorId = actor;
          if (lm[2]) followUpTokens.push(lm[2]);
        } else if (/^\?([A-E])$/.test(tok)) {
          outcome = 'W';
          challengerLetter = tok[1];
          challengerId = letterToPlayerId(tok[1]);
        } else {
          followUpTokens.push(tok);
        }
      }

      const lineGroup = { lineIndex: logLines.length, phase: 'campaign', parts: [] };
      logLines.push(lineGroup);

      const preBoard = cloneState(G.boardState);
      const preCommunity = cloneState(G.community);
      const moverStartCred = G.players[moverId]?.credibilityNotchesLost ?? 0;

      // Sub-step 1: Initial play (moves + tile travel)
      const initialMovesMade = [];
      const initialMovedIds = new Set();
      for (const mv of initialMoveTokens) {
        const desc = applyMoveToken(G, mv, moverId, initialMovedIds);
        if (desc) {
          initialMovesMade.push(desc);
          if (desc.pieceId) initialMovedIds.add(desc.pieceId);
        }
      }

      const playLabel = [head, ...initialMoveTokens, receiverBase].join(' ');
      const playAnim = {
        kind: 'play',
        moverId,
        receiverId,
        tileIdPlayed: 'HIDDEN',
        tileBanked: outcome === 'Q',
        movesMade: initialMovesMade,
        backupBoard: preBoard
      };

      if (outcome === 'Q') {
        if (G.players[receiverId]) {
          G.players[receiverId].bank.push({ tileId: 'HIDDEN', faceDown: true });
        }
        const hasFollowUps = followUpTokens.length > 0;
        if (!hasFollowUps && winner) G.winner = winner;
        pushStep(
          lineGroup,
          !hasFollowUps && winner ? `${playLabel} ${winnerText}` : playLabel,
          'campaign',
          !hasFollowUps && winner ? 'win' : 'accept',
          playAnim
        );
        for (let i = 0; i < followUpTokens.length; i++) {
          const tok = followUpTokens[i];
          const isLast = i === followUpTokens.length - 1;
          const bBoard = cloneState(G.boardState);
          const desc = applyMoveToken(G, tok.startsWith('-') ? tok.slice(1) : tok);
          if (isLast && winner) G.winner = winner;
          pushStep(
            lineGroup,
            isLast && winner ? `${tok} ${winnerText}` : tok,
            'campaign',
            isLast && winner ? 'win' : 'info',
            desc ? { kind: 'moves', movesMade: [desc], backupBoard: bBoard } : null
          );
        }
      } else if (outcome === 'W') {
        // Step 1: initial play (before challenge)
        pushStep(lineGroup, playLabel, 'campaign', 'play', playAnim);

        // Step 2: Witch Hunt resolution
        if (challengerId && G.players[challengerId] && G.players[challengerId].credibilityNotchesLost < 3) {
          G.players[challengerId].credibilityNotchesLost++;
        }
        if (moverStartCred > 0 && moverStartCred < 3 && G.players[moverId]) {
          G.players[moverId].credibilityNotchesLost--;
        }
        if (G.players[receiverId]) {
          G.players[receiverId].bank.push({ tileId: tileId || 'HIDDEN', faceDown: true });
        }
        const whLabel = [`${challengerLetter}?`, tileId ? `[${tileId}]` : ''].filter(Boolean).join(' ');
        const hasFollowUps = followUpTokens.length > 0;
        if (!hasFollowUps && winner) G.winner = winner;
        pushStep(
          lineGroup,
          !hasFollowUps && winner ? `${whLabel} ${winnerText}` : whLabel,
          'campaign',
          !hasFollowUps && winner ? 'win' : 'warn',
          null
        );
        for (let i = 0; i < followUpTokens.length; i++) {
          const tok = followUpTokens[i];
          const isLast = i === followUpTokens.length - 1;
          const bBoard = cloneState(G.boardState);
          const desc = applyMoveToken(G, tok.startsWith('-') ? tok.slice(1) : tok);
          if (isLast && winner) G.winner = winner;
          pushStep(
            lineGroup,
            isLast && winner ? `${tok} ${winnerText}` : tok,
            'campaign',
            isLast && winner ? 'win' : 'info',
            desc ? { kind: 'moves', movesMade: [desc], backupBoard: bBoard } : null
          );
        }
      } else {
        // Whistle Blow (B) or Smoking Gun (G)
        // Step 1: Dishonest play (moves + tile travel)
        pushStep(lineGroup, playLabel, 'campaign', 'play', playAnim);

        // Step 2: Reset board, apply credibility penalties, reveal & bank tile
        G.boardState = preBoard;
        G.community = preCommunity;

        if (G.players[moverId] && G.players[moverId].credibilityNotchesLost < 3) {
          G.players[moverId].credibilityNotchesLost++;
        }
        const receiverHad0Cred = (G.players[receiverId]?.credibilityNotchesLost ?? 0) >= 3;
        if (outcome === 'G' && receiverId !== moverId && G.players[receiverId] && !receiverHad0Cred) {
          G.players[receiverId].credibilityNotchesLost++;
        }
        const faceDown = outcome === 'G' && (receiverHad0Cred || receiverId === moverId);
        if (G.players[receiverId]) {
          G.players[receiverId].bank.push({ tileId: tileId || 'HIDDEN', faceDown });
        }

        const exposeLabel = outcome === 'B'
          ? `!${tileId ? ` [${tileId}]` : ''}`
          : [`${challengerLetter}!`, tileId ? `[${tileId}]` : ''].filter(Boolean).join(' ');

        const hasFollowUps = followUpTokens.length > 0;
        if (!hasFollowUps && winner) G.winner = winner;
        pushStep(
          lineGroup,
          !hasFollowUps && winner ? `${exposeLabel} ${winnerText}` : exposeLabel,
          'campaign',
          !hasFollowUps && winner ? 'win' : 'alert',
          null
        );

        // Group consecutive plain re-execution move tokens into one "honest moves" step,
        // and keep each penalty (-...) and reward (+...) as its own step!
        const groupedFollowUps = [];
        for (const tok of followUpTokens) {
          if (tok.startsWith('+') || tok.startsWith('-')) {
            groupedFollowUps.push({ kind: tok[0], tokens: [tok] });
          } else {
            const prev = groupedFollowUps[groupedFollowUps.length - 1];
            if (prev && prev.kind === 'reexec') prev.tokens.push(tok);
            else groupedFollowUps.push({ kind: 'reexec', tokens: [tok] });
          }
        }

        for (let i = 0; i < groupedFollowUps.length; i++) {
          const grp = groupedFollowUps[i];
          const isLast = i === groupedFollowUps.length - 1;
          const bBoard = cloneState(G.boardState);
          const movesMade = [];

          if (grp.kind === '+') {
            const reward = grp.tokens[0].slice(1);
            if (/^\d+$/.test(reward) && rewardActorId && G.players[rewardActorId]) {
              const delta = parseInt(reward, 10);
              G.players[rewardActorId].credibilityNotchesLost = Math.max(
                0,
                G.players[rewardActorId].credibilityNotchesLost - delta
              );
            } else {
              const desc = applyMoveToken(G, reward, rewardActorId);
              if (desc) movesMade.push(desc);
            }
          } else if (grp.kind === '-') {
            const desc = applyMoveToken(G, grp.tokens[0].slice(1), moverId);
            if (desc) movesMade.push(desc);
          } else {
            const reexecMovedIds = new Set();
            for (const mv of grp.tokens) {
              const desc = applyMoveToken(G, mv, moverId, reexecMovedIds);
              if (desc) {
                movesMade.push(desc);
                if (desc.pieceId) reexecMovedIds.add(desc.pieceId);
              }
            }
          }

          if (isLast && winner) G.winner = winner;
          const rawLabel = grp.tokens.join(' ');
          const label = isLast && winner ? `${rawLabel} ${winnerText}` : rawLabel;
          const tone = isLast && winner ? 'win' : grp.kind === '+' ? 'accept' : grp.kind === '-' ? 'warn' : 'info';
          const anim = movesMade.length > 0 ? { kind: 'moves', movesMade, backupBoard: bBoard } : null;
          pushStep(lineGroup, label, 'campaign', tone, anim);
        }
      }
      continue;
    }

    warnings.push(`Unrecognized line: ${rawLine}`);
  }

  return {
    headers,
    numPlayers,
    playerNames,
    steps,
    logLines,
    warnings
  };
}
