import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";

const { width } = Dimensions.get("window");

export default function AdminDashboard() {
  const router = useRouter();

  const Card = ({ title, emoji, onPress }: any) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={onPress}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.cardText}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.wrapper}>
      <ImageBackground
        source={require("../../assets/images/login.jpeg")}
        style={styles.background}
        imageStyle={styles.imageStyle}
      >
        <ScrollView contentContainerStyle={styles.container}>
          
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.welcome}>Welcome Back 👋</Text>
            <Text style={styles.subTitle}>Manager Dashboard</Text>
          </View>

          {/* Cards */}
          <View style={styles.grid}>
            <Card
              title="Manage Users"
              emoji="👥"
              onPress={() => router.push("/admin/users")}
            />

            <Card
              title="Attendance"
              emoji="🕒"
              onPress={() => router.push("/admin/attendance")}
            />

            <Card
              title="CRM"
              emoji="📊"
              onPress={() => router.push("/admin/crm")}
            />
            <Card
    title="Leave Approval"
    emoji="✅"
    onPress={() => router.push("/admin/leaveapproval")}
  />

            <Card
              title="Reports"
              emoji="📈"
              onPress={() => router.push("/admin/reports")}
            />

            <Card
              title="Location"
              emoji="🌐"
              onPress={() => router.push("/admin/location")}
            />
          </View>
          

        </ScrollView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    width: "100%",
    backgroundColor: "transparent", // important
  },

  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },

  imageStyle: {
    resizeMode: "cover", // Use cover instead of repeat
  },

  container: {
    padding: 25,
    paddingTop: 70,
    maxWidth: 1100,
    alignSelf: "center",
    width: "100%",
  },

  header: {
    marginBottom: 35,
  },

  welcome: {
    fontSize: 28,
    fontWeight: "700",
    color: "#000",
  },

  subTitle: {
    fontSize: 16,
    color: "#222",
    marginTop: 6,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  card: {
    width: width > 900 ? "30%" : "48%",
    backgroundColor: "#ffffffee", // slight transparency only on cards
    paddingVertical: 35,
    borderRadius: 20,
    marginBottom: 22,
    alignItems: "center",
    justifyContent: "center",

    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },

  emoji: {
    fontSize: 38,
    marginBottom: 12,
  },

  cardText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
});
