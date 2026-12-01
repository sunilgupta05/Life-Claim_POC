// src/services/imageCaptchaService.js
//
// Self-hosted "select all images with X" challenge — a reCAPTCHA-style image
// grid that works on any network with no Google dependency (useful for POC/SIT
// demos where google.com is unreachable). The challenge is generated and
// VERIFIED server-side: the correct tiles never leave the server, and solving it
// mints a short-lived pass token that the login flow accepts
// (recaptchaService.verifyRecaptchaToken recognises the "imgcap:" prefix).
//
// State is in-memory (single-process POC). For a multi-instance deployment this
// would move to Redis; the shape (challenge store + pass-token store) is the same.

const crypto = require('crypto');

const GRID = 9; // 3x3
const CHALLENGE_TTL_MS = 3 * 60 * 1000; // solve within 3 minutes
const PASS_TTL_MS = 5 * 60 * 1000; // use the pass within 5 minutes of solving
const PASS_PREFIX = 'imgcap:';

// Categories the user is asked to find, each with the emoji that represents it.
// The prompt names the category; the matching tiles use its emoji.
const CATEGORIES = [
  { key: 'traffic lights', emoji: '🚦' },
  { key: 'cars', emoji: '🚗' },
  { key: 'buses', emoji: '🚌' },
  { key: 'bicycles', emoji: '🚲' },
  { key: 'trees', emoji: '🌳' },
  { key: 'boats', emoji: '⛵' },
  { key: 'motorcycles', emoji: '🏍️' },
  { key: 'fire trucks', emoji: '🚒' },
];
// Neutral filler emojis used as distractors in addition to other categories.
const NEUTRALS = ['🏠', '🐶', '🍎', '⛅', '🪑', '📦', '🧱', '🌵'];

const challenges = new Map(); // id -> { answer:Set<number>, category, expires }
const passTokens = new Map(); // token -> expires

function sweep() {
  const now = Date.now();
  for (const [id, c] of challenges) if (c.expires <= now) challenges.delete(id);
  for (const [t, exp] of passTokens) if (exp <= now) passTokens.delete(t);
}

function pick(arr) {
  return arr[crypto.randomInt(arr.length)];
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Build a fresh 3x3 challenge. Returns only what the browser may see; the set of
 * correct tile indices is kept server-side, keyed by the returned id.
 */
function createChallenge() {
  sweep();
  const target = pick(CATEGORIES);
  const distractorPool = [
    ...CATEGORIES.filter((c) => c.emoji !== target.emoji).map((c) => c.emoji),
    ...NEUTRALS,
  ];

  // 3–5 correct tiles, like the real challenge.
  const correctCount = 3 + crypto.randomInt(3); // 3,4,5
  const positions = shuffle([...Array(GRID).keys()]);
  const correct = new Set(positions.slice(0, correctCount));

  const tiles = [];
  for (let i = 0; i < GRID; i++) {
    tiles.push(correct.has(i) ? target.emoji : pick(distractorPool));
  }

  const id = crypto.randomBytes(16).toString('hex');
  challenges.set(id, { answer: correct, category: target.key, expires: Date.now() + CHALLENGE_TTL_MS });

  return {
    id,
    category: target.key,
    prompt: `Select all images with ${target.key}`,
    tiles, // 9 emojis, in display order
  };
}

/**
 * Check a submission. On an exact match, mint and return a one-time pass token.
 * The challenge is single-use (consumed whether right or wrong) to prevent replay.
 */
function verifyChallenge(id, selected) {
  sweep();
  const c = id && challenges.get(id);
  if (!c) return { ok: false, reason: 'expired' };
  challenges.delete(id); // single use

  const picked = new Set((Array.isArray(selected) ? selected : []).map(Number).filter((n) => n >= 0 && n < GRID));
  let match = picked.size === c.answer.size;
  if (match) for (const i of c.answer) if (!picked.has(i)) { match = false; break; }

  if (!match) return { ok: false, reason: 'mismatch' };

  const token = PASS_PREFIX + crypto.randomBytes(24).toString('hex');
  passTokens.set(token, Date.now() + PASS_TTL_MS);
  return { ok: true, token };
}

/** True once for a valid, unexpired pass token (consumed on use). */
function consumePassToken(token) {
  if (typeof token !== 'string' || !token.startsWith(PASS_PREFIX)) return false;
  sweep();
  const exp = passTokens.get(token);
  if (!exp || exp <= Date.now()) return false;
  passTokens.delete(token); // single use
  return true;
}

module.exports = { createChallenge, verifyChallenge, consumePassToken, PASS_PREFIX };
