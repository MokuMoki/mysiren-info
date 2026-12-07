// MySiren intake Worker: Tally webhook → private R2 bucket (mysiren-raw).
//
// POST /tally          Tally's webhook. Checks the Tally-Signature (HMAC-SHA256 of the raw body, base64)
//                      against TALLY_SIGNING_SECRET, then stores the submission as
//                      <YYYY-MM-DD MYT>/<formId>-<submissionId>/submission.json, plus every uploaded file
//                      beside it. The bucket's lifecycle rule deletes everything 29 days after upload.
// GET  /list           Keys in the bucket (Authorization: Bearer ADMIN_TOKEN). Used by scripts/fetch_raw.py.
// GET  /file?key=<k>   One object (same token).
// DELETE /file?key=<k> Delete one object (same token). Used by scripts/purge_raw.py on the deadline.
//
// Nothing else is stored or logged: no submission text in logs, no copies outside the bucket.
// Secrets (wrangler secret put): TALLY_SIGNING_SECRET, ADMIN_TOKEN. Binding: RAW (R2).

const enc = new TextEncoder();

/** Constant-time comparison of two strings. */
function same(a, b) {
  const x = enc.encode(a); const y = enc.encode(b);
  if (x.length !== y.length) return false;
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

async function signature(secret, body) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(body)));
  let s = '';
  for (const b of mac) s += String.fromCharCode(b);
  return btoa(s);
}

/** Calendar date in Malaysia time (UTC+8), YYYY-MM-DD. */
function mytDate(iso) {
  const t = Date.parse(iso);
  return new Date((Number.isNaN(t) ? Date.now() : t) + 8 * 3600e3).toISOString().slice(0, 10);
}

/** A safe object-key segment: letters, digits, dot, dash, underscore. */
const clean = (s, max = 80) => String(s || '').replace(/[^\w.-]+/g, '_').slice(0, max) || 'file';

/** Only Tally's own storage is fetched for uploads, so a forged URL can't make us fetch elsewhere. */
function tallyFileUrl(u) {
  try {
    const url = new URL(u);
    return url.protocol === 'https:' && (url.hostname === 'tally.so' || url.hostname.endsWith('.tally.so')) ? url : null;
  } catch { return null; }
}

async function intake(request, env) {
  const body = await request.text();
  const sig = request.headers.get('Tally-Signature') || '';
  if (!env.TALLY_SIGNING_SECRET || !same(sig, await signature(env.TALLY_SIGNING_SECRET, body))) {
    return new Response('bad signature', { status: 401 });
  }
  let event;
  try { event = JSON.parse(body); } catch { return new Response('bad json', { status: 400 }); }
  const d = event?.data;
  if (event?.eventType !== 'FORM_RESPONSE' || !d) return new Response('ignored', { status: 202 });

  const dir = `${mytDate(d.createdAt || event.createdAt)}/${clean(d.formId, 20)}-${clean(d.submissionId || d.responseId || event.eventId, 40)}`;
  const files = [];
  let n = 0;
  for (const field of d.fields || []) {
    if (field?.type !== 'FILE_UPLOAD' || !Array.isArray(field.value)) continue;
    for (const f of field.value) {
      const url = tallyFileUrl(f?.url);
      if (!url) continue;
      n += 1;
      const key = `${dir}/${String(n).padStart(2, '0')}-${clean(f.name)}`;
      const res = await fetch(url);
      if (!res.ok) return new Response('file fetch failed', { status: 502 }); // Tally retries
      await env.RAW.put(key, res.body, { httpMetadata: { contentType: f.mimeType || res.headers.get('content-type') || 'application/octet-stream' } });
      files.push(key);
    }
  }
  // The submission itself (answers, hidden fields, file names). File links are dropped: the copies are here.
  const record = {
    received_at: new Date().toISOString(),
    form_id: d.formId, form_name: d.formName, submission_id: d.submissionId, created_at: d.createdAt,
    fields: (d.fields || []).map((f) => ({
      key: f.key, label: f.label, type: f.type,
      value: f.type === 'FILE_UPLOAD' && Array.isArray(f.value) ? f.value.map((x) => ({ name: x?.name, mimeType: x?.mimeType, size: x?.size })) : f.value,
      options: f.options,
    })),
    files,
  };
  await env.RAW.put(`${dir}/submission.json`, JSON.stringify(record, null, 2), { httpMetadata: { contentType: 'application/json' } });
  return new Response('ok', { status: 200 });
}

function authorised(request, env) {
  const h = request.headers.get('Authorization') || '';
  return !!env.ADMIN_TOKEN && same(h, `Bearer ${env.ADMIN_TOKEN}`);
}

async function list(env) {
  const keys = [];
  let cursor;
  do {
    const page = await env.RAW.list({ cursor, limit: 1000 });
    for (const o of page.objects) keys.push({ key: o.key, size: o.size, uploaded: o.uploaded });
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return Response.json({ keys });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/tally' && request.method === 'POST') return intake(request, env);
    if (url.pathname === '/list' || url.pathname === '/file') {
      if (!authorised(request, env)) return new Response('unauthorised', { status: 401 });
      if (url.pathname === '/list' && request.method === 'GET') return list(env);
      const key = url.searchParams.get('key');
      if (!key) return new Response('missing key', { status: 400 });
      if (request.method === 'GET') {
        const obj = await env.RAW.get(key);
        if (!obj) return new Response('not found', { status: 404 });
        return new Response(obj.body, { headers: { 'Content-Type': obj.httpMetadata?.contentType || 'application/octet-stream' } });
      }
      if (request.method === 'DELETE') { await env.RAW.delete(key); return new Response('deleted'); }
    }
    return new Response('not found', { status: 404 });
  },
};
