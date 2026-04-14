import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { tokenStorage, roleStorage } from '../services/api';

export default function RoleSelector() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  // Auto-redirect if already authenticated
  useEffect(() => {
    (async () => {
      try {
        const [token, role] = await Promise.all([tokenStorage.get(), roleStorage.get()]);
        if (token && role === 'customer') {
          router.replace('/(customer)/(tabs)/home');
          return;
        }
        if (token && role === 'driver') {
          router.replace('/(driver)/(tabs)/dashboard');
          return;
        }
      } catch {
        // ignore — show role selector
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  if (checking) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3dff7a" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.logoSection}>
        <Text style={styles.logo}>GREENRIDE</Text>
        <Text style={styles.tagline}>Premium Delivery. Delivered.</Text>
      </View>

      <View style={styles.buttonSection}>
        <Text style={styles.question}>Who are you?</Text>

        <TouchableOpacity
          style={styles.customerBtn}
          onPress={() => router.push('/(customer)/age-gate')}
          activeOpacity={0.85}
        >
          <Text style={styles.customerBtnText}>I'm a Customer</Text>
          <Text style={styles.btnSubtext}>Shop & order delivery</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.driverBtn}
          onPress={() => router.push('/(driver)/login')}
          activeOpacity={0.85}
        >
          <Text style={styles.driverBtnText}>I'm a Driver</Text>
          <Text style={styles.driverBtnSubtext}>Deliver & earn</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>© 2025 Blackscroog LLC. All rights reserved.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0a0f0a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#0a0f0a',
    paddingHorizontal: 28,
    justifyContent: 'space-between',
    paddingTop: 100,
    paddingBottom: 48,
  },
  logoSection: {
    alignItems: 'center',
  },
  logo: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 64,
    color: '#3dff7a',
    letterSpacing: 6,
  },
  tagline: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: '#8a9a8a',
    marginTop: 6,
    letterSpacing: 1,
  },
  buttonSection: {
    gap: 16,
  },
  question: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 18,
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 8,
  },
  customerBtn: {
    backgroundColor: '#3dff7a',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  customerBtnText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 18,
    color: '#0a0f0a',
  },
  btnSubtext: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: '#0a0f0a',
    opacity: 0.7,
    marginTop: 2,
  },
  driverBtn: {
    backgroundColor: '#12181a',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#f5a623',
  },
  driverBtnText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 18,
    color: '#f5a623',
  },
  driverBtnSubtext: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: '#f5a623',
    opacity: 0.7,
    marginTop: 2,
  },
  footer: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: '#5a6a5a',
    textAlign: 'center',
  },
});
