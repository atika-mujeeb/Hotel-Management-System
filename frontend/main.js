// main.js 

const API = '/api';

const COLORS = {
  navy: '#0b1f3a',
  navyLight: '#3d5a80',
  gold: '#c9a227',
  goldLight: '#e3c66b',
  slate: '#8fa3b8',
  sand: '#d9c9a3'
};
const PALETTE = [COLORS.navy, COLORS.gold, COLORS.navyLight, COLORS.goldLight, COLORS.slate, COLORS.sand];

Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.color = '#64748b';

// small helper to fetch JSON and handle errors in one place
async function getJSON(endpoint) {
  const response = await fetch(API + endpoint);
  if (!response.ok) throw new Error('Failed to load ' + endpoint);
  return response.json();
}

function formatCurrency(amount) {
  return 'Rs. ' + Number(amount).toLocaleString('en-PK');
}


async function loadSummaryCards() {
  try {
    const [revenue, bookings, guests, roomStatus, rating] = await Promise.all([
      getJSON('/analytics/revenue'),
      getJSON('/bookings'),
      getJSON('/guests'),
      getJSON('/analytics/room-status'),
      getJSON('/analytics/average-rating')
    ]);

    document.getElementById('statRevenue').textContent = formatCurrency(revenue.total_revenue);
    document.getElementById('statBookings').textContent = bookings.length;
    document.getElementById('statGuests').textContent = guests.length;

    const totalRooms = roomStatus.reduce((sum, row) => sum + Number(row.total), 0);
    const occupiedRow = roomStatus.find(row => row.status === 'Occupied');
    const occupied = occupiedRow ? Number(occupiedRow.total) : 0;
    const occupancyRate = totalRooms > 0 ? ((occupied / totalRooms) * 100).toFixed(1) : 0;
    document.getElementById('statOccupancy').textContent = occupancyRate + '%';

    document.getElementById('statRating').textContent = rating.average_rating;
  } catch (err) {
    console.error(err);
  }
}

// ---------- charts ----------

async function loadRevenueChart() {
  const data = await getJSON('/analytics/revenue-by-month');
  new Chart(document.getElementById('revenueChart'), {
    type: 'line',
    data: {
      labels: data.map(row => row.month),
      datasets: [{
        label: 'Revenue',
        data: data.map(row => row.total_revenue),
        borderColor: COLORS.gold,
        backgroundColor: 'rgba(201, 162, 39, 0.2)',
        fill: true,
        tension: 0.3,
        pointBackgroundColor: COLORS.navy
      }]
    },
    options: { plugins: { legend: { display: false } } }
  });
}

async function loadRoomTypeChart() {
  const data = await getJSON('/analytics/bookings-by-roomtype');
  new Chart(document.getElementById('roomTypeChart'), {
    type: 'pie',
    data: {
      labels: data.map(row => row.room_type),
      datasets: [{
        data: data.map(row => row.total_bookings),
        backgroundColor: PALETTE
      }]
    }
  });
}

async function loadRoomStatusChart() {
  const data = await getJSON('/analytics/room-status');
  new Chart(document.getElementById('roomStatusChart'), {
    type: 'doughnut',
    data: {
      labels: data.map(row => row.status),
      datasets: [{
        data: data.map(row => row.total),
        backgroundColor: PALETTE
      }]
    }
  });
}

async function loadBookingTrendChart() {
  const data = await getJSON('/analytics/bookings-by-month');
  new Chart(document.getElementById('bookingTrendChart'), {
    type: 'line',
    data: {
      labels: data.map(row => row.month),
      datasets: [{
        label: 'Bookings',
        data: data.map(row => row.total_bookings),
        borderColor: COLORS.navy,
        backgroundColor: COLORS.navy,
        tension: 0.3
      }]
    },
    options: { plugins: { legend: { display: false } } }
  });
}

async function loadStaffChart() {
  const data = await getJSON('/analytics/staff-by-department');
  new Chart(document.getElementById('staffChart'), {
    type: 'bar',
    data: {
      labels: data.map(row => row.department),
      datasets: [{
        label: 'Staff',
        data: data.map(row => row.total_staff),
        backgroundColor: COLORS.navy
      }]
    },
    options: { plugins: { legend: { display: false } } }
  });
}

async function loadServicesChart() {
  const data = await getJSON('/analytics/top-services');
  new Chart(document.getElementById('servicesChart'), {
    type: 'bar',
    data: {
      labels: data.map(row => row.service),
      datasets: [{
        label: 'Times booked',
        data: data.map(row => row.times_booked),
        backgroundColor: COLORS.gold
      }]
    },
    options: { indexAxis: 'y', plugins: { legend: { display: false } } }
  });
}

