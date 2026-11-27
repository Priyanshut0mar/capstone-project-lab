
let allTransactions = [];

const money = amount => "₹" + Number(amount).toLocaleString("en-IN", {
    maximumFractionDigits: 2
});

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function openForm() {
    document.getElementById("add-expense").scrollIntoView({
        behavior: "smooth"
    });
}

async function loadDashboard() {
    const response = await fetch("/api/transactions");
    allTransactions = await response.json();

    const summaryResponse = await fetch("/api/summary");
    const summary = await summaryResponse.json();

    document.getElementById("balance").textContent = money(summary.balance);
    document.getElementById("income").textContent = money(summary.income);
    document.getElementById("expense").textContent = money(summary.expense);

    renderTransactions();
    updateChart(allTransactions);
}

function renderTransactions() {
    const search = document.getElementById("search").value.toLowerCase();
    const filter = document.getElementById("filter").value;

    const filtered = allTransactions.filter(t => {
        const matchesSearch = t.title.toLowerCase().includes(search);
        const matchesFilter = filter === "all" || t.type === filter;
        return matchesSearch && matchesFilter;
    });

    const list = document.getElementById("transaction-list");

    if (!filtered.length) {
        list.innerHTML = '<p class="empty">No matching transactions found.</p>';
        return;
    }

    list.innerHTML = filtered.map(t => `
        <div class="transaction">
            <div>
                <strong>${escapeHTML(t.title)}</strong><br>
                <small>${escapeHTML(t.category)} · ${escapeHTML(t.date)}</small>
            </div>
            <div>
                <strong class="${t.type === "income" ? "green" : "red"}">
                    ${t.type === "income" ? "+" : "-"}${money(t.amount)}
                </strong>
                <div class="actions">
                    <button onclick="editTransaction(${t.id})">Edit</button>
                    <button onclick="deleteTransaction(${t.id})">Delete</button>
                </div>
            </div>
        </div>
    `).join("");
}

async function deleteTransaction(id) {
    if (!confirm("Delete this transaction?")) return;

    const response = await fetch(`/api/transactions/${id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        alert("Could not delete transaction");
        return;
    }

    loadDashboard();
}

function editTransaction(id) {
    const t = allTransactions.find(item => item.id === id);

    if (!t) return;

    document.getElementById("transaction-id").value = t.id;
    document.getElementById("title").value = t.title;
    document.getElementById("amount").value = t.amount;
    document.getElementById("type").value = t.type;
    document.getElementById("category").value = t.category;
    document.getElementById("date").value = t.date;

    document.querySelector("#transaction-form button").textContent =
        "Update Transaction";

    openForm();
}

function updateChart(transactions) {
    const expenses = transactions.filter(t => t.type === "expense");
    const categories = {};

    expenses.forEach(t => {
        categories[t.category] = (categories[t.category] || 0) + Number(t.amount);
    });

    const total = expenses.reduce((sum, t) => sum + Number(t.amount), 0);
    const chart = document.getElementById("expense-chart");

    if (!total) {
        chart.innerHTML = '<p class="empty">No expenses to display.</p>';
        return;
    }

    chart.innerHTML = Object.entries(categories).map(([category, amount]) => `
        <div style="margin-bottom:16px">
            <div style="display:flex;justify-content:space-between;margin-bottom:7px">
                <strong>${escapeHTML(category)}</strong>
                <span>${money(amount)}</span>
            </div>
            <div style="background:#edf1f7;height:9px;border-radius:10px">
                <div style="background:#3478e5;width:${amount / total * 100}%;height:9px;border-radius:10px"></div>
            </div>
        </div>
    `).join("");
}

document.getElementById("search").addEventListener("input", renderTransactions);
document.getElementById("filter").addEventListener("change", renderTransactions);

document.getElementById("date").value =
    new Date().toISOString().split("T")[0];

document.getElementById("transaction-form").addEventListener("submit", async function(e) {
    e.preventDefault();

    const id = document.getElementById("transaction-id").value;

    const transaction = {
        title: document.getElementById("title").value.trim(),
        amount: Number(document.getElementById("amount").value),
        type: document.getElementById("type").value,
        category: document.getElementById("category").value,
        date: document.getElementById("date").value
    };

    const response = await fetch(
        id ? `/api/transactions/${id}` : "/api/transactions",
        {
            method: id ? "PUT" : "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(transaction)
        }
    );

    if (!response.ok) {
        const result = await response.json();
        alert(result.error || "Something went wrong");
        return;
    }

    this.reset();
    document.getElementById("transaction-id").value = "";

    document.querySelector("#transaction-form button").textContent =
        "Save Transaction";

    document.getElementById("date").value =
        new Date().toISOString().split("T")[0];

    await loadDashboard();
});

loadDashboard();

