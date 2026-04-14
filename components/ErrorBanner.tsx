import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface Props {
  message: string;
  onRetry?: () => void;
  accentColor?: string;
}

export function ErrorBanner({ message, onRetry, accentColor = '#ff4d4d' }: Props) {
  return (
    <View style={[styles.container, { borderColor: accentColor }]}>
      <Text style={styles.icon}>⚠️</Text>
      <Text style={[styles.message, { color: accentColor }]}>{message}</Text>
      {onRetry && (
        <TouchableOpacity style={[styles.retryBtn, { backgroundColor: accentColor }]} onPress={onRetry}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginHorizontal: 20,
    marginVertical: 10,
    backgroundColor: 'rgba(255, 77, 77, 0.1)',
    alignItems: 'center',
    gap: 8,
  },
  icon: { fontSize: 24 },
  message: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  retryBtn: {
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 20,
    marginTop: 4,
  },
  retryText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: '#fff',
  },
});
