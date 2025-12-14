// HR Dashboard Functions
const API_BASE = 'http://localhost:5001';

document.addEventListener('DOMContentLoaded', function() {
  initializeDashboard();
  loadDashboardData();
});

function initializeDashboard() {
  const userName = localStorage.getItem('userName') || 'HR Manager';
  document.getElementById('userName').textContent = userName;
  document.getElementById('companyName').textContent = localStorage.getItem('companyName') || 'Company Name';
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
    'employee': 'Employee Management',
    'attendance': 'Attendance Tracking',
    'leave': 'Leave Management',
    'payroll': 'Payroll Overview',
    'mysalary': 'My Salary',
    'reports': 'Reports',
    'documents': 'Documents',
    'settings': 'Settings'
  };
  
  document.getElementById('sectionTitle').textContent = titles[sectionId] || 'Dashboard';
  
  // Load section-specific data
  if (sectionId === 'employee') {
    loadEmployees();
  } else if (sectionId === 'attendance') {
    loadAttendanceData();
  } else if (sectionId === 'leave') {
    loadLeaveData();
  } else if (sectionId === 'payroll') {
    loadPayrollData();
  } else if (sectionId === 'mysalary') {
    loadMySalaryHistory();
  }
}

function loadDashboardData() {
  // Dashboard stats
  document.getElementById('totalEmp').textContent = '45';
  document.getElementById('presentToday').textContent = '42';
  document.getElementById('pendingLeave').textContent = '5';
  document.getElementById('monthPayroll').textContent = '$180,000';
  
  // Recent activity
  const activity = `
    <p><strong>Dec 14</strong> - 42 employees marked present</p>
    <p><strong>Dec 14</strong> - 3 leave requests received</p>
    <p><strong>Dec 13</strong> - Monthly payroll confirmed</p>
  `;
  document.getElementById('recentActivity').innerHTML = activity;
}

function loadEmployees() {
  const token = localStorage.getItem('token');
  
  // Fetch employees from API
  fetch(`${API_BASE}/users?role=Employee`, {
    headers: { 'Authorization': 'Bearer ' + token }
  })
  .then(res => res.json())
  .then(employees => {
    const tbody = document.getElementById('employeeTableBody');
    if (employees && employees.length > 0) {
      tbody.innerHTML = employees.map(emp => `
        <tr>
          <td><strong>${emp.name}</strong></td>
          <td><code style="background: #f0f0f0; padding: 4px 8px; border-radius: 3px; cursor: pointer;" onclick="copyToClipboard('${emp.id}')" title="Click to copy">${emp.id || 'N/A'}</code></td>
          <td><code style="background: #f0f0f0; padding: 4px 8px; border-radius: 3px; cursor: pointer; font-family: monospace;" onclick="copyToClipboard('${emp.password}')" title="Click to copy">${emp.password || 'N/A'}</code></td>
          <td>${emp.role || 'Employee'}</td>
          <td>${emp.department || 'N/A'}</td>
          <td>${emp.email || 'N/A'}</td>
        </tr>
      `).join('');
    } else {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No employees found</td></tr>';
    }
  })
  .catch(err => {
    console.error('Error loading employees:', err);
    document.getElementById('employeeTableBody').innerHTML = '<tr><td colspan="6" style="text-align: center; color: red;">Error loading employees</td></tr>';
  });
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    alert('Copied to clipboard: ' + text);
  }).catch(err => {
    console.error('Failed to copy:', err);
  });
}

function loadAttendanceData() {
  const token = localStorage.getItem('token');
  fetch(`${API_BASE}/users?role=Employee`, { headers: { 'Authorization': 'Bearer ' + token } })
    .then(res => res.json())
    .then(employees => {
      const tbody = document.getElementById('attendanceTableBody');
      if (!employees || employees.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No attendance records</td></tr>';
        return;
      }
      tbody.innerHTML = employees.map(emp => `
        <tr>
          <td>${emp.name}</td>
          <td>${emp.department || 'N/A'}</td>
          <td><span style="color: #27ae60;">●</span> Present</td>
          <td>09:00 AM</td>
          <td>05:30 PM</td>
        </tr>
      `).join('');
    })
    .catch(err => {
      console.error('Error loading attendance:', err);
      document.getElementById('attendanceTableBody').innerHTML = '<tr><td colspan="5" style="text-align:center; color: red;">Error loading attendance</td></tr>';
    });
}

