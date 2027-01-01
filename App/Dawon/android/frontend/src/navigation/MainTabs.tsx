// 아래 탭 4개 — 친구 · 대화 · 일정 · 내 정보 (18_APP.md §5).
import type { ComponentType } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconCalendar, IconMessageCircle, IconUser, IconUsers } from '../components/icons';
import A_Dawon_CHT_ROM_LST_010000 from '../pages/cht/A_Dawon_CHT_ROM_LST_010000';
import A_Dawon_MBR_FRD_LST_030000 from '../pages/mbr/A_Dawon_MBR_FRD_LST_030000';
import A_Dawon_TSK_CAL_LST_040000 from '../pages/tsk/A_Dawon_TSK_CAL_LST_040000';
import { useBadges } from '../state/badges';
import { useNoticeWatch } from '../state/notices';
import { MyMenu } from './MyMenu';
import { color, font } from '../styles/tokens';

const Tab = createBottomTabNavigator();
const Friends = A_Dawon_MBR_FRD_LST_030000 as unknown as ComponentType; // 탭 안에서도 같은 navigation 을 씀
const Chats = A_Dawon_CHT_ROM_LST_010000 as unknown as ComponentType;
const shown = (n: number) => (n > 99 ? '99+' : n || undefined);
const Tasks = A_Dawon_TSK_CAL_LST_040000 as unknown as ComponentType;

export function MainTabs() {
  const { bottom } = useSafeAreaInsets();
  const badge = useBadges();
  useNoticeWatch();
  return (
    <Tab.Navigator
      initialRouteName="chats" backBehavior="initialRoute"
      screenOptions={{
        headerShown: false, tabBarActiveTintColor: color.primary, tabBarInactiveTintColor: color.text60, tabBarHideOnKeyboard: true, tabBarAllowFontScaling: false,
        tabBarLabelStyle: { fontFamily: font.semi, fontSize: 12, lineHeight: 16 }, tabBarStyle: { height: 62 + bottom, paddingTop: 4, backgroundColor: color.card, borderTopColor: color.border }, tabBarItemStyle: { minHeight: 48 }, tabBarBadgeStyle: { backgroundColor: color.alert, color: color.card, fontFamily: font.semi, fontSize: 12 },
      }}
    >
      <Tab.Screen name="friends" component={Friends} options={{ title: '친구', tabBarBadge: shown(badge.friends), tabBarIcon: (p) => <IconUsers size={24} color={p.color} /> }} />
      <Tab.Screen name="chats" component={Chats} options={{ title: '대화', tabBarBadge: shown(badge.chats), tabBarIcon: (p) => <IconMessageCircle size={24} color={p.color} /> }} />
      <Tab.Screen name="tasks" component={Tasks} options={{ title: '일정', tabBarIcon: (p) => <IconCalendar size={24} color={p.color} /> }} />
      <Tab.Screen name="my" component={MyMenu} options={{ title: '내 정보', tabBarIcon: (p) => <IconUser size={24} color={p.color} /> }} />
    </Tab.Navigator>
  );
}
