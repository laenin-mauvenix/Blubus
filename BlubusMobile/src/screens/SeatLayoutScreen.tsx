// /screens/SeatLayoutScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Pressable, TouchableOpacity, Alert, SafeAreaView } from 'react-native';
import axios from 'axios';
import api from '../api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../navigation/HomeStack';
import { API_BASE_URL } from '@env';

type Props = NativeStackScreenProps<HomeStackParamList, 'SeatLayout'>;
//const API_BASE_URL = 'https://www.blubus.shop';

export default function SeatLayoutScreen({ route, navigation }: Props) {
  const trip = route.params?.trip;
  const [loading, setLoading] = useState(true);
  const [seatStatusMap, setSeatStatusMap] = useState<Record<string, 'Booked' | 'Available' | undefined>>({});
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/api/fetchTrips/seats/${trip.trip_id}`);
        const map: Record<string, 'Booked' | 'Available'> = {};
        (res.data || []).forEach((row: any) => {
          const no = String(row.seat_no).trim();
          const status = String(row.seat_status || '').toLowerCase();
          const isBooked = ['booked', 'y', '1', 'true'].includes(status);
          map[no] = isBooked ? 'Booked' : 'Available';
        });
        setSeatStatusMap(map);
      } catch (err) {
        console.error('seat layout fetch failed', err);
        setSeatStatusMap({});
      } finally {
        setLoading(false);
      }
    })();
  }, [trip]);

  const toggleSeat = (seatNo: string) => {
    if (seatStatusMap[seatNo] === 'Booked') return;
    setSelected(prev => (prev.includes(seatNo) ? prev.filter(s => s !== seatNo) : [...prev, seatNo]));
  };

  const proceed = async () => {
    if (selected.length === 0) {
      Alert.alert('Seats', 'Please select at least one seat.');
      return;
    }
    const raw = await AsyncStorage.getItem('user');
    const user = raw ? JSON.parse(raw) : undefined;
    navigation.navigate('PassengerDetails', { trip, selectedSeats: selected, user });
  };

  // ---- ONLY sizing adjustments to fit screen (no scroll) ----
  const SEAT = 40;     // was 48
  const GAP = 2;       // was 4
  const LEFT_MARGIN = 52; // was 60
  const AISLE = 20;    // was 28

  const SeatBtn = ({ n }: { n: number }) => {
    if (!n) return <View style={{ width: SEAT, height: SEAT, margin: GAP }} />;

    const key = String(n);
    const status = seatStatusMap[key];
    const selectedNow = selected.includes(key);

    const bg = status === 'Booked' ? '#e5e7eb' : (selectedNow ? '#0b73ff' : '#fff');
    const color = status === 'Booked' ? '#9ca3af' : (selectedNow ? '#fff' : '#111');
    const border = status === 'Booked' ? '#d1d5db' : '#cbd5e1';

    return (
      <Pressable
        key={key}
        onPress={() => toggleSeat(key)}
        disabled={status === 'Booked'}
        style={{
          width: SEAT,
          height: SEAT,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: border,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: bg,
          margin: GAP,
        }}
      >
        {/* NBSP at end + tiny right padding to prevent clipping of 2-digit labels */}
        <Text style={{ color, fontWeight: '700', paddingRight: 2 }}>
          {`${key}\u00A0`}
        </Text>
      </Pressable>
    );
  };

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  // Seat matrix for 2 + aisle + 2 layout, 10 rows
  const seatMatrix: number[][] = [
    [4, 3, 2, 1],
    [5, 6, 7, 8],
    [12, 11, 10, 9],
    [13, 14, 15, 16],
    [20, 19, 18, 17],
    [21, 22, 23, 24],
    [28, 27, 26, 25],
    [29, 30, 31, 32],
    [36, 35, 34, 33],
    [37, 38, 39, 40],
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f1f5f9' }}>
      {/* Use space-between so the bottom button never goes missing */}
      <View style={{ flex: 1, padding: 12, justifyContent: 'space-between' }}>
        {/* Top content */}
        <View>
          <View style={{ alignSelf: 'center' }}>
            {/* Driver aligned exactly above seat #1 position (rightmost seat in row 1) */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
              <View style={{ width: LEFT_MARGIN }} />
              {/* placeholders for left pair */}
              <View style={{ width: SEAT, height: SEAT, margin: GAP }} />
              <View style={{ width: SEAT, height: SEAT, margin: GAP }} />
              {/* aisle */}
              <View style={{ width: AISLE }} />
              {/* placeholder for seat #2 spot */}
              <View style={{ width: SEAT, height: SEAT, margin: GAP }} />
              {/* Driver box sits exactly where seat #1 column is */}
              <View
                style={{
                  width: SEAT + 12,
                  height: SEAT,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#e5e7eb',
                  borderRadius: 8,
                  margin: GAP,
                }}
              >
                <Text
                  style={{
                    fontWeight: '700',
                    fontSize: 14,
                    fontFamily: 'Roboto-Bold',
                    lineHeight: 18,
                    paddingRight: 2,
                  }}
                >
                  Driver
                </Text>
              </View>
            </View>

            {/* Seat rows: left pair | aisle | right pair */}
            {seatMatrix.map((row, idx) => (
              <View key={`row-${idx}`} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 1 }}>
                <View style={{ width: LEFT_MARGIN }} />{/* left margin */}
                {/* Left pair */}
                <SeatBtn n={row[0]} />
                <SeatBtn n={row[1]} />
                {/* Aisle gap */}
                <View style={{ width: AISLE }} />
                {/* Right pair */}
                <SeatBtn n={row[2]} />
                <SeatBtn n={row[3]} />
              </View>
            ))}
          </View>

          <Text style={{ marginBottom: 4, marginTop: 10 }}>
            <Text style={{ fontWeight: '700' }}>Selected Seats:</Text> {selected.join(', ') || 'None'}
          </Text>
        </View>

        {/* Bottom button (always visible) */}
        <View style={{ alignItems: 'center', paddingBottom: 6 }}>
          <TouchableOpacity
            onPress={proceed}
            style={{ backgroundColor: '#0b73ff', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 16 }}
          >
            <Text
              style={{
                color: '#fff',
                fontWeight: '700',
                fontSize: 16,
                fontFamily: 'Roboto-Bold',
                lineHeight: 20,
                paddingRight: 2,
              }}
            >
              {'Proceed to Book'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
