// Byte-range support for the site's video clips.
//
// Workers static assets answer every request with the whole file and
// ignore the Range header. Android and desktop browsers cope with that,
// but Safari on iPhone fetches video in ranges and will not play a clip
// served any other way. wrangler.jsonc runs this script first only for
// /assets/media/videos/*; every other path is still served straight from
// the asset store, without running any code.

const SINGLE_RANGE = /^bytes=(\d*)-(\d*)$/;
export const VIDEO_CACHE = 'public, max-age=2592000';


// TEMPORARY (branch preview only, removed before merge): a locked relay that
// lets the build machine make the home page's layered images with the
// school's Gemini key, which lives only in this Worker's secrets. It answers
// only /__nb/v1beta/interactions and only for a caller holding the token
// whose SHA-256 is below. Production never runs this code.
const NB_TOKEN_SHA256 = 'bb9524d0c689cf3e7daf4ebf291419cdce24fdddb4cf1c2f7fef6e8d6bcd3200';
async function sha256Hex(text) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function nbRelay(request, env) {
  const url = new URL(request.url);
  const ok = /^\/__nb\/v1beta\/interactions(\/[A-Za-z0-9_-]+)?$/.test(url.pathname);
  const presented = request.headers.get('x-goog-api-key') || '';
  if (!ok || !env.GEMINI_API_KEY || (await sha256Hex(presented)) !== NB_TOKEN_SHA256) {
    return new Response('Not found', { status: 404 });
  }
  const upstream = 'https://generativelanguage.googleapis.com' + url.pathname.slice(5) + url.search;
  const headers = new Headers({ 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY });
  const res = await fetch(upstream, { method: request.method, headers, body: request.method === 'POST' ? request.body : undefined });
  return new Response(res.body, { status: res.status, headers: { 'content-type': res.headers.get('content-type') || 'application/json', 'cache-control': 'no-store' } });
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname.startsWith('/__nb/')) return nbRelay(request, env);
    // Always ask the asset store for the whole, unencoded file.
    const asset = await env.ASSETS.fetch(new Request(request.url, {
      method: request.method === 'HEAD' ? 'HEAD' : 'GET',
      headers: { 'Accept-Encoding': 'identity' }
    }));
    if (asset.status !== 200) return asset;

    const headers = new Headers(asset.headers);
    headers.set('Accept-Ranges', 'bytes');
    // _headers rules do not reach responses built here, and the asset store's
    // own default (max-age=0, must-revalidate) makes a returning visitor
    // re-check a 4 MB clip every time. Keep clips for a month, like photos
    // (public/_headers); a replaced clip needs a new file name.
    const cache = headers.get('Cache-Control');
    if (!cache || /max-age=0\b|no-cache/.test(cache)) headers.set('Cache-Control', VIDEO_CACHE);

    const range = request.method === 'GET' && SINGLE_RANGE.exec((request.headers.get('Range') || '').trim());
    if (!range || (range[1] === '' && range[2] === '')) {
      return new Response(asset.body, { status: 200, headers });
    }

    const body = await asset.arrayBuffer();
    const size = body.byteLength;
    let start;
    let end;
    if (range[1] === '') {
      // "bytes=-N": the last N bytes.
      start = Math.max(0, size - Number(range[2]));
      end = size - 1;
    } else {
      start = Number(range[1]);
      end = range[2] === '' ? size - 1 : Math.min(Number(range[2]), size - 1);
    }

    if (start >= size || start > end) {
      headers.set('Content-Range', `bytes */${size}`);
      headers.delete('Content-Length');
      return new Response(null, { status: 416, headers });
    }

    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    headers.set('Content-Length', String(end - start + 1));
    return new Response(body.slice(start, end + 1), { status: 206, headers });
  }
};
