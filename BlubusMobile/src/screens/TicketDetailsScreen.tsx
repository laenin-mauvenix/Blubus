// src/screens/TicketDetailsScreen.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import api from '../api/client';
import RNPrint from 'react-native-print';
import type { BookingStackParamList } from '../navigation/BookingStack';

// We are reusing the same print/email HTML layout used in TicketConfirmScreen
// (margins + table style).  :contentReference[oaicite:3]{index=3}  Also follow the fetch shape of the web TicketDetailsPage. :contentReference[oaicite:4]{index=4}

import { API_BASE_URL } from '@env';

type Props = NativeStackScreenProps<BookingStackParamList, 'TicketDetails'>;

//const API_BASE_URL = 'https://www.blubus.shop';

const norm = (s: any) => String(s ?? '').trim().toLowerCase();

function deriveBookingStatus(fallbackStatus: string, passengers: any[]): string {
  if (!Array.isArray(passengers) || passengers.length === 0) {
    return fallbackStatus || 'Confirmed';
  }
  const statuses = passengers.map(p => norm(p.ticket_status));
  const isCancelled = (s: string) => s === 'cancelled' || s === 'canceled';
  const isConfirmed = (s: string) => s === 'confirmed';

  const allCancelled = statuses.every(isCancelled);
  const anyCancelled = statuses.some(isCancelled);
  const anyConfirmed = statuses.some(isConfirmed);

  if (allCancelled) return 'Cancelled';
  if (anyCancelled && anyConfirmed) return 'Partially Confirmed';
  if (anyConfirmed) return 'Confirmed';
  // fallback for unknown combos
  return fallbackStatus || 'Confirmed';
}

const parseAsISTWallClock = (v?: string | number | Date): Date | null => {
  if (!v) return null;

  // If already a Date
  if (v instanceof Date) {
    return Number.isFinite(v.getTime()) ? v : null;
  }

  let s = String(v);

  // If ISO UTC string → remove Z and treat as IST wall-clock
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
  return Number.isFinite(d.getTime()) ? d : null;
};

const fmtDate = (v?: string | number | Date) => {
  const d = parseAsISTWallClock(v);
  return d
    ? new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
      }).format(d) // YYYY-MM-DD
    : '';
};

