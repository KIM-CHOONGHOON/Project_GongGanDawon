import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { htmlBlocks } from '../lib/htmlBlocks';
import { color, font, size, space } from '../styles/tokens';

/** 약관 본문 — 서버가 허용한 태그만 글로 그립니다. 표는 가로로 밀어 봅니다 */
export function TermsDoc({ html, draft }: { html: string; draft?: boolean }) {
  const blocks = useMemo(() => htmlBlocks(html), [html]);
  return (
    <View style={{ gap: space[3] }}>
      {draft && <AppText kind="sub" style={s.draft}>초안입니다. 아직 시행하지 않은 문서이며 개발용 서버에서만 보입니다.</AppText>}
      {blocks.map((b, i) => {
        if (b.kind === 'table') {
          const cols = Math.max(...b.rows.map((r) => r.length));
          const w = cols <= 2 ? 150 : 130;
          return (
            <ScrollView key={i} horizontal showsHorizontalScrollIndicator style={s.table}>
              <View>{b.rows.map((r, y) => <View key={y} style={[s.tr, y > 0 && s.line]}>{r.map((c, x) => <AppText key={x} kind="sub" style={[s.td, { width: r.length === 1 ? w * cols : w }, c.head && s.th]}>{c.text}</AppText>)}</View>)}</View>
            </ScrollView>
          );
        }
        if (b.kind === 'li') return <View key={i} style={s.li}><AppText>{b.mark}</AppText><AppText style={{ flex: 1 }}>{b.text}</AppText></View>;
        return <AppText key={i} kind={b.kind === 'p' ? 'body' : b.kind === 'h1' ? 'head' : 'strong'} accessibilityRole={b.kind === 'p' ? undefined : 'header'} style={b.kind === 'p' ? null : { marginTop: space[2] }}>{b.text}</AppText>;
      })}
    </View>
  );
}
const s = StyleSheet.create({
  draft: { backgroundColor: color.primary10, padding: space[3], borderRadius: size.radiusButton, overflow: 'hidden' },
  table: { borderWidth: 1, borderColor: color.border, borderRadius: size.radiusButton, flexGrow: 0, alignSelf: 'flex-start', maxWidth: '100%' },
  tr: { flexDirection: 'row' },
  line: { borderTopWidth: 1, borderTopColor: color.border },
  td: { padding: space[2] },
  th: { backgroundColor: color.bg, fontFamily: font.semi },
  li: { flexDirection: 'row', gap: space[2], paddingLeft: space[2] },
});
