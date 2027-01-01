// 디자인 토큰 — 원본 DESIGN_SYSTEM.md §1·§9, docs/Design/18_APP.md §5
// 화면에는 색과 크기를 직접 적지 않고 이 값만 씁니다.
export const color = {
  primary: '#D99B52',
  text: '#3D2B1F',
  text60: 'rgba(61,43,31,0.6)',
  text40: 'rgba(61,43,31,0.4)',
  text10: 'rgba(61,43,31,0.1)',
  alert: '#FF5A5F',
  alert10: 'rgba(255,90,95,0.1)',
  success: '#10B981',
  warn: '#D99B52',
  primary10: 'rgba(217,155,82,0.1)',
  primary40: 'rgba(217,155,82,0.4)',
  bg: '#FFF8EE',
  card: '#FFFFFF',
  border: '#F0E4D4',
  dim: 'rgba(61,43,31,0.4)',
} as const;

export const font = { regular: 'Pretendard-Regular', semi: 'Pretendard-SemiBold', bold: 'Pretendard-Bold' } as const;

/** 글자 — 최소 12 */
export const type = {
  title: { fontFamily: font.bold, fontSize: 20, lineHeight: 28 },
  head: { fontFamily: font.bold, fontSize: 18, lineHeight: 26 },
  body: { fontFamily: font.regular, fontSize: 16, lineHeight: 24 },
  strong: { fontFamily: font.semi, fontSize: 16, lineHeight: 24 },
  sub: { fontFamily: font.regular, fontSize: 14, lineHeight: 20 },
  micro: { fontFamily: font.semi, fontSize: 12, lineHeight: 16 },
} as const;

export const size = { control: 52, touch: 48, header: 56, radiusCard: 16, radiusButton: 12, maxWidth: 560, fontScaleMax: 1.6 } as const;
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32 } as const;
