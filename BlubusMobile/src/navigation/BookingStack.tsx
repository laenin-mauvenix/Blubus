// src/navigation/BookingStack.tsx
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import BookingHistoryScreen from '../screens/BookingHistoryScreen';
import TicketDetailsScreen from '../screens/TicketDetailsScreen';
import TicketCancelScreen from '../screens/TicketCancelScreen';

export type BookingStackParamList = {
  BookingHistory: undefined;
  TicketDetails: { bookingId: string; booking?: any; user?: { email?: string; mobile?: string } };
  TicketCancel: { bookingId: string; booking?: any; user?: { email?: string; mobile?: string } };
};

const Stack = createNativeStackNavigator<BookingStackParamList>();

export default function BookingStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="BookingHistory"
        component={BookingHistoryScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TicketDetails"
        component={TicketDetailsScreen}
        options={{ title: 'Booking Details', headerShown: false, }}
      />
      <Stack.Screen
        name="TicketCancel"
        component={TicketCancelScreen}
        options={{ title: 'Cancel Tickets', headerShown: false, }}
      />
    </Stack.Navigator>
  );
}
