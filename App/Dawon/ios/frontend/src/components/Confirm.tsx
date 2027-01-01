import { useState } from 'react';
import { AppText } from './AppText';
import { Button } from './Button';
import { ErrorBox } from './Parts';
import { Sheet } from './Sheet';
import { errorText } from '../api/http';

export type Ask = { title: string; text?: string; label: string; danger?: boolean; run: () => Promise<unknown> };
/** 한 번 더 묻는 창 — 실패하면 창을 닫지 않고 이유를 보여 줌 */
export function Confirm({ ask, onClose }: { ask: Ask | null; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const close = () => { setError(null); onClose(); };
  const go = async () => {
    if (!ask) return;
    setBusy(true); setError(null);
    try { await ask.run(); close(); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  return (
    <Sheet open={Boolean(ask)} title={ask?.title ?? ''} onClose={close} footer={<><Button kind={ask?.danger ? 'danger' : 'primary'} label={ask?.label ?? ''} busy={busy} onPress={go} /><Button kind="text" label="닫기" onPress={close} /></>}>
      {ask?.text && <AppText tone="text60">{ask.text}</AppText>}
      <ErrorBox text={error} />
    </Sheet>
  );
}
