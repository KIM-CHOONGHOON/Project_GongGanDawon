// 아래 탭 4개 — 친구 · 대화 · 일정 · 내 정보 (18_APP.md §5). 아직 만들지 않은 탭은 준비 중으로 보입니다.
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconCalendar, IconMessageCircle, IconUser, IconUsers } from '../components/icons';
import { Empty } from '../components/Empty';
import { Screen } from '../components/Screen';
import { MyMenu } from './MyMenu';
import { color, font } from '../styles/tokens';

const Tab = createBottomTabNavigator();

const soon = (title: string) => function Soon() {
  return <Screen title={title} inTab><Empty symbol="noScreen" title="준비하고 있습니다" text="다음 단계에서 열립니다" /></Screen>;
};
const Friends = soon('친구');
const Chats = soon('대화');const Tasks = soon('일정');

export function MainTabs() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tab.Navigator
      initialRouteName="my" backBehavior="initialRoute"
      screenOptions={{
        headerShown: false, tabBarActiveTintColor: color.primary, tabBarInactiveTintColor: color.text60, tabBarHideOnKeyboard: true, tabBarAllowFontScaling: false,
        tabBarLabelStyle: { fontFamily: font.semi, fontSize: 12, lineHeight: 16 }, tabBarStyle: { height: 62 + bottom, paddingTop: 4, backgroundColor: color.card, borderTopColor: color.border }, tabBarItemStyle: { minHeight: 48 },
      }}
    >
      <Tab.Screen name="friends" component={Friends} options={{ title: '친구', tabBarIcon: (p) => <IconUsers size={24} color={p.color} /> }} />
      <Tab.Screen name="chats" component={Chats} options={{ title: '대화', tabBarIcon: (p) => <IconMessageCircle size={24} color={p.color} /> }} />
      <Tab.Screen name="tasks" component={Tasks} options={{ title: '일정', tabBarIcon: (p) => <IconCalendar size={24} color={p.color} /> }} />
      <Tab.Screen name="my" component={MyMenu} options={{ title: '내 정보', tabBarIcon: (p) => <IconUser size={24} color={p.color} /> }} />
    </Tab.Navigator>
  );
}
