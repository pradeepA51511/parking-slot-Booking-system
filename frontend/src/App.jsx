import { useEffect, useMemo, useState } from 'react';
import { FaParking, FaSearch, FaUserCog, FaHome, FaTicketAlt, FaPlusCircle } from 'react-icons/fa';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

const types = [
  { id: 'garage', label: 'Garage' },
  { id: 'mall', label: 'Mall' },
  { id: 'building', label: 'Building' },
  { id: 'street', label: 'Street' }
];

const getParkingImage = (type) => {
  switch (type) {
    case 'mall':
      return 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=80';
    case 'building':
      return 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?auto=format&fit=crop&w=900&q=80';
    case 'street':
      return 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80';
    default:
      return 'https://images.unsplash.com/photo-1511910849309-4d464ddf8c46?auto=format&fit=crop&w=900&q=80';
  }
};

const fetchJson = async (endpoint, options = {}) => {
  const response = await fetch(`${API_BASE}${endpoint}`, options);
  const json = await response.json();
  if (!response.ok) throw new Error(json.message || 'Request failed');
  return json;
};

const App = () => {
  const [view, setView] = useState('home');
  const [parkings, setParkings] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('customer');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '', type: 'garage', totalSlots: 20, pricePerHour: 15, pricePerDay: 120, location: '', contact: '' });
  const [auth, setAuth] = useState({ token: localStorage.getItem('parkease_token'), role: localStorage.getItem('parkease_role'), name: localStorage.getItem('parkease_name') });
  const [message, setMessage] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [myParkings, setMyParkings] = useState([]);

  useEffect(() => {
    loadParkings();
    if (auth.token) {
      if (auth.role === 'customer') loadBookings();
      if (auth.role === 'owner') loadMyParkings();
    }
  }, [auth]);

  const filteredParkings = useMemo(() => {
    return parkings.filter((parking) => {
      const query = search.toLowerCase();
      return parking.name.toLowerCase().includes(query) || parking.location.toLowerCase().includes(query) || parking.address.toLowerCase().includes(query);
    });
  }, [parkings, search]);

  const setStatus = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4500);
  };

  const loadParkings = async () => {
    try {
      const data = await fetchJson('/parking');
      setParkings(data);
    } catch (error) {
      setStatus(error.message, 'danger');
    }
  };

  const loadBookings = async () => {
    if (!auth.token) return;
    try {
      const data = await fetchJson('/booking/me', { headers: { Authorization: `Bearer ${auth.token}` } });
      setBookings(data);
    } catch (error) {
      setStatus(error.message, 'danger');
    }
  };

  const loadMyParkings = async () => {
    if (!auth.token) return;
    try {
      const data = await fetchJson('/parking/owner', { headers: { Authorization: `Bearer ${auth.token}` } });
      setMyParkings(data);
    } catch (error) {
      setStatus(error.message, 'danger');
    }
  };

  const saveAuth = (token, role, name) => {
    localStorage.setItem('parkease_token', token);
    localStorage.setItem('parkease_role', role);
    localStorage.setItem('parkease_name', name);
    setAuth({ token, role, name });
    setView(role === 'owner' ? 'owner' : 'customer');
  };

  const logout = () => {
    localStorage.removeItem('parkease_token');
    localStorage.removeItem('parkease_role');
    localStorage.removeItem('parkease_name');
    setAuth({ token: null, role: null, name: null });
    setView('home');
    setMessage({ text: 'Logged out successfully', type: 'info' });
  };

  const authSubmit = async (typeAction) => {
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        address: form.address,
        role
      };
      const url = typeAction === 'register' ? '/auth/register' : '/auth/login';
      const method = typeAction === 'register' ? 'POST' : 'POST';
      const body = typeAction === 'login' ? { email: form.email, password: form.password } : payload;
      const data = await fetchJson(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      saveAuth(data.token, data.user.role, data.user.name);
      setStatus(`Welcome ${data.user.name}!`, 'success');
    } catch (error) {
      setStatus(error.message, 'danger');
    }
  };

  const addParking = async () => {
    try {
      const body = {
        name: form.name,
        address: form.address,
        location: form.location,
        type: form.type,
        totalSlots: Number(form.totalSlots),
        pricePerHour: Number(form.pricePerHour),
        pricePerDay: Number(form.pricePerDay),
        contact: form.contact,
        image: form.image
      };
      await fetchJson('/parking', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` }, body: JSON.stringify(body) });
      setStatus('Parking created successfully', 'success');
      setForm((prev) => ({ ...prev, name: '', address: '', location: '', totalSlots: 20, pricePerHour: 15, pricePerDay: 120, contact: '', image: '' }));
      loadMyParkings();
    } catch (error) {
      setStatus(error.message, 'danger');
    }
  };

  const bookParking = async (parkingId) => {
    if (!auth.token || auth.role !== 'customer') {
      return setStatus('Please login as a customer to book', 'warning');
    }
    try {
      await fetchJson('/booking', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` }, body: JSON.stringify({ parkingId }) });
      setStatus('Booking complete. Enjoy your parking!', 'success');
      loadParkings();
      loadBookings();
    } catch (error) {
      setStatus(error.message, 'danger');
    }
  };

  const renderHeader = () => (
    <header className="topbar">
      <div className="brand">
        <FaParking />
        <div>
          <strong>ParkEase</strong>
          <span>Smart parking reservation</span>
        </div>
      </div>
      <nav>
        <button onClick={() => setView('home')} className={view === 'home' ? 'active' : ''}>Home</button>
        <button onClick={() => setView('discover')} className={view === 'discover' ? 'active' : ''}>Discover</button>
        <button onClick={() => setView('explore')} className={view === 'explore' ? 'active' : ''}>Owners</button>
        {auth.token ? (
          <button onClick={logout} className="outline">Sign out</button>
        ) : (
          <button onClick={() => setView('auth')} className="primary">Get started</button>
        )}
      </nav>
    </header>
  );

  return (
    <div className="app-shell">
      {renderHeader()}
      <main>
        {message && <div className={`flash ${message.type}`}>{message.text}</div>}

        {view === 'home' && (
          <section className="hero-section">
            <div className="hero-copy">
              <span className="eyebrow">Reserve parking in seconds</span>
              <h1>Smart parking for drivers and lot owners.</h1>
              <p>Discover safe parking spaces, manage bookings, and grow your lot business with a beautiful, responsive dashboard.</p>
              <div className="hero-actions">
                <button onClick={() => setView('discover')} className="primary">Browse spaces</button>
                <button onClick={() => setView('auth')} className="outline">Join as owner</button>
              </div>
            </div>
            <div className="hero-preview">
              <div className="preview-card">
                <div className="preview-tag">Fast setup</div>
                <h2>Find the best spaces near your route</h2>
                <p>Search by location, compare hourly rates, and book instantly with secure checkout.</p>
                <div className="stats-grid">
                  <div><strong>120+</strong><span>Active spaces</span></div>
                  <div><strong>98%</strong><span>Customer satisfaction</span></div>
                </div>
              </div>
            </div>
          </section>
        )}

        {view === 'auth' && (
          <section className="auth-panel">
            <div className="card auth-card">
              <div className="role-toggle">
                <button className={role === 'customer' ? 'active' : ''} onClick={() => setRole('customer')}>Customer</button>
                <button className={role === 'owner' ? 'active' : ''} onClick={() => setRole('owner')}>Owner</button>
              </div>
              <div className="card-body">
                <h2>{role === 'customer' ? 'Customer portal' : 'Owner dashboard'}</h2>
                <p>Sign in or create an account to continue.</p>
                <div className="form-grid">
                  {role === 'owner' && (
                    <label>
                      Company name
                      <input type="text" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} placeholder="Owner name" />
                    </label>
                  )}
                  {role === 'customer' && (
                    <label>
                      Full name
                      <input type="text" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} placeholder="Your name" />
                    </label>
                  )}
                  <label>
                    Email address
                    <input type="email" value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} placeholder="hello@example.com" />
                  </label>
                  <label>
                    Password
                    <input type="password" value={form.password} onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))} placeholder="••••••••" />
                  </label>
                  <label>
                    Phone number
                    <input type="tel" value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))} placeholder="+123 456 7890" />
                  </label>
                  {role === 'owner' && (
                    <label>
                      Business address
                      <input type="text" value={form.address} onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))} placeholder="123 Main St" />
                    </label>
                  )}
                </div>
                <div className="button-row">
                  <button onClick={() => authSubmit('login')} className="primary">Login</button>
                  <button onClick={() => authSubmit('register')} className="outline">Register</button>
                </div>
              </div>
            </div>
          </section>
        )}

        {view === 'discover' && (
          <section className="explore-section">
            <div className="section-head">
              <div>
                <span className="eyebrow">Discover</span>
                <h2>Parking spaces with real-time availability</h2>
              </div>
              <div className="search-bar">
                <FaSearch />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by city, mall, or street" />
              </div>
            </div>
            <div className="card-grid">
              {filteredParkings.length === 0 ? (
                <div className="empty-state">No parking spaces found.</div>
              ) : (
                filteredParkings.map((parking) => (
                  <article className="listing-card" key={parking._id}>
                    <img src={parking.image || getParkingImage(parking.type)} alt={parking.name} />
                    <div className="listing-body">
                      <div className="label-pill">{parking.type}</div>
                      <h3>{parking.name}</h3>
                      <p>{parking.address}</p>
                      <div className="listing-meta">
                        <span>{parking.availableSlots} / {parking.totalSlots} spots</span>
                        <span>₹{parking.pricePerHour}/hr</span>
                      </div>
                      <button onClick={() => bookParking(parking._id)} className="primary small">Book now</button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        )}

        {view === 'owner' && auth.role === 'owner' && (
          <section className="owner-panel">
            <div className="owner-grid">
              <div className="card owner-card">
                <div className="card-header">
                  <div>
                    <span className="eyebrow">Owner dashboard</span>
                    <h2>Manage your parking listings</h2>
                  </div>
                  <div className="owner-badge">{auth.name || 'Owner'}</div>
                </div>
                <div className="form-grid owner-form">
                  <label>
                    Parking name
                    <input type="text" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} />
                  </label>
                  <label>
                    Location
                    <input type="text" value={form.location} onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))} />
                  </label>
                  <label>
                    Address
                    <input type="text" value={form.address} onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))} />
                  </label>
                  <label>
                    Type
                    <select value={form.type} onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}>
                      {types.map((option) => (
                        <option value={option.id} key={option.id}>{option.label}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Slots
                    <input type="number" min="1" value={form.totalSlots} onChange={(e) => setForm((prev) => ({ ...prev, totalSlots: e.target.value }))} />
                  </label>
                  <label>
                    Hourly rate
                    <input type="number" min="0" value={form.pricePerHour} onChange={(e) => setForm((prev) => ({ ...prev, pricePerHour: e.target.value }))} />
                  </label>
                  <label>
                    Daily rate
                    <input type="number" min="0" value={form.pricePerDay} onChange={(e) => setForm((prev) => ({ ...prev, pricePerDay: e.target.value }))} />
                  </label>
                  <label>
                    Contact
                    <input type="text" value={form.contact} onChange={(e) => setForm((prev) => ({ ...prev, contact: e.target.value }))} />
                  </label>
                </div>
                <button className="primary" onClick={addParking}><FaPlusCircle /> Add parking</button>
              </div>

              <div className="card stats-card">
                <div className="stats-list">
                  <div>
                    <span className="eyebrow">Active listings</span>
                    <strong>{myParkings.length}</strong>
                  </div>
                  <div>
                    <span className="eyebrow">Total slots</span>
                    <strong>{myParkings.reduce((total, item) => total + item.totalSlots, 0)}</strong>
                  </div>
                  <div>
                    <span className="eyebrow">Open bookings</span>
                    <strong>{bookings.filter((b) => b.status === 'active').length}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="card grid-listings">
              <h3>My parking spaces</h3>
              <div className="grid-cards">
                {myParkings.map((space) => (
                  <article key={space._id} className="listing-card compact">
                    <div>
                      <strong>{space.name}</strong>
                      <span>{space.location}</span>
                    </div>
                    <div className="listing-meta">
                      <span>{space.availableSlots}/{space.totalSlots} free</span>
                      <span>₹{space.pricePerHour}/hr</span>
                    </div>
                  </article>
                ))}
                {myParkings.length === 0 && <div className="empty-state">No parking listings yet.</div>}
              </div>
            </div>
          </section>
        )}

        {view === 'owner' && auth.role !== 'owner' && (
          <section className="center-panel">
            <div className="card empty-card">
              <h2>Owner access only</h2>
              <p>Please login as an owner to access this dashboard.</p>
              <button onClick={() => setView('auth')} className="primary">Login as owner</button>
            </div>
          </section>
        )}

        {view === 'customer' && auth.role === 'customer' && (
          <section className="customer-summary">
            <div className="stats-overview">
              <div className="stat-card">
                <span>Total spaces</span>
                <strong>{parkings.length}</strong>
              </div>
              <div className="stat-card">
                <span>My bookings</span>
                <strong>{bookings.length}</strong>
              </div>
              <div className="stat-card">
                <span>Open spots</span>
                <strong>{parkings.reduce((sum, item) => sum + item.availableSlots, 0)}</strong>
              </div>
            </div>
            <div className="card grid-listings">
              <h3>My recent bookings</h3>
              <div className="grid-cards">
                {bookings.map((booking) => (
                  <article key={booking._id} className="listing-card compact">
                    <div>
                      <strong>{booking.parking?.name || 'Parking'}</strong>
                      <span>{booking.parking?.location}</span>
                    </div>
                    <div>
                      <span>{booking.status}</span>
                      <span>₹{booking.totalPrice}</span>
                    </div>
                  </article>
                ))}
                {bookings.length === 0 && <div className="empty-state">No bookings yet. Start by browsing spaces.</div>}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default App;
