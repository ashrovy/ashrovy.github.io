/**
 * Ashrovy Payment Verification Backend (Google Apps Script Web App)
 *
 * Set these Script Properties (Project Settings -> Script Properties):
 *   SPREADSHEET_ID          : ID of "Konfirmasi Pembayaran (Responses)" spreadsheet
 *   SHEET_NAME              : Optional tab name (defaults to first sheet)
 *   RECEIPT_FOLDER_ID       : Google Drive folder ID for uploaded transfer receipts
 *   GEMINI_API_KEY          : Gemini API key (Google AI Studio)
 *   DOWNLOAD_SECRET         : Random 32+ char secret (MUST match Cloudflare Worker DOWNLOAD_SECRET)
 *   WORKER_BASE_URL         : Deployed Cloudflare Worker URL, e.g. https://ashrovy-downloads.<subdomain>.workers.dev
 *   ADMIN_EMAIL             : Email to receive manual-review notifications (e.g. ashrovy@gmail.com)
 */

const SKILLS = {
  'ai-blog-automation': {
    title: 'AI Blog Automation Skill',
    expectedAmount: 35000,
    accountDigits: '002901227911569',
    holderKeywords: ['GHUFRAN', 'ASROFI', 'ASHROVY'],
  },
};

const LINK_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const GEMINI_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
];

const REQUIRED_HEADERS = [
  'Timestamp',
  'Nama Lengkap',
  'Nomor WhatsApp',
  'Pekerjaan',
  'Domisili',
  'Upload Bukti Transfer',
  'Email',
  'Skill ID',
  'Status Verifikasi',
  'Nominal Terbaca',
  'No Referensi',
  'Catatan AI',
  'File Hash',
];

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || '{}';
    const body = JSON.parse(raw);
    const action = String(body.action || 'submit');

    if (action === 'resend') {
      return jsonResponse(handleResend(body));
    }
    return jsonResponse(handleSubmit(body));
  } catch (err) {
    console.error('doPost error:', err);
    return jsonResponse({
      ok: false,
      error: 'Terjadi kesalahan pada server verifikasi. Coba lagi beberapa saat.',
      detail: String(err && err.message ? err.message : err),
    });
  }
}

