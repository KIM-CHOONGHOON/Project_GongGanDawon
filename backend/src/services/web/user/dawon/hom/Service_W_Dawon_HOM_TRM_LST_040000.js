// Service_W_Dawon_HOM_TRM_LST_040000 — 약관 조회 (WEB 일반 사용자, 공개)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_TRM_LST_040000 (약관 조회).md §3
// 저장 폴더와 파일 해시는 응답에 넣지 않습니다.
import { query } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { msgError } from '../../../../../common/message.js';
import { codesOf } from '../../../../../common/code.js';
import { readTermsFile, readTermsHtml, withStatus } from '../../../../../common/terms.js';
import * as Q from '../../../../../queries/web/user/dawon/hom/Query_W_Dawon_HOM_TRM_LST_040000.js';

const view = (r) => ({ termsVer: r.termsVer, statusCd: r.statusCd, effectDt: r.effectDt });

async function visible(termsTypeCd) {
  const rows = await query(Q.Query_W_Dawon_HOM_TRM_LST_040000_000001);
  return withStatus(rows.filter((r) => r.termsTypeCd === termsTypeCd));
}

/** 3.1 약관 종류와 버전 */
export async function getList() {
  const [rows, types] = await Promise.all([query(Q.Query_W_Dawon_HOM_TRM_LST_040000_000001), codesOf('TERMS_TYPE')]);
  return {
    types: types.map((t) => ({
      termsTypeCd: t.dtlCd,
      termsTypeNm: t.dtlNm,
      versions: withStatus(rows.filter((r) => r.termsTypeCd === t.dtlCd)).map(view),
    })),
  };
}

async function find(termsTypeCd, termsVer) {
  const row = (await visible(termsTypeCd)).find((r) => r.termsVer === termsVer);
  if (!row) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0001');
  return row;
}

/** 3.2 본문 */
export async function getView({ termsTypeCd, termsVer }) {
  const row = await find(termsTypeCd, termsVer);
  const html = await readTermsHtml(row);
  if (html === null) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0001');
  return { termsTypeCd, ...view(row), html };
}

/** 3.3 워드 원본 */
export async function getFile({ termsTypeCd, termsVer }) {
  const file = await readTermsFile(await find(termsTypeCd, termsVer));
  if (!file) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0001');
  return file;
}
