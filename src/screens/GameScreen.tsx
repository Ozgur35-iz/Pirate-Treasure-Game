import { ScrollView, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { ChestRow } from '../components/ChestRow';
import { styles as s } from '../components/styles';
import type { GameSession } from '../game';
import { ExplanationScreen } from './ExplanationScreen';
import { useGameSession } from './useGameSession';

const results = { Player: 'You Win!', Computer: 'Computer Wins!', Draw: 'Draw!' };

export function GameScreen({ session, onMenu }: { session: GameSession; onMenu: () => void }) {
  const { state, take, restart, explanation, openExplanation, closeExplanation } = useGameSession(session);
  if (explanation) {
    return <ExplanationScreen decision={explanation} onClose={closeExplanation} />;
  }
  const playing = state.status === 'Active';
  return (
    <View style={s.frame}>
      <ScrollView contentContainerStyle={s.content}>
        <Text style={[s.heading, s.center]}>Level {state.levelNumber} · {state.difficulty}</Text>
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[s.title, s.center]}>
          {playing ? (state.turn === 'Player' ? 'Your turn' : 'Computer turn') : results[state.result]}
        </Text>
        <View style={s.row}>
          {(['Player', 'Computer'] as const).map(name => (
            <View key={name} style={[s.panel, s.grow, state.turn === name && s.selected]}>
              <Text style={[s.body, s.center]}>{name}</Text>
              <Text style={[s.title, s.center]} accessibilityLabel={`${name} score ${state[name === 'Player' ? 'playerScore' : 'computerScore']}`}>
                {name === 'Player' ? state.playerScore : state.computerScore}
              </Text>
            </View>
          ))}
        </View>
        {playing && (
          <>
            <Text style={s.heading}>Remaining chests: {state.remaining.length}</Text>
            <ChestRow state={state} take={take} />
            <Text style={s.body}>Take a chest from either end. The most gold wins.</Text>
          </>
        )}
        {state.difficulty === 'Hard' && (
          <Button title="Why This Chest?" disabled={!state.explanation} onPress={openExplanation} />
        )}
        <View style={s.row}>
          <View style={s.grow}>
            <Button title={playing ? 'Restart' : 'Play Again'} primary={!playing} onPress={restart} />
          </View>
          <View style={s.grow}><Button title="Main Menu" onPress={onMenu} /></View>
        </View>
      </ScrollView>
      {playing && (
        <View style={[s.footer, s.row]}>
          {(['Left', 'Right'] as const).map(side => (
            <View key={side} style={s.grow}>
              <Button primary disabled={state.turn !== 'Player'} onPress={() => take(side)}
                title={`Take ${side} · ${side === 'Left' ? state.leftValue : state.rightValue}`} />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
