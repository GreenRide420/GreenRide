import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';

interface Props {
  color?: string;
  text?: string;
  size?: 'small' | 'large';
}

export function LoadingSpinner({ color = '#3dff7a', text, size = 'large' }: Props) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={color} />
      {text && <Text style={[styles.text, { color }]}>{text}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  text: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    opacity: 0.8,
  },
});
