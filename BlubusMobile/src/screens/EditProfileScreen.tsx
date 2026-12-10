// src/screens/EditProfileScreen.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TextInput, Pressable, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import api from '../api/client';
import { RouteProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { launchImageLibrary } from 'react-native-image-picker';
import { User } from '../types/User';
import { ProfileStackParamList } from '../navigation/ProfileStack';
import { API_BASE_URL } from '@env';

//const API_BASE_URL = 'https://www.blubus.shop';

type Props = {
  route: RouteProp<{ params: { user?: User } }, 'params'> | any;
};

export default function EditProfileScreen({ route }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<ProfileStackParamList>>();
  const routeUser = (route?.params && (route.params as any).user) as User | undefined;

  const [user, setUser] = useState<User | undefined>(routeUser);
  const [formData, setFormData] = useState({ first_name: '', last_name: '', address: '' });
  const [photoAction, setPhotoAction] = useState<'keep' | 'replace' | 'remove'>('keep');
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (routeUser) { setUser(routeUser); return; }
      const raw = await AsyncStorage.getItem('user');
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          const actual = parsed?.user ? parsed.user : parsed;
          setUser(actual);
        } catch {}
      }
    })();
  }, [routeUser]);

  useEffect(() => {
    if (!user) return;
    setFormData({
      first_name: user.first_name || '',
      last_name:  user.last_name  || '',
      address:    user.address    || '',
    });

    const photo_url = user.photo_url;
    if (photo_url) {
      const abs = photo_url.startsWith('http') ? photo_url : `${API_BASE_URL}${photo_url}`;
      const bust = user.last_updated_dttm ? `?v=${encodeURIComponent(String(user.last_updated_dttm))}` : '';
      setPreview(abs + bust);
    } else setPreview(null);
  }, [user]);

  const formatNameLine = useMemo(() => {
    const a = (formData.first_name || '').trim();
    const b = (formData.last_name  || '').trim();
    return [a, b].filter(Boolean).join(' ') || '—';
  }, [formData.first_name, formData.last_name]);

  const onPickFile = async () => {
    const res = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1, includeBase64: false });
    if (res.didCancel) return;
    const asset = res.assets && res.assets[0];
    if (!asset) return;
    const mime = asset.type || '';
    const size = asset.fileSize ?? 0;
    if (!/^image\/(png|jpe?g|webp)$/i.test(mime) || size > 3 * 1024 * 1024) {
      Alert.alert('Invalid file', 'Please choose a JPG/PNG/WebP up to 3 MB.');
      return;
    }
    setSelectedFile(asset);
    setPhotoAction('replace');
    setPreview(asset.uri || null);
  };

  const onRemovePhoto = () => {
    setSelectedFile(null);
    setPhotoAction('remove');
    setPreview(null);
  };

  const handleChange = (key: 'first_name' | 'last_name' | 'address', val: string) =>
    setFormData(s => ({ ...s, [key]: val }));

  const handleSubmit = async () => {
    if (!user?.user_id) {
      Alert.alert('Invalid user', 'Missing user id');
      return;
    }
    try {
      const fd = new FormData();
      fd.append('user_id', user.user_id);
      fd.append('first_name', formData.first_name ?? '');
      fd.append('last_name',  formData.last_name  ?? '');
      fd.append('address',    formData.address    ?? '');
      fd.append('photo_action', photoAction);

      if (photoAction === 'replace' && selectedFile?.uri) {
        const nameGuess =
          selectedFile.fileName ||
          `avatar.${(selectedFile.type || 'image/jpeg').split('/').pop() || 'jpg'}`;
        fd.append('photo', {
          uri: selectedFile.uri,
          name: nameGuess,
          type: selectedFile.type || 'image/jpeg',
        } as any);
      }

      // FIX 1: Call absolute API URL
      const resp = await api.put(`/api/editProfile`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const updatedUser = (resp?.data?.user || user) as User;

      // Optional: bust avatar cache
      if (updatedUser?.photo_url && !updatedUser.photo_url.includes('?v=')) {
        updatedUser.photo_url = `${updatedUser.photo_url}?v=${Date.now()}`;
      }

      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));

      // FIX 2: Replace to the correct stack screen name
      navigation.replace('ProfileHome', { user: updatedUser });
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Error updating profile';
      console.error('Edit profile error:', err?.response?.data || err);
      Alert.alert('Update failed', msg);
    }
  };

  if (!user) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Loading…</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        {preview ? (
          <Image source={{ uri: preview }} style={styles.avatar} resizeMode="cover" />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}>
            <Text style={{ fontSize: 22, fontWeight: '700' }}>
              {(formData.first_name?.[0] || '').toUpperCase()}
              {(formData.last_name?.[0]  || '').toUpperCase()}
            </Text>
          </View>
        )}

        <View style={{ alignItems: 'center' }}>
          <Text style={styles.name}>{formatNameLine}</Text>
          <Text style={styles.subtext}>{user.user_role || 'User'} • ID: {user.user_id}</Text>
        </View>
      </View>

      {/* Photo controls */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Photo</Text>
        <View style={styles.photoRow}>
          <Pressable style={styles.primaryBtn} onPress={onPickFile}>
            <Text style={styles.btnText}>Add / Replace</Text>
          </Pressable>
          <Pressable style={styles.grayBtn} onPress={onRemovePhoto}>
            <Text style={styles.btnText}>Remove</Text>
          </Pressable>
        </View>
        <Text style={styles.hint}>JPG/PNG/WebP, up to 3 MB</Text>
      </View>

      {/* Editable details */}
      <View style={styles.card}>
        <RowEdit label="First Name" value={formData.first_name} onChangeText={(t) => handleChange('first_name', t)} />
        <RowEdit label="Last Name"  value={formData.last_name}  onChangeText={(t) => handleChange('last_name', t)} />
        <RowEdit label="Address"    value={formData.address}    onChangeText={(t) => handleChange('address', t)} multiline />
        <RowStatic label="Email"  value={user.email} />
        <RowStatic label="Mobile" value={user.mobile} />
        <RowStatic label="Gender" value={user.gender} />
        <RowStatic label="DOB"    value={formatDate(user.dob)} />
        <RowStatic label="User ID" value={user.user_id} />
        <RowStatic label="Role"    value={user.user_role} />
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.primaryBtn} onPress={handleSubmit}>
          <Text style={styles.btnText}>Save Changes</Text>
        </Pressable>
        <Pressable style={styles.grayBtn} onPress={() => navigation.replace('ProfileHome', { user })}>
          <Text style={styles.btnText}>Cancel</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function RowStatic({ label, value }: { label: string; value?: string }) {
  return (
    <View style={[styles.row]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value]}>{value || '—'}</Text>
    </View>
  );
}