function handleSubmit(body) {
  const skillId = String(body.skillId || '').trim();
  const skill = SKILLS[skillId];
  if (!skill) {
    return { ok: false, error: 'Skill tidak dikenali.' };
  }

  const nama = String(body.nama || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const whatsapp = String(body.whatsapp || '').trim();
  const pekerjaan = String(body.pekerjaan || '').trim();
  const domisili = String(body.domisili || '').trim();
  const receipt = body.receipt || {};

  if (!nama || !email || !whatsapp || !pekerjaan || !domisili || !receipt.base64) {
    return { ok: false, error: 'Mohon lengkapi semua kolom dan upload bukti transfer.' };
  }

  const mimeType = String(receipt.mimeType || 'image/jpeg');
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  if (allowedMimes.indexOf(mimeType) === -1) {
    return { ok: false, error: 'Format file harus JPG, PNG, WebP, atau PDF.' };
  }

  const bytes = Utilities.base64Decode(receipt.base64);
  if (bytes.length > MAX_FILE_BYTES) {
    return { ok: false, error: 'Ukuran file maksimal 5 MB.' };
  }

  const fileHash = sha256Hex(bytes);
  const sheet = getSheetAndEnsureHeaders();
  const colIndex = getHeaderIndexMap(sheet);

  // 1. Block duplicate receipt image (replay protection)
  if (valueExistsInColumn(sheet, colIndex['File Hash'], fileHash)) {
    return {
      ok: false,
      status: 'rejected',
      error:
        'Bukti transfer ini sudah pernah dikirim sebelumnya. Jika kamu sudah terverifikasi dan ingin download ulang, gunakan tab "Sudah bayar? Kirim ulang link".',
    };
  }

  // 2. Upload receipt to Google Drive (same folder as Google Form)
  const ext = mimeToExt(mimeType);
  const safeName = nama.replace(/[^a-zA-Z0-9 _-]/g, '').trim() || 'Pembeli';
  const tsLabel = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd-HHmmss');
  const blob = Utilities.newBlob(bytes, mimeType, `${tsLabel} - ${safeName}.${ext}`);
  const folder = DriveApp.getFolderById(getProp('RECEIPT_FOLDER_ID'));
  const savedFile = folder.createFile(blob);
  const receiptUrl = `https://drive.google.com/open?id=${savedFile.getId()}`;

  // 3. Verify receipt via Gemini Vision
  const ai = verifyReceiptWithGemini(receipt.base64, mimeType, skill);
  const decision = evaluateVerification(ai, skill, sheet, colIndex);

  // 4. Append row to Google Sheets
  const rowObj = {
    'Timestamp': new Date(),
    'Nama Lengkap': nama,
    'Nomor WhatsApp': whatsapp,
    'Pekerjaan': pekerjaan,
    'Domisili': domisili,
    'Upload Bukti Transfer': receiptUrl,
    'Email': email,
    'Skill ID': skillId,
    'Status Verifikasi': decision.sheetStatus,
    'Nominal Terbaca': ai && ai.amount_idr ? ai.amount_idr : '',
    'No Referensi': ai && ai.reference_number ? ai.reference_number : '',
    'Catatan AI': decision.note,
    'File Hash': fileHash,
  };
  appendRowByHeaders(sheet, colIndex, rowObj);

  // 5. Deliver file or notify admin
  if (decision.outcome === 'verified') {
    const downloadUrl = createSignedDownloadUrl(email, skillId);
    try {
      sendBuyerDownloadEmail(email, nama, skill.title, downloadUrl);
    } catch (mailErr) {
      console.error('sendBuyerDownloadEmail failed:', mailErr);
    }
    return {
      ok: true,
      status: 'verified',
      downloadUrl: downloadUrl,
    };
  }

  if (decision.outcome === 'manual_review') {
    notifyAdminManualReview(nama, email, whatsapp, skill.title, receiptUrl, decision.note);
    return {
      ok: true,
      status: 'manual_review',
      message:
        'Bukti transfer kamu sudah diterima dan tersimpan, tetapi sistem perlu pengecekan manual sebentar. Setelah dicek, link download akan dikirim ke email kamu.',
    };
  }

  return {
    ok: false,
    status: 'rejected',
    error: decision.userError,
  };
}

function handleResend(body) {
  const skillId = String(body.skillId || '').trim();
  const skill = SKILLS[skillId];
  const email = String(body.email || '').trim().toLowerCase();

  if (!skill || !email || email.indexOf('@') === -1) {
    return { ok: false, error: 'Masukkan email yang valid.' };
  }

  // Rate limit: 1 request / 2 min per email
  const cache = CacheService.getScriptCache();
  const cooldownKey = `resend_cd_${skillId}_${email}`;
  if (cache.get(cooldownKey)) {
    return { ok: false, error: 'Tunggu 2 menit sebelum meminta link ulang.' };
  }
  cache.put(cooldownKey, '1', 120);

  const sheet = getSheetAndEnsureHeaders();
  const colIndex = getHeaderIndexMap(sheet);
  const lastRow = sheet.getLastRow();

  if (lastRow >= 2) {
    const data = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
    const emailCol = colIndex['Email'] - 1;
    const skillCol = colIndex['Skill ID'] - 1;
    const statusCol = colIndex['Status Verifikasi'] - 1;
    const nameCol = colIndex['Nama Lengkap'] - 1;

    for (let i = data.length - 1; i >= 0; i--) {
      const rowEmail = String(data[i][emailCol] || '').trim().toLowerCase();
      const rowSkill = String(data[i][skillCol] || '').trim();
      const rowStatus = String(data[i][statusCol] || '').trim().toUpperCase();
      if (rowEmail === email && (rowSkill === skillId || rowSkill === '') && rowStatus === 'VERIFIED') {
        const nama = String(data[i][nameCol] || 'Pembeli').trim();
        const downloadUrl = createSignedDownloadUrl(email, skillId);
        sendBuyerDownloadEmail(email, nama, skill.title, downloadUrl);
        break;
      }
    }
  }

  // Always return a generic message to avoid leaking whether an email exists in the sheet
  return {
    ok: true,
    message:
      'Jika email tersebut terdaftar sebagai pembeli terverifikasi, link download baru (berlaku 24 jam) sudah dikirim ke inbox kamu. Cek juga folder Spam/Promosi.',
  };
}

function verifyReceiptWithGemini(base64Data, mimeType, skill) {
  const apiKey = getProp('GEMINI_API_KEY');
  const overrideModel = PropertiesService.getScriptProperties().getProperty('GEMINI_MODEL');
  const models = overrideModel ? [overrideModel.trim()] : GEMINI_MODELS;

  const prompt = [
    'Analisa gambar/dokumen bukti transfer bank Indonesia ini.',
    'Kembalikan HANYA JSON sesuai schema tanpa teks tambahan.',
    `Target validasi: nominal Rp${skill.expectedAmount}, rekening tujuan BRI ${skill.accountDigits} a.n. Muhammad Ghufran Asrofi.`,
    'Aturan:',
    '- is_transfer_receipt: true jika ini memang bukti/struk transfer bank atau e-wallet, false jika bukan.',
    '- status: SUCCESS jika transaksi berhasil/sukses, PENDING jika masih diproses, FAILED jika gagal, UNKNOWN jika tidak jelas.',
    '- amount_idr: angka bulat nominal transfer (tanpa biaya admin jika dipisah, hanya nominal pokok transfer dalam IDR). 0 jika tidak terbaca.',
    '- destination_account: nomor rekening tujuan (boleh tetap ada bintang jika disensor oleh bank).',
    '- destination_name: nama penerima yang tertulis di struk.',
    '- reference_number: nomor referensi / no transaksi unik di struk (kosong jika tidak ada).',
    '- confidence: HIGH jika semua angka & penerima terbaca jelas, MEDIUM jika agak buram/terpotong, LOW jika sulit dibaca.',
    '- reason: ringkasan singkat dalam bahasa Indonesia.',
  ].join('\n');

  const payload = {
    contents: [
      {
        parts: [
          { text: prompt },
          { inline_data: { mime_type: mimeType, data: base64Data } },
        ],
      },
    ],
    generationConfig: {
      temperature: 0,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          is_transfer_receipt: { type: 'BOOLEAN' },
          status: { type: 'STRING', enum: ['SUCCESS', 'PENDING', 'FAILED', 'UNKNOWN'] },
          amount_idr: { type: 'INTEGER' },
          destination_account: { type: 'STRING' },
          destination_name: { type: 'STRING' },
          reference_number: { type: 'STRING' },
          confidence: { type: 'STRING', enum: ['HIGH', 'MEDIUM', 'LOW'] },
          reason: { type: 'STRING' },
        },
        required: [
          'is_transfer_receipt',
          'status',
          'amount_idr',
          'destination_account',
          'destination_name',
          'reference_number',
          'confidence',
          'reason',
        ],
      },
    },
  };

  let lastError = 'unknown';
  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    try {
      const res = UrlFetchApp.fetch(url, {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify(payload),
        muteHttpExceptions: true,
      });
      const code = res.getResponseCode();
      if (code !== 200) {
        let msg = '';
        try {
          const errJson = JSON.parse(res.getContentText());
          msg = (errJson && errJson.error && errJson.error.message) || '';
        } catch (_) {}
        lastError = `Gemini ${model} HTTP ${code}${msg ? ': ' + msg.slice(0, 120) : ''}`;
        if ((code === 404 || code === 429 || code >= 500) && i < models.length - 1) {
          if (code === 429 || code >= 500) Utilities.sleep(800);
          continue;
        }
        return { _error: lastError };
      }
      const parsed = JSON.parse(res.getContentText());
      const text =
        parsed.candidates &&
        parsed.candidates[0] &&
        parsed.candidates[0].content &&
        parsed.candidates[0].content.parts &&
        parsed.candidates[0].content.parts[0] &&
        parsed.candidates[0].content.parts[0].text;
      return text ? JSON.parse(text) : { _error: `Empty Gemini response (${model})` };
    } catch (err) {
      lastError = String(err);
    }
  }
  return { _error: lastError };
}

