// src/screens/TicketConfirmScreen.tsx
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../navigation/HomeStack';
import RNPrint from 'react-native-print';
//import RNHTMLtoPDF from 'react-native-html-to-pdf';

import RNFS from 'react-native-fs';

import axios from 'axios';
import api from '../api/client';
import { API_BASE_URL } from '@env';

// Layout/fields mirror your web TicketDetailsPage.js  (print/email HTML uses same fields)  [ref]
//
// - Structure & field selection adapted from TicketDetailsPage.js (web)  :contentReference[oaicite:3]{index=3}
//
// Email flows follow axios pattern as in EmailOtpLoginScreen.tsx              :contentReference[oaicite:4]{index=4}

// remove: import RNHTMLtoPDF from 'react-native-html-to-pdf';
let RNHTMLtoPDF: any;
try {
  // works with both CJS and ESM default exports
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mod = require('react-native-html-to-pdf');
  RNHTMLtoPDF = mod?.default ?? mod;
} catch (e) {
  RNHTMLtoPDF = undefined;
}


type Props = NativeStackScreenProps<HomeStackParamList, 'TicketConfirm'>;

//const API_BASE_URL = 'https://www.blubus.shop'; // adjust if needed

const parseAsISTWallClock = (value?: string | Date) => {
  if (!value) return null;

  // If already a Date object, use it directly
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? null : value;
  }

  let s = String(value);

  // Handle ISO UTC strings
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

const fmtDate = (v?: string) => {
  const d = parseAsISTWallClock(v);
  if (!d) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
  }).format(d); // YYYY-MM-DD
};

const fmtTime = (v?: string) => {
  const d = parseAsISTWallClock(v);
  if (!d) return '';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(d);
};

const fmtDT = (v?: Date | string) => {
  const d = parseAsISTWallClock(v);
  if (!d) return '';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(d);
};



