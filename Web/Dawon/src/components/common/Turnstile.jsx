// 봇 확인 위젯 (Cloudflare Turnstile) — 공통 인프라
// 서버 쪽 확인은 backend common/botGuard.js 가 합니다. 여기서는 토큰만 받아 onToken 으로 넘깁니다.
// 사이트 키(공개 키)는 .env 의 VITE_TURNSTILE_SITE_KEY. 없으면 자리표시자만 보여 주고 토큰은 null 입니다.
import { useEffect, useRef } from 'react';
import styles from './Turnstile.module.css';

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';

let scriptPromise = null;
function loadScript() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SCRIPT_SRC;
      s.async = true;
      s.onload = () => resolve(window.turnstile);
      s.onerror = () => { scriptPromise = null; reject(new Error('turnstile load failed')); };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

export const isTurnstileConfigured = Boolean(SITE_KEY);

export default function Turnstile({ onToken, action }) {
  const boxRef = useRef(null);
  const widgetRef = useRef(null);
  const onTokenRef = useRef(onToken);
  onTokenRef.current = onToken;

  useEffect(() => {
    if (!SITE_KEY) { onTokenRef.current?.(null); return undefined; }
    let cancelled = false;
    loadScript()
      .then((ts) => {
        if (cancelled || !boxRef.current) return;
        widgetRef.current = ts.render(boxRef.current, {
          sitekey: SITE_KEY,
          action,
          language: 'ko',
          theme: 'light',
          callback: (token) => onTokenRef.current?.(token),
          'expired-callback': () => onTokenRef.current?.(null),
          'error-callback': () => onTokenRef.current?.(null),
        });
      })
      .catch(() => onTokenRef.current?.(null));
    return () => {
      cancelled = true;
      if (widgetRef.current && window.turnstile) window.turnstile.remove(widgetRef.current);
      widgetRef.current = null;
    };
  }, [action]);

  if (!SITE_KEY) {
    return <div className={styles.placeholder}>봇 확인 준비 중 (사이트 키 미등록)</div>;
  }
  return <div ref={boxRef} className={styles.box} />;
}
