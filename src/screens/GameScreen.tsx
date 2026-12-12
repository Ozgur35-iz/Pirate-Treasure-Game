import { ScrollView, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { ChestRow } from '../components/ChestRow';
import { Crest, Deck } from '../components/Maritime';
import { palette, styles as s } from '../components/styles';
import type { GameSession } from '../game';
import { ExplanationScreen } from './ExplanationScreen';
import { useGameSession } from './useGameSession';

const results = { Player: 'You Win!', Computer: 'Computer Wins!', Draw: 'Draw!' };
const finishes = { Player: palette.gold, Computer: palette.rust, Draw: palette.foam };

export function GameScreen({ session, onMenu }: { session: GameSession; onMenu: () => void }) {
  const { state, take, restart, explanation, openExplanation, closeExplanation } = useGameSession(session);
  if (explanation) {
    return <ExplanationScreen decision={explanation} onClose={closeExplanation} />;
  }
  const playing = state.status === 'Active';
  return (
    <View style={s.frame}>
      <ScrollView contentContainerStyle={s.content}>
        {!playing && <Crest color={finishes[state.result]} />}
        <View style={s.banner}>
          <Text style={[s.caption, s.center]}>Level {state.levelNumber} · {state.difficulty}</Text>
        </View>
        <Text accessibilityRole="header" accessibilityLiveRegion="polite"
          style={[s.title, s.center, !playing && { color: finishes[state.result], fontSize: 38 }]}>
          {playing ? (state.turn === 'Player' ? 'Your turn' : 'Computer turn') : results[state.result]}
        </Text>
        <View style={s.row}>
          {(['Player', 'Computer'] as const).map(name => (
            <View key={name} style={[s.panel, s.grow, (state.turn === name || state.result === name) && s.selected]}>
              <Text style={[s.caption, s.center, state.turn === name ? s.activeText : s.mutedText]}>{name}</Text>
              <Text style={[s.number, s.score]} accessibilityLabel={`${name} score ${state[name === 'Player' ? 'playerScore' : 'computerScore']}`}>
                {name === 'Player' ? state.playerScore : state.computerScore}
              </Text>
            </View>
          ))}
        </View>
        {playing && (
          <>
            <Text style={s.heading}>Remaining chests: {state.remaining.length}</Text>
            <View style={s.deck}>
              <Deck />
              <ChestRow state={state} take={take} />
            </View>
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
