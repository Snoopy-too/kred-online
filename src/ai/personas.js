/**
 * AI bot personality profiles for Solo Mode and 3-bot headless simulation.
 */
export const BOT_PERSONAS = Object.freeze({
  '0': {
    id: '0',
    name: 'Zero',
    title: 'The Pragmatist',
    archetype: 'Balanced Strategist',
    bluffThreshold: 0.56,
    bribeGenerosity: 1.0,
    greedWeight: 1.0,
    integrityWeight: 1.05,
    challengeThreshold: 58,
    aggressionWeight: 1.15,
    draftFundingWeight: 1.0,
    firstPlayerBonus: 12,
    paranoiaWeight: 1.0,
    memoryRecall: 0.85,
    thinkingDelayMs: [600, 1200]
  },
  '1': {
    id: '1',
    name: 'Vance',
    title: 'The Corrupt Baron',
    archetype: 'Opportunistic Deceiver',
    bluffThreshold: 0.36,
    bribeGenerosity: 1.4,
    greedWeight: 1.35,
    integrityWeight: 0.78,
    challengeThreshold: 68,
    aggressionWeight: 1.35,
    draftFundingWeight: 1.15,
    firstPlayerBonus: 12,
    paranoiaWeight: 0.7,
    memoryRecall: 0.65,
    thinkingDelayMs: [1000, 2200]
  },
  '2': {
    id: '2',
    name: 'Vale',
    title: 'The Opportunist',
    archetype: 'Calculated Opportunist',
    bluffThreshold: 0.50,
    bribeGenerosity: 1.1,
    greedWeight: 1.1,
    integrityWeight: 1.0,
    challengeThreshold: 60,
    aggressionWeight: 1.25,
    draftFundingWeight: 1.05,
    firstPlayerBonus: 13,
    paranoiaWeight: 0.95,
    memoryRecall: 0.90,
    thinkingDelayMs: [700, 1400]
  },
  '3': {
    id: '3',
    name: 'Thorne',
    title: 'The Strategist',
    archetype: 'Calculated Tactician',
    bluffThreshold: 0.52,
    bribeGenerosity: 1.1,
    greedWeight: 1.15,
    integrityWeight: 1.1,
    challengeThreshold: 56,
    aggressionWeight: 1.25,
    draftFundingWeight: 1.05,
    firstPlayerBonus: 13,
    paranoiaWeight: 1.05,
    memoryRecall: 0.92,
    thinkingDelayMs: [800, 1700]
  },
  '4': {
    id: '4',
    name: 'Mire',
    title: 'The Schemer',
    archetype: 'High-Risk Bluffer',
    bluffThreshold: 0.34,
    bribeGenerosity: 1.3,
    greedWeight: 1.3,
    integrityWeight: 0.85,
    challengeThreshold: 64,
    aggressionWeight: 1.3,
    draftFundingWeight: 1.1,
    firstPlayerBonus: 11,
    paranoiaWeight: 0.8,
    memoryRecall: 0.75,
    thinkingDelayMs: [900, 1900]
  }
});

/**
 * Adds mild per-match personality drift so the same bot isn't robotic across games.
 */
export function applyMatchPersonaDrift(persona, rng = Math.random) {
  if (!persona || typeof persona !== 'object') return persona;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const jitter = (span) => (rng() - 0.5) * 2 * span;
  return {
    ...persona,
    bluffThreshold: clamp((persona.bluffThreshold ?? 0.5) + jitter(0.08), 0.25, 0.75),
    greedWeight: clamp((persona.greedWeight ?? 1.0) + jitter(0.15), 0.7, 1.6),
    integrityWeight: clamp((persona.integrityWeight ?? 1.0) + jitter(0.15), 0.65, 1.4),
    challengeThreshold: clamp((persona.challengeThreshold ?? 60) + jitter(6), 48, 76),
    bribeGenerosity: clamp((persona.bribeGenerosity ?? 1.0) + jitter(0.15), 0.75, 1.6)
  };
}

/**
 * Returns the persona configuration for botId, merged with optional overrides.
 */
export function getBotPersona(botId, overrides = {}) {
  const base = BOT_PERSONAS[String(botId)] || BOT_PERSONAS['0'];
  if (!overrides || typeof overrides !== 'object') return { ...base };
  return { ...base, ...overrides };
}

/**
 * Picks `count` distinct personas at random using Fisher-Yates shuffle.
 */
export function pickRandomPersonas(count, rng = Math.random) {
  const pool = Object.values(BOT_PERSONAS).map((p) => ({ ...p }));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = [];
  for (let i = 0; i < count; i++) {
    picked.push({ ...pool[i % pool.length] });
  }
  return picked;
}

/**
 * Finds a persona by display name (with or without trailing "(Bot)").
 */
export function findPersonaByName(name) {
  if (!name || typeof name !== 'string') return null;
  const clean = name.replace(/\s*\(Bot\)$/i, '').trim().toLowerCase();
  const match = Object.values(BOT_PERSONAS).find((p) => p.name.toLowerCase() === clean);
  return match ? { ...match } : null;
}
