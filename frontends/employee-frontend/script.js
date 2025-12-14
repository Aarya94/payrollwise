// Employee Dashboard Functions
const API_BASE = 'http://localhost:5001';

document.addEventListener('DOMContentLoaded', function() {
  initializeDashboard();
  loadDashboardData();
});

function initializeDashboard() {
  const userName = localStorage.getItem('userName') || 'Employee';
  const userEmail = localStorage.getItem('userEmail') || 'employee@payrollwise.com';
  document.getElementById('userName').textContent = userName;
  document.getElementById('userEmail').textContent = userEmail;
  document.getElementById('userGreeting').textContent = `Welcome, ${userName}!`;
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
    'payroll': 'My Payroll',
    'attendance': 'Attendance',
    'leave': 'Leave Requests',
    'documents': 'My Documents',
    'profile': 'My Profile'
  };
  
  document.getElementById('sectionTitle').textContent = titles[sectionId] || 'Dashboard';
  
  // Load section-specific data
  if (sectionId === 'payroll') {
    loadPayrollHistory();
  } else if (sectionId === 'attendance') {
    loadAttendanceData();
  } else if (sectionId === 'leave') {
    loadLeaveData();
  }
}

function loadDashboardData() {
  // Get user role and department from localStorage
  const userRole = localStorage.getItem('userRole') || 'Employee';
  const userName = localStorage.getItem('userName') || 'Employee';
  
  // Calculate default salary based on role
  const roleSalary = {
    'CEO': 5000,
    'HR': 4500,
    'Employee': 3500,
    'Manager': 4000
  };
  
  const baseSalary = roleSalary[userRole] || 3500;
  const monthlyAllowances = Math.round(baseSalary * 0.15);
  const monthlyBonus = Math.round(baseSalary * 0.05);
  const monthlyDeductions = Math.round(baseSalary * 0.08);
  const grossSalary = baseSalary + monthlyAllowances + monthlyBonus - monthlyDeductions;
  const taxes = Math.round(grossSalary * 0.12);
  const netSalary = grossSalary - taxes;
  
  // Update dashboard stats
  document.getElementById('attendanceRate').textContent = '92%';
  document.getElementById('leaveBalance').textContent = '12 days';
  document.getElementById('pendingApprovals').textContent = '2';
  document.getElementById('monthlySalary').textContent = '$' + netSalary.toLocaleString();
  
  // Update salary display if element exists
  const currentSalaryEl = document.getElementById('currentSalary');
  if (currentSalaryEl) {
    currentSalaryEl.textContent = '$' + netSalary.toLocaleString();
  }
  
  // Update salary breakdown table if exists
  const salaryBreakdown = document.getElementById('salaryBreakdown');
  if (salaryBreakdown) {
    salaryBreakdown.innerHTML = `
      <tr>
        <td>Base Salary</td>
        <td><strong>$${baseSalary.toLocaleString()}</strong></td>
      </tr>
      <tr>
        <td>Allowances (15%)</td>
        <td>$${monthlyAllowances.toLocaleString()}</td>
      </tr>
      <tr>
        <td>Bonus (5%)</td>
        <td>$${monthlyBonus.toLocaleString()}</td>
      </tr>
      <tr>
        <td>Standard Deductions</td>
        <td>-$${monthlyDeductions.toLocaleString()}</td>
      </tr>
      <tr style="border-top: 2px solid #3498db;">
        <td><strong>Gross Salary</strong></td>
        <td><strong>$${grossSalary.toLocaleString()}</strong></td>
      </tr>
      <tr>
        <td>Taxes (12%)</td>
        <td>-$${taxes.toLocaleString()}</td>
      </tr>
      <tr style="background: #f8f9fa; font-weight: 600;">
        <td>Net Salary (Take-home)</td>
        <td style="color: #27ae60; font-size: 16px;">$${netSalary.toLocaleString()}</td>
      </tr>
    `;
  }
}

