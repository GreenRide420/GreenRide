import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { CustomerColors } from '../../../constants/colors';

function TabIcon({ focused, label, icon }: { focused: boolean; label: string; icon: string }) {
  const C = CustomerColors;
  return (
    <View style={tabStyles.container}>
      <Text style={[tabStyles.icon, focused && tabStyles.iconFocused]}>{icon}</Text>
      <Text style={[tabStyles.label, focused && tabStyles.labelFocused]}>{label}</Text>
    </View>
  );
}

const tabStyles = StyleSheet.create({
  container: { alignItems: 'center', paddingTop: 4 },
  icon: { fontSize: 20, color: CustomerColors.textMuted },
  iconFocused: { color: CustomerColors.accent },
  label: { fontFamily: 'DMSans_500Medium', fontSize: 10, color: CustomerColors.textMuted, marginTop: 2 },
  labelFocused: { color: CustomerColors.accent },
});

export default function CustomerTabs() {
  const C = CustomerColors;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: C.tabBar,
          borderTopColor: C.tabBarBorder,
          borderTopWidth: 1,
          height: 72,
          paddingBottom: 12,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="Home" icon="🏠" />,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="Cart" icon="🛒" />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="Profile" icon="👤" />,
        }}
      />
    </Tabs>
  );
}
