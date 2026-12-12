import { StyleSheet } from 'react-native';

const ink = '#17283c';
const blue = '#2355b6';

export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f4f6fa' },
  frame: { flex: 1, width: '100%', maxWidth: 680, alignSelf: 'center' },
  content: { padding: 18, gap: 16, flexGrow: 1, justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  grow: { flex: 1 },
  title: { fontSize: 32, fontWeight: '800', color: ink, letterSpacing: -0.8 },
  heading: { fontSize: 20, fontWeight: '700', color: ink },
  body: { fontSize: 15, color: '#495b72', lineHeight: 21 },
  label: { fontSize: 16, fontWeight: '700', color: ink, textAlign: 'center' },
  panel: { backgroundColor: 'white', padding: 16, borderRadius: 18, gap: 10 },
  button: { minWidth: 48, minHeight: 48, justifyContent: 'center', alignItems: 'center',
    backgroundColor: 'white', borderRadius: 12, borderWidth: 1, borderColor: '#c4cfde', padding: 10 },
  primary: { backgroundColor: blue, borderColor: blue },
  light: { color: 'white' },
  selected: { borderColor: blue, backgroundColor: '#eaf1ff' },
  option: { alignItems: 'flex-start', padding: 14, gap: 4 },
  muted: { opacity: 0.55 },
  pressed: { opacity: 0.7 },
  rail: { flexGrow: 0 },
  footer: { padding: 16, paddingTop: 10, borderTopWidth: 1, borderColor: '#d9e0ec' },
  chest: { minWidth: 74, minHeight: 88, backgroundColor: '#e3e8f0', borderColor: '#d3dae5', gap: 4 },
  number: { fontSize: 24, fontWeight: '700', color: ink },
  center: { textAlign: 'center' },
});
