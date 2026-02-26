import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from "react-native";

const screenWidth = Dimensions.get("window").width;
const boxSize = screenWidth / 7;

const monthNames = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

interface DayType {
  day?: number;
  type?: string;
  festival?: string;
  empty?: boolean;
}

export default function CompanyCalendar() {
  const today = new Date();

  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());
  const [days, setDays] = useState<DayType[]>([]);
  const [selectedFestival, setSelectedFestival] = useState<string | null>(null);

  useEffect(() => {
    generateCalendar(month, year);
  }, [month, year]);

  const generateCalendar = (selectedMonth: number, selectedYear: number) => {
    const firstDay = new Date(selectedYear, selectedMonth, 1).getDay();
    const totalDays = new Date(selectedYear, selectedMonth + 1, 0).getDate();

    let calendarDays: DayType[] = [];

    for (let i = 0; i < firstDay; i++) {
      calendarDays.push({ empty: true });
    }

    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(selectedYear, selectedMonth, day);
      const dayOfWeek = date.getDay();

      let type = "normal";
      let festival = "";

      // Sunday
      if (dayOfWeek === 0) type = "sunday";

      // Saturday
      if (dayOfWeek === 6) type = "saturday";

      // 🇮🇳 Fixed Indian National Holidays
      if (selectedMonth === 0 && day === 26) {
        type = "festival";
        festival = "Republic Day";
      }

      if (selectedMonth === 7 && day === 15) {
        type = "festival";
        festival = "Independence Day";
      }

      if (selectedMonth === 9 && day === 2) {
        type = "festival";
        festival = "Gandhi Jayanti";
      }

      if (selectedMonth === 11 && day === 25) {
        type = "festival";
        festival = "Christmas";
      }

      // Example Indian Festivals (Fixed Demo)
      if (selectedMonth === 2 && day === 8) {
        type = "festival";
        festival = "Holi";
      }

      if (selectedMonth === 9 && day === 20) {
        type = "festival";
        festival = "Dussehra";
      }

      if (selectedMonth === 10 && day === 12) {
        type = "festival";
        festival = "Diwali";
      }

      calendarDays.push({ day, type, festival });
    }

    setDays(calendarDays);
  };

  const changeMonth = (direction: "prev" | "next") => {
    if (direction === "prev") {
      if (month === 0) {
        setMonth(11);
        setYear(year - 1);
      } else {
        setMonth(month - 1);
      }
    } else {
      if (month === 11) {
        setMonth(0);
        setYear(year + 1);
      } else {
        setMonth(month + 1);
      }
    }
  };

  const getTextStyle = (type?: string) => {
    switch (type) {
      case "sunday": return styles.sundayText;
      case "saturday": return styles.saturdayText;
      case "festival": return styles.festivalText;
      default: return styles.normalText;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => changeMonth("prev")}>
          <Text style={styles.arrow}>◀</Text>
        </TouchableOpacity>

        <Text style={styles.monthYear}>
          {monthNames[month]} {year}
        </Text>

        <TouchableOpacity onPress={() => changeMonth("next")}>
          <Text style={styles.arrow}>▶</Text>
        </TouchableOpacity>
      </View>

      {/* Week Header */}
      <View style={styles.weekRow}>
        {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d) => (
          <View key={d} style={styles.headerBox}>
            <Text style={styles.headerText}>{d}</Text>
          </View>
        ))}
      </View>

      {/* Calendar Grid */}
      <View style={styles.grid}>
        {days.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.dayBox}
            onPress={() => {
              if (item.festival) setSelectedFestival(item.festival);
              else setSelectedFestival(null);
            }}
          >
            {!item.empty && (
              <>
                <Text style={[styles.dayNumber, getTextStyle(item.type)]}>
                  {item.day}
                </Text>

                {item.type === "festival" && (
                  <Text style={styles.festivalBadge}>Festival</Text>
                )}
              </>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Festival Info */}
      {selectedFestival && (
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Holiday / Festival</Text>
          <Text style={styles.infoText}>{selectedFestival}</Text>
        </View>
      )}

      {/* Legend */}
      <View style={styles.legend}>
        <Legend color="#ff4d4d" label="Sunday" />
        <Legend color="#4da6ff" label="Saturday" />
        <Legend color="#ff9933" label="Festival / Holiday" />
      </View>
    </View>
  );
}

const Legend = ({ color, label }: any) => (
  <View style={styles.legendItem}>
    <View style={[styles.legendColor, { backgroundColor: color }]} />
    <Text style={styles.legendText}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f7fb",
    paddingTop: 20,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 15,
  },

  arrow: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#2c3e50",
  },

  monthYear: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2c3e50",
  },

  weekRow: { flexDirection: "row" },

  headerBox: {
    width: boxSize,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#e3eaf2",
  },

  headerText: {
    fontWeight: "bold",
    color: "#34495e",
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  dayBox: {
    width: boxSize,
    height: 80,
    borderWidth: 1,
    borderColor: "#d0d7de",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },

  dayNumber: {
    fontSize: 16,
    fontWeight: "bold",
  },

  normalText: { color: "#333" },
  sundayText: { color: "#ff4d4d" },
  saturdayText: { color: "#4da6ff" },
  festivalText: { color: "#ff9933" },

  festivalBadge: {
    fontSize: 10,
    color: "#ff9933",
    marginTop: 4,
    fontWeight: "600",
  },

  infoBox: {
    margin: 15,
    padding: 15,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
  },

  infoTitle: {
    fontWeight: "bold",
    marginBottom: 5,
    color: "#2c3e50",
  },

  infoText: {
    color: "#555",
  },

  legend: {
    marginTop: 10,
    padding: 15,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderColor: "#ccc",
  },

  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },

  legendColor: {
    width: 16,
    height: 16,
    marginRight: 8,
  },

  legendText: {
    fontWeight: "600",
  },
});