export default function TicketConfirmScreen({ route, navigation }: Props) {
  const booking = route.params?.booking;
  if (!booking) return null;

  const { trip, contact, passengers, total_cost, price_per_seat, booking_id } = booking;

  // Build HTML (mirrors TicketDetailsPage.js layout/fields)
  const buildTicketHtml = () => {
	  
	  {/*	  
    const styles = `
      body { font-family: -apple-system, Roboto, Arial, sans-serif; color: #111827; }
      .wrap { width: 840px; margin: 0 auto; }
      h1, h2, h3 { text-align: center; margin: 0; }
      h1 { font-size: 24px; }
      h2 { font-size: 18px; margin-top: 6px; }
      .card { background: #fff; border: 1px solid #e7eef6; border-radius: 8px; padding: 12px; margin: 10px 0; }
      .two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; }
      .line { display:grid; grid-template-columns: 150px 1fr; gap:8px; margin-bottom:8px; }
      .th { background:#0b66d6; color:#fff; display:grid; grid-template-columns:100px 1fr 70px 60px 80px 120px; padding:10px 12px; font-weight:600; }
      .row { display:grid; grid-template-columns:100px 1fr 70px 60px 80px 120px; padding:10px 12px; border-top:1px solid #e9eef6; }
      .center { text-align:center; }
    `;

	  */}
	  
		const styles = `
	@page {           /* printer/PDF margins */
		size: auto;
		margin: 14mm 12mm;   /* top/bottom 14mm, left/right 12mm */
	}
	
	html, body {
		margin: 0;
		padding: 0;
		background: #ffffff;
		font-family: -apple-system, Roboto, Arial, sans-serif;
		color: #111827;
	}
	
	/* main content container — narrower and padded */
	.wrap {
		max-width: 720px;     /* was 840px, shrink to avoid edge-touch */
		margin: 0 auto;       /* center on page */
		padding: 16px 24px;   /* extra left/right breathing room */
		box-sizing: border-box;
	}
	
	h1, h2, h3 { text-align: center; margin: 0; }
	h1 { font-size: 24px; }
	h2 { font-size: 18px; margin-top: 6px; }
	
	.card { background: #fff; border: 1px solid #e7eef6; border-radius: 8px; padding: 12px; margin: 10px 0; }
	.two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; }
	.line { display:grid; grid-template-columns: 150px 1fr; gap:8px; margin-bottom:8px; }
	
	.th { background:#0b66d6; color:#fff; display:grid; grid-template-columns:100px 1fr 70px 60px 80px 120px; padding:10px 12px; font-weight:600; }
	.row { display:grid; grid-template-columns:100px 1fr 70px 60px 80px 120px; padding:10px 12px; border-top:1px solid #e9eef6; }
	
	.center { text-align:center; }
	`;
	

    const safe = (v: any) => (v == null ? '' : String(v));

    const summaryLeft = [
      ['Booking ID', booking_id],
      ['Source', trip.source_locn],
      ['Departure Date', fmtDate(trip.departure_date || trip.departure_time)],
      ['Departure Time', fmtTime(trip.departure_time)],
      ['Service No', trip.service_no],
      ['Service Type', trip.service_type],
      ['AC Coach', trip.ac_coach],
      ['Trip No', trip.trip_id],
      ['Booked Date/Time', fmtDT(new Date())],
    ];

    const summaryRight = [
      ['Booking Status', 'Confirmed'],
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
            <div>${safe(p.fullName ?? p.passenger_name)}</div>
            <div>${safe(p.seatNo ?? p.seat_no)}</div>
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

              <div><b>Boarding Point:</b> ${safe(contact?.boarding_point)}</div>
              <div><b>Dropping Point:</b> ${safe(contact?.dropping_point)}</div>
              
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
  };

  const handlePrint = async () => {
    try {
      const html = buildTicketHtml();
      await RNPrint.print({ html }); // opens native print dialog (user can Print or Save as PDF)
    } catch (e: any) {
      Alert.alert('Print', e?.message || 'Unable to open print dialog.');
    }
  };

  {/*
  const handleEmail = async () => {
    try {
      const html = buildTicketHtml();

      // Generate a PDF file from the HTML (saved in app's Documents)
      const { filePath, base64 } = await RNHTMLtoPDF.convert({
        html,
        fileName: `BluBus_Ticket_${booking_id}`,
        base64: true,
      });

      if (!base64) {
        Alert.alert('Email', 'Failed to create PDF.');
        return;
      }

      // Send to your backend to email the PDF to the registered user
      await axios.post(`${API_BASE_URL}/api/tickets/email`, {
        booking_id,
        email: contact?.email,
        pdf_base64: base64,
        filename: `BluBus_Ticket_${booking_id}.pdf`,
      });

      Alert.alert('Email', 'Ticket sent to your registered email.');
    } catch (e: any) {
      Alert.alert('Email', e?.response?.data?.message || e?.message || 'Failed to email ticket.');
    }
  };
  */}
  

const handleEmail = async () => {
  try {
    const html = buildTicketHtml();
    await api.post(`/api/emailTicket/email`, {
      booking_id,
      email: contact?.email,
      html,                                      
      filename: `BluBus_Ticket_${booking_id}.pdf`
    });
    Alert.alert('Email', 'Ticket sent to your registered email.');
  } catch (e: any) {
    Alert.alert('Email', e?.response?.data?.message || e?.message || 'Failed to email ticket.');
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

        <Line
          label="Booking ID"
          value={String(booking_id)}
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
          value={trip.ac_coach}
        />

        <Line
          label="Trip No"
          value={String(trip.trip_id)}
        />

        <Line
          label="Booked Date/Time"
          value={fmtDT(new Date())}
        />

        <Line
          label="Booking Status"
          value="Confirmed"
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
          value={`${trip.vehicle_make} - ${trip.vehicle_model}`}
        />

      </View>

      {/* Boarding and Dropping */}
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

        <Line
          label="Boarding Point"
          value={contact.boarding_point}
        />

        <Line
          label="Dropping Point"
          value={contact.dropping_point}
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
            width: '100%',
            includeFontPadding: true,
          }}
        >
          Contact Details
        </Text>

        <Line
          label="Mobile"
          value={contact.mobile}
        />

        <Line
          label="Email"
          value={contact.email}
        />

      </View>

      {/* Passengers */}
      <View
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 12,
          padding: 0,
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
              paddingRight: 4,
            }}
          >
            Passenger Details
          </Text>

        </View>

        {passengers.map((p: any, idx: number) => (
          <View
            key={`${p.ticket_id}-${p.seatNo}-${idx}`}
            style={{
              padding: 12,
              borderTopWidth: idx ? 1 : 0,
              borderColor: '#DCE3EC',
              width: '100%',
            }}
          >

            <Row
              label="Ticket ID"
              value={String(p.ticket_id)}
            />

            <Row
              label="Passenger Name"
              value={p.fullName}
            />

            <Row
              label="Seat No"
              value={String(p.seatNo)}
            />

            <Row
              label="Age"
              value={String(p.age)}
            />

            <Row
              label="Gender"
              value={p.gender}
            />

            <Row
              label="Ticket Status"
              value="Confirmed"
            />

          </View>
        ))}

      </View>

      {/* Print and Email Buttons */}
      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          width: '100%',
        }}
      >

        {/* Print Button */}
        <TouchableOpacity
          onPress={handlePrint}
          style={{
            backgroundColor: '#123B6D',
            paddingVertical: 14,
            paddingHorizontal: 10,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,
            minWidth: 0,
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
              paddingHorizontal: 6,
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
            paddingHorizontal: 10,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,
            minWidth: 0,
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
              paddingHorizontal: 6,
            }}
          >
            Email
          </Text>

        </TouchableOpacity>

      </View>

      {/* Home Button */}
      <TouchableOpacity
        onPress={() => navigation.popToTop()}
        style={{
          backgroundColor: '#475569',
          paddingVertical: 14,
          paddingHorizontal: 16,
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
          Home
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


/* Trip Summary, Boarding and Contact Rows */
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
          fontSize: 14,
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
          fontSize: 14,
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


/* Passenger Details Rows */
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
          fontSize: 14,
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
          fontSize: 14,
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

