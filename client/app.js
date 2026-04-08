const API_BASE = 'http://localhost:3000/api';
let token = localStorage.getItem('token');
let userRole = localStorage.getItem('userRole');
let userId = localStorage.getItem('userId');

function setToken(t, role, id) {
    token = t;
    userRole = role;
    userId = id;
    localStorage.setItem('token', t);
    localStorage.setItem('userRole', role);
    localStorage.setItem('userId', id);
}

function showStatus(message, type = 'info') {
    const status = document.getElementById('status');
    status.className = `alert alert-${type}`;
    status.textContent = message;
    status.style.display = 'block';
    setTimeout(() => status.style.display = 'none', 5000);
}

function selectRole(role) {
    document.getElementById('roleSelection').style.display = 'none';
    if (role === 'customer') {
        document.getElementById('customerAuth').classList.add('active');
    } else {
        document.getElementById('ownerAuth').classList.add('active');
    }
}

function goBack() {
    document.getElementById('roleSelection').style.display = 'flex';
    document.getElementById('customerAuth').classList.remove('active');
    document.getElementById('ownerAuth').classList.remove('active');
}

async function apiCall(endpoint, method = 'GET', body = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const options = { method, headers };
    if (body) options.body = JSON.stringify(body);

    try {
        const res = await fetch(`${API_BASE}${endpoint}`, options);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Error');
        return data;
    } catch (err) {
        showStatus('Error: ' + err.message, 'danger');
        throw err;
    }
}

async function registerCustomer() {
    const name = document.getElementById('custRegName').value;
    const email = document.getElementById('custRegEmail').value;
    const password = document.getElementById('custRegPassword').value;
    const phone = document.getElementById('custRegPhone').value;

    if (!name || !email || !password) {
        showStatus('Please fill all required fields', 'warning');
        return;
    }

    try {
        const data = await apiCall('/auth/register/customer', 'POST', { name, email, password, phone });
        setToken(data.token, 'customer', '');
        showStatus('Registered and logged in as Customer!', 'success');
        showCustomerDashboard();
    } catch (err) {}
}

async function registerOwner() {
    const name = document.getElementById('ownerRegName').value;
    const email = document.getElementById('ownerRegEmail').value;
    const password = document.getElementById('ownerRegPassword').value;
    const phone = document.getElementById('ownerRegPhone').value;
    const address = document.getElementById('ownerRegAddress').value;

    if (!name || !email || !password || !address) {
        showStatus('Please fill all required fields', 'warning');
        return;
    }

    try {
        const data = await apiCall('/auth/register/owner', 'POST', { name, email, password, phone, address });
        setToken(data.token, 'owner', '');
        showStatus('Registered and logged in as Owner!', 'success');
        showOwnerDashboard();
    } catch (err) {}
}

async function login() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        showStatus('Please enter email and password', 'warning');
        return;
    }

    try {
        const data = await apiCall('/auth/login', 'POST', { email, password });
        setToken(data.token, data.role, data.userId);
        showStatus(`Logged in as ${data.role}!`, 'success');
        if (data.role === 'customer') {
            showCustomerDashboard();
        } else {
            showOwnerDashboard();
        }
    } catch (err) {}
}

async function loginOwner() {
    const email = document.getElementById('ownerLoginEmail').value;
    const password = document.getElementById('ownerLoginPassword').value;

    if (!email || !password) {
        showStatus('Please enter email and password', 'warning');
        return;
    }

    try {
        const data = await apiCall('/auth/login', 'POST', { email, password });
        if (data.role !== 'owner') {
            showStatus('This account is not an owner account', 'warning');
            return;
        }
        setToken(data.token, data.role, data.userId);
        showStatus('Logged in as Owner!', 'success');
        showOwnerDashboard();
    } catch (err) {}
}

function showCustomerDashboard() {
    document.getElementById('roleSelection').style.display = 'none';
    document.getElementById('customerAuth').classList.remove('active');
    document.getElementById('ownerAuth').classList.remove('active');
    document.getElementById('customerDashboard').classList.add('active');
    document.getElementById('logoutBtn').style.display = 'block';
    document.getElementById('userInfo').textContent = `👤 Customer | ${token.substring(0, 10)}...`;
    loadParkings();
}

function showOwnerDashboard() {
    document.getElementById('roleSelection').style.display = 'none';
    document.getElementById('customerAuth').classList.remove('active');
    document.getElementById('ownerAuth').classList.remove('active');
    document.getElementById('ownerDashboard').classList.add('active');
    document.getElementById('logoutBtn').style.display = 'block';
    document.getElementById('userInfo').textContent = `🏢 Owner | ${token.substring(0, 10)}...`;
    loadMyParkings();
}

function logout() {
    token = null;
    userRole = null;
    userId = null;
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
    document.getElementById('customerDashboard').classList.remove('active');
    document.getElementById('ownerDashboard').classList.remove('active');
    document.getElementById('roleSelection').style.display = 'flex';
    document.getElementById('logoutBtn').style.display = 'none';
    document.getElementById('userInfo').textContent = '';
    showStatus('Logged out', 'info');
}

