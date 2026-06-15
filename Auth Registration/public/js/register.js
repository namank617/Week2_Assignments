document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const messageDiv = document.getElementById('message');

    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });

        const data = await response.json();

        if (data.success) {
            messageDiv.style.color = "green";
            messageDiv.innerText = data.message + " Redirecting to login...";
            setTimeout(() => { window.location.href = 'login.html'; }, 2000); 
        } else {
            messageDiv.style.color = "red";
            messageDiv.innerText = data.message;
        }
    } catch (error) {
        messageDiv.style.color = "red";
        messageDiv.innerText = "An error occurred during registration.";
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

