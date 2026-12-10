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
          paddingHorizontal: 10,
          paddingVertical: 14,
          minHeight: 54,
          width: '100%',
        }}
      >

        <Text
          style={{
            flex: 1,
            minWidth: 0,
            fontSize: 17,
            fontWeight: '700',
            color: '#102D50',
            includeFontPadding: true,
            textAlign: 'left',
            paddingRight: 4,
          }}
        >
          BluBus
        </Text>

        <Text
          style={{
            flex: 1,
            minWidth: 0,
            fontSize: 14,
            fontWeight: '700',
            color: '#102D50',
            includeFontPadding: true,
            textAlign: 'center',
          }}
        >
          Bookings
        </Text>

        <Text
          style={{
            flex: 1,
            minWidth: 0,
            fontSize: 9,
            color: '#64748B',
            includeFontPadding: true,
            textAlign: 'right',
            paddingLeft: 4,
          }}
        >
          Your journey, our priority
        </Text>

      </View>

      {/* Cancel Tickets Header */}
      <View
        style={{
          backgroundColor: '#FFFFFF',
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 12,
          paddingVertical: 6,
          borderTopWidth: 1,
          borderColor: '#DCE3EC',
          gap: 10,
          width: '100%',
        }}
      >

        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{
            minWidth: 44,
            minHeight: 44,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              fontSize: 24,
              color: '#102D50',
              includeFontPadding: true,
            }}
          >
            {'\u2190'}
          </Text>
        </TouchableOpacity>

        <Text
          style={{
            flex: 1,
            minWidth: 0,
            fontSize: 17,
            fontWeight: '700',
            color: '#102D50',
            includeFontPadding: true,
          }}
        >
          Cancel Tickets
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
              includeFontPadding: true,
              width: '100%',
            }}
          >
            Trip Summary
          </Text>

          <Line
            label="Booking ID"
            value={bookingId}
          />

          <Line
            label="Source"
            value={trip.source_locn}
          />

          <Line
            label="Destination"
            value={trip.dest_locn}
          />

          <Line
            label="Departure Date"
            value={fmtDate(
              trip.departure_date || trip.departure_time
            )}
          />

          <Line
            label="Departure Time"
            value={fmtTime(trip.departure_time)}
          />

          <Line
            label="Arrival Date"
            value={fmtDate(
              trip.arrival_date || trip.arrival_time
            )}
          />

          <Line
            label="Arrival Time"
            value={fmtTime(trip.arrival_time)}
          />

          <Line
            label="Service No"
            value={trip.service_no}
          />

          <Line
            label="Service Type"
            value={trip.service_type}
          />

          <Line
            label="AC Coach"
            value={String(trip.ac_coach)}
          />

          <Line
            label="Trip No"
            value={String(trip.trip_id)}
          />

          <Line
            label="Reg. Number"
            value={trip.reg_number}
          />

          <Line
            label="Vehicle"
            value={[
              trip.vehicle_make,
              trip.vehicle_model,
            ].filter(Boolean).join(' - ')}
          />

        </View>

        {/* Title */}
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
              includeFontPadding: true,
              width: '100%',
            }}
          >
            Select Passengers to Cancel
          </Text>

        </View>

        {/* Passenger Cards */}
        <View
          style={{
            gap: 8,
            width: '100%',
          }}
        >

          {loading ? (

            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 12,
                padding: 12,
                alignItems: 'center',
                width: '100%',
              }}
            >
              <ActivityIndicator color="#123B6D" />
            </View>

          ) : err ? (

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
                  color: '#B91C1C',
                  includeFontPadding: true,
                  width: '100%',
                }}
              >
                {err}
              </Text>
            </View>

          ) : passengers.length === 0 ? (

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
                  color: '#475569',
                  includeFontPadding: true,
                  width: '100%',
                }}
              >
                No passenger records.
              </Text>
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
                    backgroundColor: cancelled
                      ? '#F1F5F9'
                      : checked
                      ? '#DBEAFE'
                      : '#FFFFFF',

                    borderRadius: 12,
                    padding: 12,

                    borderWidth: cancelled
                      ? 1
                      : checked
                      ? 1.5
                      : 1,

                    borderColor: cancelled
                      ? '#DCE3EC'
                      : checked
                      ? '#123B6D'
                      : '#DCE3EC',

                    opacity: cancelled ? 0.6 : 1,
                    width: '100%',
                  }}
                >

                  {/* Cancelled Badge */}
                  {cancelled ? (

                    <View
                      style={{
                        alignSelf: 'flex-start',
                        backgroundColor: '#B91C1C',
                        borderRadius: 6,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        marginBottom: 8,
                        maxWidth: '100%',
                      }}
                    >

                      <Text
                        style={{
                          color: '#FFFFFF',
                          fontWeight: '700',
                          fontSize: 12,
                          includeFontPadding: true,
                        }}
                      >
                        Cancelled
                      </Text>

                    </View>

                  ) : null}

                  {/* Passenger Details */}
                  <Row
                    label="Ticket ID"
                    value={String(p.ticket_id ?? '')}
                  />

                  <Row
                    label="Passenger Name"
                    value={p.passenger_name ?? ''}
                  />

                  <Row
                    label="Seat No"
                    value={String(p.seat_no ?? '')}
                  />

                  <Row
                    label="Age"
                    value={String(p.age ?? '')}
                  />

                  <Row
                    label="Gender"
                    value={p.gender ?? ''}
                  />

                  <Row
                    label="Ticket Status"
                    value={p.ticket_status ?? 'Confirmed'}
                  />

                </TouchableOpacity>

              );

            })

          )}

        </View>

        {/* Bottom Actions */}
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 10,
            width: '100%',
          }}
        >

          {/* Cancel Ticket Button */}
          <TouchableOpacity
            onPress={handleConfirmCancel}
            disabled={selected.size === 0 || submitting}
            style={{
              backgroundColor: selected.size === 0
                ? '#64748B'
                : '#B91C1C',

              paddingVertical: 14,
              paddingHorizontal: 8,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              minWidth: 120,
              minHeight: 48,
              opacity: submitting ? 0.6 : 1,
            }}
          >

            <Text
              style={{
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: 14,
                includeFontPadding: true,
                textAlign: 'center',
                width: '100%',
              }}
            >
              {submitting ? 'Cancelling…' : 'Cancel Ticket'}
            </Text>

          </TouchableOpacity>

          {/* Back Button */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{
              backgroundColor: '#123B6D',
              paddingVertical: 14,
              paddingHorizontal: 8,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              minWidth: 100,
              minHeight: 48,
            }}
          >

            <Text
              style={{
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: 14,
                includeFontPadding: true,
                textAlign: 'center',
                width: '100%',
              }}
            >
              Back
            </Text>

          </TouchableOpacity>

        </View>

        {/* BluBus Footer */}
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
            }}
          >
            © BluBus · Travel made simple
          </Text>

        </View>

      </ScrollView>

    </View>
  );
}


