import React, { useEffect, useMemo, useState, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, Pressable, ActivityIndicator, Alert } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { API_BASE_URL } from '@env';
import { useAuth } from '../context/AuthContext';

type User = {
  first_name?: string; last_name?: string; user_id?: string; dob?: string; gender?: string;
  address?: string; mobile?: string; email?: string; user_role?: string; photo_url?: string;
};

type Props = { route: any };

export default function ProfileScreen({ route }: Props) {
  const navigation = useNavigation<any>();
  const { user: ctxUser, signOut } = useAuth();
  const routeUser = (route?.params && (route.params as any).user) as User | undefined;

  const [user, setUser] = useState<User | undefined>(routeUser ?? ctxUser ?? undefined);
  const [loading, setLoading] = useState<boolean>(!user);

  const confirmAndLogout = () => {
    Alert.alert(
      'Sign out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(); // flips context → App shows Auth stack immediately
            } catch {}
          },
        },
      ],
      { cancelable: true }
    );
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={confirmAndLogout} hitSlop={10} style={{ paddingHorizontal: 10 }}>
          <Ionicons name="power-outline" size={20} color="#334155" />
        </Pressable>
      ),
      headerTitleAlign: 'center',
    });
  }, [navigation]);

  useEffect(() => {
    if (routeUser || ctxUser) {
      setUser(routeUser ?? ctxUser ?? undefined);
      setLoading(false);
    } else {
      setLoading(false);
    }
  }, [routeUser, ctxUser]);

  const photoUri = useMemo(() => {
    const url = user?.photo_url;
    if (!url) return null;
    return url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
  }, [user?.photo_url]);

  const fullName = useMemo(() => {
    const a = (user?.first_name || '').trim();
    const b = (user?.last_name || '').trim();
    return [a, b].filter(Boolean).join(' ') || '—';
  }, [user?.first_name, user?.last_name]);

  const formatDate = (val?: string) => {
    if (!val) return '—';
    const d = new Date(val);
    if (isNaN(d.getTime())) return String(val);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.avatar} resizeMode="cover" />
      ) : (
        <View style={[styles.avatar, styles.avatarFallback]}>
          <Text style={{ fontSize: 22, fontWeight: '700' }}>
            {(user?.first_name?.[0] || '').toUpperCase()}
            {(user?.last_name?.[0] || '').toUpperCase()}
          </Text>
        </View>
      )}

      <Text style={styles.name}>{fullName}</Text>
      <Text style={styles.subtext}>{user?.user_role || 'User'}</Text>

      <View style={styles.card}>
        <Row label="First Name" value={user?.first_name} />
        <Row label="Last Name" value={user?.last_name} />
        <Row label="User ID" value={user?.user_id} />
        <Row label="Date of Birth" value={formatDate(user?.dob)} />
        <Row label="Gender" value={user?.gender} />
        <Row label="Mobile" value={user?.mobile} />
        <Row label="Email" value={user?.email} />
        <Row label="Address" value={user?.address} multiline />
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.primaryBtn} onPress={() => { if (user) navigation.navigate('ProfileEdit', { user }); }}>
          <Text style={styles.btnText}>Edit Profile</Text>
        </Pressable>
      </View>

      {loading && (
        <View style={styles.loading}>
          <ActivityIndicator size="small" />
          <Text style={{ marginTop: 6 }}>Loading…</Text>
        </View>
      )}
    </ScrollView>
  );
}

function Row({ label, value, multiline }: { label: string; value?: string; multiline?: boolean }) {
  return (
    <View style={[styles.row, multiline && { alignItems: 'flex-start' }]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, multiline && { flexShrink: 1 }]}>{value || '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: 'center', gap: 12, backgroundColor: '#f1f5f9', position: 'relative' },
  avatar: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#e2e8f0' },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 22, fontWeight: '700', fontFamily:'Roboto-Bold', lineHeight: 20, paddingRight: 2,  },
  subtext: { fontSize: 14, color: '#555' },
  card: { width: '100%', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#eee', padding: 14, gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  label: { fontWeight: '600', color: '#333', width: 120 },
  value: { flex: 1, textAlign: 'right', color: '#111' },
  actions: { width: '100%', marginTop: 6, alignItems: 'center' },
  primaryBtn: { backgroundColor: '#1677ff', paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10, elevation: 1 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16, fontFamily:'Roboto-Bold', lineHeight: 20, paddingRight: 2, },
  loading: {
    position: 'absolute', top: '45%', alignSelf: 'center',
    backgroundColor: '#ffffffcc', paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 10, alignItems: 'center',
  },
});
