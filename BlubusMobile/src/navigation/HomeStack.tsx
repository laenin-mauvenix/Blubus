import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BookTicketScreen from '../screens/BookTicketScreen';
import TripsListScreen from '../screens/TripsListScreen';
import TripDetailsScreen from '../screens/TripDetailsScreen';
import SeatLayoutScreen from '../screens/SeatLayoutScreen';
import PassengerDetailsScreen from '../screens/PassengerDetailsScreen';
import PassengerReviewScreen from '../screens/PassengerReviewScreen';
import TicketConfirmScreen from '../screens/TicketConfirmScreen'; 

export type HomeStackParamList = {
  BookTicket: undefined;
  TripsList: { source: string; destination: string; travelDate: string };
  TripDetails: { trip: any; search: { source: string; destination: string; travelDate: string } };
  SeatLayout: { trip: any };
  PassengerDetails: {
    trip: any;
    selectedSeats: string[]; // seat numbers as strings
    user?: any;
  };
  PassengerReview: {
    trip: any;
    contact: { email: string; mobile: string };
    passengers: Array<{ seatNo: string; fullName: string; age: string; gender: string }>;
    selectedSeats: string[];
  };
  TicketConfirm: { booking: any };
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="BookTicket" component={BookTicketScreen} options={{ title: 'Book Ticket',  headerShown: false }}/>
      <Stack.Screen name="TripsList" component={TripsListScreen} options={{ title: 'Available Trips', headerShown: false }}/>
      <Stack.Screen name="TripDetails" component={TripDetailsScreen} options={{ title: 'Trip Details', headerShown: false }}/>
      <Stack.Screen name="SeatLayout" component={SeatLayoutScreen} options={{ title: 'Seat Layout', headerShown: false }}/>
      <Stack.Screen name="PassengerDetails" component={PassengerDetailsScreen} options={{ title: 'Passenger Details', headerShown: false }}/>
      <Stack.Screen name="PassengerReview" component={PassengerReviewScreen} options={{ title: 'Review & Confirm', headerShown: false }}/>
      <Stack.Screen name="TicketConfirm" component={TicketConfirmScreen} options={{ title: 'Ticket Confirmed', headerShown: false }}/>
    </Stack.Navigator>
  );
}
