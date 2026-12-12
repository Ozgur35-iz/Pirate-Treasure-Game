import { Pressable, Text } from 'react-native';

import { styles as s } from './styles';

interface Props {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
  label?: string;
  selected?: boolean;
}

export function Button({ title, onPress, disabled = false, primary, label, selected }: Props) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label ?? title}
      accessibilityState={{ disabled, selected }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.button, primary && s.primary, disabled && s.muted, pressed && s.pressed]}>
      <Text style={[s.label, primary && s.light]}>{title}</Text>
    </Pressable>
  );
}
