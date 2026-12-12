import { StyleSheet, Text, View } from 'react-native';

export function TitleScreen() {
  return (
    <View style={styles.container}>
      <Text>Pirate Treasure</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
