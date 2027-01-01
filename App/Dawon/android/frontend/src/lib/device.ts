// 로그인할 때 보내는 기기 정보 (docs/Design/10_AUTH_MEMBER.md §5 기기 한도)
import { Dimensions, Platform } from 'react-native';
import * as Application from 'expo-application';
import * as Crypto from 'expo-crypto';
import * as Device from 'expo-device';
import { readSecure, writeSecure } from './secure';

const KEY = 'dawon.deviceUuid';
export type DeviceInfo = { deviceTypeCd: 'PHONE' | 'TABLET'; deviceUuid: string; deviceNm: string; osNm: string; appVer: string; pushToken: null };

/** 태블릿 = 화면 짧은 쪽이 600 이상 */
export const isTablet = () => {
  const s = Dimensions.get('screen');
  return Platform.OS !== 'web' && Math.min(s.width, s.height) >= 600;
};

export async function getDevice(): Promise<DeviceInfo> {
  let uuid = await readSecure(KEY);
  if (!uuid) {
    uuid = Crypto.randomUUID();
    await writeSecure(KEY, uuid);
  }
  return {
    deviceTypeCd: isTablet() ? 'TABLET' : 'PHONE',
    deviceUuid: uuid,
    deviceNm: [Device.brand, Device.modelName].filter(Boolean).join(' ') || '안드로이드 기기',
    osNm: `Android ${Device.osVersion ?? ''}`.trim(),
    appVer: Application.nativeApplicationVersion ?? '1.0.0',
    pushToken: null,
  };
}
