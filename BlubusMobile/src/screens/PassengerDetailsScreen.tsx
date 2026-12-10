import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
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
    <ScrollView style={{ flex:1, backgroundColor:'#f1f5f9' }} contentContainerStyle={{ padding:16, gap:12 }}>
      <View style={{ backgroundColor:'#fff', borderRadius:12, padding:12 }}>
        <Text style={{ fontWeight:'700', fontSize:16, marginBottom:6 }}>Trip Details</Text>
        <Text>Source: {trip.source_locn}</Text>
        <Text>Destination: {trip.dest_locn}</Text>
        <Text>Departure: {fmtDate(trip.departure_time)} • {fmtTime(trip.departure_time)}</Text>
        <Text>Arrival: {fmtDate(trip.arrival_time)} • {fmtTime(trip.arrival_time)}</Text>
        <Text>Service No: {trip.service_no}</Text>
        <Text>Registration: {trip.reg_number}</Text>
        <Text>Service Type: {trip.service_type} • AC: {trip.ac_coach}</Text>
        <Text>Vehicle: {trip.vehicle_make} - {trip.vehicle_model}</Text>
        <Text>Price per Seat: {trip.price}</Text>
      </View>

      {/* ✅ NEW: Boarding & Dropping dropdowns just above Contact, same Picker style as Gender */}
      <View style={{ backgroundColor:'#fff', borderRadius:12, padding:12 }}>
        <Text style={{ fontWeight:'700', fontSize:16, marginBottom:6 }}>Boarding / Dropping</Text>

        <Text style={{ fontWeight:'600', marginBottom:6 }}>Boarding Point</Text>
        <View style={{ borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 1, marginBottom: 10 }}>
          <Picker selectedValue={boardingPoint || ''} onValueChange={(v) => setBoardingPoint(String(v || ''))}>
            <Picker.Item label="Select Boarding Point" value="" />
            {boardingPoints.map((bp: any, idx: number) => (
              <Picker.Item key={`${bp.point}-${idx}`} label={String(bp.point)} value={String(bp.point)} />
            ))}
          </Picker>
        </View>

        <Text style={{ fontWeight:'600', marginBottom:6 }}>Dropping Point</Text>
        <View style={{ borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 1 }}>
          <Picker selectedValue={droppingPoint || ''} onValueChange={(v) => setDroppingPoint(String(v || ''))}>
            <Picker.Item label="Select Dropping Point" value="" />
            {droppingPoints.map((dp: any, idx: number) => (
              <Picker.Item key={`${dp.point}-${idx}`} label={String(dp.point)} value={String(dp.point)} />
            ))}
          </Picker>
        </View>
      </View>

      <View style={{ backgroundColor:'#fff', borderRadius:12, padding:12 }}>
        <Text style={{ fontWeight:'700', fontSize:16, marginBottom:6 }}>Contact</Text>
        <Text style={{ fontWeight:'600' }}>Mobile</Text>
        <TextInput
          value={contact.mobile}
          onChangeText={(v)=>setContact(prev=>({...prev, mobile:v}))}
          keyboardType="number-pad"
          placeholder="Enter mobile"
          style={{ borderWidth:1, borderColor:'#cbd5e1', borderRadius:8, padding:10, marginBottom:10 }}
        />
        <Text style={{ fontWeight:'600' }}>Email</Text>
        <TextInput
          value={contact.email}
          onChangeText={(v)=>setContact(prev=>({...prev, email:v}))}
          keyboardType="email-address"
          placeholder="Enter email"
          autoCapitalize="none"
          style={{ borderWidth:1, borderColor:'#cbd5e1', borderRadius:8, padding:10 }}
        />
      </View>

      <View style={{ backgroundColor:'#fff', borderRadius:12, padding:12 }}>
        <Text style={{ fontWeight:'700', fontSize:16, marginBottom:6 }}>Passengers</Text>
        {passengers.map((p, idx)=>(
          <View key={p.seatNo} style={{ borderTopWidth: idx?1:0, borderColor:'#e5e7eb', paddingTop: idx?12:0, marginTop: idx?12:0 }}>
            <Text style={{ marginBottom:8, fontWeight:'600' }}>Seat {p.seatNo}</Text>
            <TextInput
              value={p.fullName}
              onChangeText={(v)=>updatePassenger(idx,'fullName',v)}
              placeholder="Full Name"
              style={{ borderWidth:1, borderColor:'#cbd5e1', borderRadius:8, padding:10, marginBottom:8 }}
            />
            <TextInput
              value={p.age}
              onChangeText={(v)=>updatePassenger(idx,'age',v)}
              placeholder="Age"
              keyboardType="number-pad"
              style={{ borderWidth:1, borderColor:'#cbd5e1', borderRadius:8, padding:10, marginBottom:8 }}
            />
            <View style={{ borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 1, marginBottom: 8 }}>
              <Picker selectedValue={p.gender || ''} onValueChange={(v) => updatePassenger(idx, 'gender', v)}>
                <Picker.Item label="Select Gender" value="" />
                <Picker.Item label="Male" value="Male" />
                <Picker.Item label="Female" value="Female" />
                <Picker.Item label="Other" value="Other" />
              </Picker>
            </View>
          </View>
        ))}
      </View>

      <TouchableOpacity onPress={submit} style={{ backgroundColor:'#0b73ff', padding:14, borderRadius:12, alignItems:'center' }}>
        <Text style={{ color:'#fff', fontWeight:'700', fontSize:16, fontFamily:'Roboto-Bold', lineHeight:20, paddingRight:2 }}>
          Next
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
