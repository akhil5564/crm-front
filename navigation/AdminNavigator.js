import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AdminDashboard from "../screens/Admin/AdminDashboard";
import LeadList from "../screens/Admin/LeadList";
import AddLead from "../screens/Admin/AddLead";

const Stack = createNativeStackNavigator();

export default function AdminNavigator() {

  return (
    <Stack.Navigator>

      <Stack.Screen
        name="Dashboard"
        component={AdminDashboard}
      />

      <Stack.Screen
        name="LeadList"
        component={LeadList}
      />

      <Stack.Screen
        name="AddLead"
        component={AddLead}
      />

    </Stack.Navigator>
  );
}
