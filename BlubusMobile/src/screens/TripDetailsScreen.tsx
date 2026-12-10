// /screens/TripDetailsScreen.tsx
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../navigation/HomeStack';

type Props = NativeStackScreenProps<HomeStackParamList, 'TripDetails'>;

export default function TripDetailsScreen({ route, navigation }: Props) {
  const { trip } = route.params;

  const parseAsISTWallClock = (value: any): Date | null => {
    if (!value) return null;

    let s = String(value);

    // Handle ISO strings ending with Z (UTC)
    if (s.endsWith('Z')) {
      s = s.replace('Z', '');
    }

    // Normalize "YYYY-MM-DD HH:mm:ss" → ISO-like
    s = s.replace(' ', 'T');

    // Force IST if no timezone present
    if (!/[+-]\d{2}:\d{2}$/.test(s)) {
      s += '+05:30';
    }

    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  };

  const formatISTDate = (value: any) => {
    const d = parseAsISTWallClock(value);
    if (!d) return '';
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
    }).format(d); // YYYY-MM-DD
  };

  const formatISTTime = (value: any) => {
    const d = parseAsISTWallClock(value);
    if (!d) return '';
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(d);
  };


  return (
    <ScrollView contentContainerStyle={{ padding:16, backgroundColor:'#f1f5f9' }}>
      <View style={{ backgroundColor:'#fff', borderRadius:12, padding:16 }}>
        <Text style={{ fontWeight:'800', fontSize:16, marginBottom:8 }}>
          {trip.service_no} • {trip.service_type}
        </Text>

        <Text style={{ color:'#475569', marginBottom:8 }}>
          {trip.source_locn} → {trip.dest_locn}
        </Text>

        <Text style={{ marginBottom:4 }}>
          Departure: {formatISTDate(trip.departure_time)} {formatISTTime(trip.departure_time)}
        </Text>
        <Text style={{ marginBottom:4 }}>
          Arrival: {formatISTDate(trip.arrival_time)} {formatISTTime(trip.arrival_time)}
        </Text>

        <Text style={{ marginBottom:4 }}>
          AC: {trip.ac_coach ? 'Yes' : 'No'} • Reg: {trip.reg_number}
        </Text>
        <Text style={{ marginBottom:4 }}>
          Seats: {trip.available_seats}/{trip.total_seats}
        </Text>
        <Text style={{ marginBottom:4 }}>
          Vehicle: {trip.vehicle_make} {trip.vehicle_model}
        </Text>

        <Text style={{ fontWeight:'800', marginTop:8 }}>Price: ₹ {trip.price}</Text>

        <TouchableOpacity
          onPress={() => navigation.navigate('SeatLayout', { trip })}
          style={{ marginTop:16, backgroundColor:'#0b73ff', borderRadius:10, padding:12, alignItems:'center' }}
        >
          <Text style={{ color:'#fff', fontWeight:'700', fontFamily:'Roboto-Bold', letterSpacing:0.2 }}>Select Seats</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
