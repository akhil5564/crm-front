import React from "react";

import AdminNavigator from "./AdminNavigator";

export default function AppNavigator({ user }) {

  if (user.role === "Admin") {
    return <AdminNavigator />;
  }

  return null;
}
