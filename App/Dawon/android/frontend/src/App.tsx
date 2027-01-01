// 공간다원 안드로이드 앱 (2027-01-01, D-72)
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { ToastProvider } from './components/Toast';
import { RootNavigator } from './navigation/RootNavigator';
import { AuthProvider } from './state/auth';

void SplashScreen.preventAutoHideAsync();

export default function App() {
  const [ready, failed] = useFonts({
    'Pretendard-Regular': require('pretendard/dist/public/static/Pretendard-Regular.otf'),
    'Pretendard-SemiBold': require('pretendard/dist/public/static/Pretendard-SemiBold.otf'),
    'Pretendard-Bold': require('pretendard/dist/public/static/Pretendard-Bold.otf'),
  });
  useEffect(() => { if (ready || failed) void SplashScreen.hideAsync(); }, [ready, failed]);
  if (!ready && !failed) return null;
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <ToastProvider><AuthProvider><RootNavigator /></AuthProvider></ToastProvider>
    </SafeAreaProvider>
  );
}
