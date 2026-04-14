import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { DriverColors } from '../../../constants/colors';

function TabIcon({ focused, label, icon }: { focused: boolean; label: string; icon: string }) {
  return (
    <View style={tabStyles.container}>
      <Text style={[tabStyles.icon, focused && tabStyles.iconFocused]}>{icon}</Text>
      <Text style={[tabStyles.label, focused && tabStyles.labelFocused]}>{label}</Text>
    </View>
  );
}

const tabStyles = StyleSheet.create({
  container: { alignItems: 'center', paddingTop: 4 },
  icon: { fontSize: 20, color: DriverColors.textMuted },
  iconFocused: { color: DriverColors.accent },
  label: { fontFamily: 'Barlow_500Medium', fontSize: 10, color: DriverColors.textMuted, marginTop: 2 },
  labelFocused: { color: DriverColors.accent },
});

export default function DriverTabs() {
  const D = DriverColors;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: D.tabBar,
          borderTopColor: D.tabBarBorder,
          borderTopWidth: 1,
          height: 72,
          paddingBottom: 12,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="Dashboard" icon="📊" />,
        }}
      />
      <Tabs.Screen
        name="available-orders"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="Orders" icon="📦" />,
        }}
      />
      <Tabs.Screen
        name="active-delivery"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="Active" icon="🚗" />,
        }}
      />
      <Tabs.Screen
        name="earnings"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="Earnings" icon="💰" />,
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
