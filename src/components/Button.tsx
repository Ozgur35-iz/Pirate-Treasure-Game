import { Pressable, Text, View } from 'react-native';

import { styles as s } from './styles';

interface Props {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
  label?: string;
  selected?: boolean;
  ornament?: boolean;
}

export function Button({ title, onPress, disabled = false, primary, label, selected, ornament }: Props) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label ?? title}
      accessibilityState={{ disabled, selected }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.button, primary && s.primary, disabled && s.muted, pressed && s.pressed]}>
      <View style={s.row}>
        {ornament && <View style={s.stud} />}
        <Text style={[s.label, { flexShrink: 1 }, primary && s.primaryText, disabled && s.mutedText]}>{title}</Text>
        {ornament && <View style={s.stud} />}
      </View>
    </Pressable>
  );
}
