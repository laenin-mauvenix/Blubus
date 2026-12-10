import React from "react";
import { useOutletContext, useNavigate } from "react-router-dom";

export default function HomePage() {
  const ctx = useOutletContext();
  const user = ctx?.user;
  const navigate = useNavigate();

  if (!user) {
    // optional: redirect if somehow reached without context/session
    navigate("/", { replace: true });
    return null;
  }

  return (
    <div>
      <h2 style={{ marginBottom: 10 }}>
        Hello {user.first_name} {user.last_name}
      </h2>
      <h3>Welcome to home page</h3>
      <p style={{ marginTop: 16 }}>
        Use the red navigation bar above to move between sections.
      </p>
    </div>
  );
}
