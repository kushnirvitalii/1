import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Linking, Button, StyleSheet } from 'react-native';
import { useRoute } from '../context/RouteContext';

export default function ListScreen() {
  const { addresses, buildRoute } = useRoute();

  const openInMaps = (address) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.description)}`;
    Linking.openURL(url);
  };

  return (
    <View style={{ flex: 1 }}>
      <Button title="Build Route" onPress={buildRoute} />
      <FlatList
        data={addresses}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <View style={styles.item}>
            <Text style={styles.index}>{index + 1}.</Text>
            <Text style={styles.desc}>{item.description}</Text>
            <TouchableOpacity onPress={() => openInMaps(item)} style={styles.mapBtn}>
              <Text style={styles.mapTxt}>Open in Maps</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', padding: 8, borderBottomWidth: 1, borderColor: '#ccc' },
  index: { width: 20 },
  desc: { flex: 1 },
  mapBtn: { padding: 4, backgroundColor: '#eee', borderRadius: 4 },
  mapTxt: { fontSize: 12 }
});
