import React, { useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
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
			paddingVertical: 14,
			width: '100%',
			minHeight: 54,
		  }}
		>

		  <Text
			style={{
			  fontSize: 20,
			  fontWeight: '700',
			  fontFamily:
				Platform.OS === 'android'
				  ? 'sans-serif'
				  : undefined,
			  color: '#102D50',
			  includeFontPadding: true,
			  flexShrink: 0,
			  paddingRight: 8,
			  textAlign: 'left',
			}}
		  >
			BluBus
		  </Text>

		  <Text
			style={{
			  fontSize: 10,
			  color: '#64748B',
			  flex: 1,
			  minWidth: 0,
			  textAlign: 'right',
			  includeFontPadding: true,
			  paddingLeft: 8,
			}}
		  >
			Your journey, our priority
		  </Text>

		</View>

		{/* Main Content */}
		<ScrollView
		  style={{
			flex: 1,
			backgroundColor: '#0D2545',
		  }}
		  contentContainerStyle={{
			flexGrow: 1,
			padding: 16,
			gap: 12,
		  }}
		  showsVerticalScrollIndicator={true}
		>

		  {/* Trip Summary */}
		  <View
			style={{
			  backgroundColor: '#FFFFFF',
			  borderRadius: 12,
			  padding: 12,
			  width: '100%',
			}}
		  >

			<Text
			  style={{
				fontWeight: '700',
				fontSize: 16,
				color: '#102D50',
				marginBottom: 8,
				width: '100%',
				includeFontPadding: true,
			  }}
			>
			  Trip Summary
			</Text>

			<Text
			  style={{
				fontSize: 14,
				color: '#475569',
				marginBottom: 3,
				includeFontPadding: true,
			  }}
			>
			  Source: {trip.source_locn}
			</Text>

			<Text
			  style={{
				fontSize: 14,
				color: '#475569',
				marginBottom: 3,
				includeFontPadding: true,
			  }}
			>
			  Destination: {trip.dest_locn}
			</Text>

			<Text
			  style={{
				fontSize: 14,
				color: '#475569',
				marginBottom: 3,
				includeFontPadding: true,
			  }}
			>
			  Departure: {fmtDate(trip.departure_time)} • {fmtTime(trip.departure_time)}
			</Text>

			<Text
			  style={{
				fontSize: 14,
				color: '#475569',
				marginBottom: 3,
				includeFontPadding: true,
			  }}
			>
			  Arrival: {fmtDate(trip.arrival_time)} • {fmtTime(trip.arrival_time)}
			</Text>

			<Text
			  style={{
				fontSize: 14,
				color: '#475569',
				marginBottom: 3,
				includeFontPadding: true,
			  }}
			>
			  Service No: {trip.service_no}
			</Text>

			<Text
			  style={{
				fontSize: 14,
				color: '#475569',
				marginBottom: 3,
				includeFontPadding: true,
			  }}
			>
			  Registration: {trip.reg_number}
			</Text>

			<Text
			  style={{
				fontSize: 14,
				color: '#475569',
				marginBottom: 3,
				includeFontPadding: true,
			  }}
			>
			  Service Type: {trip.service_type}
			</Text>

			<Text
			  style={{
				fontSize: 14,
				color: '#475569',
				marginBottom: 3,
				includeFontPadding: true,
			  }}
			>
			  AC Coach: {trip.ac_coach}
			</Text>

			<Text
			  style={{
				fontSize: 14,
				color: '#475569',
				marginBottom: 3,
				includeFontPadding: true,
			  }}
			>
			  Vehicle: {trip.vehicle_make} - {trip.vehicle_model}
			</Text>

			<Text
			  style={{
				fontSize: 14,
				color: '#475569',
				marginBottom: 3,
				includeFontPadding: true,
			  }}
			>
			  Price per Seat: {trip.price}
			</Text>

		  </View>

		  {/* Boarding / Dropping */}
		  <View
			style={{
			  backgroundColor: '#FFFFFF',
			  borderRadius: 12,
			  padding: 12,
			  width: '100%',
			}}
		  >

			<Text
			  style={{
				fontWeight: '700',
				fontSize: 16,
				color: '#102D50',
				marginBottom: 8,
				width: '100%',
				includeFontPadding: true,
			  }}
			>
			  Boarding / Dropping
			</Text>

			<Text
			  style={{
				fontSize: 14,
				color: '#475569',
				marginBottom: 3,
				includeFontPadding: true,
			  }}
			>
			  Boarding Point: {boardingPoint}
			</Text>

			<Text
			  style={{
				fontSize: 14,
				color: '#475569',
				marginBottom: 3,
				includeFontPadding: true,
			  }}
			>
			  Dropping Point: {droppingPoint}
			</Text>

		  </View>

		  {/* Contact Details */}
		  <View
			style={{
			  backgroundColor: '#FFFFFF',
			  borderRadius: 12,
			  padding: 12,
			  width: '100%',
			}}
		  >

			<Text
			  style={{
				fontWeight: '700',
				fontSize: 16,
				color: '#102D50',
				marginBottom: 8,
				width: '100%',
				includeFontPadding: true,
			  }}
			>
			  Contact Details
			</Text>

			<Text
			  style={{
				fontSize: 14,
				color: '#475569',
				marginBottom: 3,
				includeFontPadding: true,
			  }}
			>
			  Mobile: {contact.mobile}
			</Text>

			<Text
			  style={{
				fontSize: 14,
				color: '#475569',
				marginBottom: 3,
				includeFontPadding: true,
			  }}
			>
			  Email: {contact.email}
			</Text>

		  </View>

		  {/* Passenger Details */}
		  <View
			style={{
			  backgroundColor: '#FFFFFF',
			  borderRadius: 12,
			  padding: 12,
			  width: '100%',
			}}
		  >

			<Text
			  style={{
				fontWeight: '700',
				fontSize: 16,
				color: '#102D50',
				marginBottom: 8,
				width: '100%',
				includeFontPadding: true,
			  }}
			>
			  Passengers
			</Text>

			{passengers.map((p: any, idx: number) => (
			  <View
				key={`${p.seatNo}-${idx}`}
				style={{
				  borderTopWidth: idx ? 1 : 0,
				  borderColor: '#DCE3EC',
				  paddingTop: idx ? 10 : 0,
				  marginTop: idx ? 10 : 0,
				  width: '100%',
				}}
			  >

				<Text
				  style={{
					fontSize: 14,
					color: '#475569',
					marginBottom: 3,
					includeFontPadding: true,
				  }}
				>
				  Seat No: {p.seatNo}
				</Text>

				<Text
				  style={{
					fontSize: 14,
					color: '#475569',
					marginBottom: 3,
					includeFontPadding: true,
				  }}
				>
				  Full Name: {p.fullName}
				</Text>

				<Text
				  style={{
					fontSize: 14,
					color: '#475569',
					marginBottom: 3,
					includeFontPadding: true,
				  }}
				>
				  Age: {p.age}
				</Text>

				<Text
				  style={{
					fontSize: 14,
					color: '#475569',
					marginBottom: 3,
					includeFontPadding: true,
				  }}
				>
				  Gender: {p.gender}
				</Text>

			  </View>
			))}

			{/* Total Fare */}
			<View
			  style={{
				marginTop: 12,
				width: '100%',
			  }}
			>

			  <Text
				style={{
				  fontWeight: '700',
				  fontSize: 16,
				  fontFamily:
					Platform.OS === 'android'
					  ? 'sans-serif'
					  : undefined,
				  color: '#102D50',
				  width: '100%',
				  textAlign: 'right',
				  includeFontPadding: true,
				  paddingRight: 6,
				}}
			  >
				Total: {passengers.length} × {trip.price} = {totalFare}
			  </Text>

			</View>

		  </View>

		  {/* Confirm Booking Button */}
		  <TouchableOpacity
			onPress={confirmBooking}
			style={{
			  backgroundColor: '#123B6D',
			  borderRadius: 12,
			  paddingVertical: 14,
			  paddingHorizontal: 16,
			  alignItems: 'center',
			  justifyContent: 'center',
			  width: '100%',
			  minHeight: 48,
			}}
		  >

			<Text
			  style={{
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
			  }}
			>
			  Confirm Booking
			</Text>

		  </TouchableOpacity>

		  {/* Footer */}
		  <View
			style={{
			  marginTop: 'auto',
			  paddingVertical: 12,
			  paddingHorizontal: 8,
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

		</ScrollView>

	  </View>
  );
}
