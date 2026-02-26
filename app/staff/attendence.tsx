import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Alert,
} from "react-native";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

// ALERT FUNCTION
const showAlert = (msg: string) => {
  if (Platform.OS === "web") window.alert(msg);
  else Alert.alert(msg);
};

// API INSTANCE
const API = axios.create({
  baseURL:
    Platform.OS === "web"
      ? "http://localhost:5000/api"
      : "http://192.168.0.10:5000/api", // change to your PC IP
});

// ALLOWED LOCATION INTERFACE
interface AllowedLocation {
  latitude: number;
  longitude: number;
  radius: number;
}

export default function StaffAttendancePage() {
  const [employeeId, setEmployeeId] = useState("");
  const [name, setName] = useState("");
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [allowedLocation, setAllowedLocation] = useState<AllowedLocation | null>(null);
  const [insideRadius, setInsideRadius] = useState(false);
  const [status, setStatus] = useState("");
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // ---------------- LOAD USER ----------------
  useEffect(() => {
    const loadUser = async () => {
      const userData = await AsyncStorage.getItem("user");
      if (userData) {
        const user = JSON.parse(userData);
        setEmployeeId(user.employeeId);
        setName(user.name);
      }
    };
    loadUser();
  }, []);

  // ---------------- FETCH LOCATION ----------------
  const fetchAllowedLocation = async () => {
    try {
      const res = await API.get("/allowedLocation/get");
      if (res.data.location) setAllowedLocation(res.data.location);
      else showAlert("Admin location not set");
    } catch (err) {
      console.log(err);
      showAlert("Failed to fetch allowed location");
    }
  };

  // ---------------- FETCH TODAY ATTENDANCE ----------------
  const fetchTodayAttendance = async () => {
    if (!employeeId) return;
    try {
      const res = await API.get(`/attendance/today/${employeeId}`);
      if (res.data) {
        if (res.data.checkIn?.time) {
          setCheckInTime(new Date(res.data.checkIn.time).toLocaleString());
        }
        if (res.data.checkOut?.time) {
          const outTime = new Date(res.data.checkOut.time);
          setCheckOutTime(outTime.toLocaleString());

          // STATUS CALCULATION
          const hour = outTime.getHours();
          if (hour < 13) setStatus("Half Day");
          else if (hour >= 13 && hour < 17) setStatus("Partial Day");
          else setStatus("Present");
        } else if (res.data.checkIn?.time) {
          setStatus("Checked In ✅");
        }
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- LOCATION ----------------
  const getCurrentLocation = async () => {
    try {
      if (Platform.OS === "web") {
        if (!navigator.geolocation) return showAlert("Geolocation not supported");
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
            setCurrentLocation(coords);
            if (allowedLocation) checkDistance(coords, allowedLocation);
          },
          (err) => showAlert(err.message)
        );
      } else {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") return showAlert("Location permission denied");
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        const coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
        setCurrentLocation(coords);
        if (allowedLocation) checkDistance(coords, allowedLocation);
      }
    } catch (err) {
      console.log(err);
      showAlert("Failed to get location");
    }
  };

  // ---------------- DISTANCE CALCULATION ----------------
  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const checkDistance = (coords: { latitude: number; longitude: number }, allowed: AllowedLocation) => {
    const distance = getDistance(coords.latitude, coords.longitude, allowed.latitude, allowed.longitude);
    if (distance <= allowed.radius) {
      setInsideRadius(true);
      setStatus("Inside allowed location ✅");
    } else {
      setInsideRadius(false);
      setStatus("Outside allowed location ❌");
    }
  };

  // ---------------- CHECK-IN ----------------
  const checkIn = async () => {
    if (!insideRadius || !currentLocation) return showAlert("You are outside allowed location ❌");
    if (!employeeId || !name) return showAlert("Employee data missing");

    setLoading(true);
    try {
      const res = await API.post("/attendance/checkin", {
        employeeId,
        name,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
      });

      if (res.data.attendance?.checkIn?.time) {
        setCheckInTime(new Date(res.data.attendance.checkIn.time).toLocaleString());
        setStatus("Checked In ✅");
      }
    } catch (err: any) {
      showAlert(err.response?.data?.message || "Check-In failed");
    }
    setLoading(false);
  };

  // ---------------- CHECK-OUT ----------------
  const checkOut = async () => {
    if (!insideRadius || !currentLocation) return showAlert("You are outside allowed location ❌");
    if (!employeeId) return showAlert("Employee data missing");

    setLoading(true);
    try {
      const res = await API.post("/attendance/checkout", {
        employeeId,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
      });

      if (res.data.attendance?.checkOut?.time) {
        const outTime = new Date(res.data.attendance.checkOut.time);
        setCheckOutTime(outTime.toLocaleString());

        const hour = outTime.getHours();
        if (hour < 13) setStatus("Half Day");
        else if (hour >= 13 && hour < 17) setStatus("Partial Day");
        else setStatus("Present");
      }
    } catch (err: any) {
      showAlert(err.response?.data?.message || "Check-Out failed");
    }
    setLoading(false);
  };

  // ---------------- INIT ----------------
  useEffect(() => {
    fetchAllowedLocation();
  }, []);

  useEffect(() => {
    fetchTodayAttendance();
  }, [employeeId]);

  useEffect(() => {
    if (currentLocation && allowedLocation) checkDistance(currentLocation, allowedLocation);
  }, [currentLocation, allowedLocation]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Staff Attendance</Text>

      <TouchableOpacity style={styles.btn} onPress={getCurrentLocation}>
        <Text style={styles.btnText}>Check My Location</Text>
      </TouchableOpacity>

      {currentLocation && (
        <Text style={styles.info}>
          Your Location:{"\n"}Lat: {currentLocation.latitude}{"\n"}Lng: {currentLocation.longitude}
        </Text>
      )}

      {allowedLocation && (
        <Text style={styles.info}>
          Office Location:{"\n"}Lat: {allowedLocation.latitude}{"\n"}Lng: {allowedLocation.longitude}{"\n"}Radius: {allowedLocation.radius} meters
        </Text>
      )}

      <Text style={styles.status}>{status}</Text>

      <TouchableOpacity
        style={[styles.checkinBtn, (!insideRadius || !!checkInTime) && styles.disabledBtn]}
        onPress={checkIn}
        disabled={!insideRadius || !!checkInTime || loading}
      >
        <Text style={styles.btnText}>Check In</Text>
      </TouchableOpacity>
      {checkInTime && <Text style={styles.info}>Checked In at: {checkInTime}</Text>}

      <TouchableOpacity
        style={[styles.checkoutBtn, (!insideRadius || !checkInTime || !!checkOutTime) && styles.disabledBtn]}
        onPress={checkOut}
        disabled={!insideRadius || !checkInTime || !!checkOutTime || loading}
      >
        <Text style={styles.btnText}>Check Out</Text>
      </TouchableOpacity>
      {checkOutTime && <Text style={styles.info}>Checked Out at: {checkOutTime}</Text>}

      {loading && <ActivityIndicator size="large" style={{ marginTop: 20 }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 20 },
  btn: { backgroundColor: "blue", padding: 15, borderRadius: 10, marginBottom: 15 },
  checkinBtn: { backgroundColor: "green", padding: 15, borderRadius: 10, marginTop: 20 },
  checkoutBtn: { backgroundColor: "red", padding: 15, borderRadius: 10, marginTop: 10 },
  disabledBtn: { backgroundColor: "gray" },
  btnText: { color: "white", textAlign: "center", fontSize: 16 },
  info: { marginTop: 10 },
  status: { marginTop: 15, fontSize: 16, fontWeight: "bold" },
});