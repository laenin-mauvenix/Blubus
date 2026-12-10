import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import axios from 'axios';
import api from '../api/client';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { useAuth } from '../context/AuthContext';
//import { API_BASE_URL } from '@env';

type Props = NativeStackScreenProps<RootStackParamList, 'EmailOtpLogin'>;

export default function EmailOtpLoginScreen({ navigation }: Props) {
  const { signIn } = useAuth(); 
 // const API_BASE_URL = "http://192.168.1.4:5000";

  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const sendOtp = async () => {
  if (!email.trim()) {
    setMsg('Enter your email.');
    return;
  }

  setLoading(true);
  setMsg('');

  try {
    const { data } = await api.post(
  '/api/login/email-otp/request',
  { email: email.trim() }
);

    setMsg(data?.message || 'OTP sent to your email.');
    setStep(2);

  } catch (e: any) {
    setMsg(
      `Error: ${e?.message}\nURL: ${API_BASE_URL}`
    );
  } finally {
    setLoading(false);
  }
};

  const verifyOtp = async () => {
    if (!otp.trim()) { setMsg('Enter the 6-digit OTP.'); return; }
    setLoading(true); setMsg('');
    try {
      const { data } = await api.post(
  '/api/login/email-otp/verify',
  { email: email.trim(), otp: otp.trim() }
);

      // A) Existing user → sign in (updates context → App shows MainTabs immediately)
      if (data?.user) {
        await signIn({
          user: data.user,
          accessToken: data?.accessToken ?? null,
          refreshToken: data?.refreshToken ?? null,
        });
        return; // No manual navigate needed
      }

      // B) New user → go to signup
      if (data?.next === 'signup' && data?.signup_token) {
        navigation.replace('SignUpScreen', { email: email.trim(), signupToken: data.signup_token });
        return;
      }

      setMsg(data?.message || 'Unexpected response');
    } catch (e: any) {
      setMsg(e?.response?.data?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{  flex: 1,
		backgroundColor: '#0D2545' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
	  <View
		  style={{
			backgroundColor: '#FFFFFF',
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			paddingHorizontal: 16,
			paddingVertical: 16,
		  }}
		>
		  <Text
			style={{
			fontSize: 24,
			fontWeight: '700',
			fontFamily: 'sans-serif',
			color: '#102D50',
			includeFontPadding: true,
			flexShrink: 0,
			minWidth: 110,
			paddingRight: 10,
			textAlign: 'left',
		  }}
		  >
			BluBus
		  </Text>

		  <Text
			style={{
			  fontSize: 11,
			  color: '#64748B',
			  flexShrink: 1,
			  marginLeft: 12,
			  textAlign: 'right',
			}}
		  >
			Your journey, our priority
		  </Text>
		</View>
	  <View
	  style={{
		flex: 1,
		justifyContent: 'center',
		padding: 20,
	  }}
	>
      <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 24, elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6 }}>
        <Text style={{ fontSize: 22, fontWeight: '700', marginBottom: 16, textAlign: 'center', color: '#0b73ff' }}>
          Email OTP Login
        </Text>

        {step === 1 ? (
          <>
            <Text style={{ fontWeight: '600', marginBottom: 6, color: '#374151' }}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="you@example.com"
              style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 12, marginBottom: 14, backgroundColor: '#f9fafb' }}
            />
            {msg ? <Text style={{ color: '#b91c1c', marginBottom: 10 }}>{msg}</Text> : null}
            <TouchableOpacity onPress={sendOtp} disabled={loading}
            
              style={{ backgroundColor: '#0b73ff', padding: 14, borderRadius: 10, alignItems: 'center', shadowColor: '#0b73ff', shadowOpacity: 0.3, shadowRadius: 4 }}>
              {loading ? <ActivityIndicator color="#fff"/> : <Text style={{ color:'#fff', fontWeight:'700', fontSize: 16, 
				          fontFamily:'Roboto-Bold', lineHeight: 20, paddingRight: 2, }}>Send OTP</Text>}
            
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={{ fontWeight: '600', marginBottom: 6, color: '#374151' }}>Email</Text>
            <View style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 12, marginBottom: 14, backgroundColor: '#f3f4f6' }}>
              <Text style={{ fontWeight: '600', color: '#111827' }}>{email}</Text>
            </View>

            <Text style={{ fontWeight: '600', marginBottom: 6, color: '#374151' }}>Enter OTP</Text>
            <TextInput
              value={otp}
              onChangeText={setOtp}
              keyboardType="number-pad"
              placeholder="6-digit code"
              maxLength={6}
              style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 12, marginBottom: 14, backgroundColor: '#f9fafb' }}
            />
            {msg ? (
              <Text style={{ color:
				  msg.toLowerCase().includes('success') ||
				  msg.toLowerCase().includes('otp sent')
					? '#15803D'
					: '#b91c1c', marginBottom: 10, fontWeight: '500' }}>
                {msg}
              </Text>
            ) : null}

            <TouchableOpacity
			  onPress={verifyOtp}
			  disabled={loading}
			  style={{
				backgroundColor: '#123B6D',
				padding: 14,
				borderRadius: 10,
				alignItems: 'center',
				justifyContent: 'center',
				shadowColor: '#123B6D',
				shadowOpacity: 0.3,
				shadowRadius: 4,
			  }}
			>
			  {loading ? (
				<ActivityIndicator color="#fff" />
			  ) : (
				<Text
				  style={{
					color: '#FFFFFF',
					fontWeight: '700',
					fontFamily: 'sans-serif',
					fontSize: 16,
					lineHeight: 24,
					includeFontPadding: true,
					width: '100%',
					textAlign: 'center',
					paddingHorizontal: 10,
					flexShrink: 0,
				  }}
				>
				  Verify
				</Text>
			  )}
			</TouchableOpacity>
          </>
                )}
      </View>
    </View>

    {/* Footer */}
    <View
      style={{
        paddingVertical: 20,
        alignItems: 'center',
      }}
    >
      <Text
        style={{
          fontSize: 12,
          color: '#CBD5E1',
          textAlign: 'center',
          includeFontPadding: true,
        }}
      >
        © BluBus · Travel made simple
      </Text>
    </View>

    </KeyboardAvoidingView>
  );
}
