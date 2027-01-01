// 기기 보안 저장소 (안드로이드 Keystore) — 갱신 토큰과 기기 식별값만 둡니다. 이메일·번호·비밀번호는 저장하지 않습니다.
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const memory = new Map<string, string>(); // 브라우저 미리보기용 (저장하지 않음)
const web = Platform.OS === 'web';

export async function readSecure(key: string): Promise<string | null> {
  if (web) return memory.get(key) ?? null;
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null; // 기기 잠금이 바뀌어 읽을 수 없는 값 — 다시 로그인
  }
}
export async function writeSecure(key: string, value: string): Promise<void> {
  if (web) memory.set(key, value);
  else await SecureStore.setItemAsync(key, value, { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY });
}
export async function removeSecure(key: string): Promise<void> {
  if (web) memory.delete(key);
  else await SecureStore.deleteItemAsync(key);
}