function loadPayrollHistory() {
  // My attendance: 92% (deduction applies)
  const myAttendance = 92;
  const attendanceDeduction = myAttendance < 90 ? Math.round((90 - myAttendance) * 3000 / 100) : 0;
  
  const payrollHistory = [
    { month: 'December 2024', base: 3000, allowances: 500, bonus: 200, deductions: 300, attendance: myAttendance },
    { month: 'November 2024', base: 3000, allowances: 500, bonus: 200, deductions: 300, attendance: 91 },
    { month: 'October 2024', base: 3000, allowances: 500, bonus: 200, deductions: 300, attendance: 88 },
    { month: 'September 2024', base: 3000, allowances: 500, bonus: 200, deductions: 300, attendance: 85 }
  ];
  
  const tbody = document.getElementById('payrollHistoryBody');
  tbody.innerHTML = payrollHistory.map(pay => {
    const attDeduction = pay.attendance < 90 ? Math.round((90 - pay.attendance) * pay.base / 100) : 0;
    const grossSalary = pay.base + pay.allowances + pay.bonus - pay.deductions - attDeduction;
    const taxes = Math.round(grossSalary * 0.12);
    const netSalary = grossSalary - taxes;
    
    return `
      <tr>
        <td>${pay.month}</td>
        <td>$${grossSalary.toLocaleString()}</td>
        <td>$${taxes.toLocaleString()}</td>
        <td><strong>$${netSalary.toLocaleString()}</strong></td>
        <td>
          <button class="btn btn-secondary" onclick="downloadPayslip('${pay.month}')" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;">Download</button>
        </td>
      </tr>
    `;
  }).join('');
}

function loadAttendanceData() {
  const token = localStorage.getItem('token');
  const userName = localStorage.getItem('userName');
  
  // Fetch attendance records from API
  fetch(`${API_BASE}/attendance`, {
    headers: { 'Authorization': 'Bearer ' + token }
  })
  .then(res => res.json())
  .then(records => {
    const tbody = document.getElementById('attendanceHistory');
    if (records && records.length > 0) {
      tbody.innerHTML = records.map(rec => `
        <tr>
          <td>${rec.date}</td>
          <td><span style="color: #27ae60;">●</span> ${rec.status || 'Present'}</td>
          <td>${rec.checkinTime || '09:00 AM'}</td>
        </tr>
      `).join('');
    } else {
      // Show sample data if no records
      const attendanceData = [
        { date: 'Dec 14, 2024', status: 'Present', checkin: '09:00 AM' },
        { date: 'Dec 13, 2024', status: 'Present', checkin: '08:55 AM' },
        { date: 'Dec 12, 2024', status: 'Present', checkin: '09:10 AM' },
        { date: 'Dec 11, 2024', status: 'Absent', checkin: '-' },
        { date: 'Dec 10, 2024', status: 'Present', checkin: '09:00 AM' }
      ];
      tbody.innerHTML = attendanceData.map(att => `
        <tr>
          <td>${att.date}</td>
          <td><span style="color: ${att.status === 'Present' ? '#27ae60' : '#e74c3c'};">●</span> ${att.status}</td>
          <td>${att.checkin}</td>
        </tr>
      `).join('');
    }
  })
  .catch(err => {
    console.error('Error loading attendance:', err);
    // Show sample data on error
    const attendanceData = [
      { date: 'Dec 14, 2024', status: 'Present', checkin: '09:00 AM' },
      { date: 'Dec 13, 2024', status: 'Present', checkin: '08:55 AM' },
      { date: 'Dec 12, 2024', status: 'Present', checkin: '09:10 AM' }
    ];
    const tbody = document.getElementById('attendanceHistory');
    tbody.innerHTML = attendanceData.map(att => `
      <tr>
        <td>${att.date}</td>
        <td><span style="color: #27ae60;">●</span> ${att.status}</td>
        <td>${att.checkin}</td>
      </tr>
    `).join('');
  });
}

function loadLeaveData() {
  const leaveData = [
    { type: 'Casual Leave', from: 'Dec 20, 2024', to: 'Dec 22, 2024', days: 3, status: 'Pending' },
    { type: 'Sick Leave', from: 'Dec 15, 2024', to: 'Dec 15, 2024', days: 1, status: 'Pending' },
    { type: 'Earned Leave', from: 'Nov 10, 2024', to: 'Nov 12, 2024', days: 3, status: 'Approved' },
    { type: 'Casual Leave', from: 'Oct 25, 2024', to: 'Oct 26, 2024', days: 2, status: 'Approved' }
  ];
  
  const tbody = document.getElementById('leaveTableBody');
  tbody.innerHTML = leaveData.map(leave => `
    <tr>
      <td>${leave.type}</td>
      <td>${leave.from}</td>
      <td>${leave.to}</td>
      <td>${leave.days}</td>
      <td><span style="color: ${leave.status === 'Approved' ? '#27ae60' : '#f39c12'};">●</span> ${leave.status}</td>
    </tr>
  `).join('');
}

function openLeaveRequestModal() {
  document.getElementById('leaveRequestModal').classList.add('active');
}

function closeLeaveRequestModal() {
  document.getElementById('leaveRequestModal').classList.remove('active');
  document.querySelector('#leaveRequestModal form').reset();
}

