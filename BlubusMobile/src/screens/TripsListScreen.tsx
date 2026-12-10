// /screens/TripsListScreen.tsx
import React, { useEffect, useState, useMemo, useRef, useCallback} from 'react';
import { View, Text, ActivityIndicator, FlatList, TouchableOpacity, Platform } from 'react-native';
import axios from 'axios';
import api from '../api/client';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../navigation/HomeStack';

import { API_BASE_URL } from '@env';

type Props = NativeStackScreenProps<HomeStackParamList, 'TripsList'>;
//const API_BASE_URL = 'https://www.blubus.shop';

export default function TripsListScreen({ route, navigation }: Props) {
  const { source, destination, travelDate } = route.params;

  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);   // 👈 pull-to-refresh flag
  const [err, setErr] = useState('');
  const firstLoadRef = useRef(true);

  // Unified loader (used by first load and pull-to-refresh)
  const loadTrips = useCallback(
    async ({ isRefresh = false }: { isRefresh?: boolean } = {}) => {
      try {
        setErr('');
        if (isRefresh) {
          setRefreshing(true);
        } else if (firstLoadRef.current) {
          setLoading(true);
        }

        const payload = { source, destination, travelDate };
        const { data } = await api.post(`/api/fetchTrips/search`, payload);
        setTrips(Array.isArray(data) ? data : []);
      } catch (e: any) {
        console.error('trips fetch failed', e?.message || e);
        setErr('Failed to load trips.');
        setTrips([]);
      } finally {
        if (isRefresh) setRefreshing(false);
        if (firstLoadRef.current) {
          firstLoadRef.current = false;
          setLoading(false);
        }
      }
    },
    [source, destination, travelDate]
  );

  // First load
  useEffect(() => {
    firstLoadRef.current = true;
    loadTrips();
  }, [loadTrips]);

  // Pull-to-refresh handler
  const onRefresh = useCallback(() => {
    loadTrips({ isRefresh: true });
  }, [loadTrips]);

  const Header = useMemo(
  () => (
    <View
      style={{
        padding: 12,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        margin: 16,
        marginBottom: 8,
      }}
    >
      <Text
        style={{
          fontWeight: '700',
          fontSize: 16,
          marginBottom: 6,
          color: '#102D50',
          width: '100%',
          includeFontPadding: true,
          paddingRight: 6,
        }}
      >
        Your Search
      </Text>

      <Text
        style={{
          color: '#102D50',
          fontSize: 14,
          width: '100%',
          includeFontPadding: true,
          paddingRight: 6,
        }}
      >
        {source} → {destination}
      </Text>

      <Text
        style={{
          color: '#475569',
          fontSize: 14,
          width: '100%',
          includeFontPadding: true,
          paddingRight: 6,
        }}
      >
        Date: {travelDate}
      </Text>
    </View>
  ),
  [source, destination, travelDate]
);


  const parseAsISTWallClock = (value: any): Date | null => {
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

  const formatHM = (d: Date | null) => {
    if (!d) return '';
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(d);
  };

  const diffHM = (start: Date | null, end: Date | null) => {
    if (!start || !end) return '';

    let diff = Math.abs(end.getTime() - start.getTime());
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff / (1000 * 60)) % 60);

    return `${hours}h ${minutes}m`;
  };



  const renderTrip = ({ item }: { item: any }) => {
    const dDate = parseAsISTWallClock(item.departure_time);
    const aDate = parseAsISTWallClock(item.arrival_time);
    const duration = diffHM(dDate, aDate);

    // Try common field names for seats
    const seatsAvail =
      item.available_seats ?? item.seats_available ?? item.seatsLeft ?? item.seats ?? '-';

    return (
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('TripDetails', {
            trip: item,
            search: { source, destination, travelDate },
          })
        }
        style={{
          backgroundColor: '#fff',
          borderRadius: 12,
          padding: 12,
          marginHorizontal: 16,
          marginVertical: 6,
		  alignSelf: 'stretch',
        }}
        activeOpacity={0.85}
      >
        {/* Row 1: Service Number and Price */}
		<View
		  style={{
			flexDirection: 'row',
			alignItems: 'flex-start',
			justifyContent: 'space-between',
		  }}
		>
		  {/* Service Number */}
		  <View
			style={{
			  flex: 3,
			  minWidth: 0,
			  paddingRight: 8,
			}}
		  >
			<Text
			  style={{
				fontWeight: '700',
				fontSize: 14,
				color: '#102D50',
				fontFamily: Platform.OS === 'android'
				  ? 'sans-serif'
				  : undefined,
				width: '100%',
				includeFontPadding: true,
				paddingRight: 4,
			  }}
			>
			  {item.service_no} • {item.service_type}
			</Text>
		  </View>

		  {/* Ticket Price */}
		  <View
			style={{
			  flex: 2,
			  minWidth: 0,
			}}
		  >
			<Text
			  style={{
				fontWeight: '800',
				fontSize: 16,
				color: '#123B6D',
				fontFamily: Platform.OS === 'android'
				  ? 'sans-serif'
				  : undefined,
				width: '100%',
				textAlign: 'right',
				includeFontPadding: true,
				paddingRight: 6,
			  }}
			>
			  ₹ {String(item.price ?? '')}
			</Text>
		  </View>
		</View>

        {/* Row 2: Departure - Arrival */}
		<View style={{ marginTop: 4 }}>
		  <Text
			style={{
			  color: '#475569',
			  fontSize: 14,
			  width: '100%',
			  includeFontPadding: true,
			  paddingRight: 6,
			}}
		  >
			{formatHM(dDate)} - {formatHM(aDate)}
		  </Text>
		</View>

		{/* Row 3: Duration and Seats */}
		<View style={{ marginTop: 2 }}>
		  <Text
			style={{
			  color: '#475569',
			  fontSize: 14,
			  width: '100%',
			  includeFontPadding: true,
			  paddingRight: 6,
			}}
		  >
			{duration}     •     Seats: {seatsAvail}
		  </Text>
		</View>

		{/* Row 4: Vehicle & AC */}
		<View style={{ marginTop: 2 }}>
		  <Text
			style={{
			  color: '#475569',
			  fontSize: 14,
			  width: '100%',
			  includeFontPadding: true,
			  paddingRight: 6,
			}}
		  >
			{item.vehicle_make}   •     A/C:{' '}
			{item.ac_coach &&
			item.ac_coach.toString().toUpperCase() === 'Y'
			  ? 'Yes'
			  : 'No'}
		  </Text>
		</View>
      </TouchableOpacity>
    );
  };

  return (
	  <View
		style={{
		  flex: 1,
		  backgroundColor: '#0D2545',
		}}
	  >
		{/* BluBus Header */}
		<View
		  style={{
			backgroundColor: '#FFFFFF',
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			paddingHorizontal: 16,
			paddingVertical: 16,
		  }}
		>
		  <Text
			style={{
			  fontSize: 24,
			  fontWeight: '700',
			  fontFamily: Platform.OS === 'android'
				? 'sans-serif'
				: undefined,
			  color: '#102D50',
			  includeFontPadding: true,
			  flex: 1,
			  paddingRight: 10,
			  textAlign: 'left',
			}}
		  >
			BluBus
		  </Text>

		  <Text
			style={{
			  fontSize: 11,
			  color: '#64748B',
			  flex: 1,
			  textAlign: 'right',
			  includeFontPadding: true,
			  paddingRight: 4,
			}}
		  >
			Your journey, our priority
		  </Text>
		</View>

		{/* Main Content */}
		{loading ? (
		  <View
			style={{
			  flex: 1,
			  alignItems: 'center',
			  justifyContent: 'center',
			}}
		  >
			<ActivityIndicator color="#FFFFFF" />
		  </View>
		) : (
		  <FlatList
			style={{
			  flex: 1,
			  backgroundColor: '#0D2545',
			}}
			data={trips}
			keyExtractor={(it) =>
			  String(it.trip_id ?? Math.random())
			}
			renderItem={renderTrip}
			ListHeaderComponent={Header}
			ListEmptyComponent={
			  <Text
				style={{
				  textAlign: 'center',
				  color: '#CBD5E1',
				  marginTop: 16,
				  paddingHorizontal: 16,
				  includeFontPadding: true,
				}}
			  >
				No trips found. Pull down to refresh.
			  </Text>
			}
			contentContainerStyle={{
			  flexGrow: 1,
			  paddingBottom: 12,
			}}
			refreshing={refreshing}
			onRefresh={onRefresh}
		  />
		)}

		{/* Error Message */}
		{!!err && (
		  <Text
			style={{
			  color: '#FCA5A5',
			  textAlign: 'center',
			  marginVertical: 8,
			  paddingHorizontal: 16,
			  includeFontPadding: true,
			}}
		  >
			{err}
		  </Text>
		)}

		{/* Footer */}
		<View
		  style={{
			backgroundColor: '#0D2545',
			paddingVertical: 12,
			paddingHorizontal: 16,
			alignItems: 'center',
			width: '100%',
		  }}
		>
		  <Text
			style={{
			  fontSize: 12,
			  color: '#CBD5E1',
			  textAlign: 'center',
			  includeFontPadding: true,
			  width: '100%',
			  paddingHorizontal: 8,
			}}
		  >
			© BluBus · Travel made simple
		  </Text>
		</View>
	  </View>
	);
}