function evaluateVerification(ai, skill, sheet, colIndex) {
  if (!ai || ai._error) {
    return {
      outcome: 'manual_review',
      sheetStatus: 'MANUAL_REVIEW',
      note: `AI error: ${ai ? ai._error : 'unknown'}`,
    };
  }

  if (!ai.is_transfer_receipt) {
    return {
      outcome: 'rejected',
      sheetStatus: 'REJECTED',
      note: `Bukan struk transfer: ${ai.reason}`,
      userError: 'File yang diupload tidak terdeteksi sebagai bukti transfer. Mohon upload screenshot/PDF bukti transfer yang jelas.',
    };
  }

  if (ai.status === 'FAILED' || ai.status === 'PENDING') {
    return {
      outcome: 'rejected',
      sheetStatus: 'REJECTED',
      note: `Status ${ai.status}: ${ai.reason}`,
      userError: 'Status transaksi di bukti transfer belum berhasil (pending/gagal). Mohon upload bukti transfer yang sudah berhasil.',
    };
  }

  const refNum = String(ai.reference_number || '').trim();
  if (refNum.length >= 6 && valueExistsInColumn(sheet, colIndex['No Referensi'], refNum)) {
    return {
      outcome: 'rejected',
      sheetStatus: 'REJECTED',
      note: `Duplikat no referensi: ${refNum}`,
      userError:
        'Nomor referensi transaksi ini sudah pernah diverifikasi sebelumnya. Jika ingin download ulang, gunakan tab "Sudah bayar? Kirim ulang link".',
    };
  }

  const amount = Number(ai.amount_idr || 0);
  const accDigits = String(ai.destination_account || '').replace(/\D/g, '');
  const holderUpper = String(ai.destination_name || '').toUpperCase();
  const tail4 = skill.accountDigits.slice(-4);
  const accMatches =
    accDigits === skill.accountDigits ||
    (accDigits.length >= 4 && accDigits.slice(-4) === tail4);
  const holderMatches = skill.holderKeywords.some((kw) => holderUpper.indexOf(kw) !== -1);

  if (amount > 0 && amount < skill.expectedAmount && ai.confidence === 'HIGH') {
    return {
      outcome: 'rejected',
      sheetStatus: 'REJECTED',
      note: `Nominal kurang (${amount} < ${skill.expectedAmount}): ${ai.reason}`,
      userError: `Nominal transfer terbaca Rp${amount.toLocaleString('id-ID')}, kurang dari harga Rp${skill.expectedAmount.toLocaleString('id-ID')}.`,
    };
  }

  if (!accMatches && !holderMatches && ai.confidence === 'HIGH') {
    return {
      outcome: 'rejected',
      sheetStatus: 'REJECTED',
      note: `Rekening/penerima tidak cocok (${ai.destination_account} / ${ai.destination_name})`,
      userError:
        'Rekening tujuan di bukti transfer tidak sesuai dengan BRI 0029 0122 79 11 569 a.n. Muhammad Ghufran Asrofi.',
    };
  }

  if (
    ai.status === 'SUCCESS' &&
    amount >= skill.expectedAmount &&
    (accMatches || holderMatches) &&
    (ai.confidence === 'HIGH' || ai.confidence === 'MEDIUM')
  ) {
    return {
      outcome: 'verified',
      sheetStatus: 'VERIFIED',
      note: `OK (${ai.confidence}): ${ai.reason}`,
    };
  }

  return {
    outcome: 'manual_review',
    sheetStatus: 'MANUAL_REVIEW',
    note: `Perlu cek manual (${ai.confidence}): ${ai.reason}`,
  };
}

