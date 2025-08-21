import React, { createContext, useContext, useState } from 'react';
import { Alert } from 'react-native';

const RouteContext = createContext();

export const RouteProvider = ({ children }) => {
  const [addresses, setAddresses] = useState([]); // {id, description, location}
  const [routeCoords, setRouteCoords] = useState([]);

  const addAddress = (address) => {
    setAddresses((prev) => [...prev, address]);
  };

  const buildRoute = async () => {
    if (addresses.length < 2) {
      Alert.alert('Need at least two stops to build route');
      return;
    }
    try {
      const origin = addresses[0].location;
      const waypoints = addresses.slice(1).map((a) => `${a.location.latitude},${a.location.longitude}`).join('|');
      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.latitude},${origin.longitude}&destination=${addresses[addresses.length-1].location.latitude},${addresses[addresses.length-1].location.longitude}&waypoints=optimize:true|${waypoints}&key=YOUR_API_KEY`;
      const res = await fetch(url);
      const json = await res.json();
      const order = json.routes[0].waypoint_order;
      // reorder addresses based on waypoint order
      const ordered = [addresses[0], ...order.map(i => addresses[i+1]), addresses[addresses.length-1]];
      setAddresses(ordered);
      const coords = decodePolyline(json.routes[0].overview_polyline.points);
      setRouteCoords(coords);
    } catch (e) {
      Alert.alert('Failed to build route');
    }
  };

  return (
    <RouteContext.Provider value={{ addresses, addAddress, buildRoute, routeCoords }}>
      {children}
    </RouteContext.Provider>
  );
};

export const useRoute = () => useContext(RouteContext);

// Polyline decoder
function decodePolyline(t, e) {
  let points = [];
  let index = 0, len = t.length;
  let lat = 0, lng = 0;
  while (index < len) {
    let b, shift = 0, result = 0;
    do {
      b = t.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
    lat += dlat;
    shift = 0;
    result = 0;
    do {
      b = t.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
    lng += dlng;
    points.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
  }
  return points;
}
