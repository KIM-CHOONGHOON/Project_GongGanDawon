import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { IconChevronDown, IconChevronUp, IconPin } from './icons';
import { Badge } from './List';
import { Card } from './Parts';
import { dayOf } from '../lib/people';
import { color, size, space } from '../styles/tokens';

export type HomeNotice = { homNoticeId: string; noticeTitle: string; noticeCn: string; pinYn: 'Y' | 'N'; postStartDt: string; noticeTargetCd?: string; noticeTargetNm?: string };
/** 홈페이지 공지 — 제목을 누르면 내용이 펼쳐짐. 내용은 글자만 보여 줍니다 */
export function HomeNotices({ title, notices }: { title: string; notices: HomeNotice[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Card title={title}>
      {!notices.length && <AppText kind="sub" tone="text60" style={s.none}>등록된 공지가 없습니다</AppText>}
      {notices.map((n, i) => {
        const on = open === n.homNoticeId;
        return (
          <View key={n.homNoticeId} style={i < notices.length - 1 && s.under}>
            <Pressable onPress={() => setOpen(on ? null : n.homNoticeId)} accessibilityRole="button" accessibilityState={{ expanded: on }} android_ripple={{ color: color.text10 }} style={s.row}>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={s.tags}>
                  {n.pinYn === 'Y' && <IconPin size={16} color={color.primary} />}
                  {n.noticeTargetNm && n.noticeTargetCd !== 'ALL' && <Badge text={n.noticeTargetNm} tone="mute" />}
                  <AppText kind="micro" tone="text60">{dayOf(n.postStartDt)}</AppText>
                </View>
                <AppText>{n.noticeTitle}</AppText>
              </View>
              {on ? <IconChevronUp size={20} color={color.text40} /> : <IconChevronDown size={20} color={color.text40} />}
            </Pressable>
            {on && <AppText selectable style={s.body}>{n.noticeCn}</AppText>}
          </View>
        );
      })}
    </Card>
  );
}
const s = StyleSheet.create({
  none: { padding: space[4] },
  under: { borderBottomWidth: 1, borderBottomColor: color.border },
  row: { minHeight: size.touch + 12, flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[4], paddingVertical: space[2] },
  tags: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  body: { paddingHorizontal: space[4], paddingBottom: space[4] },
});
