// 조회 공통 처리 — 공통 인프라 (2027-01-01, D-67)
// load(signal)는 useCallback 으로 고정해서 줍니다. 바뀌면 앞 요청을 취소하고 다시 읽고, null 이면 읽지 않습니다.
import { useCallback, useEffect, useState } from 'react';

/** everyMs 를 주면 화면이 보일 때만 그 간격으로 다시 읽습니다 → { data, error, loading, reload } */
export default function useFetch(load, { everyMs = 0, failText = '불러오지 못했습니다.' } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(Boolean(load));
  const run = useCallback(async (signal) => {
    if (!load) return;
    try {
      setData(await load(signal));
      setError('');
    } catch (e) {
      if (e.name === 'AbortError') return;
      setError(e.message || failText);
    }
    setLoading(false);
  }, [load, failText]);
  useEffect(() => {
    if (!load) { setData(null); setError(''); setLoading(false); return undefined; }
    const ac = new AbortController();
    setLoading(true);
    run(ac.signal);
    const timer = everyMs ? setInterval(() => { if (document.visibilityState === 'visible') run(ac.signal); }, everyMs) : 0;
    return () => { ac.abort(); clearInterval(timer); };
  }, [load, run, everyMs]);
  return { data, error, loading, reload: run };
}
