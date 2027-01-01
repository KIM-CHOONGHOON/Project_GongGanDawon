// 약관 본문(HTML) → 앱에서 그릴 조각. 서버(common/terms.js)가 허용한 태그만 남긴 글을 받습니다.
// 앱은 HTML 을 그대로 실행하지 않고 글자만 꺼내 그립니다.
export type Block = { kind: 'h1' | 'h2' | 'p' | 'li'; text: string; mark?: string } | { kind: 'table'; rows: { head: boolean; text: string }[][] };

const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s: string) => s.replace(/&(#x?[0-9a-fA-F]+|\w+);/g, (m, k: string) => (k[0] === '#' ? String.fromCodePoint(k[1] === 'x' ? parseInt(k.slice(2), 16) : Number(k.slice(1))) : ENT[k] ?? m));

export function htmlBlocks(html: string): Block[] {
  const out: Block[] = [];
  const lists: { ordered: boolean; n: number }[] = [];
  let rows: { head: boolean; text: string }[][] | null = null;
  let buf = '';
  const flush = (kind: 'h1' | 'h2' | 'p' | 'li', mark?: string) => {
    const text = decode(buf).replace(/[ \t]+/g, ' ').trim();
    buf = '';
    if (text) out.push(mark ? { kind, text, mark } : { kind, text });
  };
  for (const part of html.split(/(<[^>]+>)/)) {
    const m = /^<(\/?)(\w+)/.exec(part);
    if (!m) { buf += part.replace(/\s*\n\s*/g, ' '); continue; }
    const open = !m[1];
    const tag = (m[2] ?? '').toLowerCase();
    if (tag === 'br') buf += '\n';
    else if (tag === 'table') { if (open) { flush('p'); rows = []; } else if (rows) { out.push({ kind: 'table', rows }); rows = null; buf = ''; } }
    else if (rows) {
      if (tag === 'tr' && open) rows.push([]);
      else if ((tag === 'td' || tag === 'th')) { if (!open) rows.at(-1)?.push({ head: tag === 'th', text: decode(buf).trim() }); buf = ''; }
      else if (tag === 'p' && !open) buf += '\n';
    } else if (tag === 'ul' || tag === 'ol') { if (open) { flush('p'); lists.push({ ordered: tag === 'ol', n: 0 }); } else lists.pop(); }
    else if (tag === 'li') { const l = lists.at(-1); if (open) { buf = ''; if (l) l.n += 1; } else flush('li', l?.ordered ? `${l.n}.` : '·'); }
    else if (/^h[1-6]$/.test(tag)) { if (open) flush('p'); else flush(tag === 'h1' ? 'h1' : 'h2'); }
    else if (tag === 'p' && !lists.length) flush('p');
  }
  flush('p');
  return out;
}
