// 약관 본문 — 공통 인프라 (2027-01-01, D-61)
// 약관 조회 화면과 회원 가입의 "보기" 창이 함께 씁니다.
// html 은 서버(common/terms.js)가 허용한 태그만 남긴 글입니다. 다른 곳에서 만든 글을 넣지 않습니다.
import styles from './TermsDoc.module.css';

export default function TermsDoc({ html, draft = false }) {
  return (
    <>
      {draft && <p className={styles.draft}>초안입니다. 아직 시행하지 않은 문서이며 개발용 서버에서만 보입니다.</p>}
      {/* eslint-disable-next-line react/no-danger */}
      <div className={styles.doc} dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
