// Sign Up Functionality
function signUp() {
  const firstName = document.getElementById('firstName').value;
  const lastName = document.getElementById('lastName').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const userType = document.getElementById('userType').value;
  const terms = document.getElementById('terms').checked;

  // Validation
  if (!firstName || !lastName || !email || !password || !confirmPassword) {
    alert('Please fill in all required fields.');
    return;
  }

  if (password !== confirmPassword) {
    alert('Passwords do not match.');
    return;
  }

  if (password.length < 8) {
    alert('Password must be at least 8 characters long.');
    return;
  }

  if (!terms) {
    alert('Please agree to the Terms of Service and Privacy Policy.');
    return;
  }

  // Simulate account creation
  const userData = {
    firstName,
    lastName,
    email,
    userType,
    createdAt: new Date().toISOString()
  };

  // Store in localStorage (in a real app, this would be sent to a server)
  localStorage.setItem('medradUser', JSON.stringify(userData));
  
  // Show success message
  alert(`Welcome to MedRad, ${firstName}! Your ${userType} account has been created successfully.`);
  
  // Redirect to tech page
  window.location.href = 'tech.html';
}

// Check if user is already logged in
document.addEventListener('DOMContentLoaded', function() {
  const existingUser = localStorage.getItem('medradUser');
  if (existingUser) {
    const user = JSON.parse(existingUser);
    const loginLink = document.querySelector('.login-link a');
    if (loginLink) {
      loginLink.textContent = `Welcome back, ${user.firstName}!`;
      loginLink.href = 'tech.html';
    }
  }
});
