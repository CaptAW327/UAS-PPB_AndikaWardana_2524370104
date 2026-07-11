import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';

export default function HomeScreen({ navigation }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>😎 Timeline Story</Text>

      <View style={styles.row}>
        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('Camera')}
        >
          <Text style={styles.icon}>📸</Text>
          <Text style={styles.cardTitle}>CAM</Text>
          <Text style={styles.cardSub}>Take A Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('Gallery')}
        >
          <Text style={styles.icon}>⛱️</Text>
          <Text style={styles.cardTitle}>Gallery</Text>
          <Text style={styles.cardSub}>View A Pict</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#D6EAF8',
    paddingHorizontal: 10,
    paddingTop: 30,
  },

  title: {
    fontSize: 50,
    fontWeight: 'bold',
    color: '#173256',
    textAlign: 'center',
    marginBottom: 60,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  card: {
    width: '30%',
    backgroundColor: '#d4a1a1',
    borderRadius: 10,
    paddingVertical: 25,
    alignItems: 'center',

    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    elevation: 5,
  },

  icon: {
    fontSize: 50,
    marginBottom: 15,
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#392c2c',
  },

  cardSub: {
    marginTop: 8,
    fontSize: 14,
    color: '#7b2f2f',
  },
});