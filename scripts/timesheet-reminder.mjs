// Monday timesheet reminder for the Speak2Connect Portal.
// Run every Monday by .github/workflows/timesheet-reminder.yml (1:00 AM Philippine time).
// Reads last week's timesheets from Firebase and posts to the "Timesheet reminders" Discord webhook
// saved in the portal (Discord settings). Lists agents with an active contract who logged no hours.
//
//   node scripts/timesheet-reminder.mjs             post now (waits until 1:00 AM PH time if started early)
//   node scripts/timesheet-reminder.mjs --dry-run   print the message instead of posting
//   WEEK=2026-11-30 node scripts/...               use a specific week (its Monday)
//   node scripts/timesheet-reminder.mjs --friday    Friday 10:00 PM PH reminder for THIS week, posted to the
//                                                   "Agents channel" webhook: shows only how many agents have no hours (no names)

import fs from 'node:fs';

const DRY = process.argv.includes('--dry-run');
const FRIDAY = process.argv.includes('--friday');
const NO_WAIT = process.argv.includes('--no-wait') || DRY;
const PORTAL_URL = 'https://portal.speak-2-connect.com';
const PH_OFFSET = 8 * 3600e3; // Philippine time is UTC+8 all year
const WEEK_HOURS_TARGET = FRIDAY ? '22:00' : '01:00';

const cfgText = fs.readFileSync(new URL('../firebase-config.js', import.meta.url), 'utf8');
const pick = k => (cfgText.match(new RegExp(k + '\\s*:\\s*"([^"]+)"')) || [])[1];
const apiKey = pick('apiKey'), projectId = pick('projectId');
if (!apiKey || !projectId) { console.error('Firebase settings not found in firebase-config.js'); process.exit(1); }

