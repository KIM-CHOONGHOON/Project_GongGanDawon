// 화면 연결 — 로그인 전과 후를 나눕니다. 로그인 상태가 바뀌면 알맞은 첫 화면으로 바뀝니다.
import { ActivityIndicator, View } from 'react-native';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Empty } from '../components/Empty';
import { Screen } from '../components/Screen';
import { useAuth } from '../state/auth';
import { color } from '../styles/tokens';
import { MainTabs } from './MainTabs';
import type { RootStack } from './types';
import A_Dawon_AUT_LGN_DTL_020000 from '../pages/aut/A_Dawon_AUT_LGN_DTL_020000';
import A_Dawon_AUT_SGN_REG_010000 from '../pages/aut/A_Dawon_AUT_SGN_REG_010000';
import A_Dawon_AUT_LGN_UPD_020100 from '../pages/aut/A_Dawon_AUT_LGN_UPD_020100';
import A_Dawon_AUT_DEV_LST_030000 from '../pages/aut/A_Dawon_AUT_DEV_LST_030000';
import A_Dawon_HOM_TRM_LST_040000 from '../pages/hom/A_Dawon_HOM_TRM_LST_040000';
import A_Dawon_MBR_FRD_REG_030100 from '../pages/mbr/A_Dawon_MBR_FRD_REG_030100';
import A_Dawon_MBR_GRP_LST_010000 from '../pages/mbr/A_Dawon_MBR_GRP_LST_010000';
import A_Dawon_MBR_GRP_REG_010100 from '../pages/mbr/A_Dawon_MBR_GRP_REG_010100';
import A_Dawon_MBR_INV_REG_020000 from '../pages/mbr/A_Dawon_MBR_INV_REG_020000';
import A_Dawon_MBR_INV_LST_020100 from '../pages/mbr/A_Dawon_MBR_INV_LST_020100';
import A_Dawon_CHT_ROM_REG_010100 from '../pages/cht/A_Dawon_CHT_ROM_REG_010100';
import A_Dawon_CHT_ROM_DTL_020000 from '../pages/cht/A_Dawon_CHT_ROM_DTL_020000';
import A_Dawon_TSK_CAL_LST_040000 from '../pages/tsk/A_Dawon_TSK_CAL_LST_040000';
import A_Dawon_TSK_SHR_REG_010000 from '../pages/tsk/A_Dawon_TSK_SHR_REG_010000';
import A_Dawon_TSK_STS_REG_010200 from '../pages/tsk/A_Dawon_TSK_STS_REG_010200';
import A_Dawon_TSK_STS_DSH_020000 from '../pages/tsk/A_Dawon_TSK_STS_DSH_020000';
import A_Dawon_TSK_TEM_REG_030000 from '../pages/tsk/A_Dawon_TSK_TEM_REG_030000';
import A_Dawon_HOM_PLT_LST_010000 from '../pages/hom/A_Dawon_HOM_PLT_LST_010000';
import A_Dawon_HOM_PLT_DTL_010100 from '../pages/hom/A_Dawon_HOM_PLT_DTL_010100';
import A_Dawon_HOM_MYP_DSH_020000 from '../pages/hom/A_Dawon_HOM_MYP_DSH_020000';
import A_Dawon_HOM_STF_DSH_030000 from '../pages/hom/A_Dawon_HOM_STF_DSH_030000';
import A_Dawon_MBR_NTC_LST_050000 from '../pages/mbr/A_Dawon_MBR_NTC_LST_050000';
import A_Dawon_MBR_PRF_UPD_040000 from '../pages/mbr/A_Dawon_MBR_PRF_UPD_040000';
import A_Dawon_MBR_PRF_DEL_040100 from '../pages/mbr/A_Dawon_MBR_PRF_DEL_040100';

const Stack = createNativeStackNavigator<RootStack>();
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: color.bg, primary: color.primary, text: color.text, card: color.card, border: color.border } };

