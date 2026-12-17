
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Leaf, LogOut, Package, Plus, Clock, MapPin, Utensils,
  RefreshCw, Users, Truck, ClipboardList, LayoutDashboard,
  Sparkles
} from "lucide-react";
import api from "../services/api";

function getErrorMessage(err, fallback) {
  const data = err.response?.data;

  if (typeof data === "string" && data.trim()) return data;
  if (data?.message) return data.message;
  if (data?.detail) return data.detail;
  if (data?.error) return data.error;

  return fallback;
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [donations, setDonations] = useState([]);
  const [claims, setClaims] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);

  const [adminStats, setAdminStats] = useState({
    totalUsers: 0,
    totalDonations: 0,
    totalClaims: 0,
    totalDeliveries: 0
  });

  const [adminUsers, setAdminUsers] = useState([]);
  const [adminDonations, setAdminDonations] = useState([]);
  const [adminClaims, setAdminClaims] = useState([]);
  const [adminDeliveries, setAdminDeliveries] = useState([]);
  const [adminTab, setAdminTab] = useState("overview");

  const [acceptingId, setAcceptingId] = useState(null);
  const [verifyingId, setVerifyingId] = useState(null);
  const [claimingId, setClaimingId] = useState(null);
  const [adminActionId, setAdminActionId] = useState(null);

  const [otpInputs, setOtpInputs] = useState({});
  const [visibleOtps, setVisibleOtps] = useState({});
  const [otpLoading, setOtpLoading] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    foodName: "",
    description: "",
    quantity: "",
    unit: "servings",
    pickupAddress: "",
    city: "",
    expiryTime: ""
  });

  useEffect(() => {
    const savedUser = localStorage.getItem("shareplateUser");
    const token = localStorage.getItem("shareplateToken");

    if (!savedUser || !token) {
      navigate("/login");
      return;
    }

    try {
      setUser(JSON.parse(savedUser));
    } catch {
      localStorage.removeItem("shareplateUser");
      localStorage.removeItem("shareplateToken");
      navigate("/login");
    }
  }, [navigate]);

  function isExpired(date) {
    if (!date) return false;

    const expiry = new Date(date).getTime();

    return !Number.isNaN(expiry) && expiry <= Date.now();
  }

  function getDonationStatus(donation) {
    if (
      donation.status === "AVAILABLE" &&
      isExpired(donation.expiryTime)
    ) {
      return "EXPIRED";
    }

    return donation.status || "AVAILABLE";
  }

  async function loadDonations() {
    try {
      setLoading(true);

      const response = await api.get("/donations/my");

      setDonations(
        Array.isArray(response.data) ? response.data : []
      );

      setError("");
    } catch (err) {
      setError(getErrorMessage(err, "Could not load your donations."));
    } finally {
      setLoading(false);
    }
  }

  async function loadNgoData() {
    try {
      setLoading(true);

      const [donationResponse, claimResponse] = await Promise.all([
        api.get("/donations/available"),
        api.get("/claims/my")
      ]);

      setDonations(
        Array.isArray(donationResponse.data)
          ? donationResponse.data
          : []
      );

      setClaims(
        Array.isArray(claimResponse.data)
          ? claimResponse.data
          : []
      );

      setError("");
    } catch (err) {
      setError(getErrorMessage(err, "Could not load NGO dashboard."));
    } finally {
      setLoading(false);
    }
  }

  async function loadVolunteerData() {
    try {
      setLoading(true);

      const [availableResponse, myResponse] = await Promise.all([
        api.get("/deliveries/available"),
        api.get("/deliveries/my")
      ]);

      setDeliveries(
        Array.isArray(availableResponse.data)
          ? availableResponse.data
          : []
      );

      setMyDeliveries(
        Array.isArray(myResponse.data)
          ? myResponse.data
          : []
      );

      setError("");
    } catch (err) {
      setError(getErrorMessage(err, "Could not load volunteer dashboard."));
    } finally {
      setLoading(false);
    }
  }

  async function loadAdminData() {
    try {
      setLoading(true);

      const [
        statsResponse,
        usersResponse,
        donationsResponse,
        claimsResponse,
        deliveriesResponse
      ] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/users"),
        api.get("/admin/donations"),
        api.get("/admin/claims"),
        api.get("/admin/deliveries")
      ]);

      setAdminStats(statsResponse.data || {});

      setAdminUsers(
        Array.isArray(usersResponse.data) ? usersResponse.data : []
      );

      setAdminDonations(
        Array.isArray(donationsResponse.data)
          ? donationsResponse.data
          : []
      );

      setAdminClaims(
        Array.isArray(claimsResponse.data)
          ? claimsResponse.data
          : []
      );

      setAdminDeliveries(
        Array.isArray(deliveriesResponse.data)
          ? deliveriesResponse.data
          : []
      );

      setError("");
    } catch (err) {
      setError(getErrorMessage(err, "Could not load Admin dashboard."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.role === "DONOR") {
      loadDonations();
    } else if (user?.role === "NGO") {
      loadNgoData();
    } else if (user?.role === "VOLUNTEER") {
      loadVolunteerData();
    } else if (user?.role === "ADMIN") {
      loadAdminData();
    } else if (user) {
      setLoading(false);
    }
  }, [user]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting) return;

    setError("");
    setSuccess("");

    const foodName = form.foodName.trim();
    const description = form.description.trim();
    const quantity = Number(form.quantity);
    const expiry = new Date(form.expiryTime).getTime();

    if (!foodName || !description) {
      setError("Please fill in the food name and description.");
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError("Please enter a valid quantity greater than zero.");
      return;
    }

    if (!form.expiryTime || Number.isNaN(expiry) || expiry <= Date.now()) {
      setError("Please select a valid future expiry date and time.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/donations", {
        ...form,
        foodName,
        description,
        quantity,
        pickupAddress: form.pickupAddress.trim(),
        city: form.city.trim()
      });

      setSuccess("Your food donation has been posted successfully!");

      setForm({
        foodName: "",
        description: "",
        quantity: "",
        unit: "servings",
        pickupAddress: "",
        city: "",
        expiryTime: ""
      });

      await loadDonations();
    } catch (err) {
      setError(getErrorMessage(err, "Could not post your donation."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleClaim(donationId) {
    if (claimingId !== null) return;

    setError("");
    setSuccess("");

    const donation = donations.find(item => item.id === donationId);

    if (!donation || donation.status !== "AVAILABLE") {
      setError("This donation is no longer available.");
      await loadNgoData();
      return;
    }

    if (isExpired(donation.expiryTime)) {
      setError("This donation has expired and cannot be claimed.");
      await loadNgoData();
      return;
    }

    try {
      setClaimingId(donationId);

      await api.post(`/claims/${donationId}`);

      setSuccess("Donation claimed successfully!");

      await loadNgoData();
    } catch (err) {
      setError(getErrorMessage(err, "Could not claim this donation."));
      await loadNgoData();
    } finally {
      setClaimingId(null);
    }
  }

  async function handleAcceptDelivery(deliveryId) {
    if (acceptingId !== null) return;

    setError("");
    setSuccess("");

    try {
      setAcceptingId(deliveryId);

      await api.post(`/deliveries/${deliveryId}/accept`);

      setSuccess("Delivery accepted successfully!");

      await loadVolunteerData();
    } catch (err) {
      setError(getErrorMessage(err, "Could not accept this delivery."));
      await loadVolunteerData();
    } finally {
      setAcceptingId(null);
    }
  }

  async function handleVerifyOtp(deliveryId, stage) {
    if (verifyingId !== null) return;

    setError("");
    setSuccess("");

    const key = `${deliveryId}-${stage}`;
    const otp = otpInputs[key] || "";

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setVerifyingId(key);

      const endpoint = stage === "pickup"
        ? `/deliveries/${deliveryId}/verify-pickup`
        : `/deliveries/${deliveryId}/verify-delivery`;

      await api.post(endpoint, { otp });

      setSuccess(
        stage === "pickup"
          ? "Pickup verified successfully!"
          : "Delivery completed successfully!"
      );

      setOtpInputs(previous => ({
        ...previous,
        [key]: ""
      }));

      await loadVolunteerData();
    } catch (err) {
      setError(getErrorMessage(err, "OTP verification failed."));
    } finally {
      setVerifyingId(null);
    }
  }

  async function handleShowOtp(id, type) {
    if (otpLoading !== null) return;

    setError("");
    setSuccess("");

    const key = `${id}-${type}`;

    // Clear any previously displayed code before fetching again.
    setVisibleOtps(previous => ({
      ...previous,
      [key]: ""
    }));

    try {
      setOtpLoading(key);

      const endpoint = type === "pickup"
        ? `/deliveries/donation/${id}/pickup-otp`
        : `/deliveries/claim/${id}/delivery-otp`;

      const response = await api.get(endpoint);

      if (!response.data?.otp) {
        throw new Error("The server did not return an OTP.");
      }

      setVisibleOtps(previous => ({
        ...previous,
        [key]: response.data.otp
      }));
    } catch (err) {
      setError(
        getErrorMessage(err, "Could not retrieve OTP. Check the delivery status.")
      );
    } finally {
      setOtpLoading(null);
    }
  }

  async function handleAdminUserAction(userId, action) {
    if (adminActionId !== null) return;

    setError("");
    setSuccess("");

    const messages = {
      approve: "NGO approved successfully.",
      reject: "NGO registration rejected.",
      block: "User blocked successfully.",
      unblock: "User unblocked successfully."
    };

    try {
      setAdminActionId(`${userId}-${action}`);

      if (action === "approve" || action === "reject") {
        await api.put(`/admin/ngos/${userId}/${action}`);
      } else {
        await api.put(`/admin/users/${userId}/${action}`);
      }

      setSuccess(messages[action]);

      await loadAdminData();
    } catch (err) {
      setError(
        getErrorMessage(err, "Could not update this account.")
      );
    } finally {
      setAdminActionId(null);
    }
  }

  function logout() {
    localStorage.removeItem("shareplateToken");
    localStorage.removeItem("shareplateUser");
    navigate("/login");
  }

  function formatDate(date) {
    if (!date) return "Not specified";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "Not specified";

    return parsed.toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short"
    });
  }

  // Location and expiry based recommendation ranking.
  // This is a simple matching heuristic, not an AI prediction.
  function getRecommendedDonations() {
    const ngoCity = (user?.city || "").trim().toLowerCase();

    return donations
      .filter(item =>
        item.status === "AVAILABLE" &&
        !isExpired(item.expiryTime)
      )
      .map(item => {
        const sameCity = Boolean(
          ngoCity &&
          item.city?.trim().toLowerCase() === ngoCity
        );

        const expiry = item.expiryTime
          ? new Date(item.expiryTime).getTime()
          : Infinity;

        const hoursLeft = (expiry - Date.now()) / 3600000;

        let score = 0;

        if (sameCity) score += 50;

        if (hoursLeft > 0 && hoursLeft <= 6) {
          score += 30;
        } else if (hoursLeft > 6 && hoursLeft <= 24) {
          score += 20;
        } else if (hoursLeft > 24) {
          score += 10;
        }

        return {
          ...item,
          recommendationScore: score,
          sameCity,
          hoursLeft
        };
      })
      .sort((a, b) =>
        b.recommendationScore - a.recommendationScore
      );
  }

  if (!user) return null;

  const isDonor = user.role === "DONOR";
  const isNgo = user.role === "NGO";
  const isVolunteer = user.role === "VOLUNTEER";

  const adminTabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "Users", icon: Users },
    { id: "donations", label: "Donations", icon: Package },
    { id: "claims", label: "Claims", icon: ClipboardList },
    { id: "deliveries", label: "Deliveries", icon: Truck }
  ];

  const recommendedDonations = isNgo
    ? getRecommendedDonations()
    : [];

  // ADMIN DASHBOARD
  if (user.role === "ADMIN") {
    return (
      <div className="dashboard-page">
        <header className="dashboard-nav">
          <Link to="/" className="logo">
            <span className="logo-icon"><Leaf size={22} /></span>
            <span>share<span className="logo-light">plate</span></span>
          </Link>

          <button className="logout-button" onClick={logout}>
            <LogOut size={17} /> Log out
          </button>
        </header>

        <main className="dashboard-content donor-content">
          <span className="section-label">ADMINISTRATION</span>
          <h1>Admin Dashboard</h1>

          <p className="dashboard-welcome">
            Welcome, {user.name}. Monitor SharePlate activity.
          </p>

          {error && <div className="auth-error" role="alert">{error}</div>}
          {success && <div className="donor-success" role="status">{success}</div>}

          <div className="admin-stats-grid">
            {[
              ["Total users", adminStats.totalUsers, Users],
              ["Total donations", adminStats.totalDonations, Package],
              ["Total claims", adminStats.totalClaims, ClipboardList],
              ["Total deliveries", adminStats.totalDeliveries, Truck]
            ].map(([label, value, Icon]) => (
              <div className="donor-stat-card" key={label}>
                <Icon size={24} />
                <span>{label}</span>
                <strong>{value ?? 0}</strong>
              </div>
            ))}
          </div>

          <section className="my-donations-section">
            <div className="donor-section-heading">
              <div>
                <span className="section-label">MANAGE SHAREPLATE</span>
                <h2>Platform management</h2>
                <p>View registered users and platform activity.</p>
              </div>

              <button
                className="refresh-button"
                onClick={loadAdminData}
                disabled={loading}
                aria-label="Refresh Admin data"
              >
                <RefreshCw size={17} />
              </button>
            </div>

            <div className="admin-tabs">
              {adminTabs.map(tab => {
                const Icon = tab.icon;

                return (
                  <button
                    key={tab.id}
                    className={`admin-tab ${adminTab === tab.id ? "active" : ""}`}
                    onClick={() => setAdminTab(tab.id)}
                  >
                    <Icon size={17} /> {tab.label}
                  </button>
                );
              })}
            </div>

            {loading ? (
              <div className="donation-empty">Loading Admin data...</div>
            ) : (
              <>
                {adminTab === "overview" && (
                  <div className="admin-overview">
                    <h2>Platform overview</h2>

                    <p>
                      SharePlate currently has {adminStats.totalUsers ?? 0} users,
                      {` ${adminStats.totalDonations ?? 0} donations, `}
                      {adminStats.totalClaims ?? 0} claims and
                      {` ${adminStats.totalDeliveries ?? 0} deliveries.`}
                    </p>

                    <div className="admin-overview-list">
                      {[
                        ["Registered users", adminUsers.length, Users],
                        ["Food donations", adminDonations.length, Package],
                        ["NGO claims", adminClaims.length, ClipboardList],
                        ["Delivery records", adminDeliveries.length, Truck]
                      ].map(([label, value, Icon]) => (
                        <div key={label}>
                          <Icon size={20} />
                          <span>{label}</span>
                          <strong>{value}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {adminTab === "users" && (
                  <div className="admin-table-section">
                    <h2>Registered users</h2>

                    {adminUsers.length === 0 ? (
                      <p className="donation-empty">No users found.</p>
                    ) : (
                      <div className="admin-table-wrapper">
                        <table className="admin-table">
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>Name</th>
                              <th>Email</th>
                              <th>Role</th>
                              <th>Approval</th>
                              <th>Account</th>
                              <th>City</th>
                              <th>Actions</th>
                            </tr>
                          </thead>

                          <tbody>
                            {adminUsers.map(item => (
                              <tr key={item.id}>
                                <td>{item.id}</td>
                                <td>{item.name}</td>
                                <td>{item.email}</td>
                                <td>
                                  <span className="admin-role">{item.role}</span>
                                </td>
                                <td>{item.approvalStatus || "APPROVED"}</td>
                                <td>
                                  {item.active === false ? "Blocked" : "Active"}
                                </td>
                                <td>{item.city || "—"}</td>

                                <td>
                                  <div className="admin-actions">
                                    {item.role === "NGO" &&
                                      item.approvalStatus === "PENDING" && (
                                        <>
                                          <button
                                            className="admin-action approve"
                                            onClick={() =>
                                              handleAdminUserAction(item.id, "approve")
                                            }
                                            disabled={adminActionId !== null}
                                          >
                                            {adminActionId === `${item.id}-approve`
                                              ? "Approving..."
                                              : "Approve"}
                                          </button>

                                          <button
                                            className="admin-action reject"
                                            onClick={() =>
                                              handleAdminUserAction(item.id, "reject")
                                            }
                                            disabled={adminActionId !== null}
                                          >
                                            {adminActionId === `${item.id}-reject`
                                              ? "Rejecting..."
                                              : "Reject"}
                                          </button>
                                        </>
                                      )}

                                    {item.role !== "ADMIN" && (
                                      <button
                                        className="admin-action"
                                        onClick={() =>
                                          handleAdminUserAction(
                                            item.id,
                                            item.active === false
                                              ? "unblock"
                                              : "block"
                                          )
                                        }
                                        disabled={adminActionId !== null}
                                      >
                                        {adminActionId === `${item.id}-block`
                                          ? "Blocking..."
                                          : adminActionId === `${item.id}-unblock`
                                            ? "Unblocking..."
                                            : item.active === false
                                              ? "Unblock"
                                              : "Block"}
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {adminTab === "donations" && (
                  <AdminTable
                    title="All donations"
                    headers={["ID", "Food", "Donor", "Quantity", "City", "Status"]}
                    rows={adminDonations.map(item => [
                      item.id,
                      item.foodName,
                      item.donorName,
                      `${item.quantity} ${item.unit || ""}`,
                      item.city || "—",
                      getDonationStatus(item)
                    ])}
                  />
                )}

                {adminTab === "claims" && (
                  <AdminTable
                    title="All claims"
                    headers={["ID", "Food", "Donor", "Quantity", "Status", "Claimed at"]}
                    rows={adminClaims.map(item => [
                      item.id,
                      item.foodName,
                      item.donorName,
                      `${item.quantityRequested} ${item.unit || ""}`,
                      item.status,
                      formatDate(item.claimedAt)
                    ])}
                  />
                )}

                {adminTab === "deliveries" && (
                  <AdminTable
                    title="All deliveries"
                    headers={["ID", "Food", "Donor", "NGO", "Quantity", "Status"]}
                    rows={adminDeliveries.map(item => [
                      item.id,
                      item.foodName,
                      item.donorName,
                      item.ngoName,
                      `${item.quantity} ${item.unit || ""}`,
                      item.status
                    ])}
                  />
                )}
              </>
            )}
          </section>
        </main>
      </div>
    );
  }

  if (!isDonor && !isNgo && !isVolunteer) {
    return (
      <div className="dashboard-page">
        <header className="dashboard-nav">
          <Link to="/" className="logo">
            <span className="logo-icon"><Leaf size={22} /></span>
            <span>share<span className="logo-light">plate</span></span>
          </Link>

          <button className="logout-button" onClick={logout}>
            <LogOut size={17} /> Log out
          </button>
        </header>

        <main className="dashboard-content">
          <h1>Hello, {user.name}!</h1>
          <p>Your dashboard is coming next.</p>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-nav">
        <Link to="/" className="logo">
          <span className="logo-icon"><Leaf size={22} /></span>
          <span>share<span className="logo-light">plate</span></span>
        </Link>

        <button className="logout-button" onClick={logout}>
          <LogOut size={17} /> Log out
        </button>
      </header>

      {/* DONOR DASHBOARD */}
      {isDonor && (
        <main className="dashboard-content donor-content">
          <span className="section-label">DONOR DASHBOARD</span>
          <h1>Hello, {user.name}!</h1>

          <p className="dashboard-welcome">
            Share surplus food and help make a difference.
          </p>

          {error && <div className="auth-error" role="alert">{error}</div>}
          {success && <div className="donor-success" role="status">{success}</div>}

          <div className="donor-stats">
            <div className="donor-stat-card">
              <Package size={23} />
              <span>Total donations</span>
              <strong>{donations.length}</strong>
            </div>

            <div className="donor-stat-card">
              <Utensils size={23} />
              <span>Food quantity listed</span>
              <strong>
                {donations.reduce(
                  (total, item) => total + (Number(item.quantity) || 0),
                  0
                )}
              </strong>
            </div>
          </div>

          <section className="donor-form-section">
            <div className="donor-section-heading">
              <div>
                <span className="section-label">MAKE A DIFFERENCE</span>
                <h2>Post a food donation</h2>
                <p>Tell NGOs about the surplus food you have available.</p>
              </div>

              <div className="donor-heading-icon">
                <Plus size={25} />
              </div>
            </div>

            <form className="donation-form" onSubmit={handleSubmit}>
              <div className="donation-form-grid">
                <div className="donation-field">
                  <label>Food name *</label>
                  <input
                    name="foodName"
                    value={form.foodName}
                    onChange={handleChange}
                    placeholder="e.g. Vegetable rice"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="donation-field">
                  <label>Quantity *</label>
                  <input
                    type="number"
                    name="quantity"
                    value={form.quantity}
                    onChange={handleChange}
                    placeholder="e.g. 25"
                    min="1"
                    step="1"
                    required
                  />
                </div>

                <div className="donation-field">
                  <label>Unit</label>
                  <select
                    name="unit"
                    value={form.unit}
                    onChange={handleChange}
                  >
                    <option value="servings">Servings</option>
                    <option value="kg">Kilograms (kg)</option>
                    <option value="packets">Packets</option>
                    <option value="boxes">Boxes</option>
                    <option value="litres">Litres</option>
                    <option value="items">Items</option>
                  </select>
                </div>

                <div className="donation-field">
                  <label>Expiry date and time *</label>
                  <input
                    type="datetime-local"
                    name="expiryTime"
                    value={form.expiryTime}
                    onChange={handleChange}
                    min={new Date(
                      Date.now() - new Date().getTimezoneOffset() * 60000
                    ).toISOString().slice(0, 16)}
                    required
                  />
                </div>

                <div className="donation-field full-field">
                  <label>Description *</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="4"
                    maxLength={1000}
                    placeholder="Describe the food, its condition and important details..."
                    required
                  />
                </div>

                <div className="donation-field">
                  <label>Pickup address</label>
                  <input
                    name="pickupAddress"
                    value={form.pickupAddress}
                    onChange={handleChange}
                    placeholder="Enter pickup address"
                    maxLength={250}
                  />
                </div>

                <div className="donation-field">
                  <label>City</label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Enter city"
                    maxLength={100}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="donation-submit"
                disabled={submitting}
              >
                {submitting ? "Posting donation..." : "Post donation"}
                <Plus size={18} />
              </button>
            </form>
          </section>

          <section className="my-donations-section">
            <div className="donor-section-heading">
              <div>
                <span className="section-label">YOUR CONTRIBUTION</span>
                <h2>My donations</h2>
                <p>Food donations you have posted on SharePlate.</p>
              </div>

              <button
                className="refresh-button"
                onClick={loadDonations}
                disabled={loading}
                aria-label="Refresh donations"
              >
                <RefreshCw size={17} />
              </button>
            </div>

            {loading ? (
              <p className="donation-empty">Loading your donations...</p>
            ) : donations.length === 0 ? (
              <div className="donation-empty">
                <Package size={35} />
                <h3>No donations yet</h3>
                <p>Your posted food donations will appear here.</p>
              </div>
            ) : (
              <div className="donations-grid">
                {donations.map(donation => (
                  <article className="donation-card" key={donation.id}>
                    <div className="donation-card-top">
                      <div className="donation-food-icon">
                        <Utensils size={22} />
                      </div>

                      <span className="donation-status">
                        {getDonationStatus(donation)}
                      </span>
                    </div>

                    <h3>{donation.foodName}</h3>
                    <p className="donation-description">
                      {donation.description}
                    </p>

                    <div className="donation-detail">
                      <Package size={16} />
                      <span>{donation.quantity} {donation.unit || "units"}</span>
                    </div>

                    <div className="donation-detail">
                      <MapPin size={16} />
                      <span>
                        {donation.pickupAddress ||
                          donation.city ||
                          "Location not specified"}
                      </span>
                    </div>

                    {donation.city && donation.pickupAddress && (
                      <div className="donation-detail">
                        <MapPin size={16} />
                        <span>{donation.city}</span>
                      </div>
                    )}

                    <div className="donation-detail">
                      <Clock size={16} />
                      <span>Expires: {formatDate(donation.expiryTime)}</span>
                    </div>

                    {isExpired(donation.expiryTime) &&
                      donation.status === "AVAILABLE" && (
                        <p className="auth-error">
                          This food donation has expired.
                        </p>
                      )}

                    <div className="donation-card-footer">
                      Posted: {formatDate(donation.createdAt)}
                    </div>

                    {donation.status === "CLAIMED" && (
                      <div className="otp-section">
                        <h4>Food pickup OTP</h4>
                        <p>Share this code with the assigned volunteer.</p>

                        <button
                          className="donation-submit"
                          onClick={() => handleShowOtp(donation.id, "pickup")}
                          disabled={otpLoading !== null}
                        >
                          {otpLoading === `${donation.id}-pickup`
                            ? "Loading..."
                            : "Show pickup OTP"}
                        </button>

                        {visibleOtps[`${donation.id}-pickup`] && (
                          <h2>{visibleOtps[`${donation.id}-pickup`]}</h2>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      {/* NGO DASHBOARD */}
      {isNgo && (
        <main className="dashboard-content donor-content">
          <span className="section-label">NGO DASHBOARD</span>
          <h1>Hello, {user.name}!</h1>

          <p className="dashboard-welcome">
            Find surplus food and help distribute it to people in need.
          </p>

          {error && <div className="auth-error" role="alert">{error}</div>}
          {success && <div className="donor-success" role="status">{success}</div>}

          <div className="donor-stats">
            <div className="donor-stat-card">
              <Package size={23} />
              <span>Available donations</span>
              <strong>{recommendedDonations.length}</strong>
            </div>

            <div className="donor-stat-card">
              <Utensils size={23} />
              <span>My claims</span>
              <strong>{claims.length}</strong>
            </div>
          </div>

          <section className="my-donations-section">
            <div className="donor-section-heading">
              <div>
                <span className="section-label">SMART MATCHING</span>
                <h2><Sparkles size={21} /> Recommended donations</h2>
                <p>Ranked using your registered city and food expiry time.</p>
              </div>

              <button
                className="refresh-button"
                onClick={loadNgoData}
                disabled={loading}
                aria-label="Refresh NGO data"
              >
                <RefreshCw size={17} />
              </button>
            </div>

            {loading ? (
              <p className="donation-empty">Finding recommendations...</p>
            ) : recommendedDonations.length === 0 ? (
              <div className="donation-empty">
                <Package size={35} />
                <h3>No recommendations yet</h3>
                <p>Available, non-expired donations will appear here.</p>
              </div>
            ) : (
              <div className="donations-grid">
                {recommendedDonations.map(donation => (
                  <article className="donation-card" key={donation.id}>
                    <div className="donation-card-top">
                      <div className="donation-food-icon">
                        <Sparkles size={22} />
                      </div>
                      <span className="donation-status">Recommended</span>
                    </div>

                    <h3>{donation.foodName}</h3>
                    <p className="donation-description">
                      {donation.description}
                    </p>

                    <div className="donation-detail">
                      <Package size={16} />
                      <span>{donation.quantity} {donation.unit || "units"}</span>
                    </div>

                    <div className="donation-detail">
                      <MapPin size={16} />
                      <span>
                        {donation.pickupAddress ||
                          donation.city ||
                          "Location not specified"}
                      </span>
                    </div>

                    <div className="donation-detail">
                      <Clock size={16} />
                      <span>Expires: {formatDate(donation.expiryTime)}</span>
                    </div>

                    <div className="donation-card-footer">
                      {donation.sameCity ? "Matches your city" : "Other city"}
                      {" · "}
                      {donation.hoursLeft > 0
                        ? `${Math.floor(donation.hoursLeft)} hours left`
                        : "Expiry passed"}
                    </div>

                    <button
                      className="donation-submit"
                      onClick={() => handleClaim(donation.id)}
                      disabled={
                        claimingId !== null ||
                        donation.status !== "AVAILABLE" ||
                        isExpired(donation.expiryTime)
                      }
                    >
                      {claimingId === donation.id
                        ? "Claiming..."
                        : "Claim this donation"}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="my-donations-section">
            <div className="donor-section-heading">
              <div>
                <span className="section-label">YOUR ACTIVITY</span>
                <h2>My claimed donations</h2>
                <p>Food donations your NGO has successfully claimed.</p>
              </div>
            </div>

            {loading ? (
              <p className="donation-empty">Loading your claims...</p>
            ) : claims.length === 0 ? (
              <div className="donation-empty">
                <Package size={35} />
                <h3>No claims yet</h3>
                <p>Donations you claim will appear here.</p>
              </div>
            ) : (
              <div className="donations-grid">
                {claims.map(claim => (
                  <article className="donation-card" key={claim.id}>
                    <div className="donation-card-top">
                      <div className="donation-food-icon">
                        <Utensils size={22} />
                      </div>
                      <span className="donation-status">{claim.status}</span>
                    </div>

                    <h3>{claim.foodName}</h3>
                    <p className="donation-description">{claim.description}</p>

                    <div className="donation-detail">
                      <Package size={16} />
                      <span>
                        {claim.quantityRequested} {claim.unit || "units"}
                      </span>
                    </div>

                    <div className="donation-detail">
                      <MapPin size={16} />
                      <span>
                        {claim.pickupAddress ||
                          claim.city ||
                          "Location not specified"}
                      </span>
                    </div>

                    {claim.donorName && (
                      <div className="donation-card-footer">
                        Donated by: {claim.donorName}
                      </div>
                    )}

                    <div className="donation-detail">
                      <Clock size={16} />
                      <span>Claimed: {formatDate(claim.claimedAt)}</span>
                    </div>

                    <div className="otp-section">
                      <h4>Food delivery OTP</h4>
                      <p>
                        This code becomes available after the volunteer
                        verifies pickup.
                      </p>

                      <button
                        className="donation-submit"
                        onClick={() => handleShowOtp(claim.id, "delivery")}
                        disabled={otpLoading !== null}
                      >
                        {otpLoading === `${claim.id}-delivery`
                          ? "Loading..."
                          : "Show delivery OTP"}
                      </button>

                      {visibleOtps[`${claim.id}-delivery`] && (
                        <h2>{visibleOtps[`${claim.id}-delivery`]}</h2>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      {/* VOLUNTEER DASHBOARD */}
      {isVolunteer && (
        <main className="dashboard-content donor-content">
          <span className="section-label">VOLUNTEER DASHBOARD</span>
          <h1>Hello, {user.name}!</h1>

          <p className="dashboard-welcome">
            Help deliver surplus food to people who need it.
          </p>

          {error && <div className="auth-error" role="alert">{error}</div>}
          {success && <div className="donor-success" role="status">{success}</div>}

          <div className="donor-stats">
            <div className="donor-stat-card">
              <Package size={23} />
              <span>Available deliveries</span>
              <strong>{deliveries.length}</strong>
            </div>

            <div className="donor-stat-card">
              <Utensils size={23} />
              <span>My assigned deliveries</span>
              <strong>{myDeliveries.length}</strong>
            </div>
          </div>

          <section className="my-donations-section">
            <div className="donor-section-heading">
              <div>
                <span className="section-label">PICKUP OPPORTUNITIES</span>
                <h2>Available deliveries</h2>
                <p>Choose a food delivery task to volunteer for.</p>
              </div>

              <button
                className="refresh-button"
                onClick={loadVolunteerData}
                disabled={loading}
                aria-label="Refresh deliveries"
              >
                <RefreshCw size={17} />
              </button>
            </div>

            {loading ? (
              <p className="donation-empty">Loading deliveries...</p>
            ) : deliveries.length === 0 ? (
              <div className="donation-empty">
                <Package size={35} />
                <h3>No available deliveries</h3>
                <p>New tasks appear when NGOs claim donations.</p>
              </div>
            ) : (
              <div className="donations-grid">
                {deliveries.map(delivery => (
                  <article className="donation-card" key={delivery.id}>
                    <div className="donation-card-top">
                      <div className="donation-food-icon">
                        <Utensils size={22} />
                      </div>
                      <span className="donation-status">{delivery.status}</span>
                    </div>

                    <h3>{delivery.foodName}</h3>

                    <div className="donation-detail">
                      <Package size={16} />
                      <span>{delivery.quantity} {delivery.unit || "units"}</span>
                    </div>

                    <div className="donation-detail">
                      <MapPin size={16} />
                      <span>
                        {delivery.pickupAddress ||
                          delivery.city ||
                          "Location not specified"}
                      </span>
                    </div>

                    <div className="donation-detail">
                      <MapPin size={16} />
                      <span>NGO: {delivery.ngoName}</span>
                    </div>

                    <div className="donation-detail">
                      <Clock size={16} />
                      <span>Expires: {formatDate(delivery.expiryTime)}</span>
                    </div>

                    <button
                      className="donation-submit"
                      onClick={() => handleAcceptDelivery(delivery.id)}
                      disabled={acceptingId !== null}
                    >
                      {acceptingId === delivery.id
                        ? "Accepting..."
                        : "Accept delivery"}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="my-donations-section">
            <div className="donor-section-heading">
              <div>
                <span className="section-label">YOUR ACTIVITY</span>
                <h2>My assigned deliveries</h2>
                <p>Track and complete your accepted delivery tasks.</p>
              </div>
            </div>

            {loading ? (
              <p className="donation-empty">Loading your deliveries...</p>
            ) : myDeliveries.length === 0 ? (
              <div className="donation-empty">
                <Package size={35} />
                <h3>No assigned deliveries yet</h3>
                <p>Accept a delivery to see it here.</p>
              </div>
            ) : (
              <div className="donations-grid">
                {myDeliveries.map(delivery => (
                  <article className="donation-card" key={delivery.id}>
                    <div className="donation-card-top">
                      <div className="donation-food-icon">
                        <Utensils size={22} />
                      </div>
                      <span className="donation-status">{delivery.status}</span>
                    </div>

                    <h3>{delivery.foodName}</h3>

                    <div className="donation-detail">
                      <Package size={16} />
                      <span>{delivery.quantity} {delivery.unit || "units"}</span>
                    </div>

                    <div className="donation-detail">
                      <MapPin size={16} />
                      <span>
                        {delivery.pickupAddress ||
                          delivery.city ||
                          "Location not specified"}
                      </span>
                    </div>

                    <div className="donation-detail">
                      <MapPin size={16} />
                      <span>NGO: {delivery.ngoName}</span>
                    </div>

                    <div className="donation-detail">
                      <Clock size={16} />
                      <span>Assigned: {formatDate(delivery.assignedAt)}</span>
                    </div>

                    {delivery.status === "ASSIGNED" && (
                      <div className="otp-section">
                        <h4>Verify food pickup</h4>
                        <p>Ask the donor for the pickup OTP.</p>

                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength="6"
                          placeholder="Enter 6-digit pickup OTP"
                          value={otpInputs[`${delivery.id}-pickup`] || ""}
                          onChange={event =>
                            setOtpInputs(previous => ({
                              ...previous,
                              [`${delivery.id}-pickup`]:
                                event.target.value.replace(/\D/g, "")
                            }))
                          }
                        />

                        <button
                          className="donation-submit"
                          onClick={() =>
                            handleVerifyOtp(delivery.id, "pickup")
                          }
                          disabled={verifyingId !== null}
                        >
                          {verifyingId === `${delivery.id}-pickup`
                            ? "Verifying..."
                            : "Verify pickup"}
                        </button>
                      </div>
                    )}

                    {delivery.status === "PICKED_UP" && (
                      <div className="otp-section">
                        <h4>Verify food delivery</h4>
                        <p>Ask the NGO for the delivery OTP.</p>

                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength="6"
                          placeholder="Enter 6-digit delivery OTP"
                          value={otpInputs[`${delivery.id}-delivery`] || ""}
                          onChange={event =>
                            setOtpInputs(previous => ({
                              ...previous,
                              [`${delivery.id}-delivery`]:
                                event.target.value.replace(/\D/g, "")
                            }))
                          }
                        />

                        <button
                          className="donation-submit"
                          onClick={() =>
                            handleVerifyOtp(delivery.id, "delivery")
                          }
                          disabled={verifyingId !== null}
                        >
                          {verifyingId === `${delivery.id}-delivery`
                            ? "Verifying..."
                            : "Verify delivery"}
                        </button>
                      </div>
                    )}

                    {delivery.status === "DELIVERED" && (
                      <div className="donor-success">
                        <strong>Delivery completed successfully!</strong>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      )}
    </div>
  );
}

function AdminTable({ title, headers, rows }) {
  return (
    <div className="admin-table-section">
      <h2>{title}</h2>

      {rows.length === 0 ? (
        <p className="donation-empty">No records found.</p>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                {headers.map(header => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((row, index) => (
                <tr key={index}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>{cell ?? "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
