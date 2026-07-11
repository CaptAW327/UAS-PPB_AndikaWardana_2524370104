import React, { useCallback, useState } from 'react';
import {
  View,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Text,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { DiaryItem, getDiaries } from '../services/storage';

const { width } = Dimensions.get('window');
const SPACING = 16;
const ITEM_SIZE = width - 32;

export default function GalleryScreen({ navigation }: any) {
  const [diaries, setDiaries] = useState<DiaryItem[]>([]);

  const loadData = async () => {
    const data = await getDiaries();
    // Terbaru di atas
    const sorted = [...data].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    setDiaries(sorted);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  if (diaries.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>📷</Text>
        <Text style={styles.emptyText}>There's No Photo Yet</Text>
        <Text style={styles.emptySubText}>
          Take Your First Pict Of Your Moments.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Galerry</Text>
      <Text style={styles.headerSubtitle}>
        {diaries.length} Saving Pictures
      </Text>

      <FlatList
        data={diaries}
        keyExtractor={(item) => item.id}
        numColumns={1}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
  <TouchableOpacity
    style={styles.item}
    activeOpacity={0.9}
    onPress={() =>
      navigation.navigate('Detail', {
        id: item.id,
      })
    }
  >
    <Image
      source={{ uri: item.image }}
      style={styles.image}
    />

    <View style={styles.info}>
      <Text style={styles.title}>
        {item.title || 'No Title'}
      </Text>

      <Text style={styles.date}>
        📅 {formatDate(item.date)}
      </Text>
    </View>
  </TouchableOpacity>
)}
      />
    </View>
  );
}

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4d6fa1',
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#373737',
    marginTop: 20,
    marginHorizontal: 16,
  },

  headerSubtitle: {
    fontSize: 15,
    color: '#666',
    marginHorizontal: 16,
    marginBottom: 18,
  },

  list: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },

  item: {
    width: ITEM_SIZE,
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 18,

    elevation: 5,

    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  image: {
    width: '100%',
    height: 260,
  },

  info: {
    padding: 14,
  },

  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#222',
  },

  date: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },

  emptyIcon: {
    fontSize: 60,
    marginBottom: 15,
  },

  emptyText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },

  emptySubText: {
    marginTop: 8,
    fontSize: 15,
    color: '#777',
    textAlign: 'center',
  },
});