export function RootNavigator() {
  const { status, retry } = useAuth();
  if (status === 'loading') return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: color.bg }}><ActivityIndicator size="large" color={color.primary} /></View>;
  if (status === 'offline') return <Screen><Empty title="서버에 연결하지 못했습니다" text="로그인은 그대로 남아 있습니다. 인터넷 연결을 확인해 주세요." action={{ label: '다시 시도', onPress: retry }} /></Screen>;
  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {status === 'in' ? (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="A_Dawon_AUT_DEV_LST_030000" component={A_Dawon_AUT_DEV_LST_030000} />
            <Stack.Screen name="A_Dawon_MBR_FRD_REG_030100" component={A_Dawon_MBR_FRD_REG_030100} />
            <Stack.Screen name="A_Dawon_MBR_GRP_LST_010000" component={A_Dawon_MBR_GRP_LST_010000} />
            <Stack.Screen name="A_Dawon_MBR_GRP_REG_010100" component={A_Dawon_MBR_GRP_REG_010100} />
            <Stack.Screen name="A_Dawon_MBR_INV_REG_020000" component={A_Dawon_MBR_INV_REG_020000} />
            <Stack.Screen name="A_Dawon_MBR_INV_LST_020100" component={A_Dawon_MBR_INV_LST_020100} />
            <Stack.Screen name="A_Dawon_CHT_ROM_REG_010100" component={A_Dawon_CHT_ROM_REG_010100} />
            <Stack.Screen name="A_Dawon_CHT_ROM_DTL_020000" component={A_Dawon_CHT_ROM_DTL_020000} />
            <Stack.Screen name="A_Dawon_TSK_CAL_LST_040000" component={A_Dawon_TSK_CAL_LST_040000} />
            <Stack.Screen name="A_Dawon_TSK_SHR_REG_010000" component={A_Dawon_TSK_SHR_REG_010000} />
            <Stack.Screen name="A_Dawon_TSK_STS_REG_010200" component={A_Dawon_TSK_STS_REG_010200} />
            <Stack.Screen name="A_Dawon_TSK_STS_DSH_020000" component={A_Dawon_TSK_STS_DSH_020000} />
            <Stack.Screen name="A_Dawon_TSK_TEM_REG_030000" component={A_Dawon_TSK_TEM_REG_030000} />
            <Stack.Screen name="A_Dawon_HOM_MYP_DSH_020000" component={A_Dawon_HOM_MYP_DSH_020000} />
            <Stack.Screen name="A_Dawon_HOM_STF_DSH_030000" component={A_Dawon_HOM_STF_DSH_030000} />
            <Stack.Screen name="A_Dawon_MBR_NTC_LST_050000" component={A_Dawon_MBR_NTC_LST_050000} />
            <Stack.Screen name="A_Dawon_MBR_PRF_UPD_040000" component={A_Dawon_MBR_PRF_UPD_040000} />
            <Stack.Screen name="A_Dawon_MBR_PRF_DEL_040100" component={A_Dawon_MBR_PRF_DEL_040100} />
          </>
        ) : (
          <>
            <Stack.Screen name="A_Dawon_AUT_LGN_DTL_020000" component={A_Dawon_AUT_LGN_DTL_020000} />
            <Stack.Screen name="A_Dawon_AUT_SGN_REG_010000" component={A_Dawon_AUT_SGN_REG_010000} />
          </>
        )}
        <Stack.Group navigationKey={status}>
          <Stack.Screen name="A_Dawon_AUT_LGN_UPD_020100" component={A_Dawon_AUT_LGN_UPD_020100} />
          <Stack.Screen name="A_Dawon_HOM_TRM_LST_040000" component={A_Dawon_HOM_TRM_LST_040000} />
          <Stack.Screen name="A_Dawon_HOM_PLT_LST_010000" component={A_Dawon_HOM_PLT_LST_010000} />
          <Stack.Screen name="A_Dawon_HOM_PLT_DTL_010100" component={A_Dawon_HOM_PLT_DTL_010100} />
        </Stack.Group>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