async function loadParkings() {
    try {
        const parkings = await apiCall('/parking');
        const search = document.getElementById('searchParking').value.toLowerCase();
        const filtered = parkings.filter(p => p.name.toLowerCase().includes(search) || p.location.toLowerCase().includes(search));
        
        const container = document.getElementById('parkings');
        container.innerHTML = filtered.map(p => `
            <div class="col-md-4 mb-3">
                <div class="card parking-card">
                    <div class="card-body">
                        <h5 class="card-title"><i class="fas fa-parking"></i> ${p.name}</h5>
                        <p class="card-text"><strong>Type:</strong> ${p.type}</p>
                        <p class="card-text"><i class="fas fa-map-marker-alt"></i> ${p.location}</p>
                        <p class="card-text"><i class="fas fa-home"></i> ${p.address}</p>
                        <p class="card-text"><i class="fas fa-car"></i> Available: ${p.availableSlots}/${p.totalSlots}</p>
                        <p class="card-text"><strong>₹${p.pricePerHour}/hr | ₹${p.pricePerDay}/day</strong></p>
                        <p class="card-text"><i class="fas fa-phone"></i> ${p.contact || 'N/A'}</p>
                        <button class="btn btn-primary btn-sm" onclick="bookParking('${p._id}')">Book Now</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (err) {}
}

async function bookParking(parkingId) {
    if (!token) {
        showStatus('Please login to book', 'warning');
        return;
    }

    try {
        const data = await apiCall('/booking/book', 'POST', { parkingId });
        showStatus('Slot booked successfully!', 'success');
        loadParkings();
        loadBookings();
    } catch (err) {}
}

async function loadBookings() {
    if (!token) return;

    try {
        const bookings = await apiCall('/booking/my-bookings');
        const container = document.getElementById('bookings');
        
        container.innerHTML = bookings.length ? bookings.map(b => `
            <div class="card mb-2">
                <div class="card-body">
                    <h6>${b.parkingId.name} - ${b.parkingId.location}</h6>
                    <p>Status: <span class="badge bg-success">${b.status}</span></p>
                    <p>Booked: ${new Date(b.createdAt).toLocaleString()}</p>
                    <p>Price: ₹${b.parkingId.pricePerHour}/hr</p>
                    <button class="btn btn-danger btn-sm" onclick="cancelBooking('${b._id}')">Cancel</button>
                </div>
            </div>
        `).join('') : '<p>No bookings found.</p>';
    } catch (err) {}
}

async function cancelBooking(id) {
    try {
        await apiCall(`/booking/cancel/${id}`, 'DELETE');
        showStatus('Booking cancelled', 'success');
        loadParkings();
        loadBookings();
    } catch (err) {}
}

async function createParking() {
    const name = document.getElementById('parkName').value;
    const location = document.getElementById('parkLocation').value;
    const address = document.getElementById('parkAddress').value;
    const type = document.getElementById('parkType').value;
    const totalSlots = parseInt(document.getElementById('parkSlots').value);
    const pricePerHour = parseFloat(document.getElementById('parkPriceHour').value) || 0;
    const pricePerDay = parseFloat(document.getElementById('parkPriceDay').value) || 0;
    const contact = document.getElementById('parkContact').value;

    if (!name || !location || !address || !totalSlots) {
        showStatus('Please fill all required fields', 'warning');
        return;
    }

    try {
        const data = await apiCall('/owner/parking/create', 'POST', { 
            name, location, address, type, totalSlots, pricePerHour, pricePerDay, contact 
        });
        showStatus('Parking location added successfully!', 'success');
        document.getElementById('parkName').value = '';
        document.getElementById('parkLocation').value = '';
        document.getElementById('parkAddress').value = '';
        document.getElementById('parkSlots').value = '';
        document.getElementById('parkPriceHour').value = '';
        document.getElementById('parkPriceDay').value = '';
        document.getElementById('parkContact').value = '';
        loadMyParkings();
    } catch (err) {}
}

async function loadMyParkings() {
    if (!token || userRole !== 'owner') return;

    try {
        const parkings = await apiCall('/owner/parkings');
        const container = document.getElementById('myParkings');

        container.innerHTML = parkings.map(p => `
            <div class="col-md-4 mb-3">
                <div class="card">
                    <div class="card-body">
                        <h5 class="card-title">${p.name}</h5>
                        <p><strong>Type:</strong> ${p.type}</p>
                        <p><i class="fas fa-map-marker-alt"></i> ${p.location}</p>
                        <p><i class="fas fa-home"></i> ${p.address}</p>
                        <p><i class="fas fa-car"></i> Available: ${p.availableSlots}/${p.totalSlots}</p>
                        <p>💰 ₹${p.pricePerHour}/hr | ₹${p.pricePerDay}/day</p>
                        <p><i class="fas fa-phone"></i> ${p.contact || 'N/A'}</p>
                        <button class="btn btn-info btn-sm" onclick="viewStats('${p._id}')">View Stats</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (err) {}
}

async function viewStats(parkingId) {
    try {
        const stats = await apiCall(`/owner/parking/stats/${parkingId}`);
        showStatus(`Booked: ${stats.bookedSlots}/${stats.totalSlots} (${stats.occupancyRate}% occupied)`, 'info');
    } catch (err) {}
}

// Initialize on page load
if (token && userRole) {
    if (userRole === 'customer') {
        showCustomerDashboard();
    } else {
        showOwnerDashboard();
    }
} else {
    document.getElementById('roleSelection').style.display = 'flex';
}