function login() {
  const role = document.getElementById("role").value;
  const ceoName = document.getElementById("ceoName").value.trim();
  const password = document.getElementById("password").value.trim();
  const error = document.getElementById("error");

  error.textContent = "";

  if (!role || !ceoName || !password) {
    error.textContent = "Please fill in all fields.";
    return;
  }

  fetch('http://localhost:5001/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role, ceoName, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      // Store user info
      console.log('Login successful, storing user info...');
      console.log('ceoName:', ceoName);
      console.log('role:', role);
      console.log('token:', data.token);

      localStorage.setItem('userName', ceoName);
      localStorage.setItem('userRole', role);
      localStorage.setItem('token', data.token || 'dummy-token');

      console.log('localStorage set. Redirecting to dashboard...');
      
      // Redirect to dashboard based on role
      let dashboardUrl = '';
      switch (role.toLowerCase()) {
        case 'ceo':
          dashboardUrl = 'ceo-frontend/dashboard.html';
          break;
        case 'hr':
          dashboardUrl = 'hr-frontend/dashboard.html';
          break;
        case 'employee':
          dashboardUrl = 'employee-frontend/employee-dashboard.html';
          break;
        case 'intern':
          dashboardUrl = 'employee-frontend/employee-dashboard.html';
          break;
        default:
          dashboardUrl = 'ceo-frontend/dashboard.html';
      }
      window.location.href = dashboardUrl;
    } else {
      error.textContent = data.message || "Invalid credentials";
    }
  })
  .catch(err => {
    error.textContent = "Error logging in. Please try again.";
    console.error('Login error:', err);
  });
}

function registerCEO() {
  const companyName = document.querySelector('.login-card .field:nth-child(3) input').value.trim();
  const ceoName = document.querySelector('.login-card .field:nth-child(4) input').value.trim();
  const phone = document.querySelector('.login-card .field:nth-child(5) input').value.trim();
  const email = document.querySelector('.login-card .field:nth-child(6) input').value.trim();
  const password = document.getElementById("password").value.trim();
  const confirmPassword = document.getElementById("confirmPassword").value.trim();
  const error = document.querySelector('.login-card .error') || document.createElement('div');

  if (!error.id) {
    error.id = 'error';
    document.querySelector('.login-card').appendChild(error);
  }
  error.textContent = "";

  if (!companyName || !ceoName || !phone || !email || !password || !confirmPassword) {
    error.textContent = "Please fill in all fields";
    error.style.color = 'red';
    return;
  }

  if (password !== confirmPassword) {
    error.textContent = "Passwords do not match";
    error.style.color = 'red';
    return;
  }

  const ceoData = {
    name: ceoName,
    email: email,
    phone: phone,
    role: 'CEO',
    department: 'Executive',
    password: password
  };

  // Register CEO in database
  fetch('http://localhost:5001/users/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ceoData)
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      error.textContent = "✅ CEO Registration successful! Redirecting to login...";
      error.style.color = 'green';
      localStorage.setItem('companyName', companyName);
      setTimeout(() => {
        window.location.href = '/index.html';
      }, 2000);
    } else {
      error.textContent = "Error: " + (data.message || 'Registration failed');
      error.style.color = 'red';
    }
  })
  .catch(err => {
    error.textContent = "Error registering CEO. Please try again.";
    error.style.color = 'red';
    console.error('Registration error:', err);
  });
}

function validatePassword(password) {
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return regex.test(password);
}
