import React, { useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import AddressSearch from '../components/AddressSearch';
import { useRoute } from '../context/RouteContext';

export default function MapScreen() {
  const { addresses, addAddress, routeCoords } = useRoute();
  const mapRef = useRef(null);

  const handleSelect = async (item) => {
    try {
      const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?place_id=${item.id}&key=YOUR_API_KEY`);
      const json = await res.json();
      const loc = json.results[0].geometry.location;
      const address = {
        id: item.id,
        description: item.description,
        location: { latitude: loc.lat, longitude: loc.lng }
      };
      addAddress(address);
      mapRef.current.animateToRegion({
        latitude: loc.lat,
        longitude: loc.lng,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    } catch (e) {
      // ignore
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <MapView style={{ flex: 1 }} ref={mapRef}>
        {addresses.map((a, idx) => (
          <Marker key={a.id} coordinate={a.location} title={`${idx + 1}. ${a.description}`} />
        ))}
        {routeCoords.length > 0 && (
          <Polyline coordinates={routeCoords} strokeWidth={4} strokeColor="blue" />
        )}
      </MapView>
      <View style={styles.searchContainer}>
        <AddressSearch onSelect={handleSelect} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white'
  }
});
