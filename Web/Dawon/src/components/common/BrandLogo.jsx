// 공간다원 로고 전체 (가로형) — 공통 인프라 (DESIGN_SYSTEM.md §5.1)
// 레이아웃(32px)과 모달·슬라이드 패널(24px)에서만 씁니다. 화면(FE ID)이 직접 넣지 않습니다.
// 이미지를 다시 칠하거나 비율을 바꾸지 않습니다. 밝은 배경 위에만 둡니다.
import styles from './BrandLogo.module.css';

export default function BrandLogo({ size = 'page' }) {
  return (
    <img
      className={size === 'modal' ? styles.modal : styles.page}
      src="/brand/gonggandawon-logo-full.png"
      alt="공간다원"
    />
  );
}
