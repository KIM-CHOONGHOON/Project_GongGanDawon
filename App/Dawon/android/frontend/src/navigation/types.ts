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
};
export type ScreenProps<K extends keyof RootStack> = NativeStackScreenProps<RootStack, K>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStack {}
  }
}
