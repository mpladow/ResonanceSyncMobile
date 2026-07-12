import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';

import { GameScreen } from './src/screens/GameScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { colors } from './src/theme/colors';

type AppScreen = 'home' | 'game';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('home');

  return (
    <SafeAreaView style={styles.shell}>
      <StatusBar style="light" />
      {screen === 'home' ? (
        <HomeScreen onStartGame={() => setScreen('game')} />
      ) : (
        <GameScreen onExitGame={() => setScreen('home')} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: colors.ink
  }
});