/* Trip Summary */
function Line({
  label,
  value,
}: {
  label: string;
  value?: string;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        marginBottom: 6,
        width: '100%',
      }}
    >

      <Text
        style={{
          flex: 0.9,
          minWidth: 0,
          fontWeight: '700',
          fontSize: 13,
          color: '#102D50',
          includeFontPadding: true,
          paddingRight: 4,
        }}
      >
        {label}:
      </Text>

      <Text
        style={{
          flex: 1.1,
          minWidth: 0,
          fontSize: 13,
          color: '#475569',
          includeFontPadding: true,
          paddingRight: 4,
        }}
      >
        {value ?? ''}
      </Text>

    </View>
  );
}


/* Passenger Details */
function Row({
  label,
  value,
}: {
  label: string;
  value?: string;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        marginBottom: 6,
        width: '100%',
      }}
    >

      <Text
        style={{
          flex: 0.9,
          minWidth: 0,
          fontWeight: '600',
          fontSize: 13,
          color: '#102D50',
          includeFontPadding: true,
          paddingRight: 4,
        }}
      >
        {label}
      </Text>

      <Text
        style={{
          flex: 1.1,
          minWidth: 0,
          fontSize: 13,
          color: '#475569',
          includeFontPadding: true,
          paddingRight: 4,
        }}
      >
        {value ?? ''}
      </Text>

    </View>
  );
}