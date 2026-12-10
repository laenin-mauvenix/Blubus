import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, Platform, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../navigation/HomeStack';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<HomeStackParamList, 'PassengerDetails'>;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const mobileRegex = /^[6-9]\d{9}$/;

type User = {
  first_name?: string; last_name?: string; user_id?: string; dob?: string; gender?: string;
  address?: string; mobile?: string; email?: string; user_role?: string; photo_url?: string;
};

export default function PassengerDetailsScreen({ route, navigation }: Props) {
  const { user: ctxUser } = useAuth();
  const { trip, selectedSeats, user: routeUser } = route.params || {};

  const [user, setUser] = useState<User | null>(routeUser ?? ctxUser ?? null);

  const [contact, setContact] = useState<{ email: string; mobile: string }>({ email: '', mobile: '' });
  const [passengers, setPassengers] = useState<Array<{ seatNo: string; fullName: string; age: string; gender: string }>>([]);

  // ✅ NEW: Boarding/Dropping selections (stored as point only)
  const [boardingPoint, setBoardingPoint] = useState<string>('');
  const [droppingPoint, setDroppingPoint] = useState<string>('');

  // Bootstrap user + contact (ctx → route → storage[@blubus:user → user])
  useEffect(() => {
    (async () => {
      if (ctxUser || routeUser) {
        const u = (routeUser as User) ?? (ctxUser as User);
        setUser(u);
        setContact({ email: u?.email || '', mobile: u?.mobile || '' });
        return;
      }
      // Fallbacks for legacy code paths
      const rawNew = await AsyncStorage.getItem('@blubus:user').catch(() => null);
      const rawOld = !rawNew ? await AsyncStorage.getItem('user').catch(() => null) : null;
      const parsed = rawNew ? JSON.parse(rawNew) : rawOld ? JSON.parse(rawOld) : null;
      const actual = parsed?.user ? parsed.user : parsed;
      setUser(actual ?? null);
      setContact({ email: actual?.email || '', mobile: actual?.mobile || '' });
    })();
  }, [ctxUser, routeUser]);

  // Validate trip + seats; initialize passenger rows
  useEffect(() => {
    if (!trip || !selectedSeats?.length) {
      navigation.replace('BookTicket');
      return;
    }
    setPassengers(selectedSeats.map((s: any) => ({ seatNo: String(s), fullName: '', age: '', gender: '' })));
  }, [trip, selectedSeats, navigation]);

  // ✅ NEW: default select first boarding/dropping (if available) without changing existing flow
  useEffect(() => {
    const bp = Array.isArray(trip?.boarding_points) ? [...trip.boarding_points] : [];
    const dp = Array.isArray(trip?.dropping_points) ? [...trip.dropping_points] : [];

    bp.sort((a: any, b: any) => Number(a?.seq) - Number(b?.seq));
    dp.sort((a: any, b: any) => Number(a?.seq) - Number(b?.seq));

    if (!boardingPoint && bp.length > 0 && bp[0]?.point) setBoardingPoint(String(bp[0].point));
    if (!droppingPoint && dp.length > 0 && dp[0]?.point) setDroppingPoint(String(dp[0].point));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trip]);

  const updatePassenger = (idx: number, field: 'fullName'|'age'|'gender', value: string) => {
    setPassengers(prev => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  const submit = () => {
    // ✅ NEW: Boarding/Dropping validation
    if (!boardingPoint || !droppingPoint) return Alert.alert('Info', 'Please select boarding point and dropping point.');

    // Contact validation (still editable)
    if (!contact.mobile || !contact.email) return Alert.alert('Info', 'Please enter mobile and email.');
    if (!mobileRegex.test(contact.mobile)) return Alert.alert('Mobile', 'Please enter a valid 10-digit mobile number');
    if (!emailRegex.test(contact.email)) return Alert.alert('Email', 'Please enter a valid email address');

    for (const p of passengers) {
      if (!p.fullName || !p.age || !p.gender) return Alert.alert('Passengers', 'Please fill all passenger details.');
    }

    // Pass user forward so Review screen can include it to backend
    navigation.navigate('PassengerReview', { trip, contact, passengers, selectedSeats, user, boardingPoint, droppingPoint });
  };

  const parseAsISTWallClock = (value: string | null) => {
    if (!value) return null;

    let s = String(value);

    // If ISO UTC string, remove Z (treat as IST wall-clock)
    if (s.endsWith('Z')) {
      s = s.replace('Z', '');
    }

    // Normalize "YYYY-MM-DD HH:mm:ss" → ISO-like
    s = s.replace(' ', 'T');

    // Force IST offset if missing
    if (!/[+-]\d{2}:\d{2}$/.test(s)) {
      s += '+05:30';
    }

    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  };

  const fmtDate = (ts: string) => {
    const d = parseAsISTWallClock(ts);
    if (!d) return '';
    // YYYY-MM-DD
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
    }).format(d);
  };

  const fmtTime = (ts: string) => {
    const d = parseAsISTWallClock(ts);
    if (!d) return '';
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(d);
  };


  if (!trip) return null;

  // ✅ NEW: sorted lists for dropdowns (display only point)
  const boardingPoints = (Array.isArray(trip?.boarding_points) ? [...trip.boarding_points] : [])
    .sort((a: any, b: any) => Number(a?.seq) - Number(b?.seq));
  const droppingPoints = (Array.isArray(trip?.dropping_points) ? [...trip.dropping_points] : [])
    .sort((a: any, b: any) => Number(a?.seq) - Number(b?.seq));

 return (
  <View style={styles.container}>

    {/* BluBus Header */}
    {/* BluBus Header */}
	<View style={styles.header}>
      <Text style={styles.brand}>
        BluBus
      </Text>

      <Text style={styles.tagline}>
        Your journey, our priority
      </Text>
    </View>


    {/* Main Content */}
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >

      {/* Trip Details */}
      <View style={styles.card}>
	    <Text style={styles.sectionTitle}>
          Trip Details
        </Text>

        <Text style={styles.detailText}>
          Source: {trip.source_locn}
        </Text>

        <Text style={styles.detailText}>
          Destination: {trip.dest_locn}
        </Text>

        <Text style={styles.detailText}>
          Departure: {fmtDate(trip.departure_time)} • {fmtTime(trip.departure_time)}
        </Text>

        <Text style={styles.detailText}>
          Arrival: {fmtDate(trip.arrival_time)} • {fmtTime(trip.arrival_time)}
        </Text>

        <Text style={styles.detailText}>
          Service No: {trip.service_no}
        </Text>

        <Text style={styles.detailText}>
          Registration: {trip.reg_number}
        </Text>

        <Text style={styles.detailText}>
          Service Type: {trip.service_type} • AC: {trip.ac_coach}
        </Text>

        <Text style={styles.detailText}>
          Vehicle: {trip.vehicle_make} - {trip.vehicle_model}
        </Text>

        <Text style={styles.detailText}>
          Price per Seat: {trip.price}
        </Text>

      </View>

      {/* Boarding and Dropping */}
      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          Boarding / Dropping
        </Text>

        <Text style={styles.label}>
          Boarding Point
        </Text>

        <View style={[styles.pickerContainer, { marginBottom: 10 }]}>
          <Picker
            selectedValue={boardingPoint || ''}
            onValueChange={(v) =>
              setBoardingPoint(String(v || ''))
            }
            style={styles.picker}
            dropdownIconColor="#64748B"
          >
            <Picker.Item
              label="Select Boarding Point"
              value=""
            />

            {boardingPoints.map((bp: any, idx: number) => (
              <Picker.Item
                key={`${bp.point}-${idx}`}
                label={String(bp.point)}
                value={String(bp.point)}
              />
            ))}
          </Picker>
        </View>

        <Text style={styles.label}>
          Dropping Point
        </Text>

        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={droppingPoint || ''}
            onValueChange={(v) =>
              setDroppingPoint(String(v || ''))
            }
            style={styles.picker}
            dropdownIconColor="#64748B"
          >
            <Picker.Item
              label="Select Dropping Point"
              value=""
            />

            {droppingPoints.map((dp: any, idx: number) => (
              <Picker.Item
                key={`${dp.point}-${idx}`}
                label={String(dp.point)}
                value={String(dp.point)}
              />
            ))}
          </Picker>
        </View>

      </View>

      {/* Contact Details */}
      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          Contact
        </Text>

        <Text style={styles.label}>
          Mobile
        </Text>

        <TextInput
          value={contact.mobile}
          onChangeText={(v) =>
            setContact(prev => ({
              ...prev,
              mobile: v,
            }))
          }
          keyboardType="number-pad"
          placeholder="Enter mobile"
          placeholderTextColor="#64748B"
          style={[styles.input, { marginBottom: 10 }]}
        />

        <Text style={styles.label}>
          Email
        </Text>

        <TextInput
          value={contact.email}
          onChangeText={(v) =>
            setContact(prev => ({
              ...prev,
              email: v,
            }))
          }
          keyboardType="email-address"
          placeholder="Enter email"
          placeholderTextColor="#64748B"
          autoCapitalize="none"
          style={styles.input}
        />

      </View>

      {/* Passenger Details */}
      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          Passengers
        </Text>

        {passengers.map((p, idx) => (
          <View
            key={p.seatNo}
            style={{
              borderTopWidth: idx ? 1 : 0,
              borderColor: '#DCE3EC',
              paddingTop: idx ? 12 : 0,
              marginTop: idx ? 12 : 0,
              width: '100%',
            }}
          >

            <Text style={styles.seatLabel}>
              Seat {p.seatNo}
            </Text>

            <TextInput
              value={p.fullName}
              onChangeText={(v) =>
                updatePassenger(idx, 'fullName', v)
              }
              placeholder="Full Name"
              placeholderTextColor="#64748B"
              style={[styles.input, { marginBottom: 8 }]}
            />

            <TextInput
              value={p.age}
              onChangeText={(v) =>
                updatePassenger(idx, 'age', v)
              }
              placeholder="Age"
              placeholderTextColor="#64748B"
              keyboardType="number-pad"
              style={[styles.input, { marginBottom: 8 }]}
            />

            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={p.gender || ''}
                onValueChange={(v) =>
                  updatePassenger(idx, 'gender', v)
                }
                style={styles.picker}
                dropdownIconColor="#64748B"
              >
                <Picker.Item label="Select Gender" value="" />
                <Picker.Item label="Male" value="Male" />
                <Picker.Item label="Female" value="Female" />
                <Picker.Item label="Other" value="Other" />
              </Picker>
            </View>

          </View>
        ))}

      </View>

      {/* Next Button */}
      <TouchableOpacity
        onPress={submit}
        style={styles.nextButton}
      >
        <Text style={styles.buttonText}>
          Next
        </Text>
      </TouchableOpacity>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          © BluBus · Travel made simple
        </Text>
      </View>

    </ScrollView>

  </View>
);
}


