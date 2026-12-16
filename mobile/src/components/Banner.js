import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

// type: 'error' | 'success'
export default function Banner({ message, type = 'error', style }) {
  if (!message) return null;
  const isError = type === 'error';

  return (
    <View style={[styles.box, { backgroundColor: isError ? colors.dangerSoft : colors.successSoft }, style]}>
      <Text style={{ color: isError ? colors.danger : colors.success, fontSize: 14 }}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: 12, borderRadius: 10, marginBottom: 14 },
});