async function loadLoyaltyChart() {
  const data = await getJSON('/analytics/loyalty-tiers');
  new Chart(document.getElementById('loyaltyChart'), {
    type: 'doughnut',
    data: {
      labels: data.map(row => row.tier),
      datasets: [{
        data: data.map(row => row.total),
        backgroundColor: PALETTE
      }]
    }
  });
}

const TABLE_LABELS = {
  departments: 'Departments', roomtypes: 'Room Types', amenities: 'Room Amenities',
  rooms: 'Rooms', guests: 'Guests', staff: 'Staff', shifts: 'Shifts',
  bookings: 'Bookings', payments: 'Payments', invoices: 'Invoices',
  services: 'Services', bookingservices: 'Booking Services', reviews: 'Reviews',
  maintenance: 'Maintenance Requests', discounts: 'Discounts & Promotions',
  loyalty: 'Loyalty Program'
};

const STATUS_COLORS = {
  available: 'green', resolved: 'green', paid: 'green', checkedout: 'green', confirmed: 'green',
  occupied: 'red', cancelled: 'red', refunded: 'red', open: 'red',
  maintenance: 'yellow', pending: 'yellow', 'in progress': 'yellow',
  reserved: 'blue', checkedin: 'blue'
};

function statusBadgeClass(value) {
  const key = String(value).toLowerCase().trim();
  return STATUS_COLORS[key] || 'gray';
}

function renderStars(value) {
  const total = 5;
  const filled = Math.round(Number(value)) || 0;
  let html = '<span class="star-rating">';
  for (let i = 1; i <= total; i++) {
    html += i <= filled ? '\u2605' : '<span class="star-empty">\u2605</span>';
  }
  html += '</span>';
  return html;
}

async function loadTableData(tableKey) {
  currentTableKey = tableKey;
  const rows = await getJSON('/' + tableKey);
  const isCrudTable = !!CRUD_TABLES[tableKey];

  document.getElementById('dataExplorerTitle').textContent = '\u229E ' + (TABLE_LABELS[tableKey] || tableKey) + ' Table';
  document.getElementById('dataExplorerCount').textContent = rows.length + ' rows';
  document.getElementById('addNewBtn').style.display = isCrudTable ? 'inline-block' : 'none';

  const head = document.getElementById('dataTableHead');
  const body = document.getElementById('dataTableBody');
  head.innerHTML = '';
  body.innerHTML = '';

  if (rows.length === 0) {
    body.innerHTML = '<tr><td>No data found</td></tr>';
    return;
  }

  const columns = Object.keys(rows[0]);
  columns.forEach(col => {
    const th = document.createElement('th');
    th.textContent = col.replace(/_/g, ' ');
    head.appendChild(th);
  });
  if (isCrudTable) {
    const th = document.createElement('th');
    th.textContent = 'Actions';
    head.appendChild(th);
  }

  rows.forEach(row => {
    const tr = document.createElement('tr');
    columns.forEach(col => {
      const td = document.createElement('td');
      const value = row[col];
      const colLower = col.toLowerCase();

      if (value !== null && colLower.includes('status')) {
        td.innerHTML = '<span class="status-badge badge-' + statusBadgeClass(value) + '">' + value + '</span>';
      } else if (value !== null && colLower === 'rating') {
        td.innerHTML = renderStars(value);
      } else {
        td.textContent = value === null ? '' : value;
      }
      tr.appendChild(td);
    });

    if (isCrudTable) {
      const td = document.createElement('td');
      const actions = document.createElement('div');
      actions.className = 'row-actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'btn-edit';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => openFormModal(tableKey, 'edit', row));

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn-delete';
      deleteBtn.textContent = 'Delete';
      deleteBtn.addEventListener('click', () => deleteRecord(tableKey, row[CRUD_TABLES[tableKey].idField]));

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);
      td.appendChild(actions);
      tr.appendChild(td);
    }

    body.appendChild(tr);
  });

  document.getElementById('dataExplorer').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', (e) => {
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    link.classList.add('active');

    const tableKey = link.dataset.table;
    if (tableKey) {
      e.preventDefault();
      loadTableData(tableKey);
    }
  });
});

