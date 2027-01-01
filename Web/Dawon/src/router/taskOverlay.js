// 일정 창 열기 — 공통 인프라 (2027-01-01, D-63)
// 지금 화면 위에 일정 상세·등록·팀 창을 겹쳐 엽니다. 주소에 남으므로 새로고침해도 그대로 열립니다.
//   ?task=T…            상세 (W_Dawon_TSK_STS_REG_010200)
//   ?taskForm=R…|T…     등록(대화방) 또는 수정(일정) (W_Dawon_TSK_SHR_REG_010000), &taskDate= 처음 날짜
//   ?teams=R…           팀 관리 (W_Dawon_TSK_TEM_REG_030000)
import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

export const OVERLAY_KEYS = ['task', 'taskForm', 'taskDate', 'teams'];

export function useTaskOverlay() {
  const [, setParams] = useSearchParams();
  const change = useCallback((patch, replace) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    OVERLAY_KEYS.forEach((k) => next.delete(k));
    Object.entries(patch).forEach(([k, v]) => { if (v) next.set(k, v); });
    return next;
  }, { replace, preventScrollReset: true }), [setParams]);
  return {
    /** open({ task: 'T…' }) · open({ taskForm: 'R…', taskDate }) · open({ teams: 'R…' }) */
    open: useCallback((patch) => change(patch, false), [change]),
    close: useCallback(() => change({}, true), [change]),
  };
}
