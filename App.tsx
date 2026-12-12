import { useState } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView, initialWindowMetrics } from 'react-native-safe-area-context';

import type { Difficulty } from './src/algorithms';
import { Storm } from './src/components/Maritime';
import { styles } from './src/components/styles';
import { createGame, type GameSession } from './src/game';
import { GameScreen } from './src/screens/GameScreen';
import { HomeScreen } from './src/screens/HomeScreen';

export default function App() {
  const [level, setLevel] = useState(1);
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [session, setSession] = useState<GameSession | null>(null);

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <SafeAreaView style={styles.page}>
        <StatusBar barStyle="light-content" />
        <Storm />
        {session ? (
          <GameScreen session={session} onMenu={() => setSession(null)} />
        ) : (
          <HomeScreen level={level} difficulty={difficulty} onLevel={setLevel}
            onDifficulty={setDifficulty} onStart={() => setSession(createGame(level, difficulty))} />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
