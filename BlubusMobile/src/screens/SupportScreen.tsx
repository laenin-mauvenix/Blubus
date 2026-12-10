// src/screens/SupportScreen.tsx

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  ScrollView,
} from 'react-native';

export default function SupportScreen() {

  const handleEmail = () => {
    Linking.openURL('mailto:info.blubus@gmail.com');
  };

  const handleCall = () => {
    // Dummy number, replace with your support line
    Linking.openURL('tel:+918880583854');
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#0D2545',
      }}
    >

      {/* BluBus Header */}
      <View
        style={{
          backgroundColor: '#FFFFFF',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 10,
          paddingVertical: 14,
          minHeight: 54,
          width: '100%',
        }}
      >

        <Text
          style={{
            flex: 1,
            minWidth: 0,
            fontSize: 17,
            fontWeight: '700',
            color: '#102D50',
            includeFontPadding: true,
            textAlign: 'left',
            paddingRight: 4,
          }}
        >
          BluBus
        </Text>

        <Text
          style={{
            flex: 1,
            minWidth: 0,
            fontSize: 14,
            fontWeight: '700',
            color: '#102D50',
            includeFontPadding: true,
            textAlign: 'center',
          }}
        >
          Support
        </Text>

        <Text
          style={{
            flex: 1,
            minWidth: 0,
            fontSize: 9,
            color: '#64748B',
            includeFontPadding: true,
            textAlign: 'right',
            paddingLeft: 4,
          }}
        >
          Your journey, our priority
        </Text>

      </View>

      {/* Main Content */}
      <ScrollView
        style={{
          flex: 1,
          backgroundColor: '#0D2545',
        }}
        contentContainerStyle={{
          flexGrow: 1,
          padding: 16,
        }}
        showsVerticalScrollIndicator={true}
      >

        {/* Support Card */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 12,
            padding: 16,
            width: '100%',
          }}
        >

          <Text
            style={{
              fontSize: 18,
              fontWeight: '700',
              color: '#102D50',
              includeFontPadding: true,
              width: '100%',
            }}
          >
            Support
          </Text>

          <Text
            style={{
              marginTop: 8,
              fontSize: 14,
              color: '#475569',
              includeFontPadding: true,
              width: '100%',
            }}
          >
            Get help with your bookings and account.
          </Text>

          {/* Email Support */}
          <TouchableOpacity
            onPress={handleEmail}
            style={{
              marginTop: 16,
              backgroundColor: '#123B6D',
              paddingVertical: 14,
              paddingHorizontal: 12,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 48,
              width: '100%',
            }}
          >

            <Text
              style={{
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: 14,
                includeFontPadding: true,
                textAlign: 'center',
                width: '100%',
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
              backgroundColor: '#123B6D',
              paddingVertical: 14,
              paddingHorizontal: 12,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 48,
              width: '100%',
            }}
          >

            <Text
              style={{
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: 14,
                includeFontPadding: true,
                textAlign: 'center',
                width: '100%',
              }}
            >
              Call Us
            </Text>

          </TouchableOpacity>

        </View>

        {/* BluBus Footer */}
        <View
          style={{
            marginTop: 'auto',
            paddingTop: 24,
            paddingBottom: 12,
            paddingHorizontal: 8,
            alignItems: 'center',
            width: '100%',
          }}
        >

          <Text
            style={{
              fontSize: 12,
              color: '#CBD5E1',
              textAlign: 'center',
              includeFontPadding: true,
              width: '100%',
            }}
          >
            © BluBus · Travel made simple
          </Text>

        </View>

      </ScrollView>

    </View>
  );
}