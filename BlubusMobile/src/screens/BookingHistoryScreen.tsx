// src/screens/BookingHistoryScreen.tsx

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Platform
} from 'react-native';

import {
  useNavigation,
  useFocusEffect,
} from '@react-navigation/native';

import api from '../api/client';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAuth } from '../context/AuthContext';


// ============================================================
// TYPES
// ============================================================

type Tab = 'confirmed' | 'completed' | 'cancelled';


// ============================================================
// DATE / TIME HELPERS
// ============================================================

/**
 * Converts the value returned by the backend into a JavaScript Date.
 *
 * Important:
 * Backend values such as:
 *
 * 2026-07-31T15:00:00.000Z
 *
 * already contain Z, meaning UTC.
 *
 * We MUST NOT remove Z.
 */
const parseDate = (
  value?: string | number | Date
): Date | null => {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  // Already a Date object
  if (value instanceof Date) {
    return Number.isFinite(value.getTime())
      ? value
      : null;
  }

  const date = new Date(value);

  return Number.isFinite(date.getTime())
    ? date
    : null;
};


/**
 * Format date as YYYY-MM-DD using India timezone.
 */
const fmtDate = (
  value?: string | number | Date
) => {
  const date = parseDate(value);

  if (!date) {
    return '';
  }

  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
  }).format(date);
};


/**
 * Format time using India timezone.
 */
const fmtTime = (
  value?: string | number | Date
) => {
  const date = parseDate(value);

  if (!date) {
    return '';
  }

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
};


/**
 * Convert date/time into timestamp.
 */
const getTs = (value?: any): number | null => {
  const date = parseDate(value);

  return date
    ? date.getTime()
    : null;
};


/**
 * Normalize booking status.
 *
 * Example:
 *
 * Confirmed
 * CONFIRMED
 * confirmed
 *
 * all become:
 *
 * confirmed
 */
const norm = (value: any) =>
  String(value ?? '')
    .trim()
    .toLowerCase();


// ============================================================
// SCREEN
// ============================================================

