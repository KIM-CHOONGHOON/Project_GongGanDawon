// 유튜브 영상 ID 찾기 — 공통 인프라 (DB 없는 순수 함수, 2027-01-01, D-65)
const ID_RE = /^[A-Za-z0-9_-]{11}$/;
const HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com']);

/** 영상 ID 또는 유튜브 주소(watch·youtu.be·shorts·embed·live) → 11자 ID, 아니면 null */
export function youtubeIdOf(input) {
  const s = String(input ?? '').trim();
  if (ID_RE.test(s)) return s;
  let u;
  try { u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`); } catch { return null; }
  let id = null;
  if (u.hostname === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
  else if (HOSTS.has(u.hostname)) id = u.pathname === '/watch' ? u.searchParams.get('v') : /^\/(?:shorts|embed|live)\/([^/]+)/.exec(u.pathname)?.[1];
  return ID_RE.test(id ?? '') ? id : null;
}
