import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomerColors } from '../../constants/colors';

const AGE_KEY = '@greenride:age_verified';

export default function AgeGate() {
  const router = useRouter();
  const [denied, setDenied] = useState(false);

  const handleYes = async () => {
    await AsyncStorage.setItem(AGE_KEY, 'true');
    router.replace('/(customer)/login');
  };

  const handleNo = () => {
    setDenied(true);
  };

  if (denied) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.deniedEmoji}>🚫</Text>
          <Text style={styles.deniedTitle}>Access Denied</Text>
          <Text style={styles.deniedText}>
            You must be 21 years of age or older to use GreenRide.
          </Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => setDenied(false)}>
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>GREENRIDE</Text>

        <View style={styles.card}>
          <Text style={styles.leafIcon}>🌿</Text>
          <Text style={styles.title}>Age Verification</Text>
          <Text style={styles.subtitle}>
            You must be 21 years of age or older to enter this platform.
          </Text>
          <Text style={styles.question}>Are you 21 or older?</Text>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.noBtn} onPress={handleNo} activeOpacity={0.8}>
              <Text style={styles.noBtnText}>No, I'm Under 21</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.yesBtn} onPress={handleYes} activeOpacity={0.8}>
              <Text style={styles.yesBtnText}>Yes, I Am 21+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.legal}>
          By entering, you confirm you are of legal age and agree to our Terms of Service and
          Privacy Policy. This service is only available in jurisdictions where permitted by law.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const C = CustomerColors;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  logo: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 48,
    color: C.accent,
    letterSpacing: 5,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 28,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  leafIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 32,
    color: C.text,
    letterSpacing: 2,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: C.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  question: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 20,
    color: C.text,
    marginBottom: 24,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  noBtn: {
    flex: 1,
    backgroundColor: C.dangerDim,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.danger,
  },
  noBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: C.danger,
  },
  yesBtn: {
    flex: 1,
    backgroundColor: C.accent,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  yesBtnText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 13,
    color: C.background,
  },
  legal: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: C.textMuted,
    textAlign: 'center',
    lineHeight: 17,
    paddingHorizontal: 8,
  },
  // Denied state
  deniedEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  deniedTitle: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 36,
    color: C.danger,
    letterSpacing: 2,
  },
  deniedText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    color: C.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  backBtn: {
    marginTop: 24,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  backBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: C.textSecondary,
  },
});
