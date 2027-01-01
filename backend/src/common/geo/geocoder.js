// 주소 → 좌표 어댑터 — 공통 인프라 (2026-12-27, D-48). 공급자: 카카오 로컬 (GEO_PROVIDER=KAKAO, GEO_API_KEY)
// 키가 없으면 부르지 않고 NOT_CONFIGURED 를 돌려줍니다. 주소·좌표를 로그에 남기지 않습니다.
const KAKAO_URL = 'https://dapi.kakao.com/v2/local/search/address.json';

export const isGeoReady = () => (process.env.GEO_PROVIDER || 'KAKAO') === 'KAKAO' && Boolean(process.env.GEO_API_KEY);

/** @returns {Promise<{ ok: true, lat: number, lng: number } | { ok: false, reason: 'NOT_CONFIGURED'|'NOT_FOUND'|'PROVIDER' }>} */
export async function geocode(addr) {
  if (!isGeoReady()) return { ok: false, reason: 'NOT_CONFIGURED' };
  try {
    const res = await fetch(`${KAKAO_URL}?size=1&query=${encodeURIComponent(addr)}`, {
      headers: { Authorization: `KakaoAK ${process.env.GEO_API_KEY}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.warn(`[GEO] 좌표 변환 실패: HTTP ${res.status}`);
      return { ok: false, reason: 'PROVIDER' };
    }
    const doc = (await res.json()).documents?.[0];
    const [lat, lng] = [Number(doc?.y), Number(doc?.x)];
    return doc && lat && lng ? { ok: true, lat, lng } : { ok: false, reason: 'NOT_FOUND' };
  } catch (err) {
    console.warn(`[GEO] 좌표 변환 실패: ${err?.name}`);
    return { ok: false, reason: 'PROVIDER' };
  }
}

/** 두 지점 사이 거리(m) — { lat, lng } */
export function distanceM(a, b) {
  const rad = (d) => (Number(d) * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(h)));
}
