// 공간톡 배송 알림 서비스 워커 (2026-12-27, D-49) — 푸시를 받아 보여 주고, 누르면 배차 목록을 엽니다. 화면 저장(캐시)은 하지 않습니다.
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch { /* 내용 없는 푸시 */ }
  event.waitUntil(self.registration.showNotification(d.title || '배송 알림', {
    body: d.body || '', icon: '/brand/gonggantalk-symbol.png', data: { url: d.url || '/' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  // 우리 사이트 안의 주소만 엽니다
  const url = new URL(event.notification.data?.url || '/', self.location.origin);
  const target = url.origin === self.location.origin ? url.href : self.location.origin;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => new URL(c.url).pathname === url.pathname);
    return open ? open.focus() : self.clients.openWindow(target);
  }));
});
