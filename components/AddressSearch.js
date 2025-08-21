import React, { useEffect, useState } from 'react';
import { View, TextInput, FlatList, TouchableOpacity, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AddressSearch({ onSelect }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    if (query.length === 0) {
      setSuggestions([]);
      return;
    }
    const fetchSuggestions = async () => {
      const historyRaw = await AsyncStorage.getItem('history');
      const history = historyRaw ? JSON.parse(historyRaw) : [];
      const historyMatches = history.filter(h => h.description.toLowerCase().includes(query.toLowerCase()));
      let apiSuggestions = [];
      try {
        const res = await fetch(`https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(query)}&key=YOUR_API_KEY`);
        const json = await res.json();
        apiSuggestions = json.predictions.map(p => ({ id: p.place_id, description: p.description }));
      } catch (e) {
        // ignore
      }
      setSuggestions([...historyMatches, ...apiSuggestions]);
    };
    fetchSuggestions();
  }, [query]);

  const selectAddress = async (item) => {
    onSelect(item);
    const historyRaw = await AsyncStorage.getItem('history');
    const history = historyRaw ? JSON.parse(historyRaw) : [];
    await AsyncStorage.setItem('history', JSON.stringify([item, ...history.filter(h => h.id !== item.id)]));
    setQuery('');
    setSuggestions([]);
  };

  return (
    <View>
      <TextInput
        style={styles.input}
        value={query}
        onChangeText={setQuery}
        placeholder="Search address"
      />
      <FlatList
        data={suggestions}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => selectAddress(item)} style={styles.item}>
            <Text>{item.description}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, padding: 8, margin: 8, borderRadius: 4 },
  item: { padding: 8, borderBottomWidth: 1, borderColor: '#ccc' },
});
