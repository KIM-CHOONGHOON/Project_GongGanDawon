// 빈 상태·안내 — 공통 인프라 (DESIGN_SYSTEM.md §5 공간톡 심볼, §5.2 상황 심볼 D-30·D-31)
// symbol: 'default'(言, 로딩·안내·완료) | 'noTalk'(無言, 대화·관계 데이터 0건) | 'noScreen'(無畫面, 준비 중·404)
//         | 'noWay'(안돼, 권한 없음·차단·위험 경고 — 제목을 경고 색으로)
// 이미지는 심볼 관리(TB_SYMBOL, W_Dawon_SYS_SYM_MNG_530000)에 등록된 것을 공통 공개 경로
// /api/common/dawon/symbol/{SYMBOL_CD} 로 불러오고, 서버를 못 쓰면 public/brand/ 고정 파일로 대신 보여 줍니다.
// 심볼 이미지는 다시 칠하지 않고 그대로 씁니다. 업무·배송 상태는 심볼이 아니라 색·아이콘으로 구분합니다.
// mascot 속성은 예전 화면 호환용으로 받기만 하고 쓰지 않습니다.
import { useEffect, useState } from 'react';
import styles from './EmptyState.module.css';

const SYMBOL_API = '/api/common/dawon/symbol/';
const SYMBOLS = {
  default: { cd: 'DEFAULT', fallback: '/brand/gonggantalk-symbol.png', alt: '공간톡 심볼' },
  noTalk: { cd: 'NO_TALK', fallback: '/brand/gonggantalk-no-talk.png', alt: '대화 없음 심볼' },
  noScreen: { cd: 'NO_SCREEN', fallback: '/brand/gonggantalk-no-screen.png', alt: '화면 없음 심볼' },
  noWay: { cd: 'NO_WAY', fallback: '/brand/gonggantalk-no-way.png', alt: '경고 심볼' },
};

// eslint-disable-next-line no-unused-vars
export default function EmptyState({ mascot, symbol = 'default', title, description, action }) {
  const s = SYMBOLS[symbol] ?? SYMBOLS.default;
  const [src, setSrc] = useState(SYMBOL_API + s.cd);
  useEffect(() => { setSrc(SYMBOL_API + s.cd); }, [s.cd]);
  return (
    <div className={styles.wrap}>
      <img
        className={styles.mascot}
        src={src}
        alt={s.alt}
        width={96}
        height={96}
        onError={() => { if (src !== s.fallback) setSrc(s.fallback); }}
      />
      {title && <p className={[styles.title, symbol === 'noWay' ? styles.titleAlert : ''].join(' ')}>{title}</p>}
      {description && <p className={styles.desc}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