const CRUD_TABLES = {
  departments: {
    idField: 'department_id',
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true }
    ]
  },
  roomtypes: {
    idField: 'roomtype_id',
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'base_price', label: 'Base Price', type: 'number', required: true },
      { key: 'max_occupancy', label: 'Max Occupancy', type: 'number', required: true },
      { key: 'description', label: 'Description', type: 'text' }
    ]
  },
  amenities: {
    idField: 'amenity_id',
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'text' }
    ]
  },
  rooms: {
    idField: 'room_id',
    fields: [
      { key: 'room_number', label: 'Room Number', type: 'text', required: true },
      { key: 'floor', label: 'Floor', type: 'number', required: true },
      { key: 'roomtype_id', label: 'Room Type ID', type: 'number', required: true, hint: 'See Room Types table for valid IDs (1-4)' },
      { key: 'amenity_id', label: 'Amenity ID', type: 'number', hint: 'See Room Amenities table for valid IDs (1-5)' },
      { key: 'status', label: 'Status', type: 'select', options: ['Available', 'Occupied', 'Maintenance', 'Reserved'], required: true }
    ]
  },
  guests: {
    idField: 'guest_id',
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'cnic', label: 'CNIC', type: 'text', required: true },
      { key: 'phone', label: 'Phone', type: 'text', required: true },
      { key: 'email', label: 'Email', type: 'text' },
      { key: 'address', label: 'Address', type: 'text' },
      { key: 'nationality', label: 'Nationality', type: 'text' }
    ]
  },
  staff: {
    idField: 'staff_id',
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'cnic', label: 'CNIC', type: 'text', required: true },
      { key: 'phone', label: 'Phone', type: 'text', required: true },
      { key: 'hire_date', label: 'Hire Date', type: 'date', required: true },
      { key: 'department_id', label: 'Department ID', type: 'number', required: true, hint: 'See Departments table for valid IDs (1-5)' },
      { key: 'designation', label: 'Designation', type: 'text', required: true },
      { key: 'salary', label: 'Salary', type: 'number', required: true }
    ]
  },
  shifts: {
    idField: 'shift_id',
    fields: [
      { key: 'staff_id', label: 'Staff ID', type: 'number', required: true, hint: 'See Staff table for valid IDs' },
      { key: 'shift_date', label: 'Shift Date', type: 'date', required: true },
      { key: 'start_time', label: 'Start Time', type: 'time', required: true },
      { key: 'end_time', label: 'End Time', type: 'time', required: true }
    ]
  },
  bookings: {
    idField: 'booking_id',
    fields: [
      { key: 'guest_id', label: 'Guest ID', type: 'number', required: true, hint: 'See Guests table for valid IDs' },
      { key: 'room_id', label: 'Room ID', type: 'number', required: true, hint: 'See Rooms table for valid IDs' },
      { key: 'checkin_date', label: 'Check-In Date', type: 'date', required: true },
      { key: 'checkout_date', label: 'Check-Out Date', type: 'date', required: true },
      { key: 'booking_status', label: 'Booking Status', type: 'select', options: ['Confirmed', 'CheckedIn', 'CheckedOut', 'Cancelled'], required: true }
    ]
  },
  payments: {
    idField: 'payment_id',
    fields: [
      { key: 'booking_id', label: 'Booking ID', type: 'number', required: true, hint: 'See Bookings table for valid IDs' },
      { key: 'amount', label: 'Amount', type: 'number', required: true },
      { key: 'payment_date', label: 'Payment Date', type: 'date', required: true },
      { key: 'payment_method', label: 'Payment Method', type: 'select', options: ['Cash', 'Card', 'Online', 'Bank Transfer'], required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['Paid', 'Pending', 'Refunded'], required: true }
    ]
  },
  invoices: {
    idField: 'invoice_id',
    fields: [
      { key: 'booking_id', label: 'Booking ID', type: 'number', required: true, hint: 'See Bookings table for valid IDs' },
      { key: 'total_amount', label: 'Total Amount', type: 'number', required: true },
      { key: 'tax', label: 'Tax', type: 'number' },
      { key: 'discount', label: 'Discount', type: 'number' },
      { key: 'issue_date', label: 'Issue Date', type: 'date', required: true }
    ]
  },
  services: {
    idField: 'service_id',
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'price', label: 'Price', type: 'number', required: true },
      { key: 'description', label: 'Description', type: 'text' }
    ]
  },
  bookingservices: {
    idField: 'bookingservice_id',
    fields: [
      { key: 'booking_id', label: 'Booking ID', type: 'number', required: true, hint: 'See Bookings table for valid IDs' },
      { key: 'service_id', label: 'Service ID', type: 'number', required: true, hint: 'See Services table for valid IDs' },
      { key: 'quantity', label: 'Quantity', type: 'number', required: true },
      { key: 'total_price', label: 'Total Price', type: 'number', required: true }
    ]
  },
  reviews: {
    idField: 'review_id',
    fields: [
      { key: 'guest_id', label: 'Guest ID', type: 'number', required: true, hint: 'See Guests table for valid IDs' },
      { key: 'booking_id', label: 'Booking ID', type: 'number', required: true, hint: 'See Bookings table for valid IDs' },
      { key: 'rating', label: 'Rating', type: 'select', options: ['1', '2', '3', '4', '5'], required: true },
      { key: 'comment', label: 'Comment', type: 'text' },
      { key: 'review_date', label: 'Review Date', type: 'date', required: true }
    ]
  },
  maintenance: {
    idField: 'request_id',
    fields: [
      { key: 'room_id', label: 'Room ID', type: 'number', required: true, hint: 'See Rooms table for valid IDs' },
      { key: 'staff_id', label: 'Staff ID', type: 'number', required: true, hint: 'See Staff table for valid IDs' },
      { key: 'issue_description', label: 'Issue Description', type: 'text', required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['Open', 'In Progress', 'Resolved'], required: true },
      { key: 'reported_date', label: 'Reported Date', type: 'date', required: true }
    ]
  },
  discounts: {
    idField: 'promo_id',
    fields: [
      { key: 'booking_id', label: 'Booking ID', type: 'number', hint: 'See Bookings table for valid IDs' },
      { key: 'code', label: 'Code', type: 'text', required: true },
      { key: 'discount_percent', label: 'Discount Percent', type: 'number', required: true },
      { key: 'valid_from', label: 'Valid From', type: 'date', required: true },
      { key: 'valid_to', label: 'Valid To', type: 'date', required: true }
    ]
  },
  loyalty: {
    idField: 'loyalty_id',
    fields: [
      { key: 'guest_id', label: 'Guest ID', type: 'number', required: true, hint: 'See Guests table for valid IDs' },
      { key: 'tier', label: 'Tier', type: 'select', options: ['Bronze', 'Silver', 'Gold', 'Platinum'], required: true },
      { key: 'points', label: 'Points', type: 'number', required: true },
      { key: 'enrolled_date', label: 'Enrolled Date', type: 'date', required: true }
    ]
  }
};

