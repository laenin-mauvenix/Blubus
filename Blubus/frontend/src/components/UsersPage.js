import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function UsersPage() {

  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  // NEW
  const [firstNameSearch, setFirstNameSearch] = useState("");
  const [mobileSearch, setMobileSearch] = useState("");
  const [emailSearch, setEmailSearch] = useState("");

  // ------------------------
  // Load Users
  // ------------------------

  const loadUsers = async () => {
    try {

      setLoading(true);

      const response = await api.get("/listUsers");

      setUsers(response.data);

    } catch (err) {

      alert(err.response?.data?.message || "Unable to load users");

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // ------------------------
  // Filter Users
  // ------------------------

  const filteredUsers = useMemo(() => {

	return users.filter((user) => {

		const firstNameMatch =
		(user.first_name || "")
			.toLowerCase()
			.includes(firstNameSearch.toLowerCase());

		const mobileMatch =
			String(user.mobile || "")
			.includes(mobileSearch);

		const emailMatch =
			(user.email || "")
			.toLowerCase()
			.includes(emailSearch.toLowerCase());

		return firstNameMatch && mobileMatch && emailMatch;

	});

	}, [users, firstNameSearch, mobileSearch, emailSearch]);

  // ------------------------
  // Delete User
  // ------------------------

  const handleDelete = async (user) => {

    const ok = window.confirm(
      `Delete ${user.first_name} ${user.last_name}?`
    );

    if (!ok) return;

    try {

      setDeleting(true);

      const response = await api.delete(
        `/deleteUser/${user.user_id}`
      );

      alert(response.data.message);

      setSelectedUser("");

      loadUsers();

    } catch (err) {

      alert(
        err.response?.data?.message ||
        "Unable to delete user"
      );

    } finally {

      setDeleting(false);

    }

  };

  // ------------------------
  // Styles
  // ------------------------

  const styles = {

    page: {
      padding: 30,
      background: "#f3f6fb",
      minHeight: "100vh"
    },

    heading: {
      textAlign: "center",
      marginBottom: 25,
      color: "#1e3a8a"
    },



    searchBox: {
      display: "flex",
      justifyContent: "center",
      marginBottom: 20
    },

    input: {
	width: 250,
	padding: 10,
	borderRadius: 6,
	border: "1px solid #ccc",
	fontSize: 15
	},

    card: {
      background: "#fff",
      borderRadius: 10,
      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
      padding: 20,
      overflowX: "auto"
    },

    table: {
      width: "100%",
      borderCollapse: "collapse"
    },

    th: {
      background: "#0b73ff",
      color: "white",
      padding: 12,
      border: "1px solid #ddd"
    },

    td: {
      padding: 10,
      border: "1px solid #ddd",
      textAlign: "center"
    }

  };

  return (

    <div style={styles.page}>

      <h2 style={styles.heading}>
        User Management
      </h2>

      {/* Search Tabs */}

      
      {/* Search Input */}

      <div
		style={{
		display: "flex",
		justifyContent: "center",
		gap: 20,
		marginBottom: 20,
		flexWrap: "wrap"
		}}
	  >

		<input
		style={styles.input}
		placeholder="Search First Name"
		value={firstNameSearch}
		onChange={(e) => setFirstNameSearch(e.target.value)}
		/>

		<input
		style={styles.input}
		placeholder="Search Mobile"
		value={mobileSearch}
		onChange={(e) => setMobileSearch(e.target.value)}
		/>

		<input
		style={styles.input}
		placeholder="Search Email"
		value={emailSearch}
		onChange={(e) => setEmailSearch(e.target.value)}
		/>

	</div>

      <div style={styles.card}>

        {loading ? (

          <h3 style={{textAlign:"center"}}>
            Loading Users...
          </h3>

        ) : (

          <table style={styles.table}>

            <thead>

              <tr>

                <th style={styles.th}>Select</th>

                <th style={styles.th}>User Number</th>

                <th style={styles.th}>First Name</th>

                <th style={styles.th}>Last Name</th>

                <th style={styles.th}>Mobile</th>

                <th style={styles.th}>Email</th>

                <th style={styles.th}>Role</th>

                <th style={styles.th}>Action</th>

              </tr>

            </thead>

            <tbody>

              {filteredUsers.length===0 ? (

                <tr>

                  <td
                    colSpan="8"
                    style={styles.td}
                  >
                    No users found.
                  </td>

                </tr>

              ) : (

                filteredUsers.map((user)=>(

                  <tr key={user.user_number}>

                    <td style={styles.td}>

                      <input
                        type="radio"
                        name="selectedUser"
                        checked={selectedUser===user.user_id}
                        onChange={()=>setSelectedUser(user.user_id)}
                      />

                    </td>

                    <td style={styles.td}>
						<Link
							to={`/user-details/${user.id}`}
							style={{
							color: "#0b73ff",
							textDecoration: "underline",
							fontWeight: "bold"
							}}
						>
							{user.id}
						</Link>
					</td>

                    <td style={styles.td}>
                      {user.first_name}
                    </td>

                    <td style={styles.td}>
                      {user.last_name}
                    </td>

                    <td style={styles.td}>
                      {user.mobile}
                    </td>

                    <td style={styles.td}>
                      {user.email}
                    </td>

                    <td style={styles.td}>
                      {user.user_role}
                    </td>

                    <td style={styles.td}>

                      <button
                        style={{
                          backgroundColor:
                          selectedUser===user.user_id
                          ? "#d32f2f"
                          : "#bdbdbd",

                          color:"white",
                          border:"none",
                          padding:"8px 15px",
                          borderRadius:5,

                          cursor:
                          selectedUser===user.user_id
                          ? "pointer"
                          : "not-allowed"
                        }}

                        disabled={
                          selectedUser!==user.user_id ||
                          deleting
                        }

                        onClick={()=>
                          handleDelete(user)
                        }

                      >
                        Delete
                      </button>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        )}

      </div>

    </div>

  );

}