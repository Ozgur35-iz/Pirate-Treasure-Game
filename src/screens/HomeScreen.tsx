import { useMemo, useRef } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import type { Difficulty } from '../algorithms';
import { Button } from '../components/Button';
import { Crest } from '../components/Maritime';
import { styles as s } from '../components/styles';
import { getLevel } from '../level-generation';

const modes = [
  ['Easy', 'Random', 'Chooses either end at random.'],
  ['Medium', 'Greedy', 'Takes the larger of the two ends.'],
  ['Hard', 'Dynamic Programming', 'Plans ahead for the best final score difference.'],
] as const;

interface Props {
  level: number;
  difficulty: Difficulty;
  onLevel: (number: number) => void;
  onDifficulty: (mode: Difficulty) => void;
  onStart: () => void;
}

export function HomeScreen({ level, difficulty, onLevel, onDifficulty, onStart }: Props) {
  const count = useMemo(() => getLevel(level).chests.length, [level]);
  const rail = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const offset = (value: number) => Math.max(0, (value - 2) * 66);
  return (
    <View style={s.frame}>
      <ScrollView contentContainerStyle={[s.content, s.home]}>
        <View>
          <Crest />
          <Text accessibilityRole="header" style={[s.title, s.brand]}>Pirate Treasure</Text>
        </View>
        <View style={s.panel}>
          <View style={s.row}>
            <View style={s.bolt} />
            <Text style={[s.heading, s.grow]}>Level {level}</Text>
            <Text style={[s.label, s.gold]}>{count} chests</Text>
            <View style={s.bolt} />
          </View>
          <ScrollView horizontal ref={rail} contentContainerStyle={s.row} style={s.rail}
            onLayout={() => rail.current?.scrollTo({ x: offset(level), animated: false })}>
            {Array.from({ length: 200 }, (_, i) => (
              <View key={i} style={{ width: 56 }}>
                <Button title={String(i + 1)} label={`Level ${i + 1}`} selected={level === i + 1}
                  primary={level === i + 1} onPress={() => onLevel(i + 1)} />
              </View>
            ))}
          </ScrollView>
          <Text style={s.caption}>Jump to level</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            {[1, 50, 100, 150, 200].map(value => (
              <Button key={value} label={`Jump to level ${value}`} title={String(value)}
                onPress={() => {
                  onLevel(value);
                  rail.current?.scrollTo({ x: offset(value), animated: false });
                }} />
            ))}
          </View>
        </View>
        <Text style={s.caption}>Difficulty</Text>
        {modes.map(([mode, algorithm, description]) => (
          <Pressable key={mode} accessibilityRole="radio" accessibilityState={{ checked: mode === difficulty }}
            accessibilityLabel={mode} accessibilityHint={description} onPress={() => onDifficulty(mode)}
            style={({ pressed }) => [s.button, s.option, mode === difficulty && s.selected, pressed && s.pressed]}>
            <View style={[s.radio, mode === difficulty && s.selected]}>
              {mode === difficulty && <View style={s.dot} />}
            </View>
            <View style={s.grow}>
              <Text style={[s.label, { textAlign: 'left' }, mode === difficulty && s.activeText]}>{mode} — {algorithm}</Text>
              <Text style={s.body}>{description}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
      <View style={s.footer}><Button primary ornament title="Start Game" onPress={onStart} /></View>
    </View>
  );
}

