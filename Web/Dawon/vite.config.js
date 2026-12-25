// 공간다원 Web (Web/Dawon) — Vite 설정 (공통 인프라)
// API 서버 주소는 .env 의 VITE_API_PROXY_TARGET (개발 서버 프록시 대상)으로만 정합니다.
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    plugins: [react()],
    server: {
      // 개발 서버 주소: 127.0.0.10 (루프백, 브라우저의 localhost HTTPS 강제 회피)
      host: '127.0.0.10',
      // 포트 5173은 이 PC의 nginx가 쓰므로 5180 사용
      port: 5180,
      strictPort: true,
      proxy: {
        // 개발 중 /api 요청을 Node.js 서버(backend)로 넘깁니다. Socket.IO도 같은 서버를 씁니다.
        '/api': {
          target: env.VITE_API_PROXY_TARGET || 'http://localhost:4000',
          changeOrigin: true,
          ws: true, // 소켓(/api/socket.io) 연결도 넘김 (2026-12-25)
        },
      },
    },
  };
});
