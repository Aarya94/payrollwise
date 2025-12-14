// CEO Dashboard Functions
const API_BASE = 'http://localhost:5001';

document.addEventListener('DOMContentLoaded', function() {
  initializeDashboard();
  loadDashboardData();
});

function initializeDashboard() {
  const userName = localStorage.getItem('userName') || 'Admin';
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
    'employee': 'Employee',
    'attendance': 'Attendance',
    'payroll': 'Payroll',
    'leave': 'Leave Management',
    'reports': 'Reports',
    'documents': 'Documents',
    'hr-comm': 'HR Communications',
    'settings': 'Settings'
  };
  
  document.getElementById('sectionTitle').textContent = titles[sectionId] || 'Dashboard';
  
  // Load section-specific data
  if (sectionId === 'employee') {
    loadEmployees();
  } else if (sectionId === 'attendance') {
    loadAttendanceData();
  } else if (sectionId === 'payroll') {
    loadPayrollData();
  } else if (sectionId === 'leave') {
    loadLeaveData();
  }
}

function loadDashboardData() {
  // Dashboard stats
  document.getElementById('totalEmp').textContent = '45';
  document.getElementById('payrollMonth').textContent = '$180,000';
  document.getElementById('pendingAppr').textContent = '3';
  document.getElementById('attRate').textContent = '94%';
  document.getElementById('companyWorth').textContent = '$2.5M';
  document.getElementById('monthlyProfit').textContent = '$450,000';
  document.getElementById('annualRevenue').textContent = '$8.2M';
  document.getElementById('operatingCosts').textContent = '$580,000';
  
  // Recent activity
  const activity = `
    <p><strong>Dec 14</strong> - John Williams marked attendance</p>
    <p><strong>Dec 14</strong> - Sarah Miller submitted leave request</p>
    <p><strong>Dec 13</strong> - Monthly payroll processed</p>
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
          <td>
            <div style="display: flex; align-items: center; gap: 10px;">
              <img src="https://via.placeholder.com/32" alt="${emp.name}" style="width: 32px; height: 32px; border-radius: 50%;">
              <strong>${emp.name}</strong>
            </div>
          </td>
          <td><code style="background: #f0f0f0; padding: 4px 8px; border-radius: 3px; cursor: pointer;" onclick="copyToClipboard('${emp.id}')" title="Click to copy">${emp.id || 'N/A'}</code></td>
          <td><code style="background: #f0f0f0; padding: 4px 8px; border-radius: 3px; cursor: pointer; font-family: monospace;" onclick="copyToClipboard('${emp.password}')" title="Click to copy">${emp.password || 'N/A'}</code></td>
          <td>${emp.role || 'Employee'}</td>
          <td>${emp.department || 'N/A'}</td>
          <td><span style="color: #27ae60;">●</span> ${emp.status || 'Active'}</td>
          <td>
            <button class="btn btn-danger" onclick="editEmployee(${emp.id})">Edit</button>
            <button class="btn btn-danger" onclick="deleteEmployee(${emp.id})">Delete</button>
          </td>
        </tr>
      `).join('');
    } else {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No employees found</td></tr>';
    }
  })
  .catch(err => {
    console.error('Error loading employees:', err);
    document.getElementById('employeeTableBody').innerHTML = '<tr><td colspan="7" style="text-align: center; color: red;">Error loading employees</td></tr>';
  });
  
  // Fetch HR staff from API
  fetch(`${API_BASE}/users?role=HR`, {
    headers: { 'Authorization': 'Bearer ' + token }
  })
  .then(res => res.json())
  .then(hrStaff => {
    const hrBody = document.getElementById('hrTableBody');
    if (hrStaff && hrStaff.length > 0) {
      hrBody.innerHTML = hrStaff.map(hr => `
        <tr>
          <td><strong>${hr.name}</strong></td>
          <td><code style="background: #f0f0f0; padding: 4px 8px; border-radius: 3px; cursor: pointer;" onclick="copyToClipboard('${hr.id}')" title="Click to copy">${hr.id || 'N/A'}</code></td>
          <td><code style="background: #f0f0f0; padding: 4px 8px; border-radius: 3px; cursor: pointer; font-family: monospace;" onclick="copyToClipboard('${hr.password}')" title="Click to copy">${hr.password || 'N/A'}</code></td>
          <td>${hr.email || 'N/A'}</td>
          <td>${hr.department || 'HR'}</td>
          <td><span style="color: #27ae60;">●</span> ${hr.status || 'Active'}</td>
          <td>
            <button class="btn btn-danger" onclick="editHR(${hr.id})">Edit</button>
            <button class="btn btn-danger" onclick="deleteHR(${hr.id})">Delete</button>
          </td>
        </tr>
      `).join('');
    } else {
      hrBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No HR staff found</td></tr>';
    }
  })
  .catch(err => {
    console.error('Error loading HR staff:', err);
  });
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    alert('Copied to clipboard: ' + text);
  }).catch(err => {
    console.error('Failed to copy:', err);
  });
}