function createSignedDownloadUrl(email, skillId) {
  const secret = getProp('DOWNLOAD_SECRET');
  const baseUrl = getProp('WORKER_BASE_URL').replace(/\/+$/, '');
  const payload = {
    email: email,
    skillId: skillId,
    exp: Date.now() + LINK_TTL_MS,
  };
  const payloadB64 = base64UrlEncodeString(JSON.stringify(payload));
  const sigBytes = Utilities.computeHmacSha256Signature(payloadB64, secret);
  const sigB64 = Utilities.base64EncodeWebSafe(sigBytes).replace(/=+$/, '');
  return `${baseUrl}/download?token=${encodeURIComponent(payloadB64 + '.' + sigB64)}`;
}

function sendBuyerDownloadEmail(email, nama, skillTitle, downloadUrl) {
  const subject = `Link Download ${skillTitle} — Ashrovy`;
  const body = [
    `Halo ${nama},`,
    '',
    `Terima kasih sudah membeli ${skillTitle}!`,
    'Pembayaran kamu sudah terverifikasi. Klik link di bawah untuk mengunduh file paket skill (.zip):',
    '',
    downloadUrl,
    '',
    'Catatan:',
    '- Link ini berlaku selama 24 jam.',
    '- Jika link kedaluwarsa atau kamu ingin mengunduh ulang / mengambil versi terbaru nanti, cukup buka halaman skill di ashrovy.com dan pakai tab "Sudah bayar? Kirim ulang link" dengan email ini.',
    '- Tutorial pemasangan: https://www.ashrovy.com/blog-engine/',
    '',
    'Salam,',
    'Ron Ashrovy',
  ].join('\n');

  MailApp.sendEmail({ to: email, subject: subject, body: body });
}

