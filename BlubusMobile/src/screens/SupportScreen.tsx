// src/screens/SupportScreen.tsx
import React from 'react';
import { View, Text, TouchableOpacity, Linking } from 'react-native';

export default function SupportScreen() {
  const handleEmail = () => {
    Linking.openURL('mailto:info.blubus@gmail.com');
  };

  const handleCall = () => {
    // Dummy number, replace with your support line
    Linking.openURL('tel:+918880583854');
  };

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: '#f1f5f9' }}>
      <Text style={{ fontSize: 18, fontWeight: '700' }}>Support</Text>
      <Text style={{ marginTop: 8, color: '#64748b' }}>
        Get help with your bookings and account.
      </Text>

      {/* Email Support */}
     

























































































































	 <TouchableOpacity
        onPress={handleEmail}
        style={{
          marginTop: 16,
          backgroundColor: '#0b73ff',
          padding: 14,
          borderRadius: 12,
          alignItems: 'center',
        }}
      >
	  <Text
          style={{
            color: 'white',
            fontWeight: '700',
            fontSize: 16,
            fontFamily: 'Roboto-Bold',
            lineHeight: 20,
            paddingRight: 2,
          }}
        >
          Email Us
        </Text>
      </TouchableOpacity>

      {/* Call Support */}
      <TouchableOpacity
        onPress={handleCall}
        style={{
          marginTop: 12,
          backgroundColor: '#0b73ff',
          padding: 14,
          borderRadius: 12,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: 'white',
            fontWeight: '700',
            fontSize: 16,
            fontFamily: 'Roboto-Bold',
            lineHeight: 20,
            paddingRight: 2,
          }}
        >
          Call Us
        </Text>
      </TouchableOpacity>
    </View>
  );
}
