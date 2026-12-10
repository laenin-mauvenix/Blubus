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
 	<View style={{ flex: 1, backgroundColor: '#0D2545' }}>

    {/* Header */}
    <View
      style={{
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 16,
      }}
    >
      <Text
        style={{
          fontSize: 24,
          fontWeight: '700',
          fontFamily: Platform.OS === 'android'
            ? 'sans-serif'
            : undefined,
          color: '#102D50',
          includeFontPadding: true,
          flex: 1,
          paddingRight: 10,
          textAlign: 'left',
        }}
      >
        BluBus
      </Text>

      <Text
        style={{
          fontSize: 11,
          color: '#64748B',
          flex: 1,
          textAlign: 'right',
          includeFontPadding: true,
          paddingRight: 4,
        }}
      >
        Your journey, our priority
      </Text>
    </View>
    <ScrollView
      style={{ flex: 1, backgroundColor: '#0D2545' }}
      contentContainerStyle={{ flexGrow: 1, padding: 16 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} 
		   colors={['#123B6D']}
          tintColor="#FFFFFF"
		/>
      }
    >
      <View
		  style={{
			backgroundColor: '#FFFFFF',
			borderRadius: 16,
			padding: 16,
			marginBottom: 12,
			width: '100%',
		  }}
		>
		  <Text
			style={{
			  fontWeight: '800',
			  fontSize: 22,
			  marginBottom: 12,
			  color: '#102D50',
			  width: '100%',
			  includeFontPadding: true,
			  paddingRight: 6,
			}}
		  >
			Welcome to BluBus
		  </Text>

		  <Text
			style={{
			  fontWeight: '700',
			  fontSize: 16,
			  marginBottom: 12,
			  color: '#102D50',
			  width: '100%',
			  includeFontPadding: true,
			  paddingRight: 6,
			}}
		  >
			Search Buses
		  </Text>

        <Text style={{
		  fontWeight: '600',
		  fontSize: 14,
		  color: '#102D50',
		  marginBottom: 6,
		  width: '100%',
		  includeFontPadding: true,
		  paddingRight: 4,
		}}>From</Text>

        {/* ✅ CHANGED ONLY THIS DROPDOWN: From (type-ahead) */}
        <View
		  style={{
			borderWidth: 1,
			borderColor: '#DCE3EC',
			borderRadius: 10,
			marginBottom: 10,
			backgroundColor: '#F3F6FA',
			width: '100%',
		  }}
		>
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
            style={{
			  paddingHorizontal: 12,
			  paddingVertical: 12,
			  color: '#102D50',
			  fontSize: 14,
			  width: '100%',
			  minHeight: 48,
			  includeFontPadding: true,
			}}
			placeholderTextColor="#64748B"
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
                    <Text
					  style={{
						color: '#102D50',
						fontSize: 14,
						width: '100%',
						includeFontPadding: true,
						paddingRight: 4,
					  }}
					>
					  {item}
					</Text>
                  </Pressable>
                )}
                ListEmptyComponent={
                  <View style={{ paddingHorizontal: 12, paddingVertical: 12 }}>
                    <Text
					  style={{
						color: '#64748B',
						width: '100%',
						includeFontPadding: true,
					  }}
					>
					  No matches
					</Text>
                  </View>
                }
              />
            </View>
          )}
        </View>

        <Text style={{
		  fontWeight: '600',
		  fontSize: 14,
		  color: '#102D50',
		  marginBottom: 6,
		  width: '100%',
		  includeFontPadding: true,
		  paddingRight: 4,
		}}>To</Text>

        {/* ✅ CHANGED ONLY THIS DROPDOWN: To (type-ahead) */}
        <View
		  style={{
			borderWidth: 1,
			borderColor: '#DCE3EC',
			borderRadius: 10,
			marginBottom: 10,
			backgroundColor: '#F3F6FA',
			width: '100%',
		  }}
		>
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
            style={{
			  paddingHorizontal: 12,
			  paddingVertical: 12,
			  color: '#102D50',
			  fontSize: 14,
			  width: '100%',
			  minHeight: 48,
			  includeFontPadding: true,
			}}
			placeholderTextColor="#64748B"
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
                    <Text
					  style={{
						color: '#102D50',
						fontSize: 14,
						width: '100%',
						includeFontPadding: true,
						paddingRight: 4,
					  }}
					>
					  {item}
					</Text>
                  </Pressable>
                )}
                ListEmptyComponent={
                  <View style={{ paddingHorizontal: 12, paddingVertical: 12 }}>
                    <Text
					  style={{
						color: '#64748B',
						width: '100%',
						includeFontPadding: true,
					  }}
					>
					  No matches
					</Text>
                  </View>
                }
              />
            </View>
          )}
        </View>

        <Text style={{
		  fontWeight: '600',
		  fontSize: 14,
		  color: '#102D50',
		  marginBottom: 6,
		  width: '100%',
		  includeFontPadding: true,
		  paddingRight: 4,
		}}>Travel Date</Text>
        <TouchableOpacity
		  onPress={() => setShowDP(true)}
		  style={{
			borderWidth: 1,
			borderColor: '#DCE3EC',
			borderRadius: 10,
			padding: 12,
			marginBottom: 12,
			backgroundColor: '#F3F6FA',
			width: '100%',
			minHeight: 48,
			justifyContent: 'center',
		  }}
		>
		  <Text
			style={{
			  color: travelDate ? '#102D50' : '#64748B',
			  fontSize: 14,
			  width: '100%',
			  includeFontPadding: true,
			  paddingRight: 4,
			}}
		  >
			{travelDate
			  ? travelDate.toISOString().slice(0, 10)
			  : 'Select date'}
		  </Text>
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
			backgroundColor:
			  !source || !destination || !travelDate
				? '#94A3B8'
				: '#123B6D',

			padding: 14,
			paddingHorizontal: 20,
			borderRadius: 12,
			alignItems: 'center',
			justifyContent: 'center',
			alignSelf: 'stretch',
			width: '100%',
			minHeight: 48,
		  }}
		>
		  {loading ? (
			<ActivityIndicator color="#FFFFFF" />
		  ) : (
			<Text
			  style={{
				color: '#FFFFFF',
				fontWeight: '700',
				fontSize: 16,
				fontFamily: Platform.OS === 'android'
				  ? 'sans-serif'
				  : undefined,
				includeFontPadding: true,
				width: '100%',
				textAlign: 'center',
				paddingHorizontal: 10,
			  }}
			>
			  Search
			</Text>
		  )}
		</TouchableOpacity>
      </View>
	  
	  {/* Footer */}
      <View
        style={{
          marginTop: 'auto',
          paddingTop: 20,
          paddingBottom: 8,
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
