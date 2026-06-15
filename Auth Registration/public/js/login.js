document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const messageDiv = document.getElementById('message');

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (data.success) {
            messageDiv.style.color = "green";
            messageDiv.innerText = "Login successful! Redirecting...";
            localStorage.setItem('token', data.token);
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 1500); 
        } else {
            messageDiv.style.color = "red";
            messageDiv.innerText = data.message;
        }
    } catch (error) {
        messageDiv.style.color = "red";
        messageDiv.innerText = "An error occurred during login.";
    }
});

document.getElementById('togglePassword').addEventListener('change', function () {
    const passwordInput = document.getElementById('password');
    if (this.checked) {
        passwordInput.type = 'text';
    } else {
        passwordInput.type = 'password';
    }
});

