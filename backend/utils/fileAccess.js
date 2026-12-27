// Signed links for uploaded files.
// The database stores plain web paths (/uploads/<name>). Every JSON response turns them into
// /uploads/<signature>/<expiry>/<name>, so a file only opens through a link the API handed out.
// The file name stays last, so clients can still check extensions such as ".pdf".
const crypto = require('crypto');
const path = require('path');
const JWT_SECRET = require('./jwtSecret');

const DAY = 24 * 60 * 60;
// Fields that hold a stored upload. Free text (chat messages etc.) is never signed, otherwise
// anyone could type a path and receive a valid link for it.
const FILE_KEYS = new Set(['profilePhoto', 'photo', 'fileUrl', 'attachmentUrl', 'imageUrl', 'receiptUrl', 'questionPaperUrl', 'thumbnailUrl', 'url']);

const PLAIN = /^[\\/]?uploads[\\/]([^\\/?#]+)$/;
const SIGNED = /^\/?uploads\/[0-9a-f]{32}\/\d+\/([^\\/?#]+)$/;

const sign = (name, exp) =>
  crypto.createHmac('sha256', JWT_SECRET).update(`upload:${name}:${exp}`).digest('hex').slice(0, 32);

// Expiry is rounded to a day so the same file keeps the same (cacheable) link; valid for 1-2 days.
const currentExpiry = () => (Math.floor(Date.now() / 1000 / DAY) + 2) * DAY;

function signPath(value) {
  const m = typeof value === 'string' && value.match(PLAIN);
  if (!m) return value;
  const exp = currentExpiry();
  return `/uploads/${sign(m[1], exp)}/${exp}/${m[1]}`;
}

// Signed link -> the plain path that is stored
function plainPath(value) {
  const m = typeof value === 'string' && value.match(SIGNED);
  return m ? `/uploads/${m[1]}` : value;
}

// Express "json replacer"
const jsonReplacer = (key, value) => (typeof value === 'string' && FILE_KEYS.has(key) ? signPath(value) : value);

// Same treatment for socket payloads
const signDeep = (payload) => JSON.parse(JSON.stringify(payload, jsonReplacer));

// Clients send links back when saving a form; store the plain path again
function unsignDeep(value) {
  if (typeof value === 'string') return plainPath(value);
  if (Array.isArray(value)) return value.map(unsignDeep);
  if (value && typeof value === 'object') {
    for (const k of Object.keys(value)) value[k] = unsignDeep(value[k]);
  }
  return value;
}

function verify(name, exp, sig) {
  if (!/^\d+$/.test(exp) || Number(exp) < Date.now() / 1000) return false;
  const a = Buffer.from(sign(name, exp));
  const b = Buffer.from(String(sig));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const isSafeName = (name) => name === path.basename(name) && !name.includes('\\') && !name.startsWith('.');

module.exports = { signPath, plainPath, jsonReplacer, signDeep, unsignDeep, verify, isSafeName };
