// src/navigation/ProfileStack.tsx
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import { User } from '../types/User';

export type ProfileStackParamList = {
  ProfileHome: { user?: User } | undefined;  // renamed from "Profile"
  ProfileEdit: { user?: User } | undefined;  // renamed from "EditProfile"
};

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export default function ProfileStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="ProfileHome"
        component={ProfileScreen}
        options={{ title: 'Profile', headerTitleAlign: 'center' }}
      />
      <Stack.Screen
        name="ProfileEdit"
        component={EditProfileScreen}
        options={{ title: 'Edit Profile', headerTitleAlign: 'center', headerShown: false, }}
      />
    </Stack.Navigator>
  );
}
