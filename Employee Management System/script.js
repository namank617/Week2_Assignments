// --- CONFIGURATION ---
const API_URL = "http://localhost:5000/api/employees";

// --- DOM ELEMENTS ---
const employeeForm = document.getElementById("employeeForm");
const employeeIdInput = document.getElementById("employeeId");
const nameInput = document.getElementById("name");
const departmentInput = document.getElementById("department");
const roleInput = document.getElementById("role");
const salaryInput = document.getElementById("salary");
const joinDateInput = document.getElementById("join_date");

const employeeTableBody = document.getElementById("employeeTableBody");
const tableSort = document.getElementById("tableSort");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");
let allEmployees = [];

document.addEventListener("DOMContentLoaded", () => {
    fetchEmployees();
    
    employeeForm.addEventListener("submit", handleFormSubmit);
    cancelBtn.addEventListener("click", resetFormState);
    tableSort.addEventListener("change", () => {
        sortAndRender(tableSort.value);
    });
});

// --- 1. FETCH ALL EMPLOYEES (GET) ---
async function fetchEmployees() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Failed to fetch data");
        
        allEmployees = await response.json();
        
        sortAndRender(tableSort.value);
    } catch (error) {
        console.error("Error fetching employees:", error);
        employeeTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:red; font-weight:500;">Unable to connect to the server. Please check your backend!</td></tr>`;
    }
}

// --- 2. RENDER TABLE WITH SORTING ---
function sortAndRender(sortBy) {
    // Sorting logic
    allEmployees.sort((a, b) => {
        if (sortBy === "salary") {
            return parseFloat(a.salary) - parseFloat(b.salary);
        } else if (sortBy === "name") {
            return a.name.localeCompare(b.name);
        } else {
            return a.id - b.id;
        }
    });

    employeeTableBody.innerHTML = "";

    if (allEmployees.length === 0) {
        employeeTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#64748b;">No employees found. Add a new employee!</td></tr>`;
        return;
    }

    allEmployees.forEach((emp, index) => {
        const row = document.createElement("tr");
        
        const rawDate = new Date(emp.join_date);
        let formattedDate = emp.join_date;

        if (!isNaN(rawDate)) {
            const year = rawDate.getFullYear();
            const month = String(rawDate.getMonth() + 1).padStart(2, '0');
            const day = String(rawDate.getDate()).padStart(2, '0');
            
            formattedDate = `${year}-${month}-${day}`;
        }

        row.innerHTML = `
            <td><strong>${index + 1}</strong></td>
            <td>${emp.name}</td>
            <td>${emp.department}</td>
            <td>${emp.role}</td>
            <td>Rs. ${parseFloat(emp.salary).toLocaleString()}</td>
            <td>${formattedDate}</td>
            <td>
                <button class="action-btn edit" onclick='setupEditForm(${JSON.stringify(emp).replace(/'/g, "\\'")})'>✏️ Edit</button>
                <button class="action-btn delete" onclick="deleteEmployee(${emp.id})">🗑️ Delete</button>
            </td>
        `;
        employeeTableBody.appendChild(row);
    });
}

// --- 3. ADD OR UPDATE EMPLOYEE (POST / PUT) ---
async function handleFormSubmit(e) {
    e.preventDefault();

    const empId = employeeIdInput.value;
    const employeeData = {
        name: nameInput.value,
        department: departmentInput.value,
        role: roleInput.value,
        salary: parseFloat(salaryInput.value),
        join_date: joinDateInput.value
    };

    try {
        let response;
        if (empId) {
            response = await fetch(`${API_URL}/${empId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(employeeData)
            });
        } else {
            response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(employeeData)
            });
        }

        if (!response.ok) throw new Error("Form submission failed");

        await fetchEmployees();
        resetFormState();
        alert(empId ? "Employee details successfully updated!" : "Employee successfully added!");

    } catch (error) {
        console.error("Error submitting form:", error);
        alert("Operation failed. Please check your backend connection.");
    }
}

// --- 4. DELETE EMPLOYEE (DELETE) ---
async function deleteEmployee(id) {
    if (!confirm("Are you sure you want to delete this employee?")) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Delete request failed");

        await fetchEmployees();
        alert("Employee deleted successfully!");
    } catch (error) {
        console.error("Error deleting employee:", error);
        alert("Delete request failed. Please try again.");
    }
}

// --- 5. SETUP FORM FOR EDIT MODE ---
function setupEditForm(emp) {
    // Change titles & buttons to Edit state
    formTitle.innerText = "Edit Employee Details";
    submitBtn.innerText = "Update Information";
    cancelBtn.style.display = "inline-block";

    employeeIdInput.value = emp.id;
    nameInput.value = emp.name;
    departmentInput.value = emp.department;
    roleInput.value = emp.role;
    salaryInput.value = emp.salary;

    if (emp.join_date) {
        const dateObj = new Date(emp.join_date);
        joinDateInput.value = !isNaN(dateObj) ? dateObj.toISOString().split('T')[0] : "";
    }
    nameInput.focus();
}

// --- 6. RESET FORM STATE ---
function resetFormState() {
    employeeForm.reset();
    employeeIdInput.value = "";
    formTitle.innerText = "Add Employee Information";
    submitBtn.innerText = "Save Information";
    cancelBtn.style.display = "none";
}

