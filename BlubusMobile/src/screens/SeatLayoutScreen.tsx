// /screens/SeatLayoutScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Pressable, TouchableOpacity, Alert, SafeAreaView, ScrollView, useWindowDimensions, Platform, StyleSheet, } from 'react-native';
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
  const { width, fontScale } = useWindowDimensions();

	const GAP = 3;
	const AISLE = 24;

	const SEAT = Math.min(
	  44,
	  Math.floor((width - 32 - AISLE - GAP * 8) / 4)
	);

	const SEAT_HEIGHT = Math.max(
	  SEAT,
	  24 * fontScale + 12
	);
  const SeatBtn = ({ n }: { n: number }) => {
  if (!n) {
    return (
      <View
        style={{
          width: SEAT,
          minHeight: SEAT_HEIGHT,
          margin: GAP,
        }}
      />
    );
  }

  const key = String(n);
  const status = seatStatusMap[key];
  const selectedNow = selected.includes(key);

  const bg =
    status === 'Booked'
      ? '#94A3B8'
      : selectedNow
      ? '#2563EB'
      : '#FFFFFF';

  const color =
    status === 'Booked'
      ? '#334155'
      : selectedNow
      ? '#FFFFFF'
      : '#102D50';

  const border =
    status === 'Booked'
      ? '#94A3B8'
      : selectedNow
      ? '#2563EB'
      : '#DCE3EC';

  return (
    <Pressable
      key={key}
      onPress={() => toggleSeat(key)}
      disabled={status === 'Booked'}
      style={{
        width: SEAT,
        minHeight: SEAT_HEIGHT,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: border,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: bg,
        margin: GAP,
        paddingVertical: 4,
      }}
    >
      <Text
        style={{
          color,
          fontWeight: '700',
          fontSize: 14,
          fontFamily:
            Platform.OS === 'android'
              ? 'sans-serif'
              : undefined,
          includeFontPadding: true,
          width: '100%',
          textAlign: 'center',
          paddingHorizontal: 3,
        }}
      >
        {key}
      </Text>
    </Pressable>
  );
};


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
  <SafeAreaView style={styles.container}>

    {/* BluBus Header */}
    <View style={styles.header}>
      <Text style={styles.brand}>
        BluBus
      </Text>

      <Text style={styles.tagline}>
        Your journey, our priority
      </Text>
    </View>

    {loading ? (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#FFFFFF" />
      </View>
    ) : (
      <>

        {/* Scrollable Seat Layout */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={true}
        >

          <View style={styles.seatLayout}>

            {/* Driver */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'flex-end',
                marginBottom: 10,
              }}
            >
              <View
                style={[
                  styles.driverBox,
                  {
                    width: SEAT * 2 + GAP * 2,
                    minHeight: SEAT_HEIGHT,
                    marginHorizontal: GAP,
                  },
                ]}
              >
                <Text style={styles.driverText}>
                  Driver
                </Text>
              </View>
            </View>

            {/* Seat Rows */}
            {seatMatrix.map((row, idx) => (
              <View
                key={`row-${idx}`}
                style={styles.seatRow}
              >
                {/* Left Pair */}
                <SeatBtn n={row[0]} />
                <SeatBtn n={row[1]} />

                {/* Middle Aisle */}
                <View style={{ width: AISLE }} />

                {/* Right Pair */}
                <SeatBtn n={row[2]} />
                <SeatBtn n={row[3]} />
              </View>
            ))}

          </View>

          {/* Selected Seats */}
          <Text style={styles.selectedText}>
            <Text style={{ fontWeight: '700' }}>
              Selected Seats:
            </Text>
            {' '}
            {selected.join(', ') || 'None'}
          </Text>

        </ScrollView>

        {/* Proceed to Book Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            onPress={proceed}
            style={styles.proceedButton}
          >
            <Text style={styles.buttonText}>
              Proceed to Book
            </Text>
          </TouchableOpacity>
        </View>

      </>
    )}

    {/* Footer */}
    <View style={styles.footer}>
      <Text style={styles.footerText}>
        © BluBus · Travel made simple
      </Text>
    </View>

  </SafeAreaView>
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

  tagline: {
    fontSize: 11,
    color: '#64748B',
    flex: 1,
    minWidth: 0,
    textAlign: 'right',
    includeFontPadding: true,
    paddingRight: 4,
  },

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollView: {
    flex: 1,
    backgroundColor: '#0D2545',
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  seatLayout: {
    alignSelf: 'center',
    maxWidth: '100%',
  },

  driverBox: {
    backgroundColor: '#DCE3EC',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },

  driverText: {
    color: '#102D50',
    fontWeight: '700',
    fontSize: 14,
    fontFamily:
      Platform.OS === 'android'
        ? 'sans-serif'
        : undefined,
    includeFontPadding: true,
    width: '100%',
    textAlign: 'center',
    paddingHorizontal: 3,
  },

  seatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 1,
  },

  selectedText: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 12,
    marginBottom: 8,
    width: '100%',
    includeFontPadding: true,
    paddingRight: 6,
  },

  buttonContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 6,
    width: '100%',
  },

  proceedButton: {
    backgroundColor: '#123B6D',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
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
    backgroundColor: '#0D2545',
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    width: '100%',
  },

  footerText: {
    color: '#CBD5E1',
    fontSize: 12,
    textAlign: 'center',
    includeFontPadding: true,
    width: '100%',
    paddingHorizontal: 8,
  },

});