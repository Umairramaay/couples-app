import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, type Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { colors, radii } from '../styles/tokens';
import Btn from '../components/ui/Btn';

export interface SelectedLocation {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

interface Props {
  onSelect: (location: SelectedLocation) => void;
  onCancel: () => void;
  initialLocation?: { latitude: number; longitude: number };
}

const DEFAULT_REGION: Region = {
  latitude: 37.7749,
  longitude: -122.4194,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export default function LocationPickerScreen({ onSelect, onCancel, initialLocation }: Props) {
  const mapRef = useRef<MapView>(null);
  const [region, setRegion] = useState<Region>(
    initialLocation
      ? { ...initialLocation, latitudeDelta: 0.01, longitudeDelta: 0.01 }
      : DEFAULT_REGION
  );
  const [pinCoords, setPinCoords] = useState<{ latitude: number; longitude: number } | null>(
    initialLocation ?? null
  );
  const [pinAddress, setPinAddress] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const results = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
      if (results.length > 0) {
        const r = results[0];
        const parts = [r.name, r.street, r.city, r.region, r.country].filter(Boolean);
        setPinAddress(parts.join(', '));
      }
    } catch {
      setPinAddress('');
    }
  };

  const handleMapPress = async (e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setPinCoords({ latitude, longitude });
    await reverseGeocode(latitude, longitude);
  };

  const handleCurrentLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Location permission is required to use this feature.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const { latitude, longitude } = loc.coords;
      const newRegion: Region = { latitude, longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 };
      setRegion(newRegion);
      setPinCoords({ latitude, longitude });
      mapRef.current?.animateToRegion(newRegion, 600);
      await reverseGeocode(latitude, longitude);
    } catch {
      Alert.alert('Error', 'Could not get your current location.');
    } finally {
      setLocating(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const results = await Location.geocodeAsync(searchQuery.trim());
      if (results.length > 0) {
        const { latitude, longitude } = results[0];
        const newRegion: Region = { latitude, longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 };
        setRegion(newRegion);
        setPinCoords({ latitude, longitude });
        mapRef.current?.animateToRegion(newRegion, 600);
        await reverseGeocode(latitude, longitude);
      } else {
        Alert.alert('Not found', 'No results for that search.');
      }
    } catch {
      Alert.alert('Error', 'Search failed. Try a different query.');
    } finally {
      setSearching(false);
    }
  };

  const handleConfirm = () => {
    if (!pinCoords) return;
    onSelect({
      name: searchQuery.trim() || pinAddress || 'Selected location',
      address: pinAddress,
      latitude: pinCoords.latitude,
      longitude: pinCoords.longitude,
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel} style={styles.cancelBtn}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Pick a location</Text>
        <View style={styles.headerRight} />
      </View>

      {/* search bar */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search for a place…"
          placeholderTextColor={colors.ink4}
          returnKeyType="search"
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity onPress={handleSearch} style={styles.searchBtn} disabled={searching}>
          {searching ? (
            <ActivityIndicator size="small" color={colors.couple} />
          ) : (
            <Text style={styles.searchBtnText}>Go</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        region={region}
        onRegionChangeComplete={setRegion}
        onPress={handleMapPress}
        mapType="standard"
        userInterfaceStyle="dark"
      >
        {pinCoords && (
          <Marker coordinate={pinCoords} pinColor={colors.couple} />
        )}
      </MapView>

      {/* bottom sheet */}
      <View style={styles.bottom}>
        <TouchableOpacity onPress={handleCurrentLocation} style={styles.locBtn} disabled={locating}>
          {locating ? (
            <ActivityIndicator size="small" color={colors.couple} />
          ) : (
            <Text style={styles.locBtnText}>📍 Use current location</Text>
          )}
        </TouchableOpacity>

        {pinAddress ? (
          <Text style={styles.addressText} numberOfLines={2}>{pinAddress}</Text>
        ) : (
          <Text style={styles.hintText}>Tap the map to drop a pin</Text>
        )}

        <Btn
          label="Confirm location"
          onPress={handleConfirm}
          disabled={!pinCoords}
          fullWidth
          style={styles.confirmBtn}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  cancelBtn: { padding: 4 },
  cancelText: { fontSize: 15, color: colors.ink3 },
  title: { fontSize: 16, fontWeight: '600', color: colors.ink },
  headerRight: { width: 56 },
  searchRow: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  searchInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: colors.ink,
    fontSize: 14,
    borderWidth: 1,
    borderColor: colors.ruleSoft,
  },
  searchBtn: {
    backgroundColor: colors.couple,
    borderRadius: radii.sm,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  searchBtnText: { color: colors.paper, fontWeight: '600', fontSize: 14 },
  map: { flex: 1 },
  bottom: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
    padding: 16,
    gap: 10,
  },
  locBtn: {
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: colors.paper2,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  locBtnText: { fontSize: 14, color: colors.couple, fontWeight: '500' },
  addressText: { fontSize: 13, color: colors.ink2, textAlign: 'center', lineHeight: 18 },
  hintText: { fontSize: 13, color: colors.ink4, textAlign: 'center' },
  confirmBtn: { marginTop: 4 },
});