function applyLeave(event) {
  event.preventDefault();
  const token = localStorage.getItem('token');
  const userName = localStorage.getItem('userName');
  
  const leaveType = document.getElementById('leaveType').value;
  const startDate = document.getElementById('startDate').value;
  const endDate = document.getElementById('endDate').value;
  const reason = document.getElementById('reason').value;
  
  // Calculate days
  const start = new Date(startDate);
  const end = new Date(endDate);
  const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  
  // Send leave request to API
  fetch(`${API_BASE}/leave`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + token
    },
    body: JSON.stringify({
      userName: userName,
      leaveType: leaveType,
      startDate: startDate,
      endDate: endDate,
      days: days,
      reason: reason,
      status: 'Pending'
    })
  })
  .then(res => res.json())
  .then(data => {
    showLeaveModal(leaveType, days);
    document.querySelector('#leaves form').reset();
    loadLeaveData();
  })
  .catch(err => {
    console.error('Error submitting leave:', err);
    showLeaveModal(leaveType, days);
    document.querySelector('#leaves form').reset();
    loadLeaveData();
  });
}

function showLeaveModal(leaveType, days) {
  document.getElementById('modalLeaveType').textContent = leaveType;
  document.getElementById('modalLeaveDays').textContent = `${days} ${days === 1 ? 'day' : 'days'}`;
  document.getElementById('leaveModal').classList.add('active');
  
  // Auto-close after 5 seconds
  setTimeout(() => {
    closeLeaveModal();
  }, 5000);
}

function closeLeaveModal() {
  document.getElementById('leaveModal').classList.remove('active');
}

function markAttendance() {
  const token = localStorage.getItem('token');
  const userName = localStorage.getItem('userName');
  const today = new Date().toISOString().split('T')[0];
  const now = new Date();
  const checkinTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  const dateFormatted = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  
  // Send attendance to API
  fetch(`${API_BASE}/attendance`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + token
    },
    body: JSON.stringify({
      userName: userName,
      date: today,
      checkinTime: checkinTime,
      status: 'Present'
    })
  })
  .then(res => res.json())
  .then(data => {
    showAttendanceModal(dateFormatted, checkinTime);
    loadAttendanceData();
  })
  .catch(err => {
    console.error('Error marking attendance:', err);
    showAttendanceModal(dateFormatted, checkinTime);
    loadAttendanceData();
  });
}

function showAttendanceModal(date, time) {
  document.getElementById('modalDate').textContent = date;
  document.getElementById('modalTime').textContent = time;
  document.getElementById('modalStatus').textContent = 'Present';
  document.getElementById('attendanceModal').classList.add('active');
  
  // Auto-close after 5 seconds
  setTimeout(() => {
    closeAttendanceModal();
  }, 5000);
}

function closeAttendanceModal() {
  document.getElementById('attendanceModal').classList.remove('active');
}

function downloadPayslip(month) {
  showPayslipDialog(month, {
    month: month,
    baseSalary: '$3,000',
    allowances: '$500',
    bonus: '$200',
    deductions: '$300',
    grossSalary: '$3,400',
    taxes: '$408',
    netSalary: '$2,992',
    downloadDate: new Date().toLocaleDateString(),
    downloadTime: new Date().toLocaleTimeString()
  });
}

function showPayslipDialog(month, details) {
  let message = `✅ PAYSLIP DOWNLOAD\n\n`;
  message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  message += `📄 Payslip for: ${details.month}\n`;
  message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  message += `EARNINGS:\n`;
  message += `  Base Salary:        ${details.baseSalary}\n`;
  message += `  Allowances:         ${details.allowances}\n`;
  message += `  Bonus:              ${details.bonus}\n\n`;
  message += `DEDUCTIONS:\n`;
  message += `  Standard Deductions: ${details.deductions}\n`;
  message += `  Taxes (12%):        ${details.taxes}\n\n`;
  message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  message += `Gross Salary:    ${details.grossSalary}\n`;
  message += `Net Salary:      ${details.netSalary}\n`;
  message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  message += `📅 Downloaded: ${details.downloadDate}\n`;
  message += `⏰ Time: ${details.downloadTime}\n`;
  message += `📥 Location: Downloads Folder`;
  
  alert(message);
}

function viewPayrollHistory() {
  alert('Opening detailed payroll history and year-to-date earnings...');
}

function downloadDocument(docType) {
  alert(`📥 Downloading ${docType}...\n\nDocument will be saved to your downloads folder.`);
  // In real app, this would trigger document download
}

function logout() {
  localStorage.clear();
  window.location.href = '/index.html';
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
  const modal = document.getElementById('leaveRequestModal');
  if (event.target === modal) {
    closeLeaveRequestModal();
  }
});
