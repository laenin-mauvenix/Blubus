// src/screens/HomeScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

export default function HomeScreen({ navigation }: any) {
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [travelDate, setTravelDate] = useState('');

  const onSearch = () => {
    // TODO: call trips search API and navigate to results
    // navigation.navigate('SearchResults', { source, destination, travelDate });
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, backgroundColor: '#f1f5f9', flexGrow: 1 }}>
      {/* Banner */}
      <View style={{ backgroundColor: '#0b73ff', borderRadius: 16, padding: 16, marginBottom: 16 }}>
        <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>Book your next trip</Text>
        <Text style={{ color: 'white', opacity: 0.9, marginTop: 4 }}>Fast • Simple • Reliable</Text>
      </View>

      {/* Search Card */}
      <View style={{ backgroundColor: 'white', borderRadius: 16, padding: 16, elevation: 2, marginBottom: 16 }}>
        <Text style={{ fontWeight: '700', fontSize: 16, marginBottom: 12 }}>Search Buses/Trains</Text>

        <Text style={{ fontWeight: '600', marginBottom: 6 }}>From</Text>
        <TextInput
          placeholder="City / Stop"
          value={source}
          onChangeText={setSource}
          style={{ borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, padding: 10, marginBottom: 10 }}
        />

        <Text style={{ fontWeight: '600', marginBottom: 6 }}>To</Text>
        <TextInput
          placeholder="City / Stop"
          value={destination}
          onChangeText={setDestination}
          style={{ borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, padding: 10, marginBottom: 10 }}
        />

        <Text style={{ fontWeight: '600', marginBottom: 6 }}>Travel Date</Text>
        <TextInput
          placeholder="YYYY-MM-DD"
          value={travelDate}
          onChangeText={setTravelDate}
          style={{ borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, padding: 10, marginBottom: 16 }}
        />

        <TouchableOpacity onPress={onSearch}
          style={{ backgroundColor: '#0b73ff', padding: 14, borderRadius: 12, alignItems: 'center' }}>
          <Text style={{ color: 'white', fontWeight: '700' }}>Search</Text>
        </TouchableOpacity>
      </View>

      {/* Quick actions 
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {[
          { label: 'My Bookings', icon: 'calendar', to: 'Bookings' },
          { label: 'Support', icon: 'help-circle', to: 'Support' },
          { label: 'Profile', icon: 'person', to: 'Profile' },
        ].map(item => (
          <TouchableOpacity
            key={item.label}
            onPress={() => navigation.navigate(item.to)}
            style={{ flex: 1, backgroundColor: 'white', borderRadius: 16, padding: 16, alignItems: 'center', elevation: 1 }}
          >
            <Ionicons name={item.icon as any} size={22} />
            <Text style={{ marginTop: 6, fontWeight: '600' }}>{item.label}</Text>
          </TouchableOpacity>
        ))}
</View> */}
    </ScrollView>
  );
}