let currentTableKey = null;
let editingRowId = null;

function openFormModal(tableKey, mode, existingRow) {
  const config = CRUD_TABLES[tableKey];
  editingRowId = mode === 'edit' ? existingRow[config.idField] : null;

  document.getElementById('formModalTitle').textContent =
    (mode === 'edit' ? 'Edit ' : 'Add New ') + TABLE_LABELS[tableKey];

  const fieldsContainer = document.getElementById('formFields');
  fieldsContainer.innerHTML = '';

  config.fields.forEach(field => {
    const group = document.createElement('div');
    group.className = 'form-group';

    const label = document.createElement('label');
    label.textContent = field.label + (field.hint ? '' : '');
    if (field.hint) {
      label.innerHTML = field.label + ' <span class="hint">(' + field.hint + ')</span>';
    }
    group.appendChild(label);

    let input;
    if (field.type === 'select') {
      input = document.createElement('select');
      field.options.forEach(opt => {
        const o = document.createElement('option');
        o.value = opt;
        o.textContent = opt;
        input.appendChild(o);
      });
    } else {
      input = document.createElement('input');
      input.type = field.type;
    }
    input.name = field.key;
    if (field.required) input.required = true;
    if (mode === 'edit' && existingRow[field.key] !== undefined && existingRow[field.key] !== null) {
      input.value = field.type === 'date'
        ? String(existingRow[field.key]).substring(0, 10)
        : existingRow[field.key];
    }
    group.appendChild(input);
    fieldsContainer.appendChild(group);
  });

  document.getElementById('formModalOverlay').classList.add('open');
}

function closeFormModal() {
  document.getElementById('formModalOverlay').classList.remove('open');
  document.getElementById('recordForm').reset();
}

document.getElementById('formModalClose').addEventListener('click', closeFormModal);
document.getElementById('cancelFormBtn').addEventListener('click', closeFormModal);

document.getElementById('recordForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const payload = Object.fromEntries(formData.entries());

  const url = editingRowId
    ? `${API}/${currentTableKey}/${editingRowId}`
    : `${API}/${currentTableKey}`;
  const method = editingRowId ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      const errorData = await response.json();
      alert('Error: ' + errorData.error);
      return;
    }
    closeFormModal();
    loadTableData(currentTableKey);
  } catch (err) {
    alert('Something went wrong: ' + err.message);
  }
});

async function deleteRecord(tableKey, id) {
  if (!confirm('Delete this record? This cannot be undone.')) return;
  try {
    const response = await fetch(`${API}/${tableKey}/${id}`, { method: 'DELETE' });
    if (!response.ok) {
      const errorData = await response.json();
      alert('Error: ' + errorData.error);
      return;
    }
    loadTableData(tableKey);
  } catch (err) {
    alert('Something went wrong: ' + err.message);
  }
}

document.getElementById('addNewBtn').addEventListener('click', () => {
  if (currentTableKey && CRUD_TABLES[currentTableKey]) {
    openFormModal(currentTableKey, 'add', null);
  }
});

loadSummaryCards();
loadRevenueChart();
loadRoomTypeChart();
loadRoomStatusChart();
loadBookingTrendChart();
loadStaffChart();
loadServicesChart();
loadLoyaltyChart();
