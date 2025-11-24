import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';

export default function People() {
  const [data, setData] = useState([]);

  useEffect(() => {
    const obtenerDatos = async () => {
      const res = await fetch("https://www.swapi.tech/api/people");
      const json = await res.json();
      setData(json.results); // Lista viene en "results"
    };
    obtenerDatos();
  }, []);

  return (
    <ScrollView>
      <View style={styles.lista}>
        {data.map((item, index) => (
          <View key={index} style={styles.item}>
            <Text style={styles.title}>{item.name}</Text>
            <Text style={styles.desc}>UID: {item.uid}</Text>
            <Text style={styles.desc}>URL: {item.url}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lista: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
    padding: 10,
  },
  item: {
    backgroundColor: 'aliceblue',
    width: '48%',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  title: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 5,
  },
  desc: {
    fontSize: 14,
    marginBottom: 2,
  },
});
