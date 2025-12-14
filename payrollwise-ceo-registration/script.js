let phoneOTP = "";
let emailOTP = "";

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function sendPhoneOTP() {
  phoneOTP = generateOTP();
  alert("Phone OTP sent (Demo): " + phoneOTP);
  document.getElementById("phoneOtpBox").classList.remove("hidden");
}

function sendEmailOTP() {
  emailOTP = generateOTP();
  alert("Email OTP sent (Demo): " + emailOTP);
  document.getElementById("emailOtpBox").classList.remove("hidden");
}

function validatePassword(password) {
  const regex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return regex.test(password);
}

function registerCEO() {
  const phoneOtpInput = document.getElementById("phoneOtp").value.trim();
  const emailOtpInput = document.getElementById("emailOtp").value.trim();
  const password = document.getElementById("password").value.trim();
  const confirmPassword = document.getElementById("confirmPassword").value.trim();

  if (phoneOtpInput !== phoneOTP) {
    alert("Invalid Phone OTP");
    return;
  }

  if (emailOtpInput !== emailOTP) {
    alert("Invalid Email OTP");
    return;
  }

  if (password !== confirmPassword) {
    alert("Passwords do not match");
    return;
  }

  if (!validatePassword(password)) {
    alert("Password must be strong (8 chars, upper, lower, number, special)");
    return;
  }

  alert("CEO Registered Successfully (Demo)");
}
