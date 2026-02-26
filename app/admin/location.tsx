import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TextInput,
  ScrollView,
} from "react-native";

import * as Location from "expo-location";
import API from "../../api/api";

interface LocationData {
  latitude: number;
  longitude: number;
  radius: number;
}

export default function AdminLocationPage() {

  const [loading, setLoading] = useState(false);
  const [location, setLocation] =
    useState<LocationData | null>(null);

  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const [radius, setRadius] = useState("200");

  //////////////////////////////////////
  // LOAD SAVED LOCATION
  //////////////////////////////////////

  useEffect(() => {
    fetchLocation();
  }, []);

  const fetchLocation = async () => {

    try {

      const res =
        await API.get("/allowedLocation/get");

      setLocation(res.data.location);

    } catch {

      setLocation(null);

    }

  };

  //////////////////////////////////////
  // SAVE LOCATION COMMON FUNCTION
  //////////////////////////////////////

  const saveLocation = async (
    latitude: number,
    longitude: number
  ) => {

    try {

      const res =
        await API.post("/allowedLocation/set", {

          latitude,
          longitude,
          radius: Number(radius),

        });

      Alert.alert(res.data.message);

      fetchLocation();

    } catch {

      Alert.alert("Failed to save location");

    }

  };

  //////////////////////////////////////
  // SET LOCATION USING GPS
  //////////////////////////////////////

  const setGPSLocation = async () => {

    try {

      setLoading(true);

      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {

        Alert.alert("Permission denied");

        setLoading(false);
        return;

      }

      const loc =
        await Location.getCurrentPositionAsync({});

      await saveLocation(
        loc.coords.latitude,
        loc.coords.longitude
      );

    } catch {

      Alert.alert("GPS failed");

    }

    setLoading(false);

  };

  //////////////////////////////////////
  // SET LOCATION MANUALLY
  //////////////////////////////////////

  const setManualLocation = async () => {

    if (!manualLat || !manualLng) {

      Alert.alert("Enter latitude and longitude");

      return;

    }

    const lat = Number(manualLat);
    const lng = Number(manualLng);

    if (isNaN(lat) || isNaN(lng)) {

      Alert.alert("Invalid coordinates");

      return;

    }

    setLoading(true);

    await saveLocation(lat, lng);

    setLoading(false);

  };

  //////////////////////////////////////
  // DELETE LOCATION
  //////////////////////////////////////

  const deleteLocation = async () => {

    try {

      setLoading(true);

      const res =
        await API.delete("/allowedLocation/delete");

      Alert.alert(res.data.message);

      setLocation(null);

    } catch {

      Alert.alert("Delete failed");

    }

    setLoading(false);

  };

  //////////////////////////////////////
  // UI
  //////////////////////////////////////

  return (

    <ScrollView contentContainerStyle={styles.container}>

      <Text style={styles.title}>
        Admin Location Settings
      </Text>

      {loading &&
        <ActivityIndicator size="large" color="#2563eb" />
      }

      {/* GPS BUTTON */}
      <TouchableOpacity
        style={styles.gpsBtn}
        onPress={setGPSLocation}
      >
        <Text style={styles.btnText}>
          Use Current GPS Location
        </Text>
      </TouchableOpacity>

      {/* MANUAL INPUT */}
      <View style={styles.card}>

        <Text style={styles.cardTitle}>
          Or Enter Manually
        </Text>

        <TextInput
          placeholder="Latitude"
          value={manualLat}
          onChangeText={setManualLat}
          style={styles.input}
          keyboardType="numeric"
        />

        <TextInput
          placeholder="Longitude"
          value={manualLng}
          onChangeText={setManualLng}
          style={styles.input}
          keyboardType="numeric"
        />

        <TextInput
          placeholder="Radius (meters)"
          value={radius}
          onChangeText={setRadius}
          style={styles.input}
          keyboardType="numeric"
        />

        <TouchableOpacity
          style={styles.manualBtn}
          onPress={setManualLocation}
        >
          <Text style={styles.btnText}>
            Save Manual Location
          </Text>
        </TouchableOpacity>

      </View>

      {/* SAVED LOCATION */}
      {location && (

        <View style={styles.savedCard}>

          <Text style={styles.cardTitle}>
            Saved Location
          </Text>

          <Text>Latitude: {location.latitude}</Text>
          <Text>Longitude: {location.longitude}</Text>
          <Text>Radius: {location.radius} meters</Text>

          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={deleteLocation}
          >
            <Text style={styles.btnText}>
              Delete Location
            </Text>
          </TouchableOpacity>

        </View>

      )}

    </ScrollView>

  );

}

//////////////////////////////////////
// STYLES
//////////////////////////////////////

const styles = StyleSheet.create({

  container: {
    padding: 20,
    backgroundColor: "#f1f5f9",
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#1e3a8a",
    textAlign: "center",
  },

  gpsBtn: {
    backgroundColor: "#16a34a",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },

  manualBtn: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },

  deleteBtn: {
    backgroundColor: "#dc2626",
    padding: 12,
    borderRadius: 8,
    marginTop: 15,
  },

  btnText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },

  savedCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#2563eb",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: "#f8fafc",
  },

});