const fmtTime = (v?: string | number | Date) => {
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

const fmtDT = (v?: string | number | Date) => {
  const d = parseAsISTWallClock(v);
  return d
    ? new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(d)
    : '';
};


export default function TicketDetailsScreen({ route, navigation }: Props) {
  // Receive bookingId (required), plus the row (for instant display) and user (contact fallback)
  const bookingId = route.params?.bookingId ? String(route.params.bookingId) : '';
  const row = route.params?.booking ?? {};
  const fallbackUser = route.params?.user ?? {};

  // Passengers are fetched like on the web page: GET /api/loadTicketDetails/:id/passengers
  const [passengers, setPassengers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [err, setErr] = useState<string>('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        setErr('');
        if (!bookingId) {
          setErr('Missing booking id.');
          return;
        }
        const { data } = await api.get(`/api/loadTicketDetails/${bookingId}/passengers`);
        if (!alive) return;
        setPassengers(Array.isArray(data) ? data : []);
      } catch (e: any) {
        if (!alive) return;
        console.error('load passengers failed', e?.message || e);
        setErr('Failed to load passengers.');
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [bookingId]);

  // Normalize a "trip-like" shape so UI matches TicketConfirmScreen.
  const booking = useMemo(() => {
    const t = (row?.trip ?? {}) as any;
    const r = (row ?? {}) as any;

    const trip = {
      source_locn:    t.source_locn ?? r.source_locn ?? r.source ?? '',
      dest_locn:      t.dest_locn   ?? r.dest_locn   ?? r.destination ?? '',
      departure_time: t.departure_time ?? r.departure_time ?? r.departureDateTime ?? r.departure ?? null,
      arrival_time:   t.arrival_time   ?? r.arrival_time   ?? r.arrivalDateTime   ?? r.arrival   ?? null,
      departure_date: t.departure_date ?? r.departure_date ?? null,
      arrival_date:   t.arrival_date   ?? r.arrival_date   ?? null,
      service_no:     t.service_no     ?? r.service_no     ?? '',
      service_type:   t.service_type   ?? r.service_type   ?? '',
      ac_coach:       t.ac_coach       ?? r.ac_coach       ?? '',
      trip_id:        t.trip_id        ?? r.trip_id        ?? r.tripNo ?? '',
      reg_number:     t.reg_number     ?? r.reg_number     ?? r.registration_number ?? '',
      vehicle_make:   t.vehicle_make   ?? r.vehicle_make   ?? '',
      vehicle_model:  t.vehicle_model  ?? r.vehicle_model  ?? '',
    };

    const contact = {
      mobile: r.mobile_no ?? r.contact_mobile ?? r.mobile ?? fallbackUser.mobile ?? '',
      email:  r.email_id  ?? r.contact_email  ?? r.email  ?? fallbackUser.email  ?? '',
    };

    return {
      booking_id: r.booking_id ?? r.id ?? bookingId,
      total_cost: r.total_cost ?? r.total_fare ?? r.amount ?? r.price ?? r.price_inr ?? '',
      price_per_seat: r.price_per_seat ?? r.fare_per_seat ?? r.seat_price ?? r.price ?? '',
      booking_status: r.booking_status ?? 'Confirmed',
      booked_date_time: r.booked_date_time ?? r.createdAt ?? r.booked_on ?? null,
      trip,
      contact,

      // ✅ NEW: keep boarding/dropping from booking_history row
      boarding_point: r.boarding_point ?? '',
      dropping_point: r.dropping_point ?? '',
    };
  }, [row, fallbackUser, bookingId]);

  const { trip, contact, total_cost, price_per_seat, booking_status } = booking;

  const bookingStatusDerived = React.useMemo(
    () => deriveBookingStatus(String(booking_status || ''), passengers),
    [booking_status, passengers]
  );

const disableCancel = React.useMemo(() => {
  if (bookingStatusDerived.toLowerCase() === 'cancelled') return true;

  const depDate = parseAsISTWallClock(trip?.departure_time);
  const depMs = depDate?.getTime();

  if (depMs != null && depMs <= Date.now()) return true;

  return false;
}, [bookingStatusDerived, trip?.departure_time]);

  /* ---------- Print / Email (same as TicketConfirmScreen) ---------- */
  const buildTicketHtml = () => {
    const styles = `
      @page { size: auto; margin: 14mm 12mm; }
      html, body {
        margin: 0; padding: 0; background: #ffffff;
        font-family: -apple-system, Roboto, Arial, sans-serif; color: #111827;
      }
      .wrap { max-width: 720px; margin: 0 auto; padding: 16px 24px; box-sizing: border-box; }
      h1, h2, h3 { text-align: center; margin: 0; }
      h1 { font-size: 24px; } h2 { font-size: 18px; margin-top: 6px; }
      .card { background: #fff; border: 1px solid #e7eef6; border-radius: 8px; padding: 12px; margin: 10px 0; }
      .two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; }
      .line { display:grid; grid-template-columns: 150px 1fr; gap:8px; margin-bottom:8px; }
      .th { background:#0b66d6; color:#fff; display:grid; grid-template-columns:100px 1fr 70px 60px 80px 120px; padding:10px 12px; font-weight:600; }
      .row { display:grid; grid-template-columns:100px 1fr 70px 60px 80px 120px; padding:10px 12px; border-top:1px solid #e9eef6; }
      .center { text-align:center; }
    `;

    const safe = (v: any) => (v == null ? '' : String(v));

    const summaryLeft = [
      ['Booking ID', booking.booking_id],
      ['Source', trip.source_locn],
      ['Departure Date', fmtDate(trip.departure_date || trip.departure_time)],
      ['Departure Time', fmtTime(trip.departure_time)],
      ['Service No', trip.service_no],
      ['Service Type', trip.service_type],
      ['AC Coach', trip.ac_coach],
      ['Trip No', trip.trip_id],
      ['Booked Date/Time', fmtDT(booking.booked_date_time)],
    ];

    const summaryRight = [
      ['Booking Status', bookingStatusDerived],
      ['Destination', trip.dest_locn],
      ['Arrival Date', fmtDate(trip.arrival_date || trip.arrival_time)],
      ['Arrival Time', fmtTime(trip.arrival_time)],
      ['Reg. Number', trip.reg_number],
      ['Price per Seat', price_per_seat],
      ['Total Cost', total_cost],
      ['Vehicle', `${trip.vehicle_make} - ${trip.vehicle_model}`],
    ];

    const passengersRows = (passengers || [])
      .map(
        (p: any) => `
          <div class="row">
            <div>${safe(p.ticket_id)}</div>
            <div>${safe(p.passenger_name ?? p.fullName)}</div>
            <div>${safe(p.seat_no ?? p.seatNo)}</div>
            <div>${safe(p.age)}</div>
            <div>${safe(p.gender)}</div>
            <div>${safe(p.ticket_status ?? 'Confirmed')}</div>
          </div>
        `
      )
      .join('');

    return `
      <html>
        <head><meta charset="utf-8"><style>${styles}</style></head>
        <body>
          <div class="wrap">
            <h1>BluBus</h1>
            <h2>Booking Details</h2>

            <div class="card two">
              <div>
                ${summaryLeft
                  .map(([label, value]) => `<div class="line"><div><b>${label}:</b></div><div>${safe(value)}</div></div>`)
                  .join('')}
              </div>
              <div>
                ${summaryRight
                  .map(([label, value]) => `<div class="line"><div><b>${label}:</b></div><div>${safe(value)}</div></div>`)
                  .join('')}
              </div>
            </div>

            <div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:8px 20px">

              <div><b>Boarding Point:</b> ${safe((booking as any)?.boarding_point)}</div>
              <div><b>Dropping Point:</b> ${safe((booking as any)?.dropping_point)}</div>
              
              <div><b>Mobile:</b> ${safe(contact?.mobile)}</div>
              <div><b>Email:</b> ${safe(contact?.email)}</div>

            </div>

            <h3 class="center" style="margin:8px 0">Passenger Details</h3>

            <div class="card" style="padding:0">
              <div class="th">
                <div>Ticket ID</div>
                <div>Passenger Name</div>
                <div>Seat</div>
                <div>Age</div>
                <div>Gender</div>
                <div>Status</div>
              </div>
              ${passengersRows || `<div style="padding:12px">No passenger records.</div>`}
            </div>
          </div>
        </body>
      </html>
    `;
  }; // buildTicketHtml — styles match TicketConfirmScreen :contentReference[oaicite:5]{index=5}

  const handlePrint = async () => {
    try {
      await RNPrint.print({ html: buildTicketHtml() });
    } catch (e: any) {
      Alert.alert('Print', e?.message || 'Unable to open print dialog.');
    }
  };

  const handleEmail = async () => {
    try {
      const html = buildTicketHtml();
      await api.post(`/api/emailTicket/email`, {
        booking_id: booking.booking_id,
        email: booking.contact?.email || '',
        html,
        filename: `BluBus_Ticket_${booking.booking_id}.pdf`,
      });
      Alert.alert('Email', 'Ticket sent to your registered email.');
    } catch (e: any) {
      Alert.alert('Email', e?.response?.data?.message || e?.message || 'Failed to email ticket.');
    }
  };

  /* ---------- Render (identical sections/buttons to TicketConfirmScreen) ---------- */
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

      {/* Booking Details Header */}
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
          Booking Details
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
            value={String(booking.booking_id)}
          />

          <Line
            label="Source"
            value={trip.source_locn}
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
            label="Booked Date/Time"
            value={fmtDT(booking.booked_date_time)}
          />

          <Line
            label="Booking Status"
            value={bookingStatusDerived}
          />

          <Line
            label="Destination"
            value={trip.dest_locn}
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
            label="Reg. Number"
            value={trip.reg_number}
          />

          <Line
            label="Price per Seat"
            value={String(price_per_seat)}
          />

          <Line
            label="Total Cost"
            value={String(total_cost)}
          />

          <Line
            label="Vehicle"
            value={[
              trip.vehicle_make,
              trip.vehicle_model,
            ].filter(Boolean).join(' - ')}
          />

        </View>

        {/* Boarding and Dropping Points */}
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
            Boarding / Dropping
          </Text>

          <Line
            label="Boarding Point"
            value={(booking as any).boarding_point}
          />

          <Line
            label="Dropping Point"
            value={(booking as any).dropping_point}
          />

        </View>

        {/* Contact Summary */}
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
            Contact Details
          </Text>

          <Line
            label="Mobile"
            value={String(booking.contact?.mobile || '')}
          />

          <Line
            label="Email"
            value={String(booking.contact?.email || '')}
          />

        </View>

        {/* Passengers */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 12,
            width: '100%',
          }}
        >

          <View
            style={{
              backgroundColor: '#123B6D',
              paddingVertical: 12,
              paddingHorizontal: 12,
              borderTopLeftRadius: 12,
              borderTopRightRadius: 12,
              width: '100%',
            }}
          >

            <Text
              style={{
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: 16,
                includeFontPadding: true,
                width: '100%',
              }}
            >
              Passenger Details
            </Text>

          </View>

          {loading && (
            <View style={{ padding: 12 }}>
              <Text
                style={{
                  color: '#475569',
                  includeFontPadding: true,
                }}
              >
                Loading…
              </Text>
            </View>
          )}

          {!!err && !loading && (
            <View style={{ padding: 12 }}>
              <Text
                style={{
                  color: '#B91C1C',
                  includeFontPadding: true,
                }}
              >
                {err}
              </Text>
            </View>
          )}

          {!loading && !err && passengers.length === 0 && (
            <View style={{ padding: 12 }}>
              <Text
                style={{
                  color: '#475569',
                  includeFontPadding: true,
                }}
              >
                No passenger records.
              </Text>
            </View>
          )}

          {!loading && !err &&
            passengers.map((p: any, idx: number) => (
              <View
                key={`${p.ticket_id ?? p.seat_no ?? idx}`}
                style={{
                  padding: 12,
                  borderTopWidth: idx ? 1 : 0,
                  borderColor: '#DCE3EC',
                  width: '100%',
                }}
              >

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

              </View>
            ))
          }

        </View>

        {/* Print, Email and Cancel Buttons */}
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 8,
            width: '100%',
          }}
        >

          {/* Print Button */}
          <TouchableOpacity
            onPress={handlePrint}
            style={{
              backgroundColor: '#123B6D',
              paddingVertical: 14,
              paddingHorizontal: 8,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              minWidth: 80,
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
              Print
            </Text>

          </TouchableOpacity>

          {/* Email Button */}
          <TouchableOpacity
            onPress={handleEmail}
            style={{
              backgroundColor: '#123B6D',
              paddingVertical: 14,
              paddingHorizontal: 8,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              minWidth: 80,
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
              Email
            </Text>

          </TouchableOpacity>

          {/* Cancel Button */}
          <TouchableOpacity
            disabled={disableCancel}
            onPress={() =>
              navigation.navigate('TicketCancel', {
                bookingId: String(booking.booking_id),
                booking: {
                  ...booking,
                  trip_id: booking.trip?.trip_id,
                },
                user: {
                  email: booking.contact?.email,
                  mobile: booking.contact?.mobile,
                },
              })
            }
            style={{
              backgroundColor: disableCancel
                ? '#64748B'
                : '#B91C1C',
              paddingVertical: 14,
              paddingHorizontal: 8,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              minWidth: 80,
              minHeight: 48,
              opacity: disableCancel ? 0.6 : 1,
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
              Cancel
            </Text>

          </TouchableOpacity>

        </View>

        {/* Home Button */}
        <TouchableOpacity
          onPress={() => navigation.popToTop()}
          style={{
            backgroundColor: '#475569',
            paddingVertical: 14,
            paddingHorizontal: 12,
            borderRadius: 12,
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
              fontSize: 14,
              includeFontPadding: true,
              textAlign: 'center',
              width: '100%',
            }}
          >
            Home
          </Text>

        </TouchableOpacity>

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


/* Trip Summary, Boarding and Contact Details */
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