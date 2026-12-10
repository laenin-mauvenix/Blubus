// src/screens/TicketCancelScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import axios from 'axios';
import api from '../api/client';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BookingStackParamList } from '../navigation/BookingStack';
import { API_BASE_URL } from '@env';

type Props = NativeStackScreenProps<BookingStackParamList, 'TicketCancel'>;

//const API_BASE_URL = 'https://www.blubus.shop';

const parseAsISTWallClock = (v?: any): Date | null => {
  if (!v) return null;

  if (v instanceof Date) {
    return Number.isFinite(v.getTime()) ? v : null;
  }

  let s = String(v);

  // If ISO UTC string, remove Z (treat as IST wall-clock)
  if (s.endsWith('Z')) s = s.replace('Z', '');

  // Normalize "YYYY-MM-DD HH:mm:ss" → ISO-like
  s = s.replace(' ', 'T');

  // Force IST offset if missing
  if (!/[+-]\d{2}:\d{2}$/.test(s)) s += '+05:30';

  const d = new Date(s);
  return Number.isFinite(d.getTime()) ? d : null;
};

const fmtDate = (v?: any) => {
  const d = parseAsISTWallClock(v);
  return d
    ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d) // YYYY-MM-DD
    : '';
};

const fmtTime = (v?: any) => {
  const d = parseAsISTWallClock(v);
  return d
    ? new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(d)
    : '';
};


const norm = (s: any) => String(s ?? '').trim().toLowerCase();

