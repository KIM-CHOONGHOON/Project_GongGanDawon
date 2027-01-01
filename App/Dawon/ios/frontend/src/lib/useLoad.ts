import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { errorText } from '../api/http';

/** 불러오기 — 처음, 화면에 다시 들어올 때, 당겨서 새로고침. 다시 읽는 동안 이전 내용을 그대로 둡니다 */
export function useLoad<T>(read: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pulling, setPulling] = useState(false);
  const seq = useRef(0);
  const readRef = useRef(read);
  readRef.current = read;
  const reload = useCallback(async () => {
    const n = ++seq.current;
    try {
      const d = await readRef.current();
      if (n === seq.current) { setData(d); setError(null); }
    } catch (e) { if (n === seq.current) setError(errorText(e)); }
  }, []);
  const key = JSON.stringify(deps);
  const last = useRef(key);
  useEffect(() => { if (last.current !== key) { last.current = key; setData(null); void reload(); } }, [key, reload]);
  useFocusEffect(useCallback(() => { void reload(); return () => { seq.current += 1; }; }, [reload]));
  const pull = useCallback(async () => { setPulling(true); await reload(); setPulling(false); }, [reload]);
  return { data, setData, error, reload, pull, pulling };
}
