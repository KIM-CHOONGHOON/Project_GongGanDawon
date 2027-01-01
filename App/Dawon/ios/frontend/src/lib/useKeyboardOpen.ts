import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

/** 키보드가 올라와 있는지 — 올라오면 기기 아래 여백(홈 표시줄)이 키보드에 포함되므로 따로 띄우지 않습니다 */
export function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener('keyboardWillShow', () => setOpen(true));
    const b = Keyboard.addListener('keyboardWillHide', () => setOpen(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  return open;
}