const iso = d => d.toISOString().slice(0, 10);
const addDays = (s, n) => iso(new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5));
const fmt = (s, o) => new Date(s + 'T00:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
const fmtD = s => fmt(s, { weekday: 'short', month: 'short', day: 'numeric' });
const fmtDY = s => fmt(s, { month: 'short', day: 'numeric', year: 'numeric' });

// Wait until 1:00 AM Philippine time if the scheduled run started early (GitHub runs are queued from 12:50 AM).
async function waitForPost() {
  if (NO_WAIT) return;
  const ph = new Date(Date.now() + PH_OFFSET);
  const [h, m] = WEEK_HOURS_TARGET.split(':').map(Number);
  const target = Date.UTC(ph.getUTCFullYear(), ph.getUTCMonth(), ph.getUTCDate(), h, m) - PH_OFFSET;
  const ms = target - Date.now();
  if (ms > 0 && ms < 30 * 60e3) { console.log(`Waiting ${Math.round(ms / 1000)} s until ${WEEK_HOURS_TARGET} PH time…`); await new Promise(r => setTimeout(r, ms)); }
}

function lastWeekStart() {
  if (process.env.WEEK) return process.env.WEEK;
  const ph = new Date(Date.now() + PH_OFFSET);
  const today = Date.UTC(ph.getUTCFullYear(), ph.getUTCMonth(), ph.getUTCDate());
  const monday = today - ((ph.getUTCDay() + 6) % 7) * 864e5;
  return iso(new Date(monday - (FRIDAY ? 0 : 7) * 864e5)); // Friday: this week; Monday: last week
}

// ---- Firestore REST (anonymous sign-in, same as the portal)
const BASE = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
let token = '';
async function signIn() {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) });
  if (!r.ok) throw new Error('Firebase sign-in failed: ' + r.status + ' ' + await r.text());
  token = (await r.json()).idToken;
}
const auth = () => ({ Authorization: 'Bearer ' + token });
function val(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val);
  if ('mapValue' in v) return fields(v.mapValue.fields || {});
  return null;
}
const fields = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, val(v)]));
const docId = name => decodeURIComponent(name.split('/').pop());
async function list(coll) {
  const out = []; let page = '';
  do {
    const r = await fetch(`${BASE}/${coll}?pageSize=300${page ? '&pageToken=' + encodeURIComponent(page) : ''}`, { headers: auth() });
    if (!r.ok) throw new Error(`Reading ${coll} failed: ${r.status} ${await r.text()}`);
    const j = await r.json();
    for (const d of j.documents || []) out.push({ id: docId(d.name), ...fields(d.fields) });
    page = j.nextPageToken || '';
  } while (page);
  return out;
}
async function getDoc(path) {
  const r = await fetch(`${BASE}/${path}`, { headers: auth() });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Reading ${path} failed: ${r.status}`);
  return fields((await r.json()).fields);
}
async function timesheetsForWeek(w) {
  const r = await fetch(`${BASE}:runQuery`, { method: 'POST', headers: { ...auth(), 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'timesheets' }], where: { fieldFilter: { field: { fieldPath: 'wk' }, op: 'EQUAL', value: { stringValue: w } } } } }) });
  if (!r.ok) throw new Error('Reading timesheets failed: ' + r.status + ' ' + await r.text());
  return (await r.json()).filter(x => x.document).map(x => fields(x.document.fields));
}

// ---- Same rules as the portal
function ctActiveIn(c, w) {
  const end = addDays(w, 6);
  if (c.startDate && c.startDate > end) return false;
  if (c.status === 'ended') return !!(c.endDate && c.endDate >= w);
  return true;
}
function fridayMessage(w, n) {
  const head = `⏰ **The week is almost over!**\nWeek of ${fmtD(w)} – ${fmtDY(addDays(w, 6))}`;
  if (!n) return head + `\n\n✅ Everyone has logged hours this week. Please review your hours on the portal and make sure they're accurate: ${PORTAL_URL}`;
  return head + `\n\nPlease make sure to update your timesheets on the portal before the week ends: ${PORTAL_URL}\n\n⚠️ **${n} agent${n === 1 ? ' has' : 's have'}** not logged any hours this week yet.`;
}
function message(w, names) {
  const head = `📋 **Timesheets are ready for review**\nWeek of ${fmtD(w)} – ${fmtDY(addDays(w, 6))} · ${PORTAL_URL}`;
  if (!names.length) return head + `\n\n✅ Every agent with an active contract logged hours in the portal.`;
  let lines = names.map(n => `• ${n}`); const top = head + `\n\n⚠️ **Agents with no logged hours in the portal (${names.length}):**\n`;
  while (lines.length && (top + lines.join('\n')).length > 1850) lines = lines.slice(0, -1);
  return top + lines.join('\n') + (lines.length < names.length ? `\n…and ${names.length - lines.length} more` : '');
}

async function main() {
  await waitForPost();
  const w = lastWeekStart();
  await signIn();
  const [people, contracts, ts, discord] = await Promise.all([list('people'), list('contracts'), timesheetsForWeek(w), getDoc('settings/discord')]);
  const url = discord && (FRIDAY ? discord.agentsUrl : discord.timesheetsUrl);
  const hours = {};
  for (const e of ts) if (e.date >= w && e.date <= addDays(w, 6)) hours[e.pid] = (hours[e.pid] || 0) + (Number(e.hours) || 0);
  const names = people
    .filter(p => p.role === 'freelancer' && p.status !== 'inactive' && !(hours[p.id] > 0) && contracts.some(c => c.pid === p.id && ctActiveIn(c, w)))
    .map(p => p.name || p.email || p.id).sort((a, b) => a.localeCompare(b));
  const content = FRIDAY ? fridayMessage(w, names.length) : message(w, names);
  console.log(`Week of ${w}: ${ts.length} timesheet entries, ${names.length} agent(s) with no hours.\n\n${content}\n`);
  if (DRY) return;
  if (!url || !/^https:\/\/(discord|discordapp)\.com\/api\/webhooks\//.test(url)) { console.log(`No ${FRIDAY ? 'agents channel' : 'timesheet reminders'} webhook saved in the portal (Discord settings). Nothing posted.`); return; }
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content, allowed_mentions: { parse: [] } }) });
  if (!r.ok) throw new Error('Discord did not accept the post: ' + r.status + ' ' + await r.text());
  console.log('Posted to Discord.');
}

main().catch(e => { console.error(e.message || e); process.exit(1); });
