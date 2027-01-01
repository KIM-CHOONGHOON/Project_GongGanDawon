import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/** 화면 이름 = 화면 ID. 새 화면을 만들면 여기와 RootNavigator 에 추가합니다 */
export type FindMode = 'find' | 'reset' | 'change' | 'mobile';
export type RootStack = {
  Main: undefined;
  A_Dawon_AUT_LGN_DTL_020000: { email?: string } | undefined;
  A_Dawon_AUT_SGN_REG_010000: { inviteCd?: string } | undefined;
  A_Dawon_AUT_LGN_UPD_020100: { mode: FindMode };
  A_Dawon_AUT_DEV_LST_030000: undefined;
  A_Dawon_HOM_TRM_LST_040000: undefined;
  A_Dawon_MBR_FRD_LST_030000: undefined;
  A_Dawon_MBR_FRD_REG_030100: { target?: { roomId?: string; grpId?: string; userId: string; dispNm: string }; code?: string } | undefined;
  A_Dawon_MBR_GRP_LST_010000: { grpId?: string } | undefined;
  A_Dawon_MBR_GRP_REG_010100: { grpId?: string; mode?: 'new' | 'add' | 'edit' } | undefined;
  A_Dawon_MBR_INV_REG_020000: { grpId?: string } | undefined;
  A_Dawon_MBR_INV_LST_020100: undefined;
  A_Dawon_CHT_ROM_LST_010000: undefined;
  A_Dawon_CHT_ROM_REG_010100: { userId?: string; grpId?: string } | undefined;
  A_Dawon_CHT_ROM_DTL_020000: { roomId: string; roomNm?: string };
};
export type ScreenProps<K extends keyof RootStack> = NativeStackScreenProps<RootStack, K>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStack {}
  }
}
