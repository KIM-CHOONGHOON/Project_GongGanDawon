// 시험용 약관 워드 원본 4종을 시험 저장 폴더에 만듭니다 — 실제 약관 문서는 쓰지 않습니다 (2027-01-01, D-69)
import fs from 'node:fs';
import { JSZip, STORAGE, query } from './lib.mjs';

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

/** 문단 목록 → 워드 파일(Buffer) */
export async function makeDocx(lines) {
  const z = new JSZip();
  z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/document.xml', `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${lines.map((l) => `<w:p><w:r><w:t>${esc(l)}</w:t></w:r></w:p>`).join('')}</w:body></w:document>`);
  return z.generateAsync({ type: 'nodebuffer' });
}

/** TB_TERMS 초안 4행이 가리키는 파일을 모두 만듦 */
export async function makeTermsFiles() {
  for (const t of await query('SELECT * FROM TB_TERMS')) {
    const dir = STORAGE + t.SAVE_PATH;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(`${dir}/${t.SAVE_FILE_NM}`, await makeDocx([t.TERMS_TYPE_CD, '버전 1.0 (초안)', '시행일: 게시할 때 정함', '제1조 시험용 본문']));
  }
}
