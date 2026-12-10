import React, { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";

export default function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = location.state?.user || JSON.parse(sessionStorage.getItem("user"));

  // Protect all routes under this layout (based on your current pattern)
  useEffect(() => {
    if (!user) navigate("/");
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#dbeeff" }}>
      <NavBar user={user} />
      <div style={{ padding: 24 }}>
        <Outlet context={{ user }} />
      </div>
    </div>
  );
}
