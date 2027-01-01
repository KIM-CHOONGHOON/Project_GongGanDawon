// 직원 레이아웃의 화면별 자리 — 공통 인프라 (2027-01-01, D-54)
// 화면이 왼쪽 메뉴 위쪽(StaffRail)과 상단 바 오른쪽(StaffTools)에 자기 내용을 그립니다. WebAdminLayout 안에서만 씁니다.
// 자리만 제공하고 업무 로직은 두지 않습니다.
import { createContext, useContext } from 'react';
import { createPortal } from 'react-dom';

export const StaffSlotContext = createContext({ rail: null, tools: null });

export function StaffRail({ children }) {
  const { rail } = useContext(StaffSlotContext);
  return rail && createPortal(children, rail);
}

export function StaffTools({ children }) {
  const { tools } = useContext(StaffSlotContext);
  return tools && createPortal(children, tools);
}
