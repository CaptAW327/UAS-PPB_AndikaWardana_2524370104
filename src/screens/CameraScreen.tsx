import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  TextInput,
  Alert,
  ActivityIndicator,
  Text,
  Platform,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
  StyleSheet,
  KeyboardEvent,
  Button,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { saveDiary } from '../services/storage';

export default function CameraScreen({ navigation }: any) {
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (_e: KeyboardEvent) => {
      setIsKeyboardVisible(true);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Masih loading status permission kamera
  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Permission kamera belum diberikan
  if (!permission.granted) {
    return (
      <View style={[styles.center, { padding: 20 }]}>
        <Text style={{ textAlign: 'center', marginBottom: 12 }}>
          Need Your Permit to Take A Photo.
        </Text>
        <Button title="Allow Cam" onPress={requestPermission} />
      </View>
    );
  }

  const takePhoto = async () => {
    if (!cameraRef.current || !isCameraReady) {
      Alert.alert('Not Ready Yet', 'Please Try Again.');
      return;
    }

    setIsSaving(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        skipProcessing: true,
      });

      if (!photo) {
        Alert.alert('Error', 'Photo Not Taken Yet.');
        return;
      }

      // Ambil lokasi (opsional, tidak menggagalkan proses simpan jika ditolak)
      let locationName = '';
      let latitude = 0;
      let longitude = 0;

      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({});
          latitude = loc.coords.latitude;
          longitude = loc.coords.longitude;

          const geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
          if (geocode.length > 0) {
            const g = geocode[0];
            locationName = [g.street, g.city, g.region].filter(Boolean).join(', ');
          }
        }
      } catch (locErr) {
        console.warn('Location Error, Continue Without Location:', locErr);
      }

      await saveDiary({
        id: Date.now().toString(),
        title: title.trim(),
        content: content.trim(),
        date: new Date().toISOString(),
        image: photo.uri,
        location: locationName,
        latitude,
        longitude,
      });

      navigation.replace('Gallery');
    } catch (err) {
      console.error('Photo Failed to Save:', err);
      Alert.alert('Something Wrong', 'Failed To Take A Photo. Please Try Again.');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleFacing = () => {
    setFacing((prev) => (prev === 'back' ? 'front' : 'back'));
  };

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={StyleSheet.absoluteFill}
        ref={cameraRef}
        facing={facing}
        onCameraReady={() => setIsCameraReady(true)}
      />

      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View
          style={[
            styles.overlayWrapper,
            { justifyContent: isKeyboardVisible ? 'center' : 'flex-end' },
          ]}
        >
          {/* Form input: di bawah normalnya, pindah ke tengah saat keyboard muncul */}
          <View style={styles.formBox}>
            <TextInput
              placeholder="Title"
              placeholderTextColor="#666"
              value={title}
              onChangeText={setTitle}
              style={styles.input}
              editable={!isSaving}
            />

            <TextInput
              placeholder="Descript"
              placeholderTextColor="#666"
              value={content}
              onChangeText={setContent}
              multiline
              style={[styles.input, { minHeight: 70, textAlignVertical: 'top' }]}
              editable={!isSaving}
            />
          </View>

          {/* Tombol kontrol, disembunyikan saat keyboard muncul biar tidak sempit */}
          {!isKeyboardVisible && (
            <View style={styles.bottomBar}>
              <TouchableOpacity
                style={styles.redButton}
                onPress={toggleFacing}
                disabled={isSaving}
              >
                <Text style={styles.buttonText}>
                  {facing === 'back' ? '📷 Front Cam' : '📷 Rear Cam'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.redButton}
                onPress={takePhoto}
                disabled={isSaving || !isCameraReady}
              >
                <Text style={styles.buttonText}>
                  {isSaving ? 'Saving...' : '📸 Take & Upload'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {isSaving && <ActivityIndicator style={{ marginBottom: 10 }} />}
        </View>
      </TouchableWithoutFeedback>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  overlayWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
  },

  formBox: {
    marginHorizontal: 20,
    marginBottom: 140,
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },

  input: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    color: '#222',
    backgroundColor: 'rgba(255,255,255,0.75)',
  },

  bottomBar: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 60, // <-- semakin besar nilainya, semakin naik
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',

    paddingVertical: 12,
    paddingHorizontal: 15,

    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 15,
  },

  redButton: {
    flex: 1,
    backgroundColor: '#E53935',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 5,
  },

  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});