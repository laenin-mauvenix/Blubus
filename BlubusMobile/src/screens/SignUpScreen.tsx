import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert, ScrollView,
  KeyboardAvoidingView, Platform, Pressable
} from 'react-native';
import axios from 'axios';
import api from '../api/client';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '@env';

type Props = NativeStackScreenProps<RootStackParamList, 'SignUpScreen'>;

const mobileRegex = /^[6-9]\d{9}$/;
const emailRegex  = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const toYMD = (d: Date) => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export default function SignUpScreen({ route, navigation }: Props) {
  const { signIn } = useAuth();

  const presetEmail = route.params?.email || '';
  const signupToken  = route.params?.signupToken || '';

  const [form, setForm] = useState({
    first_name: '', last_name: '',
    dob: '', gender: '',
    address: '', mobile: '',
    email: presetEmail, user_id: '',
    password: '', confirm_password: ''
  });
  const [checking, setChecking] = useState({ mobile: false, email: false, user_id: false });
  const [errors, setErrors] = useState<{[k:string]: string|undefined}>({});
  const [loading, setLoading] = useState(false);

  const [dobDate, setDobDate] = useState<Date>(() => { const d = new Date(); d.setFullYear(d.getFullYear() - 18); return d; });
  const [showDobPicker, setShowDobPicker] = useState(false);

  const setVal = (k: string, v: string) => {
    setForm(s => ({ ...s, [k]: v }));
    if (errors[k]) setErrors(e => ({ ...e, [k]: undefined }));
  };

  const checkField = async (field: 'mobile' | 'email' | 'user_id') => {
    const value = String(form[field] || '').trim();
    if (!value) return;

    if (field === 'mobile' && !mobileRegex.test(value)) { setErrors(e => ({ ...e, mobile: 'Please enter a valid 10-digit mobile number' })); return; }
    if (field === 'email' && !emailRegex.test(value))   { setErrors(e => ({ ...e, email: 'Please enter a valid email address' })); return; }

    setChecking(s => ({ ...s, [field]: true }));
    try {
      const { data } = await api.get(`/api/users/check`, { params: { field, value } });
      if (data?.exists) setErrors(e => ({ ...e, [field]: data.message || `${field} already registered.` }));
      else setErrors(e => ({ ...e, [field]: undefined }));
    } catch {}
    finally { setChecking(s => ({ ...s, [field]: false })); }
  };

  const onChangeDob = (event: DateTimePickerEvent, selected?: Date) => {
    if (event.type === 'dismissed') { setShowDobPicker(false); return; }
    const current = selected ?? dobDate;
    setShowDobPicker(Platform.OS === 'ios'); // keep open on iOS
    setDobDate(current);
    setVal('dob', toYMD(current));
  };

  const submit = async () => {
    const required = ['first_name','last_name','dob','gender','address','mobile','email','user_id','password','confirm_password'] as const;

    for (const k of required) {
      if (!String((form as any)[k] || '').trim()) { Alert.alert('Missing info', 'Please enter all the details'); return; }
    }
    if (!mobileRegex.test(form.mobile)) { Alert.alert('Invalid Mobile', 'Please enter a valid 10-digit mobile number'); return; }
    if (!emailRegex.test(form.email))   { Alert.alert('Invalid Email', 'Please enter a valid email address'); return; }
    if (form.password !== form.confirm_password) { Alert.alert('Mismatch', 'Password and Confirm Password do not match'); return; }
    if (errors.mobile || errors.email || errors.user_id) {
      Alert.alert('Fix errors', 'Please resolve the highlighted errors before submitting'); return;
    }

    setLoading(true);
    try {
      // 1) Create user
      const createResp = await api.post(`/api/users`, form, { headers: { 'X-Signup-Token': signupToken || '' } });
      if (!createResp || createResp.status < 200 || createResp.status >= 300) throw new Error(createResp?.data?.message || 'User creation failed');

      // 2) Hard login (must succeed)
      const loginResp = await api.post(`/api/login`, { userIdOrEmail: form.user_id, password: form.password });
      const user = loginResp?.data?.user;
      if (!user) throw new Error(loginResp?.data?.message || 'Login did not return user details');

      // 3) Sign in via context → navigator flips immediately
      await signIn({
        user,
        accessToken: loginResp?.data?.accessToken ?? null,
        refreshToken: loginResp?.data?.refreshToken ?? null,
      });
    } catch (err: any) {
      const apiMsg = err?.response?.data?.message;
      const arrMsgs: string[] | undefined = err?.response?.data?.messages;
      const msg = Array.isArray(arrMsgs) && arrMsgs.length ? arrMsgs.join('\n') : (apiMsg || err?.message || 'Something went wrong');
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  const maximumDate = new Date(); // today
  const minimumDate = new Date(1900, 0, 1);

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#f0f4f9' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20, flexGrow: 1, justifyContent: 'center' }}>
        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 24, gap: 14, elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6 }}>
          <Text style={{ fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 6, color: '#0b73ff' }}>Create Account</Text>
          <Text style={{ fontSize: 14, textAlign: 'center', color: '#6b7280', marginBottom: 12 }}>Fill in your details to get started</Text>

          <Label>First Name</Label>
          <Input value={form.first_name} onChangeText={(v)=>setVal('first_name',v)} placeholder="First name" />

          <Label>Last Name</Label>
          <Input value={form.last_name} onChangeText={(v)=>setVal('last_name',v)} placeholder="Last name" />

          <Label>Date of Birth</Label>
          <Pressable onPress={() => setShowDobPicker(true)} style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 12, marginBottom: 10, backgroundColor: '#f9fafb' }}>
            <Text style={{ color: form.dob ? '#111827' : '#9ca3af' }}>{form.dob ? form.dob : 'Select date'}</Text>
          </Pressable>
          {showDobPicker && (
            <DateTimePicker
              value={dobDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'calendar'}
              onChange={onChangeDob}
              maximumDate={maximumDate}
              minimumDate={minimumDate}
            />
          )}

          <Label>Gender</Label>
          <View style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, marginBottom: 10, overflow: 'hidden', backgroundColor: '#fff' }}>
            <Picker selectedValue={form.gender} onValueChange={(v) => setVal('gender', v)}>
              <Picker.Item label="Select gender" value="" />
              <Picker.Item label="Male" value="Male" />
              <Picker.Item label="Female" value="Female" />
              <Picker.Item label="Other" value="Other" />
            </Picker>
          </View>

          <Label>Address</Label>
          <Input value={form.address} onChangeText={(v)=>setVal('address',v)} placeholder="Address" multiline />

          <Label>Mobile</Label>
          <Input
            value={form.mobile}
            onChangeText={(v)=>setVal('mobile',v)}
            onBlur={()=>checkField('mobile')}
            placeholder="10-digit mobile"
            keyboardType="number-pad"
            style={{ borderColor: errors.mobile ? '#b91c1c' : '#d1d5db' }}
          />
          {checking.mobile ? <Hint>Checking…</Hint> : errors.mobile ? <Err>{errors.mobile}</Err> : null}

          <Label>Email</Label>
          <Input value={form.email} editable={false} placeholder="you@example.com" style={{ backgroundColor: '#f3f4f6' }} />

          <Label>User ID</Label>
          <Input
            value={form.user_id}
            onChangeText={(v)=>setVal('user_id',v)}
            onBlur={()=>checkField('user_id')}
            placeholder="Choose a unique user id"
            autoCapitalize="none"
            style={{ borderColor: errors.user_id ? '#b91c1c' : '#d1d5db' }}
          />
          {checking.user_id ? <Hint>Checking…</Hint> : errors.user_id ? <Err>{errors.user_id}</Err> : null}

          <Label>Password</Label>
          <Input value={form.password} onChangeText={(v)=>setVal('password',v)} placeholder="Password" secureTextEntry />

          <Label>Confirm Password</Label>
          <Input value={form.confirm_password} onChangeText={(v)=>setVal('confirm_password',v)} placeholder="Confirm password" secureTextEntry />

          <TouchableOpacity onPress={submit} disabled={loading}
            style={{ backgroundColor: '#0b73ff', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 10, shadowColor: '#0b73ff', shadowOpacity: 0.3, shadowRadius: 4 }}>
            {loading ? <ActivityIndicator color="#fff"/> : <Text style={{ color:'#fff', fontWeight:'700', fontSize: 16 }}>Create Account</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const Label = ({ children }: any) => (<Text style={{ fontWeight: '600', marginBottom: 4, color: '#374151' }}>{children}</Text>);
const Hint  = ({ children }: any) => (<Text style={{ fontSize: 12, color: '#6b7280', marginBottom: 6 }}>{children}</Text>);
const Err   = ({ children }: any) => (<Text style={{ fontSize: 12, color: '#b91c1c', marginBottom: 6 }}>{children}</Text>);
const Input = (props: any) => (
  <TextInput
    {...props}
    style={[{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 12, marginBottom: 10, backgroundColor: '#fff' }, props.style]}
  />
);