const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#0D2545',
  },

  header: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    width: '100%',
  },

	  headerLeft: {
	  flex: 1,
	  minWidth: 0,
	  paddingRight: 4,
	},

	headerCenter: {
	  flex: 1,
	  minWidth: 0,
	  paddingHorizontal: 2,
	},

	headerRight: {
	  flex: 1,
	  minWidth: 0,
	  paddingLeft: 4,
	},

	brand: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily:
      Platform.OS === 'android'
        ? 'sans-serif'
        : undefined,
    color: '#102D50',
    includeFontPadding: true,
    flex: 1,
    minWidth: 0,
    paddingRight: 10,
    textAlign: 'left',
  },

	headerTitle: {
	  fontSize: 14,
	  fontWeight: '700',
	  fontFamily: Platform.OS === 'android'
		? 'sans-serif'
		: undefined,
	  color: '#102D50',
	  includeFontPadding: true,
	  width: '100%',
	  textAlign: 'center',
	},

	tagline: {
    fontSize: 11,
    color: '#64748B',
    flex: 1,
    minWidth: 0,
    textAlign: 'right',
    includeFontPadding: true,
    paddingRight: 4,
  },

  scrollView: {
    flex: 1,
    backgroundColor: '#0D2545',
  },

  scrollContent: {
    flexGrow: 1,
    padding: 16,
    gap: 12,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    width: '100%',
  },

  tripTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#102D50',
    textAlign: 'center',
    width: '100%',
    includeFontPadding: true,
    paddingHorizontal: 6,
    marginBottom: 8,
  },

  divider: {
    height: 1,
    backgroundColor: '#DCE3EC',
    marginBottom: 10,
    width: '100%',
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#102D50',
    marginBottom: 8,
    width: '100%',
    includeFontPadding: true,
    paddingRight: 6,
  },

  detailText: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 3,
    width: '100%',
    includeFontPadding: true,
    paddingRight: 6,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#102D50',
    marginBottom: 6,
    width: '100%',
    includeFontPadding: true,
    paddingRight: 4,
  },

  input: {
    backgroundColor: '#F3F6FA',
    borderWidth: 1,
    borderColor: '#DCE3EC',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#102D50',
    fontSize: 14,
    width: '100%',
    minHeight: 48,
    includeFontPadding: true,
  },

  pickerContainer: {
    backgroundColor: '#F3F6FA',
    borderWidth: 1,
    borderColor: '#DCE3EC',
    borderRadius: 8,
    padding: 1,
    width: '100%',
    minHeight: 52,
    justifyContent: 'center',
  },

  picker: {
    width: '100%',
    color: '#102D50',
  },

  seatLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#102D50',
    marginBottom: 8,
    width: '100%',
    includeFontPadding: true,
    paddingRight: 6,
  },

  nextButton: {
    backgroundColor: '#123B6D',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    minHeight: 48,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
    fontFamily:
      Platform.OS === 'android'
        ? 'sans-serif'
        : undefined,
    includeFontPadding: true,
    width: '100%',
    textAlign: 'center',
    paddingHorizontal: 8,
  },

  footer: {
    marginTop: 'auto',
    paddingVertical: 12,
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
    paddingHorizontal: 8,
  },

});