function notifyAdminManualReview(nama, email, whatsapp, skillTitle, receiptUrl, note) {
  const adminEmail = getProp('ADMIN_EMAIL');
  if (!adminEmail) return;
  const subject = `[Perlu Cek Manual] Pembayaran ${skillTitle} — ${nama}`;
  const body = [
    `Ada bukti transfer baru yang perlu dicek manual:`,
    '',
    `Nama      : ${nama}`,
    `Email     : ${email}`,
    `WhatsApp  : ${whatsapp}`,
    `Catatan AI: ${note}`,
    `Bukti     : ${receiptUrl}`,
    '',
    'Jika transfer valid:',
    '1. Ubah kolom "Status Verifikasi" di Spreadsheet menjadi VERIFIED.',
    '2. Klik menu Ashrovy -> Kirim Link Download (Baris Aktif).',
  ].join('\n');

  MailApp.sendEmail({ to: adminEmail, subject: subject, body: body });
}

/**
 * Custom Spreadsheet menu so you can approve a MANUAL_REVIEW row and email the link in 1 click.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Ashrovy')
    .addItem('Approve & Kirim Link (Baris Aktif)', 'approveAndSendActiveRow')
    .addToUi();
}

function approveAndSendActiveRow() {
  const sheet = getSheetAndEnsureHeaders();
  const colIndex = getHeaderIndexMap(sheet);
  const row = sheet.getActiveRange().getRow();
  if (row < 2) {
    SpreadsheetApp.getUi().alert('Pilih baris data pembeli (baris 2 ke bawah).');
    return;
  }

  const nama = String(sheet.getRange(row, colIndex['Nama Lengkap']).getValue() || 'Pembeli').trim();
  const email = String(sheet.getRange(row, colIndex['Email']).getValue() || '').trim().toLowerCase();
  const skillId = String(sheet.getRange(row, colIndex['Skill ID']).getValue() || 'ai-blog-automation').trim();
  const skill = SKILLS[skillId];

  if (!email || !skill) {
    SpreadsheetApp.getUi().alert('Pastikan kolom Email dan Skill ID terisi dengan benar.');
    return;
  }

  sheet.getRange(row, colIndex['Status Verifikasi']).setValue('VERIFIED');
  const downloadUrl = createSignedDownloadUrl(email, skillId);
  sendBuyerDownloadEmail(email, nama, skill.title, downloadUrl);
  SpreadsheetApp.getUi().alert(`Status diubah ke VERIFIED dan link download sudah dikirim ke ${email}.`);
}

// ---- Helpers ----

function getSheetAndEnsureHeaders() {
  const ss = SpreadsheetApp.openById(getProp('SPREADSHEET_ID'));
  const sheetName = PropertiesService.getScriptProperties().getProperty('SHEET_NAME');
  const sheet = sheetName ? ss.getSheetByName(sheetName) : ss.getSheets()[0];

  const lastCol = Math.max(1, sheet.getLastColumn());
  const existing = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map((h) => String(h).trim());

  REQUIRED_HEADERS.forEach((header) => {
    if (existing.indexOf(header) === -1) {
      existing.push(header);
      sheet.getRange(1, existing.length).setValue(header);
    }
  });

  return sheet;
}

function getHeaderIndexMap(sheet) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const map = {};
  headers.forEach((h, idx) => {
    const key = String(h).trim();
    if (key) map[key] = idx + 1;
  });
  return map;
}

function appendRowByHeaders(sheet, colIndex, rowObj) {
  const totalCols = sheet.getLastColumn();
  const row = new Array(totalCols).fill('');
  Object.keys(rowObj).forEach((key) => {
    const col = colIndex[key];
    if (col) row[col - 1] = rowObj[key];
  });
  sheet.appendRow(row);
}

function valueExistsInColumn(sheet, colNum, target) {
  if (!colNum || !target) return false;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  const values = sheet.getRange(2, colNum, lastRow - 1, 1).getValues();
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0] || '').trim() === target) return true;
  }
  return false;
}

function sha256Hex(bytes) {
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes);
  return digest
    .map((b) => {
      const v = b < 0 ? b + 256 : b;
      return (v < 16 ? '0' : '') + v.toString(16);
    })
    .join('');
}

function base64UrlEncodeString(str) {
  const bytes = Utilities.newBlob(str, 'text/plain').getBytes();
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, '');
}

function mimeToExt(mimeType) {
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'image/webp') return 'webp';
  if (mimeType === 'application/pdf') return 'pdf';
  return 'jpg';
}

function getProp(key) {
  const val = PropertiesService.getScriptProperties().getProperty(key);
  if (!val) throw new Error(`Missing Script Property: ${key}`);
  return val.trim();
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
