import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/** 화면 이름 = 화면 ID. 새 화면을 만들면 여기와 RootNavigator 에 추가합니다 */
export type FindMode = 'find' | 'reset' | 'change' | 'mobile';
export type RootStack = {
  Main: NavigatorScreenParams<{ friends: undefined; chats: undefined; tasks: undefined; my: undefined }> | undefined;
  I_Dawon_AUT_LGN_DTL_020000: { email?: string } | undefined;
  I_Dawon_AUT_SGN_REG_010000: { inviteCd?: string } | undefined;
  I_Dawon_AUT_LGN_UPD_020100: { mode: FindMode };
  I_Dawon_AUT_DEV_LST_030000: undefined;
  I_Dawon_HOM_TRM_LST_040000: undefined;
  I_Dawon_HOM_PLT_LST_010000: undefined;
  I_Dawon_HOM_PLT_DTL_010100: { platformId: string };
  I_Dawon_HOM_MYP_DSH_020000: undefined;
  I_Dawon_HOM_STF_DSH_030000: undefined;
  I_Dawon_MBR_NTC_LST_050000: undefined;
  I_Dawon_MBR_PRF_UPD_040000: { mode?: 'nick' | 'biz' } | undefined;
  I_Dawon_MBR_PRF_DEL_040100: undefined;
  I_Dawon_MBR_FRD_LST_030000: undefined;
  I_Dawon_MBR_FRD_REG_030100: { target?: { roomId?: string; grpId?: string; userId: string; dispNm: string }; code?: string } | undefined;
  I_Dawon_MBR_GRP_LST_010000: { grpId?: string } | undefined;
  I_Dawon_MBR_GRP_REG_010100: { grpId?: string; mode?: 'new' | 'add' | 'edit' } | undefined;
  I_Dawon_MBR_INV_REG_020000: { grpId?: string } | undefined;
  I_Dawon_MBR_INV_LST_020100: undefined;
  I_Dawon_CHT_ROM_LST_010000: undefined;
  I_Dawon_CHT_ROM_REG_010100: { userId?: string; grpId?: string } | undefined;
  I_Dawon_CHT_ROM_DTL_020000: { roomId: string; roomNm?: string };
  I_Dawon_TSK_CAL_LST_040000: { roomId?: string; taskStsCd?: string } | undefined;
  I_Dawon_TSK_SHR_REG_010000: { roomId: string; date?: string } | { taskId: string };
  I_Dawon_TSK_STS_REG_010200: { taskId: string };
  I_Dawon_TSK_STS_DSH_020000: { roomId: string };
  I_Dawon_TSK_TEM_REG_030000: { roomId: string };
};
export type ScreenProps<K extends keyof RootStack> = NativeStackScreenProps<RootStack, K>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStack {}
  }
}
