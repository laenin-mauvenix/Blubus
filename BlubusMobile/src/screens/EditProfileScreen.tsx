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

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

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
    last_name: user.last_name || '',
    address: user.address || '',
  });

  const photo_url = user.photo_url?.trim();

if (photo_url) {
  const baseUrl = API_BASE_URL?.replace(/\/+$/, '');

  const abs = /^https?:\/\//i.test(photo_url)
    ? photo_url
    : baseUrl
      ? `${baseUrl}/${photo_url.replace(/^\/+/, '')}`
      : null;

  console.log('Original photo URL:', photo_url);
  console.log('API BASE URL:', API_BASE_URL);
  console.log('Final photo URL:', abs);

  setPreview(abs);
} else {
  console.log('Profile photo URL is missing');
  setPreview(null);
}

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
    <View style={styles.loadingContainer}>
      <Text style={styles.loadingText}>Loading…</Text>
    </View>
  );
}

  return (
  <View style={styles.screen}>

    {/* BluBus Header */}
    <View style={styles.topHeader}>

      <View style={styles.headerLeft}>

        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Text style={styles.backIcon}>
            {'\u2190'}
          </Text>
        </Pressable>

        <Text style={styles.brand}>
          BluBus
        </Text>

      </View>

      <View style={styles.headerCenter}>
        <Text style={styles.headerTitle}>
          Edit Profile
        </Text>
      </View>

      <View style={styles.headerRight}>
        <Text style={styles.tagline}>
          Your journey, our priority
        </Text>
      </View>

    </View>

    {/* Main Content */}
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={true}
      keyboardShouldPersistTaps="handled"
    >

      {/* Profile Photo and Name */}
      <View style={styles.header}>

        {preview ? (
          <Image
		  source={{ uri: preview }}
		  style={styles.avatar}
		  resizeMode="cover"
		  onLoad={() => {
			console.log('Profile photo loaded successfully');
		  }}
		  onError={(error) => {
			console.log('Failed image URL:', preview);
			console.log('Image error:', error.nativeEvent.error);
		  }}
		/>
        ) : (
          <View
            style={[
              styles.avatar,
              styles.avatarFallback,
            ]}
          >
            <Text style={styles.avatarText}>
              {(formData.first_name?.[0] || '').toUpperCase()}
              {(formData.last_name?.[0] || '').toUpperCase()}
            </Text>
          </View>
        )}

        <View style={styles.profileInfo}>

          <Text style={styles.name}>
            {formatNameLine}
          </Text>

          <Text style={styles.subtext}>
            {user.user_role || 'User'} • ID: {user.user_id}
          </Text>

        </View>

      </View>

      {/* Photo Controls */}
      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          Photo
        </Text>

        <View style={styles.photoRow}>

          <Pressable
            style={styles.primaryBtn}
            onPress={onPickFile}
          >
            <Text style={styles.btnText}>
              Add / Replace
            </Text>
          </Pressable>

          <Pressable
            style={styles.grayBtn}
            onPress={onRemovePhoto}
          >
            <Text style={styles.btnText}>
              Remove
            </Text>
          </Pressable>

        </View>

        <Text style={styles.hint}>
          JPG/PNG/WebP, up to 3 MB
        </Text>

      </View>

      {/* Editable Details */}
      <View style={styles.card}>

        <RowEdit
          label="First Name"
          value={formData.first_name}
          onChangeText={(t) =>
            handleChange('first_name', t)
          }
        />

        <RowEdit
          label="Last Name"
          value={formData.last_name}
          onChangeText={(t) =>
            handleChange('last_name', t)
          }
        />

        <RowEdit
          label="Address"
          value={formData.address}
          onChangeText={(t) =>
            handleChange('address', t)
          }
          multiline
        />

        <RowStatic
          label="Email"
          value={user.email}
        />

        <RowStatic
          label="Mobile"
          value={user.mobile}
        />

        <RowStatic
          label="Gender"
          value={user.gender}
        />

        <RowStatic
          label="DOB"
          value={formatDate(user.dob)}
        />

        <RowStatic
          label="User ID"
          value={user.user_id}
        />

        <RowStatic
          label="Role"
          value={user.user_role}
        />

      </View>

      {/* Save and Cancel Buttons */}
      <View style={styles.actions}>

        <Pressable
          style={styles.primaryBtn}
          onPress={handleSubmit}
        >
          <Text style={styles.btnText}>
            Save Changes
          </Text>
        </Pressable>

        <Pressable
          style={styles.grayBtn}
          onPress={() =>
            navigation.replace('ProfileHome', { user })
          }
        >
          <Text style={styles.btnText}>
            Cancel
          </Text>
        </Pressable>

      </View>

      {/* BluBus Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          © BluBus · Travel made simple
        </Text>
      </View>

    </ScrollView>

  </View>
);
}
function RowStatic({
  label,
  value,
}: {
  label: string;
  value?: string;
}) {
  return (
    <View style={styles.row}>

      <Text style={styles.label}>
        {label}
      </Text>

      <Text style={styles.value}>
        {value || '—'}
      </Text>

    </View>
  );
}
function RowEdit({
  label,
  value,
  multiline,
  onChangeText,
}: {
  label: string;
  value?: string;
  multiline?: boolean;
  onChangeText: (t: string) => void;
}) {
  return (
    <View
      style={[
        styles.row,
        multiline && styles.multilineRow,
      ]}
    >

      <Text style={styles.label}>
        {label}
      </Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        style={[
          styles.input,
          multiline && styles.multilineInput,
        ]}
        placeholder={label}
        placeholderTextColor="#64748B"
        multiline={!!multiline}
      />

    </View>
  );
}

const styles = StyleSheet.create({

  // Main Screen
  screen: {
    flex: 1,
    backgroundColor: '#0D2545',
  },

  // BluBus Header
  topHeader: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 10,
    minHeight: 60,
    width: '100%',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE3EC',
  },

  headerLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerCenter: {
    flex: 1,
    minWidth: 0,
    alignItems: 'stretch',
    justifyContent: 'center',
  },

  headerRight: {
    flex: 1,
    minWidth: 0,
    alignItems: 'stretch',
    justifyContent: 'center',
  },

  backButton: {
    width: 44,
    minHeight: 44,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backIcon: {
    fontSize: 22,
    color: '#102D50',
    includeFontPadding: true,
    textAlign: 'center',
    width: '100%',
  },

  brand: {
    flex: 1,
    minWidth: 0,
    fontSize: 13,
    fontWeight: '700',
    color: '#102D50',
    includeFontPadding: true,
    textAlign: 'left',
    paddingRight: 4,
  },

  headerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#102D50',
    includeFontPadding: true,
    textAlign: 'center',
    width: '100%',
    paddingHorizontal: 4,
  },

  tagline: {
    fontSize: 9,
    color: '#64748B',
    includeFontPadding: true,
    textAlign: 'right',
    width: '100%',
    paddingLeft: 4,
  },

  // ScrollView
  scrollView: {
    flex: 1,
    backgroundColor: '#0D2545',
  },

  container: {
    flexGrow: 1,
    padding: 16,
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#0D2545',
  },

  // Profile Section
  header: {
    alignItems: 'center',
    gap: 8,
    width: '100%',
  },

  profileInfo: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 6,
    gap: 4,
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E2E8F0',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },

  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#102D50',
    includeFontPadding: true,
    textAlign: 'center',
    width: '100%',
  },

  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    includeFontPadding: true,
    textAlign: 'center',
    width: '100%',
    paddingHorizontal: 6,
  },

  subtext: {
    fontSize: 13,
    color: '#CBD5E1',
    includeFontPadding: true,
    textAlign: 'center',
    width: '100%',
    paddingHorizontal: 4,
  },

  // White Cards
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE3EC',
    padding: 14,
    gap: 10,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
    color: '#102D50',
    includeFontPadding: true,
    width: '100%',
  },

  // Photo Buttons Container
  photoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    width: '100%',
  },

  // Primary Buttons
  primaryBtn: {
    flex: 1,
    minWidth: 120,
    minHeight: 48,
    backgroundColor: '#123B6D',
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#41658D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Secondary Buttons
  grayBtn: {
    flex: 1,
    minWidth: 100,
    minHeight: 48,
    backgroundColor: '#64748B',
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  btnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
    includeFontPadding: true,
    textAlign: 'center',
    width: '100%',
    paddingHorizontal: 4,
  },

  hint: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 6,
    includeFontPadding: true,
    width: '100%',
  },

  // Details Row
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    width: '100%',
  },

  multilineRow: {
    alignItems: 'flex-start',
  },

  // Details Label
  label: {
    flex: 0.8,
    minWidth: 0,
    fontSize: 13,
    fontWeight: '600',
    color: '#102D50',
    includeFontPadding: true,
    paddingRight: 4,
  },

  // Read-only Values
  value: {
    flex: 1.2,
    minWidth: 0,
    fontSize: 13,
    textAlign: 'right',
    color: '#475569',
    includeFontPadding: true,
    paddingRight: 4,
  },

  // Editable Input Fields
  input: {
    flex: 1.2,
    minWidth: 0,
    minHeight: 48,
    fontSize: 14,
    textAlign: 'right',
    color: '#102D50',
    borderWidth: 1,
    borderColor: '#DCE3EC',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#F8FAFC',
    includeFontPadding: true,
  },

  // Address Input
  multilineInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },

  // Save and Cancel Container
  actions: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
    marginTop: 4,
  },

  // Loading Screen
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0D2545',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },

  loadingText: {
    color: '#FFFFFF',
    fontSize: 14,
    includeFontPadding: true,
    textAlign: 'center',
    width: '100%',
  },

  // BluBus Footer
  footer: {
    marginTop: 'auto',
    paddingTop: 24,
    paddingBottom: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    width: '100%',
  },

  footerText: {
    fontSize: 12,
    color: '#CBD5E1',
    textAlign: 'center',
    includeFontPadding: true,
    width: '100%',
  },

});
function formatDate(val?: string) {
  if (!val) return '—';
  const d = new Date(val);
  if (isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
