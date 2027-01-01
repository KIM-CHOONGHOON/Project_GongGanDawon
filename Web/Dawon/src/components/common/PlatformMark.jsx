// 플랫폼 로고·아이콘·QR — 공통 인프라 (2027-01-01, D-65)
// 공간다원 홈·플랫폼 상세·회원 홈·플랫폼 관리가 함께 씁니다. 로고 파일이 있으면 로고, 없으면 Tabler 아이콘(D-28).
// 이미지는 공개 경로 /api/common/dawon/platform/{PLATFORM_ID}/{logo|qr} (서버 common/hom/platformImage.js)
import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  IconApps, IconBook, IconBriefcase, IconBuilding, IconBus, IconCalendarEvent, IconCamera, IconCar, IconFlower, IconHeart, IconHome,
  IconMapPin, IconMessageCircle, IconMusic, IconPalette, IconPaw, IconPlane, IconSchool, IconShoppingCart, IconSpray, IconStethoscope,
  IconToolsKitchen2, IconTool, IconTruck, IconUsers,
} from '@tabler/icons-react';
import styles from './PlatformMark.module.css';

/** 고를 수 있는 아이콘 — DB 값(ti-…), 이름, 그림. 여기 없는 값은 기본 아이콘으로 보입니다 */
export const PLATFORM_ICONS = [
  ['ti-apps', '기본', IconApps], ['ti-flower', '꽃', IconFlower], ['ti-spray', '청소', IconSpray], ['ti-bus', '버스', IconBus],
  ['ti-palette', '미술', IconPalette], ['ti-message-circle', '대화', IconMessageCircle], ['ti-calendar-event', '일정', IconCalendarEvent],
  ['ti-home', '집', IconHome], ['ti-building', '건물', IconBuilding], ['ti-shopping-cart', '쇼핑', IconShoppingCart], ['ti-truck', '배송', IconTruck],
  ['ti-car', '자동차', IconCar], ['ti-plane', '여행', IconPlane], ['ti-map-pin', '장소', IconMapPin], ['ti-tools-kitchen-2', '음식', IconToolsKitchen2],
  ['ti-tool', '수리', IconTool], ['ti-users', '모임', IconUsers], ['ti-heart', '마음', IconHeart], ['ti-stethoscope', '건강', IconStethoscope],
  ['ti-school', '교육', IconSchool], ['ti-book', '책', IconBook], ['ti-briefcase', '업무', IconBriefcase], ['ti-camera', '사진', IconCamera],
  ['ti-music', '음악', IconMusic], ['ti-paw', '반려동물', IconPaw],
];
const ICON_MAP = Object.fromEntries(PLATFORM_ICONS.map(([cd, , Icon]) => [cd, Icon]));
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const imageUrl = (p, kind) => `${API_BASE_URL}/api/common/dawon/platform/${encodeURIComponent(p.platformId)}/${kind}?v=${p.imgVer ?? 0}`;

/** platform: { platformId, platformNm, iconNm, logoYn, imgVer } */
export function PlatformMark({ platform, size = 'md' }) {
  const [failed, setFailed] = useState(false);
  if (platform.logoYn === 'Y' && !failed) {
    return <img className={`${styles.logo} ${styles[size]}`} src={imageUrl(platform, 'logo')} alt={`${platform.platformNm} 로고`} loading="lazy" onError={() => setFailed(true)} />;
  }
  const Icon = ICON_MAP[platform.iconNm] || IconApps;
  return <Icon className={styles.icon} size={{ sm: 20, md: 32, lg: 48 }[size]} stroke={1.75} aria-hidden="true" />;
}

/** Google Play QR — 올린 파일 우선, 없으면 주소로 생성 (D-27) */
export function PlatformQr({ platform }) {
  const [failed, setFailed] = useState(false);
  const label = `${platform?.platformNm} 앱 설치 QR 코드`;
  let body = <span className={styles.qrEmpty}>앱 준비 중</span>;
  if (platform?.qrYn === 'Y' && !failed) body = <img className={styles.qrImage} src={imageUrl(platform, 'qr')} alt={label} onError={() => setFailed(true)} />;
  else if (platform?.playStoreUrl) body = <QRCodeSVG className={styles.qrSvg} value={platform.playStoreUrl} size={160} level="M" role="img" aria-label={label} />;
  return <div className={styles.qrBox}>{body}</div>;
}
