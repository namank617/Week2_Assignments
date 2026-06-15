document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('token');

    if (!token) {
        alert("Access Denied! Please login first.");
        window.location.href = 'login.html';
        return;
    }

    try {
        const response = await fetch('/api/auth/dashboard', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.success) {
            document.getElementById('dashUsername').innerText = data.data.username;
            document.getElementById('dashEmail').innerText = data.data.email;
        } else {
            alert("Session expired. Please login again.");
            localStorage.removeItem('token');
            window.location.href = 'login.html';
        }
    } catch (error) {
        console.error("Error fetching dashboard:", error);
        alert("An error occurred while loading dashboard.");
    }
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('token');
    alert("Logged out successfully.");
    window.location.href = 'login.html';
});

