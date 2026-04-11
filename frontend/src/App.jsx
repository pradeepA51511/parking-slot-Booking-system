import { useEffect, useMemo, useState } from 'react';
import { FaParking, FaSearch, FaUserCog, FaHome, FaTicketAlt, FaPlusCircle, FaQrcode, FaTimes, FaCheckCircle, FaShieldAlt, FaBolt, FaMapMarkedAlt, FaMapMarkerAlt, FaClock, FaIdCard, FaWallet, FaImage, FaLink } from 'react-icons/fa';
import { QRCodeCanvas } from 'qrcode.react';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

// Fallback gradient images for parking cards
const FALLBACK_GRADIENTS = [
  'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)',
  'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
  'linear-gradient(135deg, #0f172a 0%, #1e40af 100%)',
  'linear-gradient(135deg, #064e3b 0%, #059669 100%)',
  'linear-gradient(135deg, #312e81 0%, #4f46e5 100%)',
];

const ParkingImage = ({ src, name, index = 0, style = {} }) => {
  const [broken, setBroken] = useState(false);
  const gradient = FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length];
  if (!src || broken) {
    return (
      <div style={{ background: gradient, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white', gap: '10px', ...style }}>
        <FaParking style={{ fontSize: '2.5rem', opacity: 0.7 }} />
        <span style={{ fontSize: '0.85rem', fontWeight: 600, opacity: 0.8, textAlign: 'center', padding: '0 12px' }}>{name}</span>
      </div>
    );
  }
  return <img src={src} alt={name} onError={() => setBroken(true)} style={{ width: '100%', objectFit: 'cover', ...style }} />;
};

const fetchJson = async (endpoint, options = {}) => {
  const res = await fetch(`${API_BASE}${endpoint}`, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
};

const App = () => {
  const [view, setView] = useState('home');
  const [parkings, setParkings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [myParkings, setMyParkings] = useState([]);
  const [auth, setAuth] = useState({
    token: localStorage.getItem('parking_system_token'),
    role: localStorage.getItem('parking_system_role'),
    name: localStorage.getItem('parking_system_name')
  });
  const [message, setMessage] = useState(null);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('customer');
  const [authMode, setAuthMode] = useState('login');
  const [theme, setTheme] = useState(localStorage.getItem('parking_system_theme') || 'light');
  const [showTicket, setShowTicket] = useState(false);
  const [currentTicket, setCurrentTicket] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutData, setCheckoutData] = useState(null);
  const [paymentStep, setPaymentStep] = useState('summary'); // summary, online, processing, success
  const [selectedPayment, setSelectedPayment] = useState('cash');
  const [form, setForm] = useState({ 
    name: '', email: '', password: '', phone: '+91 ', address: '', 
    type: 'garage', totalSlots: 20, pricePerHour2W: 20, pricePerHour4W: 40, 
    pricePerDay: 120, location: '', contact: '', vehicleType: '4W', vehicleNumber: '', image: '' 
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('parking_system_theme', theme);
  }, [theme]);

  useEffect(() => {
    loadParkings();
    if (auth.token) {
      if (auth.role === 'customer') loadBookings();
      if (auth.role === 'owner') loadMyParkings();
    }
  }, [auth]);

  const loadParkings = async () => {
    try {
      const data = await fetchJson('/parking');
      setParkings(data);
    } catch (error) {
      console.error(error);
    }
  };

  const loadBookings = async () => {
    try {
      const data = await fetchJson('/booking/me', { headers: { Authorization: `Bearer ${auth.token}` } });
      setBookings(data);
    } catch (error) {
      console.error(error);
    }
  };

  const loadMyParkings = async () => {
    try {
      const data = await fetchJson('/parking/owner', { headers: { Authorization: `Bearer ${auth.token}` } });
      setMyParkings(data);
    } catch (error) {
      console.error(error);
    }
  };

  const setStatus = (text, type = 'info') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  const saveAuth = (token, role, name) => {
    localStorage.setItem('parking_system_token', token);
    localStorage.setItem('parking_system_role', role);
    localStorage.setItem('parking_system_name', name);
    setAuth({ token, role, name });
    setView(role === 'owner' ? 'owner' : 'customer');
  };

  const logout = () => {
    localStorage.removeItem('parking_system_token');
    localStorage.removeItem('parking_system_role');
    localStorage.removeItem('parking_system_name');
    setAuth({ token: null, role: null, name: null });
    setView('home');
    setMessage({ text: 'Logged out successfully', type: 'info' });
  };

  const authSubmit = async (typeAction) => {
    try {
      if (typeAction === 'register') {
        if (!form.phone || form.phone.trim() === '' || form.phone === '+91 ') {
          return setStatus('Please enter a valid phone number', 'warning');
        }
        if (role === 'customer' && !form.vehicleNumber) {
          return setStatus('Vehicle number is required for customers', 'warning');
        }
      }

      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        role,
        vehicleType: form.vehicleType,
        vehicleNumber: form.vehicleNumber,
        address: form.address
      };

      const data = await fetchJson(`/auth/${typeAction}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const roleToSave = data.user ? data.user.role : data.role;
      const nameToSave = data.user ? data.user.name : data.name;
      saveAuth(data.token, roleToSave, nameToSave);
      setStatus(`${typeAction === 'login' ? 'Logged in' : 'Registered'} successfully`, 'success');
    } catch (error) {
      setStatus(error.message, 'danger');
    }
  };

  const createParking = async () => {
    try {
      const payload = {
        name: form.name,
        address: form.address,
        location: form.location,
        type: form.type,
        totalSlots: parseInt(form.totalSlots),
        pricePerHour2W: parseInt(form.pricePerHour2W),
        pricePerHour4W: parseInt(form.pricePerHour4W),
        pricePerDay: parseInt(form.pricePerDay),
        contact: form.contact,
        image: form.image
      };
      await fetchJson('/parking', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` }, body: JSON.stringify(payload) });
      setStatus('Parking slot added successfully', 'success');
      loadMyParkings();
      setView('owner');
    } catch (error) {
      setStatus(error.message, 'danger');
    }
  };

  const bookParking = async (parkingId, selectedVehicleType) => {
    if (!auth.token || auth.role !== 'customer') {
      return setStatus('Please login as a customer to book', 'warning');
    }
    try {
      const data = await fetchJson('/booking', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` }, body: JSON.stringify({ parkingId, vehicleType: selectedVehicleType }) });
      setStatus('Booking complete. Enjoy your parking!', 'success');
      loadParkings();
      loadBookings();
      setCurrentTicket(data.booking);
      setShowTicket(true);
    } catch (error) {
      setStatus(error.message, 'danger');
    }
  };

  const handleVacate = async (bookingId, paymentMethod = 'cash') => {
    try {
      setSelectedPayment(paymentMethod);
      if (paymentMethod === 'online') {
        setPaymentStep('processing');
        await new Promise(r => setTimeout(r, 2000));
        setPaymentStep('success');
        await new Promise(r => setTimeout(r, 1500));
      } else {
        setPaymentStep('success');
        await new Promise(r => setTimeout(r, 1500));
      }
      
      await fetchJson(`/booking/${bookingId}/vacate`, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
        body: JSON.stringify({ paymentMethod })
      });
      
      setStatus('Checkout complete. Thank you!', 'success');
      setShowCheckout(false);
      loadParkings();
      loadBookings();
    } catch (error) {
      setStatus(error.message, 'danger');
      setPaymentStep('summary');
    }
  };

  const openCheckout = (booking) => {
    const entry = new Date(booking.startAt);
    const exit = new Date();
    const diffMs = exit - entry;
    const hours = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
    const rate = booking.vehicleType === '2W' ? booking.parking?.pricePerHour2W : booking.parking?.pricePerHour4W;
    
    setCheckoutData({
      bookingId: booking._id,
      parkingName: booking.parking?.name,
      entry,
      exit,
      hours,
      rate,
      total: hours * rate,
      vehicleType: booking.vehicleType
    });
    setPaymentStep('summary');
    setShowTicket(false);
    setShowCheckout(true);
  };

  const CheckoutModal = () => {
    if (!checkoutData) return null;
    return (
      <div className="modal-overlay">
        <div className="checkout-card animate-in">
          {paymentStep === 'summary' && (
            <>
              <div className="checkout-header"><h2>Checkout</h2><p>{checkoutData.parkingName}</p></div>
              <div className="checkout-body">
                <div className="bill-row"><span>Entry Time</span> <span>{checkoutData.entry.toLocaleTimeString()}</span></div>
                <div className="bill-row"><span>Exit Time</span> <span>{checkoutData.exit.toLocaleTimeString()}</span></div>
                <div className="bill-divider"></div>
                <div className="bill-row"><span>Duration</span> <span>{checkoutData.hours} hr(s)</span></div>
                <div className="bill-row"><span>Rate</span> <span>₹{checkoutData.rate}/hr</span></div>
                <div className="bill-total"><span>Total Amount</span> <span>₹{checkoutData.total}</span></div>
              </div>
              <div className="checkout-footer">
                <button className="outline full" onClick={() => handleVacate(checkoutData.bookingId, 'cash')}>Pay in Cash</button>
                <button className="primary full" onClick={() => setPaymentStep('online')}>Pay Online</button>
                <button className="text-btn" onClick={() => setShowCheckout(false)}>Cancel</button>
              </div>
            </>
          )}
          {paymentStep === 'online' && (
            <div className="payment-gateway">
              <h3>Secure Payment</h3>
              <p>Amount: <strong>₹{checkoutData.total}</strong></p>
              <div className="dummy-card-ui">
                <div className="card-chip"></div>
                <div className="card-number">•••• •••• •••• 1234</div>
                <div className="card-info"><span>CUSTOMER</span> <span>12/28</span></div>
              </div>
              <button className="primary full" onClick={() => handleVacate(checkoutData.bookingId, 'online')}>Confirm & Pay</button>
              <button className="text-btn" onClick={() => setPaymentStep('summary')}>Back</button>
            </div>
          )}
          {paymentStep === 'processing' && (
            <div className="processing-view"><div className="spinner"></div><h3>Processing...</h3></div>
          )}
          {paymentStep === 'success' && (
            <div className="success-view">
              <FaCheckCircle className="success-icon large" />
              <h3>{selectedPayment === 'cash' ? 'Payment Confirmed!' : 'Payment Successful!'}</h3>
              <p>Thank you. Visit again!</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const BookingModal = ({ booking, onClose }) => {
    if (!booking) return null;
    const tokenId = `BK-${booking._id.slice(-6).toUpperCase()}`;
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="ticket-card animate-in" onClick={(e) => e.stopPropagation()}>
          <button className="close-btn" onClick={onClose}><FaTimes /></button>
          <div className="ticket-header"><FaCheckCircle className="success-icon" /><h2>Booking Success!</h2></div>
          <div className="ticket-body">
            <div className="qr-container"><QRCodeCanvas value={booking._id} size={180} /></div>
            <div className="ticket-info">
              <div className="info-item"><span>Token ID</span><strong>{tokenId}</strong></div>
              <div className="info-item"><span>Vehicle</span><strong>{booking.vehicleType}</strong></div>
            </div>
          </div>
          <div className="ticket-footer"><p>Scan at entrance</p></div>
        </div>
      </div>
    );
  };

  const renderHeader = () => (
    <header className="topbar">
      <div className="brand"><FaParking /><div><strong>Parking Slot System</strong><span>Smart Reservation</span></div></div>
      <nav>
        <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="theme-toggle">{theme === 'light' ? '🌙' : '☀️'}</button>
        <button onClick={() => setView('home')} className={view === 'home' ? 'active' : ''}>Home</button>
        <button onClick={() => setView('discover')} className={view === 'discover' ? 'active' : ''}>Explore</button>
        {auth.token ? (
          <>
            <button onClick={() => setView(auth.role === 'owner' ? 'owner' : 'customer')} className={view === (auth.role === 'owner' ? 'owner' : 'customer') ? 'active' : ''}>Dashboard</button>
            <button onClick={logout} className="outline">Logout</button>
          </>
        ) : (
          <button onClick={() => { setAuthMode('login'); setView('auth'); }} className="primary small">Login</button>
        )}
      </nav>
    </header>
  );

  const renderFooter = () => (
    <footer className="app-footer">
      <div className="footer-content">
        <div className="footer-brand"><div className="brand"><FaParking /><strong>Parking Slot</strong></div><p>Premium smart parking solutions.</p></div>
        <div className="footer-links">
           <div className="link-group"><strong>Links</strong><button className="link-btn">Home</button><button className="link-btn">Contact</button></div>
        </div>
      </div>
    </footer>
  );

  const filteredParkings = parkings.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.location.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="app-shell">
      {renderHeader()}
      {showTicket && <BookingModal booking={currentTicket} onClose={() => setShowTicket(false)} />}
      {showCheckout && <CheckoutModal />}
      <main>
        {message && <div className={`flash ${message.type}`}>{message.text}</div>}
        
        {view === 'home' && (
          <>
            <section className="hero-section reveal">
              <div className="hero-copy">
                <h1>Smart parking for modern hubs.</h1>
                <p>Reserve slots in seconds with digital tickets and seamless checkouts.</p>
                <div className="hero-actions">
                  <button onClick={() => setView('discover')} className="primary">Find a spot</button>
                  <button onClick={() => { setRole('owner'); setAuthMode('register'); setView('auth'); }} className="outline">List your lot</button>
                </div>
              </div>
              <div className="hero-preview"><div className="preview-card"><h2>Efficient. Secure. Verified.</h2></div></div>
            </section>
            
            <div className="city-ticker">
              <div className="ticker-content">
                {['HYDERABAD', 'CHENNAI', 'PUNE', 'KOLKATA', 'JAIPUR', 'LUCKNOW', 'AHMEDABAD', 'CHANDIGARH', 'SURAT', 'KOCHI', 'INDORE', 'NEW DELHI', 'HYDERABAD', 'CHENNAI', 'PUNE', 'KOLKATA', 'JAIPUR', 'LUCKNOW'].map((city, i) => (
                  <span key={i}>• {city}</span>
                ))}
              </div>
            </div>

            <section className="how-it-works reveal">
              <h2 className="section-title">How It Works</h2>
              <div className="steps-grid">
                <div className="step-item"><div className="step-icon"><FaSearch /></div><h4>Search</h4><p>Find premium spots near you.</p></div>
                <div className="step-item"><div className="step-icon"><FaTicketAlt /></div><h4>Book</h4><p>Get a digital QR ticket.</p></div>
                <div className="step-item"><div className="step-icon"><FaCheckCircle /></div><h4>Park</h4><p>Scan and park with ease.</p></div>
              </div>
            </section>
            <section className="features-grid reveal">
              <div className="feature-card"><FaShieldAlt className="feature-icon" /><h3>Safe</h3><p>Verified monitored spots.</p></div>
              <div className="feature-card"><FaBolt className="feature-icon" /><h3>Fast</h3><p>Instant digital booking.</p></div>
              <div className="feature-card"><FaMapMarkedAlt className="feature-icon" /><h3>Local</h3><p>Top locations in India.</p></div>
            </section>
          </>
        )}

        {view === 'auth' && (
          <section className="auth-panel reveal">
            <div className="auth-card">
              <div className="role-toggle"><button className={role === 'customer' ? 'active' : ''} onClick={() => setRole('customer')}>Customer</button><button className={role === 'owner' ? 'active' : ''} onClick={() => setRole('owner')}>Owner</button></div>
              <h2>{authMode === 'login' ? 'Welcome back' : 'Create account'}</h2>
              <div className="form-grid">
                {authMode === 'register' && <label>Name<input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></label>}
                <label>Email<input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></label>
                <label>Password<input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} /></label>
                {authMode === 'register' && (
                  <>
                    <label>Phone<input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></label>
                    {role === 'customer' && (
                      <>
                        <label>Vehicle Type<select value={form.vehicleType} onChange={e => setForm({...form, vehicleType: e.target.value})}><option value="4W">4 Wheeler (Car)</option><option value="2W">2 Wheeler (Bike)</option></select></label>
                        <label>Vehicle Number<input type="text" value={form.vehicleNumber} placeholder="MH 01 AB 1234" onChange={e => setForm({...form, vehicleNumber: e.target.value.toUpperCase()})} /></label>
                      </>
                    )}
                  </>
                )}
              </div>
              <button className="primary full" onClick={() => authSubmit(authMode)}>{authMode === 'login' ? 'Login' : 'Register'}</button>
              <button className="text-btn" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>{authMode === 'login' ? 'No account? Sign up' : 'Have account? Login'}</button>
            </div>
          </section>
        )}

        {view === 'discover' && (
          <section className="discover-panel reveal">
            <div className="section-head"><h2>Explore Spots</h2><input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} /></div>
            <div className="grid-reveal" style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:'24px'}}>
              {filteredParkings.map((p, i) => (
                <article key={p._id} className="listing-card">
                   <ParkingImage src={p.image} name={p.name} index={i} style={{ aspectRatio: '16/10' }} />
                   <div className="listing-body">
                     <h3>{p.name}</h3>
                     <div className="occupancy-info"><span>{p.availableSlots}/{p.totalSlots} available</span><div className="occupancy-bar"><div className="fill" style={{width:`${(p.totalSlots-p.availableSlots)/p.totalSlots*100}%`, background: p.availableSlots < 5 ? 'red':'green'}}></div></div></div>
                     <div className="price-stack"><span>🛵 ₹{p.pricePerHour2W}/hr</span><span>🚗 ₹{p.pricePerHour4W}/hr</span></div>
                     <div style={{display:'flex', gap:'8px', marginTop:'12px'}}>
                       <button className="outline small" onClick={() => bookParking(p._id, '2W')}>Book 2W</button>
                       <button className="primary small" onClick={() => bookParking(p._id, '4W')}>Book 4W</button>
                     </div>
                   </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {auth.token && view === (auth.role === 'owner' ? 'owner' : 'customer') && (
           <section className="dashboard reveal">
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
               <h2>{auth.role === 'owner' ? 'My Slots' : 'My Bookings'}</h2>
               {auth.role === 'owner' && <button className="primary" onClick={() => setView('add-parking')}><FaPlusCircle /> Add new slot</button>}
             </div>
             <div className="grid-reveal" style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:'24px'}}>
               {(auth.role === 'owner' ? myParkings : bookings.filter(b => b.status === 'active')).map(item => (
                 <article key={item._id} className="listing-card compact">
                     <ParkingImage src={auth.role === 'owner' ? item.image : (item.parking?.image)} name={item.parking?.name || item.name} index={0} style={{height: '140px', width: '100%'}} />
                    <div className="listing-body">
                      <strong>{item.parking?.name || item.name}</strong>
                      {auth.role === 'customer' && (
                        <>
                          <p>Status: {item.status}</p>
                          <div className="action-stack">
                            <button className="text-btn small" onClick={() => { setShowCheckout(false); setCurrentTicket(item); setShowTicket(true); }}>Ticket</button>
                            {item.status === 'active' && <button className="primary small" onClick={() => openCheckout(item)}>Vacate</button>}
                          </div>
                        </>
                      )}
                    </div>
                 </article>
               ))}
             </div>
           </section>
        )}

        {view === 'add-parking' && auth.role === 'owner' && (
          <section className="add-parking-panel reveal">
            <div className="auth-card" style={{ maxWidth: '600px' }}>
              <h2>Add new parking slot</h2>
              <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <label style={{ gridColumn: 'span 2' }}>Slot Name<input type="text" placeholder="e.g. Nexus Mall Parking" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></label>
                <label>City / Area<input type="text" placeholder="e.g. Bengaluru" value={form.location} onChange={e => setForm({...form, location: e.target.value})} /></label>
                <label>Contact Email/Phone<input type="text" value={form.contact} onChange={e => setForm({...form, contact: e.target.value})} /></label>
                <label style={{ gridColumn: 'span 2' }}>Full Address<input type="text" value={form.address} onChange={e => setForm({...form, address: e.target.value})} /></label>
                <label>Total Capacity (Spots)<input type="number" value={form.totalSlots} onChange={e => setForm({...form, totalSlots: e.target.value})} /></label>
                <label>Daily Pass Rate (₹)<input type="number" value={form.pricePerDay} onChange={e => setForm({...form, pricePerDay: e.target.value})} /></label>
                <label>2W Rate (₹/hr)<input type="number" value={form.pricePerHour2W} onChange={e => setForm({...form, pricePerHour2W: e.target.value})} /></label>
                <label>4W Rate (₹/hr)<input type="number" value={form.pricePerHour4W} onChange={e => setForm({...form, pricePerHour4W: e.target.value})} /></label>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ marginBottom: '8px', display: 'block' }}>Parking Photo</label>
                  <div className="image-url-input-box">
                    <div className="image-url-input-inner">
                      <FaLink className="image-url-icon" />
                      <input
                        type="text"
                        className="image-url-field"
                        placeholder="Paste image URL here..."
                        value={form.image}
                        onChange={e => setForm({...form, image: e.target.value})}
                      />
                      {form.image && <button type="button" className="image-url-clear" onClick={() => setForm({...form, image: ''})}>✕</button>}
                    </div>
                    <p className="image-url-tip">💡 Tip: Search your parking on <a href="https://unsplash.com" target="_blank" rel="noreferrer">Unsplash.com</a>, right-click an image → "Copy image address" and paste it above.</p>
                  </div>
                  {form.image && (
                    <div className="image-preview-box">
                      <img src={form.image} alt="Preview" onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <div style={{ display: 'none', background: 'linear-gradient(135deg,#1e3a5f,#2563eb)', height: '100%', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: 'white', gap: '8px' }}>
                        <FaImage style={{ fontSize: '2rem', opacity: 0.7 }} />
                        <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>Image failed to load — try a different URL</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button className="primary full" onClick={createParking}>Publish Slot</button>
                <button className="outline full" onClick={() => setView('owner')}>Cancel</button>
              </div>
            </div>
          </section>
        )}
      </main>
      {renderFooter()}
    </div>
  );
};

export default App;
