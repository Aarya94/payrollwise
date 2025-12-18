// Employee Dashboard Functions
const API_BASE = 'http://localhost:5003';

document.addEventListener('DOMContentLoaded', function() {
  initializeDashboard();
  loadDashboardData();
});

function initializeDashboard() {
  // Load user info from localStorage first
  const userName = localStorage.getItem('userName');
  const userRole = localStorage.getItem('userRole');

  console.log('=== DASHBOARD INITIALIZATION ===');
  console.log('localStorage userName:', userName);
  console.log('localStorage userRole:', userRole);

  // Set user name element
  const userNameElement = document.getElementById('userName');
  if (userNameElement) {
    userNameElement.textContent = userName || 'No Name';
    console.log('Set userName element to:', userName || 'No Name');
  } else {
    console.log('ERROR: userName element not found!');
  }

  // Set user role element
  const userRoleElement = document.getElementById('userRole');
  if (userRoleElement) {
    const displayRole = userRole ? userRole.charAt(0).toUpperCase() + userRole.slice(1) : 'No Role';
    userRoleElement.textContent = displayRole;
    console.log('Set userRole element to:', displayRole);
  } else {
    console.log('ERROR: userRole element not found!');
  }

  // Also try to fetch from API for additional user details
  fetch(`${API_BASE}/user`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  })
  .then(response => response.json())
  .then(data => {
    if (data.name) {
      document.getElementById('userName').textContent = data.name;
    }
    if (data.role) {
      document.getElementById('userRole').textContent = data.role;
    }
  })
  .catch(error => {
    console.error('Error loading user info from API:', error);
    // Keep the localStorage values if API fails
  });
}

function loadDashboardData() {
  // Load attendance rate
  console.log('Loading attendance data...');
  fetch(`${API_BASE}/attendance`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  })
  .then(response => {
    console.log('Attendance API response status:', response.status);
    return response.json();
  })
  .then(data => {
    console.log('Attendance data received:', data);
    // Filter to last 30 days for more relevant attendance rate
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentAttendance = data.filter(record => {
      const recordDate = new Date(record.date);
      return recordDate >= thirtyDaysAgo;
    });

    console.log('Recent attendance (last 30 days):', recentAttendance);

    const presentDays = recentAttendance.filter(record => record.status === 'Present').length;
    const absentDays = recentAttendance.filter(record => record.status === 'Absent').length;
    const totalDays = recentAttendance.length;
    const rate = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

    console.log(`Attendance calculation (last 30 days): ${presentDays} present, ${absentDays} absent out of ${totalDays} total = ${rate}%`);

    // Update the display elements
    document.getElementById('attendanceRate').textContent = `${rate}%`;
    document.getElementById('attendanceSummary').textContent = `${presentDays}/${totalDays} days`;
    document.getElementById('presentDays').textContent = presentDays;
    document.getElementById('totalWorkingDays').textContent = totalDays;
  })
  .catch(error => {
    console.error('Error loading attendance:', error);
    console.error('Error details:', error.message);
    document.getElementById('attendanceRate').textContent = 'Error';
    document.getElementById('attendanceSummary').textContent = 'Failed to load';
    document.getElementById('presentDays').textContent = '0';
    document.getElementById('totalWorkingDays').textContent = '0';
  });

  // Load leave balance (mock for now)
  document.getElementById('leaveBalance').textContent = '10';

  // Load pending approvals (mock)
  document.getElementById('pendingApprovals').textContent = '0';

  // Load monthly salary
  fetch(`${API_BASE}/salary`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  })
  .then(response => response.json())
  .then(data => {
    document.getElementById('monthlySalary').textContent = `$${data.net_salary || 0}`;
  })
  .catch(error => console.error('Error loading salary:', error));
}

function showSection(sectionId) {
  // Hide all sections
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  
  // Show selected section
  document.getElementById(sectionId).classList.add('active');
  
  // Update nav links
  document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
  event.target.classList.add('active');
  
  // Update title
  const titles = {
    'dashboard': 'Dashboard',
    'attendance': 'Attendance',
    'leave': 'Leave Management',
    'salary': 'Salary & Payslip',
    'hr-comm': 'HR Communications',
    'settings': 'Settings'
  };
  
  document.getElementById('sectionTitle').textContent = titles[sectionId] || 'Dashboard';
  
  // Load section-specific data
  if (sectionId === 'attendance') {
    loadAttendanceData();
  } else if (sectionId === 'leave') {
    loadLeaveData();
  } else if (sectionId === 'salary') {
    loadSalaryData();
  }
}

function loadAttendanceData() {
  fetch(`${API_BASE}/attendance`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  })
  .then(response => response.json())
  .then(data => {
    const tbody = document.getElementById('attendanceTableBody');
    tbody.innerHTML = '';

    if (data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="no-data">No attendance records found.</td></tr>';
      return;
    }

    data.slice(0, 10).forEach(record => {
      const date = new Date(record.date);
      const day = date.toLocaleDateString('en-US', { weekday: 'long' });
      const status = record.status || (record.checkin ? 'Present' : 'Absent');
      const checkin = record.checkin ? new Date(record.checkin).toLocaleTimeString() : '-';
      const checkout = record.checkout ? new Date(record.checkout).toLocaleTimeString() : '-';

      const row = `
        <tr>
          <td>${date.toLocaleDateString()}</td>
          <td>${day}</td>
          <td>${status}</td>
          <td>${checkin}</td>
          <td>${checkout}</td>
        </tr>
      `;
      tbody.innerHTML += row;
    });
  })
  .catch(error => {
    console.error('Error loading attendance:', error);
    document.getElementById('attendanceTableBody').innerHTML = '<tr><td colspan="5" class="no-data">Error loading attendance data.</td></tr>';
  });
}

