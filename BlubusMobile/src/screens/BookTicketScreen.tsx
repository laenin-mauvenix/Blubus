// /screens/BookTicketScreen.tsx
import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  ScrollView,
  RefreshControl,
  TextInput, // ✅ ADDED
  FlatList, // ✅ ADDED
  Pressable, // ✅ ADDED
} from 'react-native';
import axios from 'axios';
import api from '../api/client';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../navigation/HomeStack';
import { API_BASE_URL } from '@env';

type Props = NativeStackScreenProps<HomeStackParamList, 'BookTicket'>;

//const API_BASE_URL = 'https://www.blubus.shop';

export default function BookTicketScreen({ navigation }: Props) {
  const [cities, setCities] = useState<string[]>([]);

  // Empty defaults so UI shows "Select source" / "Select destination"
  const [source, setSource] = useState<string>('');
  const [destination, setDestination] = useState<string>('');

  // ✅ ADDED: type-ahead queries + dropdown visibility
  const [sourceQuery, setSourceQuery] = useState<string>('');
  const [destinationQuery, setDestinationQuery] = useState<string>('');
  const [showSourceList, setShowSourceList] = useState<boolean>(false);
  const [showDestinationList, setShowDestinationList] = useState<boolean>(false);

  const [travelDate, setTravelDate] = useState<Date | null>(null);
  const [showDP, setShowDP] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const normalizeCities = (data: any): string[] => {
    const rawList =
      Array.isArray(data) ? data
      : Array.isArray(data?.cities) ? data.cities
      : Array.isArray(data?.rows) ? data.rows
      : Array.isArray(data?.data) ? data.data
      : [];

    return Array.from(
      new Set(
        rawList
          .map((c: any) =>
            typeof c === 'string'
              ? c
              : c?.city || c?.city_name || c?.name || c?.location || c?.title || ''
          )
          .map((s: string) => s?.trim())
          .filter(Boolean)
      )
    );
  };

  const fetchCities = useCallback(
    async ({ isRefresh = false }: { isRefresh?: boolean } = {}) => {
      try {
        if (isRefresh) setRefreshing(true);
        const { data } = await api.get(`/api/fetchTrips/cities`);
        setCities(normalizeCities(data));
      } catch (err) {
        console.error('cities fetch failed', err);
        setCities([]);
      } finally {
        if (isRefresh) setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchCities();
  }, [fetchCities]);

  // ✅ ADDED: keep queries in sync when selection is made/reset
  useEffect(() => {
    if (source === '') setSourceQuery('');
    else if (sourceQuery !== source) setSourceQuery(source);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source]);

  useEffect(() => {
    if (destination === '') setDestinationQuery('');
    else if (destinationQuery !== destination) setDestinationQuery(destination);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destination]);

  // Pull-to-refresh: also CLEAR selections
  const onRefresh = useCallback(() => {
    // Clear selections immediately
    setSource('');
    setDestination('');
    setTravelDate(null);
    setShowDP(false);

    // ✅ ADDED: clear type-ahead UI state
    setSourceQuery('');
    setDestinationQuery('');
    setShowSourceList(false);
    setShowDestinationList(false);

    // Optionally re-fetch city list (keeps things fresh)
    fetchCities({ isRefresh: true });
  }, [fetchCities]);

  const onSearch = async () => {
    if (!source || !destination || !travelDate) return;
    setLoading(true);
    try {
      navigation.navigate('TripsList', {
        source,
        destination,
        travelDate: travelDate.toISOString().slice(0, 10),
      });
    } finally {
      setLoading(false);
    }
  };

  const minDate = new Date();

  // ✅ ADDED: starts-with filtering (case-insensitive)
  const filteredSourceCities = cities.filter((c) =>
    (c || '').toLowerCase().startsWith((sourceQuery || '').toLowerCase())
  );

  const filteredDestinationCities = cities.filter((c) =>
    (c || '').toLowerCase().startsWith((destinationQuery || '').toLowerCase())
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#f1f5f9' }}
      contentContainerStyle={{ padding: 16 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12 }}>
        <Text style={{ fontWeight: '800', fontSize: 22, marginBottom: 12 }}>
          Welcome to BluBus
        </Text>
        
        <Text style={{ fontWeight: '700', fontSize: 16, marginBottom: 12 }}>
          Search Buses
        </Text>

        <Text style={{ fontWeight: '600' }}>From</Text>

        {/* ✅ CHANGED ONLY THIS DROPDOWN: From (type-ahead) */}
        <View style={{ borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, marginBottom: 10, overflow: 'hidden' }}>
          <TextInput
            value={sourceQuery}
            placeholder="Select source"
            onChangeText={(t) => {
              setSourceQuery(t);
              setSource(t); // keep same behavior: value used on search
              setShowSourceList(true);
            }}
            onFocus={() => {
              setShowSourceList(true);
              setShowDestinationList(false);
            }}
            style={{ paddingHorizontal: 12, paddingVertical: 12 }}
          />

          {showSourceList && sourceQuery !== '' && (
            <View style={{ borderTopWidth: 1, borderTopColor: '#e2e8f0', maxHeight: 220 }}>
              <FlatList
                keyboardShouldPersistTaps="handled"
                data={filteredSourceCities}
                keyExtractor={(item) => `s-${item}`}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => {
                      setSource(item);
                      setSourceQuery(item);
                      setShowSourceList(false);
                    }}
                    style={{ paddingHorizontal: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' }}
                  >
                    <Text>{item}</Text>
                  </Pressable>
                )}
                ListEmptyComponent={
                  <View style={{ paddingHorizontal: 12, paddingVertical: 12 }}>
                    <Text>No matches</Text>
                  </View>
                }
              />
            </View>
          )}
        </View>

        <Text style={{ fontWeight: '600' }}>To</Text>

        {/* ✅ CHANGED ONLY THIS DROPDOWN: To (type-ahead) */}
        <View style={{ borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, marginBottom: 10, overflow: 'hidden' }}>
          <TextInput
            value={destinationQuery}
            placeholder="Select destination"
            onChangeText={(t) => {
              setDestinationQuery(t);
              setDestination(t); // keep same behavior: value used on search
              setShowDestinationList(true);
            }}
            onFocus={() => {
              setShowDestinationList(true);
              setShowSourceList(false);
            }}
            style={{ paddingHorizontal: 12, paddingVertical: 12 }}
          />

          {showDestinationList && destinationQuery !== '' && (
            <View style={{ borderTopWidth: 1, borderTopColor: '#e2e8f0', maxHeight: 220 }}>
              <FlatList
                keyboardShouldPersistTaps="handled"
                data={filteredDestinationCities}
                keyExtractor={(item) => `d-${item}`}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => {
                      setDestination(item);
                      setDestinationQuery(item);
                      setShowDestinationList(false);
                    }}
                    style={{ paddingHorizontal: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' }}
                  >
                    <Text>{item}</Text>
                  </Pressable>
                )}
                ListEmptyComponent={
                  <View style={{ paddingHorizontal: 12, paddingVertical: 12 }}>
                    <Text>No matches</Text>
                  </View>
                }
              />
            </View>
          )}
        </View>

        <Text style={{ fontWeight: '600' }}>Travel Date</Text>
        <TouchableOpacity
          onPress={() => setShowDP(true)}
          style={{
            borderWidth: 1,
            borderColor: '#cbd5e1',
            borderRadius: 10,
            padding: 12,
            marginBottom: 12,
          }}
        >
          <Text>{travelDate ? travelDate.toISOString().slice(0, 10) : 'Select date'}</Text>
        </TouchableOpacity>

        {showDP && (
          <DateTimePicker
            value={travelDate || minDate}
            mode="date"
            minimumDate={minDate}
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            onChange={(evt, date) => {
              setShowDP(false);
              if (date) setTravelDate(date);
            }}
          />
        )}

        <TouchableOpacity
          onPress={onSearch}
          disabled={!source || !destination || !travelDate}
          style={{
            backgroundColor: !source || !destination || !travelDate ? '#94a3b8' : '#0b73ff',
            padding: 14,
            paddingHorizontal: 20,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
            alignSelf: 'stretch',
            minHeight: 48,
          }}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text
              style={{
                color: '#fff',
                fontWeight: '700',
                fontSize: 16,
                fontFamily: 'Roboto-Bold',
                lineHeight: 20,
                paddingRight: 2,
              }}
            >
              Search
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