export default function BookingHistoryScreen() {

  const navigation = useNavigation<any>();

  const {
    user: ctxUser,
  } = useAuth();


  // ==========================================================
  // STATE
  // ==========================================================

  const [
    idn,
    setIdn,
  ] = useState<{
    email?: string;
    mobile?: string;
  } | null>(null);


  const [
    tab,
    setTab,
  ] = useState<Tab>('confirmed');


  const [
    rows,
    setRows,
  ] = useState<any[]>([]);


  const [
    loading,
    setLoading,
  ] = useState(true);


  const [
    refreshing,
    setRefreshing,
  ] = useState(false);


  const [
    err,
    setErr,
  ] = useState('');


  const firstLoadRef = useRef(true);


  // ==========================================================
  // GET USER IDENTITY
  // ==========================================================

  useEffect(() => {

    let mounted = true;

    const resolveIdentity = async () => {

      try {

        // ------------------------------------------------------
        // First use AuthContext
        // ------------------------------------------------------

        if (
          ctxUser?.email ||
          ctxUser?.mobile
        ) {

          if (mounted) {
            setIdn({
              email: ctxUser.email,
              mobile: ctxUser.mobile,
            });
          }

          return;
        }


        // ------------------------------------------------------
        // Otherwise check new storage key
        // ------------------------------------------------------

        const rawNew =
          await AsyncStorage.getItem(
            '@blubus:user'
          ).catch(() => null);


        // ------------------------------------------------------
        // Otherwise check old storage key
        // ------------------------------------------------------

        const rawOld =
          !rawNew
            ? await AsyncStorage.getItem(
                'user'
              ).catch(() => null)
            : null;


        // ------------------------------------------------------
        // Parse user
        // ------------------------------------------------------

        const parsed =
          rawNew
            ? JSON.parse(rawNew)
            : rawOld
              ? JSON.parse(rawOld)
              : null;


        const userObj =
          parsed?.user
            ? parsed.user
            : parsed;


        if (mounted) {

          setIdn(
            userObj
              ? {
                  email: userObj.email,
                  mobile: userObj.mobile,
                }
              : null
          );

        }

      } catch (error) {

        console.error(
          'Failed to resolve user identity:',
          error
        );

        if (mounted) {
          setIdn(null);
        }
      }
    };


    resolveIdentity();


    return () => {
      mounted = false;
    };

  }, [
    ctxUser?.email,
    ctxUser?.mobile,
  ]);



  // ==========================================================
  // LOAD BOOKING DATA
  // ==========================================================

  const loadData = useCallback(
    async ({
      isRefresh = false,
    }: {
      isRefresh?: boolean;
    } = {}) => {

      // ------------------------------------------------------
      // No user identity
      // ------------------------------------------------------

      if (
        !idn?.email &&
        !idn?.mobile
      ) {
        return;
      }


      try {

        // ----------------------------------------------------
        // Loading state
        // ----------------------------------------------------

        if (isRefresh) {

          setRefreshing(true);

        } else if (firstLoadRef.current) {

          setLoading(true);

        }


        setErr('');


        // ----------------------------------------------------
        // API CALL
        //
        // IMPORTANT:
        // This API is NOT dependent on the selected tab.
        //
        // Therefore changing:
        //
        // Upcoming -> Completed -> Cancelled
        //
        // does NOT call the API again.
        // ----------------------------------------------------

        const response =
          await api.get(
            '/api/bookingHistory',
            {
              params: {
                email: idn?.email,
                mobile: idn?.mobile,
              },
            }
          );


        // ----------------------------------------------------
        // Read API response
        // ----------------------------------------------------

        const raw =
          response?.data;


        const data: any[] =
          Array.isArray(raw)
            ? raw
            : raw?.rows ||
              raw?.data ||
              [];


        // ----------------------------------------------------
        // REMOVE DUPLICATE BOOKING IDS
        //
        // Example:
        //
        // 66
        // 66
        //
        // becomes:
        //
        // 66
        //
        // ----------------------------------------------------

        const uniqueMap =
          new Map<string, any>();


        for (const item of data) {

          const bookingId =
            String(
              item?.booking_id ?? ''
            );


          // If booking_id exists
          if (bookingId) {

            // Keep the first record
            if (!uniqueMap.has(bookingId)) {

              uniqueMap.set(
                bookingId,
                item
              );

            }

          } else {

            // If there is no booking ID,
            // keep the record using a unique fallback.
            const fallbackKey =
              `${item?.trip_id ?? ''}-${item?.booked_date_time ?? Math.random()}`;

            uniqueMap.set(
              fallbackKey,
              item
            );
          }
        }


        const uniqueData =
          Array.from(
            uniqueMap.values()
          );


        // ----------------------------------------------------
        // SORT BOOKINGS BY DEPARTURE TIME
        //
        // Latest/future trips are shown first.
        // ----------------------------------------------------

        uniqueData.sort(
          (a, b) => {

            const aTime =
              getTs(
                a?.departure_time ??
                a?.departure_date
              ) ?? 0;


            const bTime =
              getTs(
                b?.departure_time ??
                b?.departure_date
              ) ?? 0;


            return bTime - aTime;
          }
        );


        // ----------------------------------------------------
        // SAVE DATA
        // ----------------------------------------------------

        setRows(uniqueData);


        console.log(
          'Booking history loaded:',
          uniqueData
        );


      } catch (error: any) {

        console.error(
          'Booking history fetch failed:',
          error?.message || error
        );


        setErr(
          'Failed to load bookings.'
        );


      } finally {

        if (isRefresh) {

          setRefreshing(false);

        }


        if (firstLoadRef.current) {

          firstLoadRef.current = false;

          setLoading(false);

        }

      }

    },
    [
      idn?.email,
      idn?.mobile,
    ]
  );



  // ==========================================================
  // FIRST LOAD / IDENTITY CHANGE
  // ==========================================================

  useEffect(() => {

    loadData();

  }, [
    loadData,
  ]);



  // ==========================================================
  // RELOAD WHEN SCREEN GETS FOCUS
  // ==========================================================

  useFocusEffect(
    useCallback(() => {

      if (
        idn?.email ||
        idn?.mobile
      ) {

        loadData();

      }

    }, [
      idn?.email,
      idn?.mobile,
      loadData,
    ])
  );



  // ==========================================================
  // PULL TO REFRESH
  // ==========================================================

  const onRefresh =
    useCallback(() => {

      loadData({
        isRefresh: true,
      });

    }, [
      loadData,
    ]);



  // ==========================================================
  // FILTER BOOKINGS FOR THREE TABS
  // ==========================================================

  const filtered =
    useMemo(() => {

      /*
       * Current device timestamp.
       *
       * Date.now() is an absolute timestamp.
       * The comparison therefore works correctly with
       * backend UTC timestamps.
       */
      const now =
        Date.now();


      return rows.filter(
        (booking) => {

          const status =
            norm(
              booking?.booking_status
            );


          // ==================================================
          // CANCELLED TAB
          // ==================================================
          //
          // If database says:
          //
          // Cancelled
          //
          // show it in Cancelled.
          //
          // Date does not matter.
          // ==================================================

          if (
            tab === 'cancelled'
          ) {

            return (
              status === 'cancelled'
            );

          }


          // ==================================================
          // UPCOMING / COMPLETED
          // ==================================================
          //
          // These tabs only contain active bookings.
          // ==================================================

          const isActiveBooking =
            status === 'confirmed' ||
            status === 'partially cancelled';


          if (!isActiveBooking) {

            return false;

          }


          // ==================================================
          // GET ARRIVAL TIME
          // ==================================================
          //
          // Arrival time is the primary value used to decide
          // whether a trip is completed or upcoming.
          // ==================================================

          const arrivalTs =
            getTs(
              booking?.arrival_time
            );


          // ==================================================
          // FALLBACK TO DEPARTURE TIME
          // ==================================================

          const departureTs =
            getTs(
              booking?.departure_time
            );


          const tripTs =
            arrivalTs ??
            departureTs;


          // --------------------------------------------------
          // No valid date
          // --------------------------------------------------
          //
          // We cannot safely classify it.
          // Do NOT automatically put it into Upcoming.
          // --------------------------------------------------

          if (tripTs === null) {

            return false;

          }


          // ==================================================
          // UPCOMING
          // ==================================================
          //
          // Trip arrival is in the future.
          // ==================================================

          if (
            tab === 'confirmed'
          ) {

            return (
              tripTs > now
            );

          }


          // ==================================================
          // COMPLETED
          // ==================================================
          //
          // Trip arrival is now or in the past.
          // ==================================================

          if (
            tab === 'completed'
          ) {

            return (
              tripTs <= now
            );

          }


          return false;

        }
      );

    }, [
      rows,
      tab,
    ]);



  // ==========================================================
  // CARD RENDERER
  // ==========================================================

  const renderItem =
    useCallback(
      ({
        item,
      }: {
        item: any;
      }) => {

        // ----------------------------------------------------
        // Basic information
        // ----------------------------------------------------

        const source =
          item?.source ??
          item?.source_locn ??
          '';


        const destination =
          item?.destination ??
          item?.dest_locn ??
          '';


        // ----------------------------------------------------
        // Dates
        // ----------------------------------------------------

        const departureDate =
          fmtDate(
            item?.departure_time ??
            item?.departure_date
          );


        const arrivalDate =
          fmtDate(
            item?.arrival_time ??
            item?.arrival_date
          );


        // ----------------------------------------------------
        // Times
        // ----------------------------------------------------

        const departureTime =
          fmtTime(
            item?.departure_time ??
            item?.departure_date
          );


        const arrivalTime =
          fmtTime(
            item?.arrival_time ??
            item?.arrival_date
          );


        // ----------------------------------------------------
        // Status
        // ----------------------------------------------------

        const status =
          String(
            item?.booking_status ?? ''
          ).toUpperCase() || '—';


        // ----------------------------------------------------
        // Price
        // ----------------------------------------------------

        const totalCost =
          item?.total_cost ??
          item?.total_fare ??
          item?.amount ??
          item?.price ??
          item?.price_inr ??
          item?.fare ??
          '—';


        // ----------------------------------------------------
        // Render card
        // ----------------------------------------------------

        return (
  <TouchableOpacity
    activeOpacity={0.85}
    onPress={() =>
      navigation.navigate('TicketDetails', {
        bookingId: String(item?.booking_id),
        booking: item,
        user: idn,
      })
    }
    style={{
      backgroundColor: '#FFFFFF',
      borderRadius: 12,
      padding: 12,
      width: '100%',
      shadowColor: '#000000',
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 1,
    }}
  >

    {/* Booking ID and Status */}
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        width: '100%',
      }}
    >
      <Text
        style={{
          flex: 1,
          minWidth: 0,
          fontWeight: '700',
          fontSize: 14,
          color: '#102D50',
          includeFontPadding: true,
        }}
      >
        Booking ID: {String(item?.booking_id)}
      </Text>

      <Text
        style={{
          flex: 0.8,
          minWidth: 0,
          textAlign: 'right',
          fontWeight: '700',
          fontSize: 12,
          fontFamily:
            Platform.OS === 'android'
              ? 'sans-serif'
              : undefined,
          color: '#102D50',
          includeFontPadding: true,
          paddingRight: 4,
        }}
      >
        {status}
      </Text>
    </View>

    {/* Source, Destination and Price */}
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        marginTop: 4,
        width: '100%',
      }}
    >
      <Text
        style={{
          flex: 2,
          minWidth: 0,
          fontWeight: '700',
          fontSize: 14,
          color: '#102D50',
          includeFontPadding: true,
        }}
      >
        {source} {'\u2192'} {destination}
      </Text>

      <Text
        style={{
          flex: 1,
          minWidth: 0,
          textAlign: 'right',
          fontWeight: '700',
          fontSize: 14,
          color: '#102D50',
          includeFontPadding: true,
          paddingRight: 4,
        }}
      >
        {'₹\u00A0'}{String(totalCost)}
      </Text>
    </View>

    {/* Departure and Arrival Date */}
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: 4,
        width: '100%',
      }}
    >
      <Text
        style={{
          flex: 1,
          minWidth: 0,
          fontSize: 13,
          color: '#475569',
          includeFontPadding: true,
        }}
      >
        {departureDate} - {arrivalDate}
      </Text>
    </View>

    {/* Departure and Arrival Time */}
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: 2,
        width: '100%',
      }}
    >
      <Text
        style={{
          flex: 1,
          minWidth: 0,
          fontSize: 13,
          color: '#475569',
          includeFontPadding: true,
        }}
      >
        {departureTime} - {arrivalTime}
      </Text>
    </View>

    </TouchableOpacity>
    );
   },
    [navigation, idn]
 );



  // ==========================================================
  // MAIN UI
  // ==========================================================

    // ==========================================================
  // MAIN UI
  // ==========================================================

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
          width: '100%',
          minHeight: 54,
        }}
      >

        {/* Left - BluBus */}
        <Text
          style={{
            flex: 1,
            minWidth: 0,
            fontSize: 17,
            fontWeight: '700',
            fontFamily:
              Platform.OS === 'android'
                ? 'sans-serif'
                : undefined,
            color: '#102D50',
            includeFontPadding: true,
            textAlign: 'left',
            paddingRight: 4,
          }}
        >
          BluBus
        </Text>

        {/* Center - Bookings */}
        <Text
          style={{
            flex: 1,
            minWidth: 0,
            fontSize: 14,
            fontWeight: '700',
            fontFamily:
              Platform.OS === 'android'
                ? 'sans-serif'
                : undefined,
            color: '#102D50',
            includeFontPadding: true,
            textAlign: 'center',
            paddingHorizontal: 2,
          }}
        >
          Bookings
        </Text>

        {/* Right - Tagline */}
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

      {/* Main Content */}
      <View
        style={{
          flex: 1,
          minHeight: 0,
          paddingHorizontal: 12,
          paddingTop: 12,
        }}
      >

        {!idn?.email && !idn?.mobile ? (

          <Text
            style={{
              textAlign: 'center',
              color: '#CBD5E1',
              fontSize: 14,
              marginTop: 16,
              paddingHorizontal: 12,
              includeFontPadding: true,
            }}
          >
            Please log in to view your booking history.
          </Text>

        ) : (

          <>

            {/* Booking Tabs */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'stretch',
                justifyContent: 'space-between',
                gap: 6,
                marginBottom: 12,
                width: '100%',
              }}
            >

              <TabPill
                label="Upcoming"
                active={tab === 'confirmed'}
                onPress={() => setTab('confirmed')}
              />

              <TabPill
                label="Completed"
                active={tab === 'completed'}
                onPress={() => setTab('completed')}
              />

              <TabPill
                label="Cancelled"
                active={tab === 'cancelled'}
                onPress={() => setTab('cancelled')}
              />

            </View>

            {/* Loading */}
            {loading ? (

              <View
                style={{
                  flex: 1,
                  paddingTop: 24,
                  alignItems: 'center',
                }}
              >
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              </View>

            ) : err ? (

              /* Error */
              <Text
                style={{
                  color: '#FCA5A5',
                  textAlign: 'center',
                  marginTop: 12,
                  fontSize: 14,
                  paddingHorizontal: 8,
                  includeFontPadding: true,
                }}
              >
                {err}
              </Text>

            ) : (

              /* Booking List */
              <FlatList
                style={{
                  flex: 1,
                  backgroundColor: '#0D2545',
                }}

                data={filtered}

                keyExtractor={(item, index) =>
                  String(item?.booking_id ?? index)
                }

                renderItem={renderItem}

                ItemSeparatorComponent={() => (
                  <View style={{ height: 8 }} />
                )}

                contentContainerStyle={{
                  flexGrow: 1,
                  paddingVertical: 8,
                  paddingBottom: 20,
                  justifyContent:
                    filtered.length === 0
                      ? 'center'
                      : 'flex-start',
                }}

                ListEmptyComponent={
                  <Text
                    style={{
                      textAlign: 'center',
                      color: '#CBD5E1',
                      fontSize: 14,
                      marginTop: 16,
                      paddingHorizontal: 12,
                      includeFontPadding: true,
                    }}
                  >
                    No bookings found.
                  </Text>
                }

                refreshing={refreshing}

                onRefresh={onRefresh}

                showsVerticalScrollIndicator={true}
              />

            )}

          </>

        )}

      </View>

      {/* BluBus Footer */}
      <View
        style={{
          backgroundColor: '#0D2545',
          paddingVertical: 12,
          paddingHorizontal: 12,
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

    </View>
  );
}


// ============================================================
// TAB PILL
// ============================================================

function TabPill({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        flex: 1,
        minWidth: 0,
        minHeight: 48,
        paddingVertical: 12,
        paddingHorizontal: 4,
        borderRadius: 30,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: active
          ? '#123B6D'
          : '#FFFFFF',
        borderColor: active
          ? '#123B6D'
          : '#DCE3EC',
      }}
    >
      <Text
        style={{
          fontWeight: '700',
          fontSize: 13,
          color: active
            ? '#FFFFFF'
            : '#102D50',
          includeFontPadding: true,
          textAlign: 'center',
          width: '100%',
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}