export default function TicketCancelScreen({ route, navigation }: Props) {
  const bookingId = String(route.params?.bookingId || '');
  const passedBooking = route.params?.booking || {};
  const user = route.params?.user || {};

  const [passengers, setPassengers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // selected ticket_ids (tap-to-toggle on each card)
  const [selected, setSelected] = useState<Set<string | number>>(new Set());

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        setErr('');
        const { data } = await api.get(`/api/loadTicketDetails/${bookingId}/passengers`);
        if (!alive) return;
        setPassengers(Array.isArray(data) ? data : []);
      } catch (e: any) {
        if (!alive) return;
        setErr('Failed to load passengers.');
        console.error(e?.message || e);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [bookingId]);

  const isPassengerCancelled = (p: any) => {
    const st = norm(p?.ticket_status);
    return st === 'cancelled' || st === 'canceled';
  };

  const toggleOne = (p: any) => {
    if (isPassengerCancelled(p)) {
      Alert.alert('Info', 'Ticket is already cancelled');
      return;
    }
    const ticketId = p.ticket_id;
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(ticketId) ? next.delete(ticketId) : next.add(ticketId);
      return next;
    });
  };

  const handleConfirmCancel = async () => {
    if (selected.size === 0) return;

    try {
      setSubmitting(true);
      setErr('');

      // Build payload (same as web)
      const payload = {
        booking_id: bookingId,
        trip_id: passedBooking?.trip_id || passedBooking?.trip?.trip_id || '',
        items: passengers
          .filter((p) => selected.has(p.ticket_id))
          .map((p) => ({ ticket_id: p.ticket_id, seat_no: p.seat_no })),
      };

      await api.post(`/api/loadTicketDetails/${bookingId}/cancel`, payload);

      Alert.alert('Cancellation', 'Selected tickets cancelled successfully.');

      // Build a normalized trip to keep details populated on return
      const t = (passedBooking?.trip ?? {}) as any;
      const pb = (passedBooking ?? {}) as any;
      const trip = {
        source_locn:    t.source_locn ?? pb.source_locn ?? pb.source ?? '',
        dest_locn:      t.dest_locn   ?? pb.dest_locn   ?? pb.destination ?? '',
        departure_time: t.departure_time ?? pb.departure_time ?? pb.departureDateTime ?? pb.departure ?? null,
        arrival_time:   t.arrival_time   ?? pb.arrival_time   ?? pb.arrivalDateTime   ?? pb.arrival   ?? null,
        departure_date: t.departure_date ?? pb.departure_date ?? null,
        arrival_date:   t.arrival_date   ?? pb.arrival_date   ?? null,
        service_no:     t.service_no     ?? pb.service_no     ?? '',
        service_type:   t.service_type   ?? pb.service_type   ?? '',
        ac_coach:       t.ac_coach       ?? pb.ac_coach       ?? '',
        trip_id:        t.trip_id        ?? pb.trip_id        ?? '',
        reg_number:     t.reg_number     ?? pb.reg_number     ?? pb.registration_number ?? '',
        vehicle_make:   t.vehicle_make   ?? pb.vehicle_make   ?? '',
        vehicle_model:  t.vehicle_model  ?? pb.vehicle_model  ?? '',
      };

      navigation.replace('TicketDetails', {
        bookingId,
        booking: {
          ...(route.params?.booking || {}),
          trip,
        },
        user,
      });
    } catch (e: any) {
      console.error(e?.message || e);
      setErr('Cancellation failed. Please try again.');
      Alert.alert('Cancellation', e?.response?.data?.message || 'Cancellation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  // ---- UI ---- (same cards look/feel as TicketDetailsScreen)
  const t = (passedBooking?.trip ?? {}) as any;
  const pb = (passedBooking ?? {}) as any;
  const trip = {
    source_locn:    t.source_locn ?? pb.source_locn ?? pb.source ?? '',
    dest_locn:      t.dest_locn   ?? pb.dest_locn   ?? pb.destination ?? '',
    departure_time: t.departure_time ?? pb.departure_time ?? pb.departureDateTime ?? pb.departure ?? null,
    arrival_time:   t.arrival_time   ?? pb.arrival_time   ?? pb.arrivalDateTime   ?? pb.arrival   ?? null,
    departure_date: t.departure_date ?? pb.departure_date ?? null,
    arrival_date:   t.arrival_date   ?? pb.arrival_date   ?? null,
    service_no:     t.service_no     ?? pb.service_no     ?? '',
    service_type:   t.service_type   ?? pb.service_type   ?? '',
    ac_coach:       t.ac_coach       ?? pb.ac_coach       ?? '',
    trip_id:        t.trip_id        ?? pb.trip_id        ?? '',
    reg_number:     t.reg_number     ?? pb.reg_number     ?? pb.registration_number ?? '',
    vehicle_make:   t.vehicle_make   ?? pb.vehicle_make   ?? '',
    vehicle_model:  t.vehicle_model  ?? pb.vehicle_model  ?? '',
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f1f5f9' }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      {/* Summary */}
      <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 12 }}>
        <Text style={{ fontWeight: '700', fontSize: 16, marginBottom: 6 }}>Trip Summary</Text>
        <Line label="Booking ID" value={bookingId} />
        <Line label="Source" value={trip.source_locn} />
        <Line label="Destination" value={trip.dest_locn} />
        <Line label="Departure Date" value={fmtDate(trip.departure_date || trip.departure_time)} />
        <Line label="Departure Time" value={fmtTime(trip.departure_time)} />
        <Line label="Arrival Date" value={fmtDate(trip.arrival_date || trip.arrival_time)} />
        <Line label="Arrival Time" value={fmtTime(trip.arrival_time)} />
        <Line label="Service No" value={trip.service_no} />
        <Line label="Service Type" value={trip.service_type} />
        <Line label="AC Coach" value={String(trip.ac_coach)} />
        <Line label="Trip No" value={String(trip.trip_id)} />
        <Line label="Reg. Number" value={trip.reg_number} />
        <Line label="Vehicle" value={[trip.vehicle_make, trip.vehicle_model].filter(Boolean).join(' - ')} />
      </View>

      {/* Title */}
      <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 12 }}>
        <Text style={{ fontWeight: '700', fontSize: 16 }}>Select Passengers to Cancel</Text>
      </View>

      {/* Passenger cards (tap to select) */}
      <View style={{ gap: 8 }}>
        {loading ? (
          <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 12, alignItems: 'center' }}>
            <ActivityIndicator />
          </View>
        ) : err ? (
          <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 12 }}>
            <Text style={{ color: 'red' }}>{err}</Text>
          </View>
        ) : passengers.length === 0 ? (
          <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 12 }}>
            <Text>No passenger records.</Text>
          </View>
        ) : (
          passengers.map((p, idx) => {
            const cancelled = isPassengerCancelled(p);
            const checked = selected.has(p.ticket_id);
            return (
              <TouchableOpacity
                key={`${p.ticket_id ?? p.seat_no ?? idx}`}
                activeOpacity={cancelled ? 1 : 0.9}
                onPress={() => toggleOne(p)}
                style={{
                  backgroundColor: cancelled ? '#f8fafc' : checked ? '#f0f7ff' : '#fff',
                  borderRadius: 12,
                  padding: 12,
                  borderWidth: cancelled ? 1 : checked ? 1.5 : 1,
                  borderColor: cancelled ? '#e5e7eb' : checked ? '#0b73ff' : '#e9eef6',
                  opacity: cancelled ? 0.6 : 1,
                }}
              >
                {/* small badge for cancelled */}
                {cancelled ? (
                  <View
                    style={{
                      alignSelf: 'flex-start',
                      backgroundColor: '#ef4444',
                      borderRadius: 6,
                      paddingHorizontal: 8,
                      paddingVertical: 2,
                      marginBottom: 6,
                    }}
                  >
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12, lineHeight: 14, fontFamily:'Roboto-Bold' }}>Cancelled</Text>
                  </View>
                ) : null}

                {/* details (same style as TicketDetailsScreen rows) */}
                <Row label="Ticket ID" value={String(p.ticket_id ?? '')} />
                <Row label="Passenger Name" value={p.passenger_name ?? ''} />
                <Row label="Seat No" value={String(p.seat_no ?? '')} />
                <Row label="Age" value={String(p.age ?? '')} />
                <Row label="Gender" value={p.gender ?? ''} />
                <Row label="Ticket Status" value={p.ticket_status ?? 'Confirmed'} />
              </TouchableOpacity>
            );
          })
        )}
      </View>

      {/* Bottom actions */}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <TouchableOpacity
          onPress={handleConfirmCancel}
          disabled={selected.size === 0 || submitting}
          style={{
            backgroundColor: selected.size === 0 ? '#9abcf9' : '#ef4444',
            padding: 14,
            borderRadius: 12,
            alignItems: 'center',
            flex: 1,
            opacity: submitting ? 0.6 : 1,
          }}
        >
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16, fontFamily: 'Roboto-Bold', lineHeight: 20, paddingRight: 2 }}>
            {submitting ? 'Cancelling…' : 'Cancel Ticket\u00A0'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{
            backgroundColor: '#6c757d',
            padding: 14,
            borderRadius: 12,
            alignItems: 'center',
            flex: 1,
          }}
        >
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16, lineHeight: 20, paddingRight: 2 }}>
            {'Back\u00A0'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function Line({ label, value }: { label: string; value?: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }}>
      <Text style={{ width: 140, fontWeight: '700' }}>{label}:</Text>
      <Text style={{ flex: 1 }}>{value ?? ''}</Text>
    </View>
  );
}
function Row({ label, value }: { label: string; value?: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 4 }}>
      <Text style={{ width: 140, fontWeight: '600', color: '#334155' }}>{label}</Text>
      <Text style={{ flex: 1, color: '#111827' }}>{value ?? ''}</Text>
    </View>
  );
}