function markAttendance() {
  const today = new Date().toISOString().split('T')[0];
  const now = new Date().toTimeString().split(' ')[0];

  fetch(`${API_BASE}/attendance`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify({
      date: today,
      checkin: now,
      checkout: null
    })
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      alert('Attendance marked successfully!');
      loadAttendanceData(); // Refresh the table
    } else {
      alert('Error marking attendance.');
    }
  })
  .catch(error => {
    console.error('Error marking attendance:', error);
    alert('Error marking attendance.');
  });
}

function loadLeaveData() {
  fetch(`${API_BASE}/leave`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  })
  .then(response => response.json())
  .then(data => {
    const tbody = document.getElementById('leaveTableBody');
    tbody.innerHTML = '';

    if (data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="no-data">No leave requests found.</td></tr>';
      return;
    }

    data.forEach(request => {
      const startDate = new Date(request.start_date).toLocaleDateString();
      const endDate = new Date(request.end_date).toLocaleDateString();
      const duration = Math.ceil((new Date(request.end_date) - new Date(request.start_date)) / (1000 * 60 * 60 * 24)) + 1;

      const row = `
        <tr>
          <td>${startDate}</td>
          <td>${endDate}</td>
          <td>${request.type}</td>
          <td>${duration} days</td>
          <td>${request.reason}</td>
          <td>${request.status}</td>
        </tr>
      `;
      tbody.innerHTML += row;
    });
  })
  .catch(error => {
    console.error('Error loading leave data:', error);
    document.getElementById('leaveTableBody').innerHTML = '<tr><td colspan="6" class="no-data">Error loading leave data.</td></tr>';
  });
}

function loadSalaryData() {
  // Load current salary
  fetch(`${API_BASE}/salary`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  })
  .then(response => response.json())
  .then(data => {
    document.getElementById('monthSalary').textContent = `$${data.net_salary || 0}`;
  })
  .catch(error => console.error('Error loading salary:', error));

  // Load YTD earnings (sum of all net salaries)
  fetch(`${API_BASE}/payroll-history`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  })
  .then(response => response.json())
  .then(data => {
    const ytd = data.reduce((sum, record) => sum + (record.net_salary || 0), 0);
    document.getElementById('ytdEarnings').textContent = `$${ytd}`;
  })
  .catch(error => console.error('Error loading YTD:', error));

  // Load salary breakdown
  fetch(`${API_BASE}/salary-breakdown`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  })
  .then(response => response.json())
  .then(data => {
    const tbody = document.getElementById('salaryBreakdownBody');
    tbody.innerHTML = `
      <tr><td>Base Salary</td><td>$${data.baseSalary}</td></tr>
      <tr><td>Allowances</td><td>$${data.allowances}</td></tr>
      <tr><td>Bonus</td><td>$${data.bonus}</td></tr>
      <tr><td>Deductions</td><td>$${data.deductions}</td></tr>
      <tr><td>Taxes</td><td>$${data.taxes}</td></tr>
      <tr><td><strong>Net Salary</strong></td><td><strong>$${data.netSalary}</strong></td></tr>
    `;
  })
  .catch(error => {
    console.error('Error loading salary breakdown:', error);
    document.getElementById('salaryBreakdownBody').innerHTML = '<tr><td colspan="2" class="no-data">Error loading salary details.</td></tr>';
  });

  // Load payslip history
  fetch(`${API_BASE}/payroll-history`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  })
  .then(response => response.json())
  .then(data => {
    const container = document.getElementById('payslipsContainer');
    container.innerHTML = '';

    if (data.length === 0) {
      container.innerHTML = '<p class="no-data">No payslips available.</p>';
      return;
    }

    data.forEach(record => {
      const payslip = document.createElement('div');
      payslip.className = 'payslip-item';
      payslip.innerHTML = `
        <h5>${new Date(record.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h5>
        <p>Net Salary: $${record.net_salary}</p>
        <button class="btn btn-sm" onclick="downloadPayslip('${record.month}-${record.year}')">Download</button>
      `;
      container.appendChild(payslip);
    });
  })
  .catch(error => {
    console.error('Error loading payslips:', error);
    document.getElementById('payslipsContainer').innerHTML = '<p class="no-data">Error loading payslips.</p>';
  });
}

function downloadPayslip(monthYear) {
  // For now, just show alert. In real implementation, would download PDF
  alert('Payslip downloaded successfully!');
}

function showApplyLeaveModal() {
  document.getElementById('leaveModal').style.display = 'block';
}

function closeLeaveModal() {
  document.getElementById('leaveModal').style.display = 'none';
}

function submitLeaveRequest(event) {
  event.preventDefault();
  
  const formData = new FormData(event.target);
  const leaveData = {
    type: formData.get('leaveType'),
    start_date: formData.get('startDate'),
    end_date: formData.get('endDate'),
    reason: formData.get('reason')
  };

  fetch(`${API_BASE}/leave`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify(leaveData)
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      alert('Leave request submitted successfully!');
      closeLeaveModal();
      loadLeaveData();
    } else {
      alert('Error submitting leave request.');
    }
  })
  .catch(error => {
    console.error('Error submitting leave:', error);
    alert('Error submitting leave request.');
  });
}

function logout() {
  localStorage.removeItem('token');
  window.location.href = '../index.html';
}

function sendEmail(email) {
  window.location.href = `mailto:${email}`;
}

function makeCall(phone) {
  window.location.href = `tel:${phone}`;
}

function changePassword() {
  alert('Password change functionality coming soon!');
}
