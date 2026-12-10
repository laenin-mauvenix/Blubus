// App.tsx
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import EmailOtpLoginScreen from './src/screens/EmailOtpLoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import MainTabs from './src/navigation/MainTabs';

import { AuthProvider, useAuth } from './src/context/AuthContext';

import { Text, TextInput } from 'react-native';

if (Text && Text.defaultProps == null) Text.defaultProps = {};
if (TextInput && TextInput.defaultProps == null) TextInput.defaultProps = {};
Text.defaultProps!.allowFontScaling = false;
TextInput.defaultProps!.allowFontScaling = false;


export type RootStackParamList = {
  EmailOtpLogin: undefined;
  SignUpScreen: { email: string; signupToken: string } | undefined;
  MainTabs: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootGate() {
  const { bootstrapping, user } = useAuth();

  if (bootstrapping) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Screen name="MainTabs" component={MainTabs} />
        ) : (
          <>
            <Stack.Screen name="EmailOtpLogin" component={EmailOtpLoginScreen} />
            <Stack.Screen name="SignUpScreen" component={SignUpScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RootGate />
    </AuthProvider>
  );
}
