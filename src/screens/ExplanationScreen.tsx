import { useEffect } from 'react';
import { BackHandler, ScrollView, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { Coffer } from '../components/Maritime';
import { styles as s } from '../components/styles';
import type { Explanation } from '../game';

function signed(value: number) {
  return value > 0 ? `+${value}` : String(value);
}

function reason({ remaining, leftDifference, rightDifference, side }: Explanation) {
  if (remaining.length === 1) {
    return 'Only one chest remains. Left and Right refer to the same chest, so the computer takes it once and records Left.';
  }
  if (leftDifference === rightDifference) {
    return 'Both choices give the same difference. The computer breaks ties by choosing Left.';
  }
  const chosen = side === 'Left' ? leftDifference : rightDifference;
  const other = side === 'Left' ? rightDifference : leftDifference;
  const comparison = `${side} gives the greater difference (${signed(chosen)} > ${signed(other)}).`;
  if (chosen < 0) return comparison + ' Both choices leave the computer behind on these chests. This choice keeps the deficit smaller.';
  return comparison;
}

export function ExplanationScreen({ decision, onClose }: { decision: Explanation; onClose: () => void }) {
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  const { remaining, side, selectedValue, moveNumber } = decision;
  const chosenIndex = side === 'Left' ? 0 : remaining.length - 1;
  return (
    <View style={s.frame}>
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.panel}>
          <Text accessibilityRole="header" style={s.title}>Why This Chest?</Text>
          <Text style={s.caption}>Dynamic Programming · Computer move {moveNumber}</Text>
        </View>
        <Text style={s.heading}>Before the move</Text>
        <ScrollView horizontal testID="pre-move-chests" style={s.rail} contentContainerStyle={s.row}>
          {remaining.map((value, i) => {
            const chosen = i === chosenIndex;
            return (
              <View key={i} accessible accessibilityLabel={`Chest ${decision.left + i + 1}, ${value} gold${chosen ? ', chosen' : ''}`}
                style={[s.button, s.chest, chosen && s.selected]}>
                <Coffer active={chosen} />
                <Text style={[s.number, chosen && s.gold]}>{value}</Text>
                <Text style={[s.caption, chosen ? s.activeText : s.mutedText]}>{chosen ? 'Chosen' : 'Gold'}</Text>
              </View>
            );
          })}
        </ScrollView>
        <Text style={s.heading}>Expected score difference</Text>
        <View style={s.row}>
          {(['Left', 'Right'] as const).map(candidate => {
            const left = candidate === 'Left';
            const chosen = candidate === side;
            return (
              <View key={candidate} style={[s.panel, s.grow, chosen && s.selected]}>
                <Text style={[s.label, chosen && s.activeText]}>
                  {candidate} · {left ? decision.leftValue : decision.rightValue} gold
                </Text>
                <Text style={[s.number, s.center, chosen && s.gold]}>
                  {signed(left ? decision.leftDifference : decision.rightDifference)}
                </Text>
              </View>
            );
          })}
        </View>
        <View style={s.panel}>
          <Text style={[s.heading, s.gold]}>Chosen: {side} · {selectedValue} gold</Text>
          <Text style={s.body}>{reason(decision)}</Text>
        </View>
        <Text style={s.body}>
          Dynamic Programming looks ahead at future moves. Both estimates assume both players
          play optimally after this choice. The computer takes the greater difference and
          chooses Left on a tie.
        </Text>
        <Text style={s.body}>
          Each difference is the computer’s gold minus yours from these remaining chests only.
          Earlier scores are excluded, so the final game margin may differ.
        </Text>
      </ScrollView>
      <View style={s.footer}>
        <Button primary ornament title="Close" onPress={onClose} />
      </View>
    </View>
  );
}
