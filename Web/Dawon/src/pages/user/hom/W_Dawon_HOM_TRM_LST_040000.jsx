// W_Dawon_HOM_TRM_LST_040000 — 약관 조회 (WEB 일반 사용자, 공개)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_TRM_LST_040000 (약관 조회).md
// 로그인하지 않아도 약관 4종과 지난 버전을 봅니다. 주소 ?type=&ver= 로 바로 열 수 있습니다(푸터 링크가 씀).
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { IconDownload } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import TermsDoc from '../../../components/common/TermsDoc.jsx';
import { getTermsFile, getTermsTypes, getTermsView } from '../../../api/W_Dawon_HOM_TRM_LST_040000.api.js';
import styles from './W_Dawon_HOM_TRM_LST_040000.module.css';

const STATUS_NM = { CURRENT: '시행 중', UPCOMING: '시행 예정', PAST: '지난 버전', DRAFT: '초안' };
const versionLabel = (v) => `버전 ${v.termsVer} (${[STATUS_NM[v.statusCd], v.effectDt].filter(Boolean).join(', ')})`;

export default function W_Dawon_HOM_TRM_LST_040000() {
  const [params, setParams] = useSearchParams();
  const [types, setTypes] = useState(null);
  const [doc, setDoc] = useState(null); // { key, html, statusCd }
  const [error, setError] = useState('');
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    const ac = new AbortController();
    getTermsTypes({ signal: ac.signal }).then((d) => setTypes(d.types))
      .catch((e) => { if (e.name !== 'AbortError') setError(e.message || '약관을 불러오지 못했습니다.'); });
    return () => ac.abort();
  }, []);

  const type = types?.find((t) => t.termsTypeCd === params.get('type')) ?? types?.[0];
  const versions = type?.versions ?? [];
  const ver = versions.find((v) => v.termsVer === params.get('ver')) ?? versions.find((v) => v.statusCd === 'CURRENT') ?? versions[0];
  const typeCd = type?.termsTypeCd;
  const termsVer = ver?.termsVer;
  const key = `${typeCd}:${termsVer}`;

  useEffect(() => {
    if (!typeCd || !termsVer) return undefined;
    const ac = new AbortController();
    setError('');
    setFileError('');
    getTermsView({ termsTypeCd: typeCd, termsVer }, { signal: ac.signal })
      .then((d) => setDoc({ key: `${typeCd}:${termsVer}`, html: d.html, statusCd: d.statusCd }))
      .catch((e) => { if (e.name !== 'AbortError') setError(e.message || '약관을 불러오지 못했습니다.'); });
    return () => ac.abort();
  }, [typeCd, termsVer]);

  async function download() {
    setFileError('');
    try {
      const url = URL.createObjectURL(await getTermsFile({ termsTypeCd: typeCd, termsVer }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `공간다원_${type.termsTypeNm.replace(/[\\/:*?"<>|\s]+/g, '_')}_v${termsVer}.docx`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setFileError(e.message || '내려받지 못했습니다.');
    }
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>약관 조회</h1>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {types && (
        <div className={styles.cols}>
          <nav className={styles.types} aria-label="약관 종류">
            {types.map((t) => (
              <button key={t.termsTypeCd} type="button" aria-current={t === type ? 'page' : undefined}
                className={[styles.type, t === type ? styles.on : ''].join(' ')}
                onClick={() => setParams({ type: t.termsTypeCd }, { replace: true })}>{t.termsTypeNm}</button>
            ))}
          </nav>
          <Card className={styles.card}>
            {ver ? (
              <>
                <div className={styles.bar}>
                  <select className={styles.select} aria-label="버전" value={termsVer}
                    onChange={(e) => setParams({ type: typeCd, ver: e.target.value }, { replace: true })}>
                    {versions.map((v) => <option key={v.termsVer} value={v.termsVer}>{versionLabel(v)}</option>)}
                  </select>
                  <Button variant="secondary" size="sm" onClick={download}><IconDownload size={18} aria-hidden="true" /> 워드 파일 받기</Button>
                </div>
                {fileError && <p className={styles.error} role="alert">{fileError}</p>}
                {doc?.key === key && !error && <TermsDoc html={doc.html} draft={doc.statusCd === 'DRAFT'} />}
              </>
            ) : (
              <EmptyState symbol="noScreen" title="게시를 준비하고 있습니다" description={`${type.termsTypeNm}은(는) 아직 게시되지 않았습니다.`} />
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
