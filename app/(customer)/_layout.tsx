import { Stack } from 'expo-router';

export default function CustomerLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="age-gate" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="dispensary/[id]" />
      <Stack.Screen name="product/[id]" />
      <Stack.Screen name="tracking/[id]" />
    </Stack>
  );
}
