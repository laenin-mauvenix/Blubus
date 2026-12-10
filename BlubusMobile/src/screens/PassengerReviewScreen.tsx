import React, { useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import axios from 'axios';
import api from '../api/client';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../navigation/HomeStack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '@env';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<HomeStackParamList, 'PassengerReview'>;

export default function PassengerReviewScreen({ route, navigation }: Props) {
  const { user: ctxUser } = useAuth();
  const { trip, contact, passengers, selectedSeats, user: routeUser, boardingPoint, droppingPoint } = route.params || {};
  const totalFare = useMemo(() => Number(trip?.price || 0) * (passengers?.length || 0), [trip, passengers]);

  if (!trip || !contact || !passengers) {
    navigation.replace('BookTicket');
    return null;
  }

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

  const confirmBooking = async () => {
    try {
      // Resolve user: context → route → storage (new key → legacy key)
      let user: any = ctxUser ?? routeUser ?? null;
      if (!user) {
        const rawNew = await AsyncStorage.getItem('@blubus:user').catch(() => null);
        const rawOld = !rawNew ? await AsyncStorage.getItem('user').catch(() => null) : null;
        const parsed = rawNew ? JSON.parse(rawNew) : rawOld ? JSON.parse(rawOld) : null;
        user = parsed?.user ? parsed.user : parsed;
      }

      // ✅ NEW: add boarding/dropping into contact payload keys expected by backend
      const contactWithStops = { ...contact, boarding_point: boardingPoint, dropping_point: droppingPoint };

      // Contact comes from PassengerDetails (editable): trust that override
      const payload = { trip, contact: contactWithStops, passengers, user, selectedSeats };

      const { data } = await api.post(`/api/bookings/confirm`, payload);
      // Expect { message, booking: {...} }
      navigation.replace('TicketConfirm', { booking: data.booking });
    } catch (err: any) {
      console.error(err);
      Alert.alert('Error', err?.response?.data?.message || 'Failed to confirm booking.');
    }
  };

  return (
    <ScrollView style={{ flex:1, backgroundColor:'#f1f5f9' }} contentContainerStyle={{ padding:16, gap:12 }}>
      <View style={{ backgroundColor:'#fff', borderRadius:12, padding:12 }}>
        <Text style={{ fontWeight:'700', fontSize:16, marginBottom:6 }}>Trip Summary</Text>
        <Text>Source: {trip.source_locn}</Text>
        <Text>Destination: {trip.dest_locn}</Text>
        <Text>Departure: {fmtDate(trip.departure_time)} • {fmtTime(trip.departure_time)}</Text>
        <Text>Arrival: {fmtDate(trip.arrival_time)} • {fmtTime(trip.arrival_time)}</Text>
        <Text>Service No: {trip.service_no}</Text>
        <Text>Registration: {trip.reg_number}</Text>
        <Text>Service Type: {trip.service_type}</Text>
        <Text>AC Coach: {trip.ac_coach}</Text>
        <Text>Vehicle: {trip.vehicle_make} - {trip.vehicle_model}</Text>
        <Text>Price per Seat: {trip.price}</Text>
      </View>

      <View style={{ backgroundColor:'#fff', borderRadius:12, padding:12 }}>
        <Text style={{ fontWeight:'700', fontSize:16, marginBottom:6 }}>Boarding / Dropping</Text>
        {/* ✅ NEW: non-editable Boarding/Dropping */}
        <Text>Boarding Point: {boardingPoint}</Text>
        <Text>Dropping Point: {droppingPoint}</Text>
      </View>

      <View style={{ backgroundColor:'#fff', borderRadius:12, padding:12 }}>
        <Text style={{ fontWeight:'700', fontSize:16, marginBottom:6 }}>Contact Details</Text>
        <Text>Mobile: {contact.mobile}</Text>
        <Text>Email: {contact.email}</Text>
      </View>

      <View style={{ backgroundColor:'#fff', borderRadius:12, padding:12 }}>
        <Text style={{ fontWeight:'700', fontSize:16, marginBottom:6 }}>Passengers</Text>
        {passengers.map((p: any, idx: number)=>(
          <View key={`${p.seatNo}-${idx}`} style={{ borderTopWidth: idx?1:0, borderColor:'#e5e7eb', paddingTop: idx?10:0, marginTop: idx?10:0 }}>
            <Text>Seat No: {p.seatNo}</Text>
            <Text>Full Name: {p.fullName}</Text>
            <Text>Age: {p.age}</Text>
            <Text>Gender: {p.gender}</Text>
          </View>
        ))}
        <View style={{ alignItems:'flex-end', marginTop:12 }}>
          <Text style={{ fontWeight:'700', fontSize:16, fontFamily:'Roboto-Bold', lineHeight:20, paddingRight:2 }}>
            Total: {passengers.length} × {trip.price} = {totalFare}
          </Text>
        </View>
      </View>

      <TouchableOpacity onPress={confirmBooking} style={{ backgroundColor:'#0b73ff', padding:14, borderRadius:12, alignItems:'center' }}>
        <Text style={{ color:'#fff', fontWeight:'700', fontSize:16, fontFamily:'Roboto-Bold', lineHeight:20, paddingRight:2 }}>
          Confirm Booking
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