function loadLeaveData() {
  const token = localStorage.getItem('token');
  fetch(`${API_BASE}/users?role=Employee`, { headers: { 'Authorization': 'Bearer ' + token } })
    .then(res => res.json())
    .then(employees => {
      const tbody = document.getElementById('leaveTableBody');
      if (!employees || employees.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No leave requests</td></tr>';
        return;
      }
      tbody.innerHTML = employees.map(emp => `
        <tr>
          <td>${emp.name}</td>
          <td>-</td>
          <td>-</td>
          <td>-</td>
          <td><span style="color: #f39c12;">●</span> Pending</td>
          <td>
            <button class="btn btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;" onclick="approveLeave()">Approve</button>
            <button class="btn btn-danger" onclick="rejectLeave()">Reject</button>
          </td>
        </tr>
      `).join('');
    })
    .catch(err => {
      console.error('Error loading leave:', err);
      document.getElementById('leaveTableBody').innerHTML = '<tr><td colspan="6" style="text-align:center; color: red;">Error loading leave</td></tr>';
    });
}

function loadPayrollData() {
  const token = localStorage.getItem('token');
  fetch(`${API_BASE}/users?role=Employee`, { headers: { 'Authorization': 'Bearer ' + token } })
    .then(res => res.json())
    .then(employees => {
      const tbody = document.getElementById('payrollTableBody');
      if (!employees || employees.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No payroll records</td></tr>';
        return;
      }
      const deptBase = { Sales: 3000, Marketing: 3200, Development: 3400, IT: 3300, 'Human Resources': 3100 };
      tbody.innerHTML = employees.map(emp => {
        const base = deptBase[emp.department] || 3000;
        const allowances = Math.round(base * 0.15);
        const bonus = Math.round(base * 0.05);
        const deductions = Math.round(base * 0.08);
        const grossSalary = base + allowances + bonus - deductions;
        const taxes = Math.round(grossSalary * 0.12);
        const netSalary = grossSalary - taxes;
        return `
          <tr>
            <td>${emp.name}</td>
            <td>$${base.toLocaleString()}</td>
            <td>$${allowances.toLocaleString()}</td>
            <td>$${bonus.toLocaleString()}</td>
            <td>$${deductions.toLocaleString()}</td>
            <td>$${taxes.toLocaleString()}</td>
            <td><strong>$${netSalary.toLocaleString()}</strong></td>
          </tr>
        `;
      }).join('');
    })
    .catch(err => {
      console.error('Error loading payroll:', err);
      document.getElementById('payrollTableBody').innerHTML = '<tr><td colspan="7" style="text-align:center; color: red;">Error loading payroll</td></tr>';
    });
}

// Modal Functions
function openAddEmployeeModal() {
  document.getElementById('addEmployeeModal').classList.add('active');
}

function closeAddEmployeeModal() {
  document.getElementById('addEmployeeModal').classList.remove('active');
  document.getElementById('addEmployeeForm').reset();
}

function submitAddEmployee(event) {
  event.preventDefault();
  
  const employee = {
    name: document.getElementById('empName').value,
    email: document.getElementById('empEmail').value,
    phone: document.getElementById('empPhone').value,
    role: document.getElementById('empRole').value,
    department: document.getElementById('empDept').value,
    password: document.getElementById('empPassword').value
  };
  
  // API Call
  fetch(`${API_BASE}/users/create`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + localStorage.getItem('token')
    },
    body: JSON.stringify(employee)
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      alert('Employee created successfully!');
      closeAddEmployeeModal();
      loadEmployees();
      loadAttendanceData();
      loadPayrollData();
      loadLeaveData();
    } else {
      alert('Error: ' + (data.message || 'Failed to create employee'));
    }
  })
  .catch(err => {
    console.error('Error:', err);
    alert('Error creating employee');
  });
}

function viewPayrollDetails() {
  alert('Opening detailed payroll view...');
}

function generateReport(type) {
  alert('Generating ' + type + ' report...');
}

function approveLeave() {
  alert('Leave request approved');
}

function rejectLeave() {
  alert('Leave request rejected');
}

