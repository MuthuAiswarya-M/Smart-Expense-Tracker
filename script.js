let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let income = Number(localStorage.getItem("income")) || 0;
let chart;

// ➕ ICON CLICK → reset form
function showSection(id) {
    document.querySelectorAll(".card").forEach(c => c.classList.remove("active"));
    document.getElementById(id).classList.add("active");

    if (id === "add") resetForm();
    if (id === "history") loadTable();
    if (id === "summary") loadSummary();
    if (id === "chart") loadChart();
}

// Clear inputs (refresh feeling)
function resetForm() {
    document.getElementById("date").value = "";
    document.getElementById("amount").value = "";
    document.getElementById("category").value = "";
}

// Add expense
function addExpense() {
    let date = document.getElementById("date").value;
    let amount = Number(document.getElementById("amount").value);
    let category = document.getElementById("category").value;
    let incomeInput = Number(document.getElementById("income").value);

    if (incomeInput > 0) {
        income = incomeInput;
        localStorage.setItem("income", income);
    }

    if (!date || !amount || !category) {
        alert("Please fill all fields");
        return;
    }

    expenses.push({ date, amount, category });
    localStorage.setItem("expenses", JSON.stringify(expenses));

    alert("Expense Added ✅");
    resetForm();
}

// HISTORY TABLE
function loadTable() {
    let table = document.getElementById("expenseTable");
    table.innerHTML = "";

    expenses.forEach((e, i) => {
        table.innerHTML += `
            <tr>
                <td>${e.date}</td>
                <td>₹${e.amount}</td>
                <td>${e.category}</td>
                <td>
                    <button onclick="deleteExpense(${i})">Delete</button>
                </td>
            </tr>
        `;
    });
}

// Delete expense
function deleteExpense(index) {
    expenses.splice(index, 1);
    localStorage.setItem("expenses", JSON.stringify(expenses));
    loadTable();
}

// SUMMARY (Today + Month-wise)
function loadSummary() {
    let today = new Date().toISOString().slice(0,10);
    let todayExpense = 0;
    let monthlyData = {};

    expenses.forEach(e => {
        if (e.date === today) {
            todayExpense += e.amount;
        }

        let month = e.date.slice(0,7);
        monthlyData[month] = (monthlyData[month] || 0) + e.amount;
    });

    let summaryHTML = `<p><strong>Today's Expense:</strong> ₹${todayExpense}</p><hr>`;

    for (let month in monthlyData) {
        summaryHTML += `
            <p>
                <strong>${month}</strong><br>
                Expense: ₹${monthlyData[month]} <br>
                Savings: ₹${income - monthlyData[month]}
            </p><hr>
        `;
    }

    document.getElementById("summary").innerHTML =
        `<h2>Summary</h2>` + summaryHTML;
}

// CHART (Merged categories)
function loadChart() {
    let categoryMap = {};

    expenses.forEach(e => {
        categoryMap[e.category] =
            (categoryMap[e.category] || 0) + e.amount;
    });

    if (chart) chart.destroy();

    chart = new Chart(document.getElementById("myChart"), {
        type: "pie",
        data: {
            labels: Object.keys(categoryMap),
            datasets: [{
                data: Object.values(categoryMap)
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}