// Helper function to fetch both Employees and HR users
function fetchAllUsers(callback) {
  const token = localStorage.getItem('token');
  let allUsers = [];
  let completed = 0;
  
  const finalize = () => {
    if (++completed === 2) callback(allUsers);
  };
  
  // Fetch Employees
  fetch(`${API_BASE}/users?role=Employee`, { headers: { 'Authorization': 'Bearer ' + token } })
    .then(res => res.json())
    .then(employees => {
      if (employees && employees.length > 0) allUsers = allUsers.concat(employees);
      finalize();
    })
    .catch(err => {
      console.error('Error fetching employees:', err);
      finalize();
    });
  
  // Fetch HR
  fetch(`${API_BASE}/users?role=HR`, { headers: { 'Authorization': 'Bearer ' + token } })
    .then(res => res.json())
    .then(hrStaff => {
      if (hrStaff && hrStaff.length > 0) allUsers = allUsers.concat(hrStaff);
      finalize();
    })
    .catch(err => {
      console.error('Error fetching HR:', err);
      finalize();
    });
}

function loadAttendanceData() {
  fetchAllUsers((users) => {
    const tbody = document.getElementById('attendanceTableBody');
    if (!users || users.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No attendance records</td></tr>';
      return;
    }
    tbody.innerHTML = users.map(user => `
      <tr>
        <td>${user.name}</td>
        <td>${user.department || 'N/A'}</td>
        <td><span style="color: #27ae60;">●</span> Present</td>
        <td>09:00 AM</td>
        <td>05:30 PM</td>
      </tr>
    `).join('');
  });
}

function loadPayrollData() {
  fetchAllUsers((users) => {
    const tbody = document.getElementById('payrollTableBody');
    if (!users || users.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No payroll records</td></tr>';
      return;
    }
    const deptBase = { Sales: 3000, Marketing: 3200, Development: 3400, IT: 3300, 'Human Resources': 4200, Management: 4500, HR: 4200 };
    tbody.innerHTML = users.map(user => {
      const base = deptBase[user.department] || 3000;
      const allowances = Math.round(base * 0.15);
      const bonus = Math.round(base * 0.05);
      const deductions = Math.round(base * 0.08);
      const grossSalary = base + allowances + bonus - deductions;
      const taxes = Math.round(grossSalary * 0.12);
      const netSalary = grossSalary - taxes;
      return `
        <tr>
          <td>${user.name}</td>
          <td>$${base.toLocaleString()}</td>
          <td>$${allowances.toLocaleString()}</td>
          <td>$${bonus.toLocaleString()}</td>
          <td>$${deductions.toLocaleString()}</td>
          <td>$${taxes.toLocaleString()}</td>
          <td><strong>$${netSalary.toLocaleString()}</strong></td>
        </tr>
      `;
    }).join('');
  });
}