function payAllEmployeeSalaries() {
  const confirmed = confirm('Are you sure you want to process salary payment for all employees?\n\nTotal Amount: $17,920\nTax Deducted: $2,150\nNet Amount: $15,770');
  if (confirmed) {
    showPaymentDialog('Employee Salary Payment', {
      totalEmployees: 5,
      grossAmount: '$17,920',
      taxes: '$2,150',
      netAmount: '$15,770',
      paymentDate: new Date().toLocaleDateString(),
      paymentTime: new Date().toLocaleTimeString(),
      transactionId: 'TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase()
    });
    // Here you would call API endpoint to process payment
  }
}

function markMyAttendance() {
  const today = new Date().toLocaleDateString();
  alert(`✅ Attendance marked for ${today}\n\nCheck-in: 09:00 AM\nCheck-out: 06:00 PM\n\nYour attendance has been recorded successfully.`);
  loadAttendanceData();
}

function viewPayrollDetails() {
  alert('Opening detailed payroll report...');
}

function saveSettings() {
  const companyName = document.getElementById('companyNameInput').value;
  localStorage.setItem('companyName', companyName);
  document.getElementById('companyName').textContent = companyName;
  alert('Settings saved!');
}

function loadMySalaryHistory() {
  // HR attendance: 95% (no deduction, above 90%)
  const myAttendance = 95;
  const myBase = 4500;
  
  const mySalaryHistory = [
    { month: 'December 2024', base: 4500, allowances: 800, bonus: 300, deductions: 400, attendance: 95 },
    { month: 'November 2024', base: 4500, allowances: 800, bonus: 300, deductions: 400, attendance: 93 },
    { month: 'October 2024', base: 4500, allowances: 800, bonus: 300, deductions: 400, attendance: 91 },
    { month: 'September 2024', base: 4500, allowances: 800, bonus: 300, deductions: 400, attendance: 89 }
  ];
  
  const tbody = document.getElementById('mySalaryHistoryBody');
  tbody.innerHTML = mySalaryHistory.map(sal => {
    const attDeduction = sal.attendance < 90 ? Math.round((90 - sal.attendance) * sal.base / 100) : 0;
    const grossSalary = sal.base + sal.allowances + sal.bonus - sal.deductions - attDeduction;
    const taxes = Math.round(grossSalary * 0.12);
    const netSalary = grossSalary - taxes;
    
    return `
      <tr>
        <td>${sal.month}</td>
        <td>$${grossSalary.toLocaleString()}</td>
        <td>$${taxes.toLocaleString()}</td>
        <td><strong>$${netSalary.toLocaleString()}</strong></td>
        <td>
          <button class="btn btn-secondary" onclick="downloadMyPayslip('${sal.month}')" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;">Download</button>
        </td>
      </tr>
    `;
  }).join('');
}

function downloadMyPayslip(month) {
  alert(`📥 Downloading payslip for ${month}...\n\nPayslip PDF will be saved to your downloads folder.`);
  // In real app, this would trigger PDF download
}

function viewMyPayrollHistory() {
  alert('Opening detailed payroll history and year-to-date earnings...');
}

function showPaymentDialog(title, details) {
  let message = `✅ ${title}\n\n`;
  message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  message += `PAYMENT CONFIRMATION\n`;
  message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  
  if (details.totalEmployees) {
    message += `📊 Total Employees: ${details.totalEmployees}\n`;
  }
  if (details.totalHRStaff) {
    message += `👥 Total HR Staff: ${details.totalHRStaff}\n`;
  }
  message += `💰 Gross Amount: ${details.grossAmount}\n`;
  message += `📋 Taxes (12%): ${details.taxes}\n`;
  message += `✓ Net Amount: ${details.netAmount}\n\n`;
  message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  message += `📅 Payment Date: ${details.paymentDate}\n`;
  message += `⏰ Payment Time: ${details.paymentTime}\n`;
  message += `🔐 Transaction ID: ${details.transactionId}\n`;
  message += `Status: ✅ SUCCESS\n`;
  message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;
  
  alert(message);
}

function logout() {
  localStorage.clear();
  window.location.href = '/index.html';
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
  const empModal = document.getElementById('addEmployeeModal');
  
  if (event.target === empModal) {
    closeAddEmployeeModal();
  }
});
