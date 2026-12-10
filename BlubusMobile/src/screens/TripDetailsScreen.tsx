// /screens/TripDetailsScreen.tsx
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Platform, StyleSheet } from 'react-native';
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
  <View style={styles.container}>

    {/* BluBus Header */}
    <View style={styles.header}>
      <Text style={styles.brand}>
        BluBus
      </Text>
	  
	  <Text style={styles.headerTitle}>
		Trip Details
	  </Text>

      <Text style={styles.tagline}>
        Your journey, our priority
      </Text>
    </View>

    {/* Main Content */}
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
    >

      {/* Trip Details Card */}
      <View style={styles.card}>

        <Text style={styles.serviceTitle}>
          {trip.service_no} • {trip.service_type}
        </Text>

        <Text style={styles.routeText}>
          {trip.source_locn} → {trip.dest_locn}
        </Text>

        <Text style={styles.detailText}>
          Departure: {formatISTDate(trip.departure_time)}{' '}
          {formatISTTime(trip.departure_time)}
        </Text>

        <Text style={styles.detailText}>
          Arrival: {formatISTDate(trip.arrival_time)}{' '}
          {formatISTTime(trip.arrival_time)}
        </Text>

        <Text style={styles.detailText}>
          AC: {String(trip.ac_coach).toUpperCase() === 'Y'
		  ? 'Yes'
		  : 'No'} • Reg: {trip.reg_number}
        </Text>

        <Text style={styles.detailText}>
          Seats: {trip.available_seats}/{trip.total_seats}
        </Text>

        <Text style={styles.detailText}>
          Vehicle: {trip.vehicle_make} {trip.vehicle_model}
        </Text>

        <Text style={styles.priceText}>
          Price: ₹ {trip.price}
        </Text>

        {/* Select Seats Button */}
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('SeatLayout', { trip })
          }
          style={styles.selectButton}
        >
          <Text style={styles.buttonText}>
            Select Seats
          </Text>
        </TouchableOpacity>

      </View>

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
	  paddingHorizontal: 10,
	  paddingVertical: 14,
	  width: '100%',
	},

	brand: {
	  fontSize: 18,
	  fontWeight: '700',
	  color: '#102D50',
	  flex: 1,
	  includeFontPadding: true,
	  textAlign: 'left',
	},

	headerTitle: {
	  fontSize: 14,
	  fontWeight: '700',
	  color: '#102D50',
	  flex: 1,
	  includeFontPadding: true,
	  textAlign: 'center',
	},

	tagline: {
	  fontSize: 9,
	  color: '#64748B',
	  flex: 1,
	  includeFontPadding: true,
	  textAlign: 'right',
	},
  scrollView: {
    flex: 1,
    backgroundColor: '#0D2545',
  },

  scrollContent: {
    flexGrow: 1,
    padding: 16,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    width: '100%',
  },

  serviceTitle: {
    fontWeight: '800',
    fontSize: 16,
    color: '#102D50',
    marginBottom: 8,
    width: '100%',
    includeFontPadding: true,
    paddingRight: 6,
  },

  routeText: {
    color: '#102D50',
    fontSize: 14,
    marginBottom: 8,
    width: '100%',
    includeFontPadding: true,
    paddingRight: 6,
  },

  detailText: {
    color: '#475569',
    fontSize: 14,
    marginBottom: 4,
    width: '100%',
    includeFontPadding: true,
    paddingRight: 6,
  },

  priceText: {
    fontWeight: '800',
    fontSize: 16,
    color: '#102D50',
    marginTop: 8,
    width: '100%',
    includeFontPadding: true,
    paddingRight: 6,
  },

  selectButton: {
    marginTop: 16,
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
    fontSize: 14,
    fontFamily: Platform.OS === 'android'
      ? 'sans-serif'
      : undefined,
    includeFontPadding: true,
    width: '100%',
    textAlign: 'center',
    paddingHorizontal: 6,
  },

  footer: {
    marginTop: 'auto',
    paddingTop: 20,
    paddingBottom: 8,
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