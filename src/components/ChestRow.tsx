import { Pressable, ScrollView, Text } from 'react-native';

import type { Side } from '../algorithms';
import type { GameState } from '../game';
import { styles as s } from './styles';

export function ChestRow({ state, take }: { state: GameState; take: (side: Side) => void }) {
  return (
    <ScrollView horizontal style={s.rail} contentContainerStyle={s.row}>
      {state.remaining.map((value, i) => {
        const index = state.left + i;
        const side = index === state.left ? 'Left' : index === state.right ? 'Right' : null;
        const disabled = !side || state.turn !== 'Player';
        return (
          <Pressable key={index} accessible accessibilityRole={side ? 'button' : 'text'}
            accessibilityLabel={`Chest ${index + 1}, ${value} gold`}
            accessibilityState={{ disabled }} disabled={disabled}
            onPress={side ? () => take(side) : undefined}
            style={({ pressed }) => [s.button, s.chest, side && s.selected, pressed && s.pressed]}>
            <Text style={s.number}>{value}</Text>
            <Text style={s.body}>{state.remaining.length === 1 ? 'Last' : side ?? 'Gold'}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
