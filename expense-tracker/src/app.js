"use strict";
// Load saved expenses from Local Storage
let expenses = JSON.parse(localStorage.getItem("expenses") || "[]");
const expenseForm = document.getElementById("expenseForm");
const expenseTable = document.getElementById("expenseTable");
const totalExpenses = document.getElementById("totalExpenses");
const transactionCount = document.getElementById("transactionCount");
const highestExpense = document.getElementById("highestExpense");
// Save expenses
function saveExpenses() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
}
// Add expense
expenseForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const title = document.getElementById("title").value;
    const amount = Number(document.getElementById("amount").value);
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;
    const paymentMethod = document.getElementById("paymentMethod").value;
    if (!title.trim() || amount <= 0 || !category || !date || !paymentMethod) {
        alert("Please enter all details correctly");
        return;
    }
    const newExpense = {
        id: Date.now(),
        title,
        amount,
        category,
        date,
        paymentMethod
    };
    expenses.push(newExpense);
    saveExpenses();
    displayExpenses();
    updateDashboard();
    expenseForm.reset();
});
// Display expenses
function displayExpenses() {
    expenseTable.innerHTML = "";
    expenses.forEach(function (expense) {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${expense.title}</td>
            <td>₹${expense.amount}</td>
            <td>${expense.category}</td>
            <td>${expense.date}</td>
            <td>${expense.paymentMethod}</td>
            <td></td>
        `;
        const actionCell = row.lastElementChild;
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "btn btn-warning btn-sm me-2";
        editButton.addEventListener("click", function () {
            editExpense(expense.id);
        });
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "btn btn-danger btn-sm";
        deleteButton.addEventListener("click", function () {
            deleteExpense(expense.id);
        });
        actionCell.append(editButton, deleteButton);
        expenseTable.appendChild(row);
    });
}
// Edit expense
function editExpense(id) {
    const expense = expenses.find(item => item.id === id);
    if (!expense)
        return;
    const newTitle = prompt("Enter expense title:", expense.title);
    if (newTitle === null || newTitle.trim() === "")
        return;
    const newAmount = prompt("Enter amount:", String(expense.amount));
    if (newAmount === null)
        return;
    const amount = Number(newAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Enter a valid amount");
        return;
    }
    expense.title = newTitle.trim();
    expense.amount = amount;
    saveExpenses();
    displayExpenses();
    updateDashboard();
}
// Delete expense
function deleteExpense(id) {
    if (!confirm("Are you sure you want to delete this expense?")) {
        return;
    }
    expenses = expenses.filter(item => item.id !== id);
    saveExpenses();
    displayExpenses();
    updateDashboard();
}
// Update dashboard
function updateDashboard() {
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const highest = expenses.length > 0
        ? Math.max(...expenses.map(item => item.amount))
        : 0;
    totalExpenses.textContent = "₹" + total;
    transactionCount.textContent = String(expenses.length);
    highestExpense.textContent = "₹" + highest;
}
// Display saved data when page opens
displayExpenses();
updateDashboard();
