// src/navigation/MainTabs.tsx
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';

import HomeStack from './HomeStack';
import BookingStack from './BookingStack';
import SupportScreen from '../screens/SupportScreen';
import ProfileStack from './ProfileStack';

import { RouteProp } from '@react-navigation/native';
import { User } from '../types/User';

type TabsParamList = {
  Home: undefined;
  Bookings: undefined;
  Support: undefined;
  Profile: { user?: User } | undefined; // tab route name stays "Profile"
};

type Props = {
  route: RouteProp<{ params: { user?: User } }, 'params'> | any;
};

const Tab = createBottomTabNavigator<TabsParamList>();

export default function MainTabs({ route }: Props) {
  const user: User | undefined = route?.params?.user;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerTitleAlign: 'center',
        tabBarLabelStyle: { fontSize: 15 },
        tabBarStyle: { height: 60, paddingBottom: 8 },
        tabBarActiveTintColor: '#0b73ff',
        tabBarInactiveTintColor: '#64748b',
        tabBarIcon: ({ focused, color }) => {
          let icon: keyof typeof Ionicons.glyphMap = 'home-outline';
          if (route.name === 'Home') icon = focused ? 'home' : 'home-outline';
          if (route.name === 'Bookings') icon = focused ? 'calendar' : 'calendar-outline';
          if (route.name === 'Support') icon = focused ? 'help-circle' : 'help-circle-outline';
          if (route.name === 'Profile') icon = focused ? 'person' : 'person-outline';
          return <Ionicons name={icon} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} options={{ headerShown: false }} />
      <Tab.Screen name="Bookings" component={BookingStack} options={{ headerShown: false }} />
      <Tab.Screen name="Support" component={SupportScreen} options={{
    headerShown: false,
  }} />
      <Tab.Screen
        name="Profile"
        component={ProfileStack}
        initialParams={user ? { user } : undefined}
        options={{ headerShown: false }}
      />
    </Tab.Navigator>
  );
}
