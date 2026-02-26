import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import API from "../../api/api";

interface Lead {
  _id?: string;
  status: string;
}

interface Leave {
  _id?: string;
  status: string;
}

export default function ReportPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchReportData = async () => {
    try {
      setLoading(true);

      const leadRes = await API.get("/crm");
      const leaveRes = await API.get("/leaves");

      setLeads(Array.isArray(leadRes.data) ? leadRes.data : []);
      setLeaves(Array.isArray(leaveRes.data) ? leaveRes.data : []);

    } catch (error: any) {
      Alert.alert(
        "Error",
        error?.response?.data?.message || "Failed to load report"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchReportData();
  };

  // Lead calculations
  const totalLeads = leads.length;
  const newLeads = leads.filter(l => l.status === "New").length;
  const wonLeads = leads.filter(l => l.status === "Won").length;
  const lostLeads = leads.filter(l => l.status === "Lost").length;

  // Leave calculations
  const totalLeaves = leaves.length;
  const pendingLeaves = leaves.filter(l => l.status === "Pending").length;
  const approvedLeaves = leaves.filter(l => l.status === "Approved").length;
  const rejectedLeaves = leaves.filter(l => l.status === "Rejected").length;

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ marginTop: 10 }}>Loading Report...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <Text style={styles.header}>📊 Admin Dashboard</Text>

      {/* CRM Section */}
      <Text style={styles.sectionTitle}>CRM Report</Text>

      <View style={styles.row}>
        <View style={[styles.card, { backgroundColor: "#2563eb" }]}>
          <Text style={styles.cardNumber}>{totalLeads}</Text>
          <Text style={styles.cardLabel}>Total Leads</Text>
        </View>

        <View style={[styles.card, { backgroundColor: "#16a34a" }]}>
          <Text style={styles.cardNumber}>{wonLeads}</Text>
          <Text style={styles.cardLabel}>Won</Text>
        </View>
      </View>

      <View style={styles.row}>
        <View style={[styles.card, { backgroundColor: "#f59e0b" }]}>
          <Text style={styles.cardNumber}>{newLeads}</Text>
          <Text style={styles.cardLabel}>New</Text>
        </View>

        <View style={[styles.card, { backgroundColor: "#dc2626" }]}>
          <Text style={styles.cardNumber}>{lostLeads}</Text>
          <Text style={styles.cardLabel}>Lost</Text>
        </View>
      </View>

      {/* Leave Section */}
      <Text style={styles.sectionTitle}>Leave Report</Text>

      <View style={styles.row}>
        <View style={[styles.card, { backgroundColor: "#7c3aed" }]}>
          <Text style={styles.cardNumber}>{totalLeaves}</Text>
          <Text style={styles.cardLabel}>Total</Text>
        </View>

        <View style={[styles.card, { backgroundColor: "#0891b2" }]}>
          <Text style={styles.cardNumber}>{pendingLeaves}</Text>
          <Text style={styles.cardLabel}>Pending</Text>
        </View>
      </View>

      <View style={styles.row}>
        <View style={[styles.card, { backgroundColor: "#16a34a" }]}>
          <Text style={styles.cardNumber}>{approvedLeaves}</Text>
          <Text style={styles.cardLabel}>Approved</Text>
        </View>

        <View style={[styles.card, { backgroundColor: "#dc2626" }]}>
          <Text style={styles.cardNumber}>{rejectedLeaves}</Text>
          <Text style={styles.cardLabel}>Rejected</Text>
        </View>
      </View>

      {/* Refresh Button */}
      <TouchableOpacity style={styles.refreshBtn} onPress={fetchReportData}>
        <Text style={styles.refreshText}>🔄 Refresh</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    padding: 16,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  header: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#1e3a8a",
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 10,
    color: "#334155",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  card: {
    flex: 1,
    padding: 20,
    borderRadius: 12,
    margin: 5,
    elevation: 4,
    alignItems: "center",
  },

  cardNumber: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
  },

  cardLabel: {
    fontSize: 16,
    color: "#fff",
    marginTop: 5,
  },

  refreshBtn: {
    marginTop: 20,
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },

  refreshText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

});