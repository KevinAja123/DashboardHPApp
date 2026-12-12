const { createHash, timingSafeEqual } = require('crypto');

const hash = v => createHash('sha256').update(v).digest();

// Tanpa pengaturan di Vercel, yang tampil hanya data contoh.
function sample() {
  const hour = 3600000, now = Date.now();
  return [
    ['T1 - 03 - 01', 'HVAC / AC', 'High', 'AC ruang rapat tidak dingin', 'Dikerjakan', 'Petugas 1', 52],
    ['T2 - 05 - 11', 'Plumbing', 'Emergency', 'Pipa bocor di toilet', 'Baru', '', 3],
    ['T1 - 08 - 04', 'Lighting', 'Low', 'Lampu koridor berkedip', 'Menunggu', 'Petugas 2', 170],
    ['T2 - 12 - 02', 'Electrical', 'Medium', 'Stop kontak mati', 'Selesai', 'Petugas 1', 900, 870]
  ].map(([unit, type, urgency, desc, status, pic, age, done]) => ({
    tenant: 'Tenant Contoh', unit, type, urgency, desc, status, pic,
    created: now - age * hour, started: null, done: done ? now - done * hour : null
  }));
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const { APPS_SCRIPT_URL, APPS_SCRIPT_TOKEN, DASHBOARD_PASSWORD } = process.env;
  if (!APPS_SCRIPT_URL) return res.status(200).json({ demo: true, jobs: sample() });
  // Kata sandi pendek mudah ditebak, jadi data asli tidak dibuka.
  if (!DASHBOARD_PASSWORD || DASHBOARD_PASSWORD.length < 12) {
    return res.status(500).json({ error: 'DASHBOARD_PASSWORD minimal 12 karakter.' });
  }
  const given = String(req.headers['x-password'] || '');
  if (!timingSafeEqual(hash(given), hash(encodeURIComponent(DASHBOARD_PASSWORD)))) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  try {
    const r = await fetch(APPS_SCRIPT_URL, { method: 'POST', body: APPS_SCRIPT_TOKEN });
    const body = await r.json();
    if (!Array.isArray(body.jobs)) throw new Error('bad response');
    return res.status(200).json({ jobs: body.jobs });
  } catch (e) {
    return res.status(502).json({ error: 'Apps Script tidak bisa dihubungi.' });
  }
};