function loadLeaveData() {
  fetchAllUsers((users) => {
    const tbody = document.getElementById('leaveTableBody');
    if (!users || users.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No leave requests</td></tr>';
      return;
    }
    tbody.innerHTML = users.map(user => `
      <tr>
        <td>${user.name}</td>
        <td>-</td>
        <td>-</td>
        <td>-</td>
        <td><span style="color: #f39c12;">●</span> Pending</td>
        <td>
          <button class="btn btn-primary" onclick="approveLeave()">Approve</button>
          <button class="btn btn-danger" onclick="rejectLeave()">Reject</button>
        </td>
      </tr>
    `).join('');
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

function openAddHRModal() {
  document.getElementById('addHRModal').classList.add('active');
}

function closeAddHRModal() {
  document.getElementById('addHRModal').classList.remove('active');
  document.getElementById('addHRForm').reset();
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

function submitAddHR(event) {
  event.preventDefault();
  
  const password = document.getElementById('hrPassword').value;
  const passwordConfirm = document.getElementById('hrPasswordConfirm').value;
  
  if (password !== passwordConfirm) {
    alert('Passwords do not match!');
    return;
  }
  
  const hr = {
    name: document.getElementById('hrName').value,
    email: document.getElementById('hrEmail').value,
    phone: document.getElementById('hrPhone').value,
    role: 'HR',
    department: document.getElementById('hrDept').value,
    password: password
  };
  
  // API Call
  fetch(`${API_BASE}/users/create`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + localStorage.getItem('token')
    },
    body: JSON.stringify(hr)
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      alert('HR account created successfully!');
      closeAddHRModal();
      loadEmployees();
      // Refresh related tabs so new HR is visible across the dashboard
      loadAttendanceData();
      loadPayrollData();
      loadLeaveData();
    } else {
      alert('Error: ' + (data.message || 'Failed to create HR account'));
    }
  })
  .catch(err => {
    console.error('Error:', err);
    alert('Error creating HR account');
  });
}

function switchTab(tabId, element) {
  // Hide all tab panes
  document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
  
  // Show selected tab pane
  document.getElementById(tabId).classList.add('active');
  
  // Update tab button styling
  document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
  element.classList.add('active');
  
  // Load tab data
  if (tabId === 'hr-list') {
    loadEmployees();
  }
}

function editEmployee(name) {
  alert('Edit employee: ' + name);
}

function deleteEmployee(name) {
  if (confirm('Are you sure you want to delete ' + name + '?')) {
    alert('Employee deleted');
  }
}

function editHR(name) {
  alert('Edit HR: ' + name);
}

function deleteHR(name) {
  if (confirm('Are you sure you want to delete ' + name + '?')) {
    alert('HR deleted');
  }
}

function approveLeave() {
  alert('Leave request approved');
}

function rejectLeave() {
  alert('Leave request rejected');
}

function processPayroll() {
  document.getElementById('payrollInfo').innerHTML = '<p style="color: #27ae60;">✓ Monthly payroll processed successfully. Total: $180,000</p>';
}

function viewPayrollHistory() {
  alert('Viewing payroll history...');
}

function generateReport(type) {
  alert('Generating ' + type + ' report...');
  // In real app, this would generate a PDF or Excel file
}

function payAllEmployeeSalaries() {
  const confirmed = confirm('Are you sure you want to process salary payment for all employees?\n\nTotal Amount: $12,770\nTax Deducted: $1,532\nNet Amount: $11,238');
  if (confirmed) {
    showPaymentDialog('Employee Salary Payment', {
      totalEmployees: 4,
      grossAmount: '$12,770',
      taxes: '$1,532',
      netAmount: '$11,238',
      paymentDate: new Date().toLocaleDateString(),
      paymentTime: new Date().toLocaleTimeString(),
      transactionId: 'TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase()
    });
    // Here you would call API endpoint to process payment
  }
}

function payAllHRSalaries() {
  const confirmed = confirm('Are you sure you want to process salary payment for all HR staff?\n\nTotal Amount: $7,100\nTax Deducted: $852\nNet Amount: $6,248');
  if (confirmed) {
    showPaymentDialog('HR Salary Payment', {
      totalHRStaff: 3,
      grossAmount: '$7,100',
      taxes: '$852',
      netAmount: '$6,248',
      paymentDate: new Date().toLocaleDateString(),
      paymentTime: new Date().toLocaleTimeString(),
      transactionId: 'TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase()
    });
    // Here you would call API endpoint to process payment
  }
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

function saveSettings() {
  const companyName = document.getElementById('companyNameInput').value;
  localStorage.setItem('companyName', companyName);
  document.getElementById('companyName').textContent = companyName;
  alert('Settings saved!');
}

function logout() {
  localStorage.clear();
  window.location.href = '/index.html';
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
  const empModal = document.getElementById('addEmployeeModal');
  const hrModal = document.getElementById('addHRModal');
  
  if (event.target === empModal) {
    closeAddEmployeeModal();
  }
  if (event.target === hrModal) {
    closeAddHRModal();
  }
});