import React, { useState } from "react";
import { NavigationContainer } from "@react-navigation/native";

import AppNavigator from "./navigation/AppNavigator";
import LoginScreen from "./screens/LoginScreen";

export default function App() {

  const [user, setUser] = useState(null);

  return (
    <NavigationContainer>

      {user ? (
        <AppNavigator user={user} />
      ) : (
        <LoginScreen setUser={setUser} />
      )}

    </NavigationContainer>
  );
}
