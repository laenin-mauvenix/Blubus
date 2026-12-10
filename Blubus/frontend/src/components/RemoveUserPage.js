// src/components/RemoveUserPage.js

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function RemoveUserPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined"
      ? window.innerWidth <= 480
      : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 480);
    window.addEventListener("resize", onResize);

    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handleRemove = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      alert("Please enter Email ID");
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to remove this user?"
    );

    if (!confirmDelete) return;

    try {
      setLoading(true);

      const response = await api.post("/removeUser", {
        email,
      });

      alert(response.data.message);

      setEmail("");
    } catch (err) {
      alert(err.response?.data?.message || "Error removing user");
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    page: {
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#f4f7fb",
      padding: 20,
    },

    card: {
      width: isMobile ? "100%" : 450,
      background: "#fff",
      borderRadius: 14,
      padding: isMobile ? 25 : 35,
      boxShadow: "0 8px 25px rgba(0,0,0,0.12)",
      textAlign: "center",
    },

    title: {
      margin: 0,
      marginBottom: 10,
      color: "#d32f2f",
      fontSize: 28,
      fontWeight: "bold",
    },

    subtitle: {
      color: "#666",
      marginBottom: 30,
      fontSize: 15,
    },

    field: {
      textAlign: "left",
      marginBottom: 25,
    },

    label: {
      display: "block",
      marginBottom: 8,
      fontWeight: 600,
      color: "#333",
    },

    input: {
      width: "100%",
      padding: "12px 14px",
      fontSize: 15,
      borderRadius: 8,
      border: "1px solid #ccc",
      outline: "none",
      boxSizing: "border-box",
    },

    buttonRow: {
      display: "flex",
      justifyContent: "center",
      gap: 15,
      marginTop: 10,
    },

    removeBtn: {
      background: "#d32f2f",
      color: "#fff",
      border: "none",
      borderRadius: 8,
      padding: "12px 24px",
      cursor: "pointer",
      fontSize: 15,
      fontWeight: 600,
      minWidth: 130,
    },

    backBtn: {
      background: "#1976d2",
      color: "#fff",
      border: "none",
      borderRadius: 8,
      padding: "12px 24px",
      cursor: "pointer",
      fontSize: 15,
      fontWeight: 600,
      minWidth: 100,
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Remove User</h2>

        <div style={styles.subtitle}>
          Enter the registered Email ID of the user you want to remove.
        </div>

        <form onSubmit={handleRemove}>
          <div style={styles.field}>
            <label style={styles.label}>Email ID</label>

            <input
              type="email"
              placeholder="Enter Email ID"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.buttonRow}>
            <button
              type="submit"
              style={styles.removeBtn}
              disabled={loading}
            >
              {loading ? "Removing..." : "Remove User"}
            </button>

            <button
              type="button"
              style={styles.backBtn}
              onClick={() => navigate(-1)}
            >
              Back
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}