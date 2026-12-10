import React, { useEffect, useMemo, useState, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, Pressable, ActivityIndicator, Alert } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
//import { API_BASE_URL } from '@env';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;
type User = {
  first_name?: string; last_name?: string; user_id?: string; dob?: string; gender?: string;
  address?: string; mobile?: string; email?: string; user_role?: string; photo_url?: string;
};

type Props = { route: any };

export default function ProfileScreen({ route }: Props) {
  const navigation = useNavigation<any>();
  const { user: ctxUser, signOut } = useAuth();
  const routeUser = (route?.params && (route.params as any).user) as User | undefined;
  
  const [debugLog, setDebugLog] = useState('');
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
    headerShown: false,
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

  console.log('USER PHOTO URL:', url);
  console.log('API BASE URL:', API_BASE_URL);

  if (!url) {
    console.log('No photo_url found');
    return null;
  }

  const finalUrl = url.startsWith('http')
    ? url
    : `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
	
   setDebugLog(
    `photo_url: ${url}\nAPI: ${API_BASE_URL}\nFinal URL: ${finalUrl}`
  );

  console.log('FINAL PHOTO URL:', finalUrl);

  return finalUrl;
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
	  <View style={styles.screen}>

		{/* BluBus Header */}
		<View style={styles.header}>

		  <View style={styles.headerLeft}>
			<Text style={styles.brand}>
			  BluBus
			</Text>
		  </View>

		  <View style={styles.headerCenter}>
			<Text style={styles.headerTitle}>
			  Profile
			</Text>
		  </View>

		  <View style={styles.headerRight}>
			<Text style={styles.tagline}>
			  Your journey, our priority
			</Text>

			<Pressable
			  onPress={confirmAndLogout}
			  hitSlop={4}
			  style={styles.logoutButton}
			  accessibilityLabel="Log out"
			  accessibilityRole="button"
			>
			  <Ionicons
				name="power-outline"
				size={20}
				color="#102D50"
			  />
			</Pressable>
		  </View>

		</View>

		{/* Main Content */}
		<ScrollView
		  style={styles.scrollView}
		  contentContainerStyle={styles.container}
		  showsVerticalScrollIndicator={true}
		>

		  {/* Profile Photo */}
		  {photoUri ? (
			<Image
			  source={{ uri: photoUri }}
			  style={styles.avatar}
			  resizeMode="cover"
			/>
		  ) : (
			<View
			  style={[
				styles.avatar,
				styles.avatarFallback,
			  ]}
			>
			  <Text style={styles.avatarText}>
				{(user?.first_name?.[0] || '').toUpperCase()}
				{(user?.last_name?.[0] || '').toUpperCase()}
			  </Text>
			</View>
		  )}

		  {/* Profile Name */}
		  <Text style={styles.name}>
			{fullName}
		  </Text>

		  {/* User Role */}
		  <Text style={styles.subtext}>
			{user?.user_role || 'User'}
		  </Text>

		  {/* Profile Details */}
		  <View style={styles.card}>

			<Row
			  label="First Name"
			  value={user?.first_name}
			/>

			<Row
			  label="Last Name"
			  value={user?.last_name}
			/>

			<Row
			  label="User ID"
			  value={user?.user_id}
			/>

			<Row
			  label="Date of Birth"
			  value={formatDate(user?.dob)}
			/>

			<Row
			  label="Gender"
			  value={user?.gender}
			/>

			<Row
			  label="Mobile"
			  value={user?.mobile}
			/>

			<Row
			  label="Email"
			  value={user?.email}
			/>

			<Row
			  label="Address"
			  value={user?.address}
			  multiline
			/>

		  </View>

		  {/* Edit Profile Button */}
		  <View style={styles.actions}>

			<Pressable
			  style={styles.primaryBtn}
			  onPress={() => {
				if (user) {
				  navigation.navigate('ProfileEdit', {
					user,
				  });
				}
			  }}
			>
			  <Text style={styles.btnText}>
				Edit Profile
			  </Text>
			</Pressable>

		  </View>

		  {/* Loading */}
		  {loading && (
			<View style={styles.loading}>
			  <ActivityIndicator
				size="small"
				color="#123B6D"
			  />

			  <Text style={styles.loadingText}>
				Loading…
			  </Text>
			</View>
		  )}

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
function Row({
  label,
  value,
  multiline,
}: {
  label: string;
  value?: string;
  multiline?: boolean;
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

      <Text style={styles.value}>
        {value || '—'}
      </Text>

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
  header: {
  backgroundColor: '#FFFFFF',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingHorizontal: 10,
  paddingVertical: 10,
  minHeight: 60,
  width: '100%',
  borderBottomWidth: 1,
  borderBottomColor: '#DCE3EC',
},

headerLeft: {
  flex: 1,
  minWidth: 0,
  alignItems: 'stretch',
  justifyContent: 'center',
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
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'flex-end',
},

brand: {
  fontSize: 15,
  fontWeight: '700',
  color: '#102D50',
  includeFontPadding: true,
  textAlign: 'left',
  width: '100%',
  paddingRight: 6,
},

headerTitle: {
  fontSize: 13,
  fontWeight: '700',
  color: '#102D50',
  includeFontPadding: true,
  textAlign: 'center',
  width: '100%',
  paddingHorizontal: 6,
},

tagline: {
  flex: 1,
  minWidth: 0,
  fontSize: 9,
  color: '#64748B',
  textAlign: 'right',
  includeFontPadding: true,
  paddingRight: 3,
},

logoutButton: {
  minWidth: 44,
  minHeight: 44,
  flexShrink: 0,
  alignItems: 'center',
  justifyContent: 'center',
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

  // Profile Photo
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
  },

  // Profile Name
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    includeFontPadding: true,
    textAlign: 'center',
    width: '100%',
    paddingHorizontal: 4,
  },

  // User Role
  subtext: {
    fontSize: 14,
    color: '#CBD5E1',
    includeFontPadding: true,
    textAlign: 'center',
    width: '100%',
  },

  // Profile Details Card
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE3EC',
    padding: 14,
    gap: 10,
  },

  // Details Row
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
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
  },

  // Details Value
  value: {
    flex: 1.2,
    minWidth: 0,
    fontSize: 13,
    textAlign: 'right',
    color: '#475569',
    includeFontPadding: true,
  },

  // Edit Profile Container
  actions: {
    width: '100%',
    marginTop: 6,
    alignItems: 'center',
  },

  // Edit Profile Button
  primaryBtn: {
  backgroundColor: '#123B6D',
  paddingVertical: 14,
  paddingHorizontal: 16,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: '#41658D',
  minHeight: 48,
  width: '65%',
  maxWidth: '100%',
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
  paddingHorizontal: 6,
},

  // Loading Container
  loading: {
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    maxWidth: '100%',
  },

  loadingText: {
    marginTop: 6,
    color: '#475569',
    includeFontPadding: true,
    textAlign: 'center',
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