function RowEdit({
  label, value, multiline, onChangeText,
}: { label: string; value?: string; multiline?: boolean; onChangeText: (t: string) => void }) {
  return (
    <View style={[styles.row, multiline && { alignItems: 'flex-start' }]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        style={[styles.input, multiline && { height: 80, textAlignVertical: 'top' }]}
        placeholder={label}
        multiline={!!multiline}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: 'center', gap: 12, backgroundColor: '#f1f5f9' },
  header: { alignItems: 'center', gap: 8 },
  avatar: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#e2e8f0' },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 22, fontWeight: '700', fontFamily:'Roboto-Bold', lineHeight: 20, paddingRight: 2, },
  subtext: { fontSize: 14, color: '#555' },

  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8, color: '#0f182a' },
  photoRow: { flexDirection: 'row', gap: 10 },
  primaryBtn: { backgroundColor: '#1677ff', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8 },
  grayBtn: { backgroundColor: '#6c757d', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: '600', fontFamily:'Roboto-Bold', lineHeight: 20, paddingRight: 2, },
  hint: { color: '#5b6b86', fontSize: 12, marginTop: 6 },

  card: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
    padding: 14,
    gap: 10,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  label: { fontWeight: '600', color: '#333', width: 120 },
  value: { flex: 1, textAlign: 'right', color: '#111' },
  input: {
    flex: 1,
    textAlign: 'right',
    color: '#111',
    borderWidth: 1,
    borderColor: '#d8e0ef',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  actions: { width: '100%', flexDirection: 'row', gap: 10, justifyContent: 'flex-end', marginTop: 4 },
});

function formatDate(val?: string) {
  if (!val) return '—';
  const d = new Date(val);
  if (isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
