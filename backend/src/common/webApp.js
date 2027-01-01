// 화면 파일 제공 — 공통 인프라 (2027-01-01, D-71, docs/Design/17_OPERATION.md)
// 운영에서는 빌드한 화면(Web/Dawon/dist)과 API 를 한 주소(gonggandawon.kr)에서 함께 내려 줍니다. HTTPS 는 앞단의 Caddy 가 맡습니다.
// WEB_DIST 를 정하지 않으면(개발) 아무것도 하지 않습니다 — 개발 화면은 Vite 가 따로 띄웁니다.
import path from 'node:path';
import express from 'express';

// 우리 화면·API 와 유튜브(쿠키 없는 주소)·Turnstile 만 허용. 화면이 style 속성을 쓰므로 스타일만 inline 허용
const CSP = [
  "default-src 'self'", "script-src 'self' https://challenges.cloudflare.com", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://i.ytimg.com", "font-src 'self' data:", "connect-src 'self' ws: wss:", "media-src 'self' blob:",
  'frame-src https://www.youtube-nocookie.com https://challenges.cloudflare.com', "object-src 'self' blob:", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join('; ');

export function mountWebApp(app, distDir) {
  if (!distDir) return;
  const dir = path.resolve(distDir);
  const html = (res) => {
    res.set({ 'Content-Security-Policy': CSP, 'Cache-Control': 'no-cache' }); // 새 버전을 바로 받게 함
    res.sendFile(path.join(dir, 'index.html'));
  };
  app.use('/assets', express.static(path.join(dir, 'assets'), { immutable: true, maxAge: '1y', index: false }), (req, res) => res.status(404).end()); // 이름에 내용 해시가 있음
  app.use(express.static(dir, { maxAge: '1h', index: false, setHeaders: (res, file) => { if (file.endsWith('.html')) res.set({ 'Content-Security-Policy': CSP, 'Cache-Control': 'no-cache' }); } }));
  app.get(/^\/(?!api(?:\/|$)).*/, (req, res) => html(res)); // 화면 주소는 모두 index.html
}
