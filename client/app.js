const API_BASE = 'http://localhost:3000/api';
let token = localStorage.getItem('token');
let parkings = [];
let bookings = [];

function setToken(t) {
    token = t;
    localStorage.setItem('token', t);
}

function showStatus(message, type = 'info') {
    const status = document.getElementById('status');
    status.className = `alert alert-${type}`;
    status.textContent = message;
    status.style.display = 'block';
    setTimeout(() => status.style.display = 'none', 5000);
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

async function register() {
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;

    if (!name || !email || !password) {
        showStatus('Please fill all fields', 'warning');
        return;
    }

    try {
        const data = await apiCall('/auth/register', 'POST', { name, email, password });
        setToken(data.token);
        showStatus('Registered and logged in successfully!', 'success');
        loadParkings();
    } catch (err) {
        // error already shown
    }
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
        setToken(data.token);
        showStatus('Logged in successfully!', 'success');
        loadParkings();
        loadBookings();
    } catch (err) {
        // error already shown
    }
}

function logout() {
    token = null;
    localStorage.removeItem('token');
    showStatus('Logged out', 'info');
    document.getElementById('parkings').innerHTML = '';
    document.getElementById('bookings').innerHTML = '';
    document.getElementById('parkingSelect').innerHTML = '<option value="">Select Parking</option>';
    document.getElementById('bookingSelect').innerHTML = '<option value="">Select Booking</option>';
}

async function loadParkings() {
    try {
        parkings = await apiCall('/parking');
        const container = document.getElementById('parkings');
        const select = document.getElementById('parkingSelect');

        container.innerHTML = parkings.map(p => `
            <div class="col-md-4 mb-3">
                <div class="card parking-card">
                    <div class="card-body">
                        <h5 class="card-title"><i class="fas fa-parking"></i> ${p.name}</h5>
                        <p class="card-text"><i class="fas fa-map-marker-alt"></i> ${p.location}</p>
                        <p class="card-text"><i class="fas fa-car"></i> Available: ${p.availableSlots}/${p.totalSlots}</p>
                        <button class="btn btn-primary" onclick="selectParking('${p._id}')">Select</button>
                    </div>
                </div>
            </div>
        `).join('');

        select.innerHTML = '<option value="">Select Parking</option>' + parkings.map(p => `<option value="${p._id}">${p.name} - ${p.location}</option>`).join('');
    } catch (err) {
        // error already shown
    }
}

function selectParking(id) {
    document.getElementById('parkingSelect').value = id;
}

async function bookParking() {
    const parkingId = document.getElementById('parkingSelect').value;

    if (!parkingId) {
        showStatus('Please select a parking', 'warning');
        return;
    }

    try {
        const data = await apiCall('/booking/book', 'POST', { parkingId });
        showStatus('Slot booked successfully!', 'success');
        loadParkings();
        loadBookings();
    } catch (err) {
        // error already shown
    }
}

async function loadBookings() {
    if (!token) return;

    try {
        bookings = await apiCall('/booking/my-bookings');
        const container = document.getElementById('bookings');
        const select = document.getElementById('bookingSelect');

        container.innerHTML = bookings.length ? bookings.map(b => `
            <div class="card mb-2">
                <div class="card-body">
                    <h6>${b.parkingId.name} - ${b.parkingId.location}</h6>
                    <p>Status: ${b.status} | Date: ${new Date(b.createdAt).toLocaleString()}</p>
                    <button class="btn btn-danger btn-sm" onclick="cancelBooking('${b._id}')">Cancel</button>
                </div>
            </div>
        `).join('') : '<p>No bookings found.</p>';

        select.innerHTML = '<option value="">Select Booking</option>' + bookings.map(b => `<option value="${b._id}">${b.parkingId.name} - ${b.status}</option>`).join('');
    } catch (err) {
        // error already shown
    }
}

async function cancelBooking(id) {
    try {
        await apiCall(`/booking/cancel/${id}`, 'DELETE');
        showStatus('Booking cancelled', 'success');
        loadParkings();
        loadBookings();
    } catch (err) {
        // error already shown
    }
}

async function processPayment() {
    const bookingId = document.getElementById('bookingSelect').value;
    const amount = document.getElementById('amount').value;

    if (!bookingId || !amount) {
        showStatus('Please select booking and enter amount', 'warning');
        return;
    }

    try {
        const data = await apiCall('/payment/process', 'POST', { bookingId, amount: parseFloat(amount) });
        showStatus('Payment processed successfully!', 'success');
    } catch (err) {
        // error already shown
    }
}

// Load parkings on page load
loadParkings();