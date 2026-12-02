export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ status: 'error', message: 'Method not allowed' });
  }

  try {
    const { gasUrl, action, payload } = req.body || {};
    const cleanUrl = String(gasUrl || '').trim();

    if (!cleanUrl) {
      return res.status(400).json({ status: 'error', message: 'URL Apps Script belum diisi.' });
    }

    if (cleanUrl.includes('docs.google.com/spreadsheets')) {
      return res.status(400).json({
        status: 'error',
        message: 'Link yang dimasukkan adalah link Google Spreadsheet, bukan link Web App Apps Script (/exec).'
      });
    }

    let response;
    if (action === 'post') {
      response = await fetch(cleanUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload || {}),
        redirect: 'follow'
      });
    } else {
      response = await fetch(cleanUrl, {
        method: 'GET',
        redirect: 'follow'
      });
    }

    const rawText = await response.text();
    if (rawText.trim().startsWith('<')) {
      return res.status(403).json({
        status: 'error',
        message: 'Akses ditolak Google. Pastikan saat Deploy Apps Script bagian "Siapa yang memiliki akses" dipilih "Siapa saja (Anyone)".'
      });
    }

    const parsed = JSON.parse(rawText);
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({
      status: 'error',
      message: err.message || 'Gagal menghubungi Google Apps Script dari server.'
    });
  }
}