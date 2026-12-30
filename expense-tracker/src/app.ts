
import type { Expense } from "./expense.js";

// Load saved expenses
let expenses: Expense[] = JSON.parse(
    localStorage.getItem("expenses") || "[]"
);

// Current editing expense
let editingId: number | null = null;

// Get HTML elements
const expenseForm = document.getElementById("expenseForm") as HTMLFormElement;

const titleInput = document.getElementById("title") as HTMLInputElement;
const amountInput = document.getElementById("amount") as HTMLInputElement;
const categoryInput = document.getElementById("category") as HTMLSelectElement;
const dateInput = document.getElementById("date") as HTMLInputElement;
const paymentInput = document.getElementById("paymentMethod") as HTMLSelectElement;

const expenseTable = document.getElementById("expenseTable") as HTMLTableSectionElement;

const totalExpenses = document.getElementById("totalExpenses") as HTMLElement;
const transactionCount = document.getElementById("transactionCount") as HTMLElement;
const highestExpense = document.getElementById("highestExpense") as HTMLElement;

const searchInput = document.getElementById("searchInput") as HTMLInputElement;
const categoryFilter = document.getElementById("categoryFilter") as HTMLSelectElement;
const sortOption = document.getElementById("sortOption") as HTMLSelectElement;

const summaryMonth = document.getElementById("summaryMonth") as HTMLInputElement;
const monthlySummary = document.getElementById("monthlySummary") as HTMLDivElement;

const submitButton = document.getElementById("submitButton") as HTMLButtonElement;
const cancelEdit = document.getElementById("cancelEdit") as HTMLButtonElement;
const formHeading = document.getElementById("formHeading") as HTMLElement;


// Save expenses in Local Storage
function saveExpenses(): void {

    localStorage.setItem("expenses", JSON.stringify(expenses));

}


// Add or Update Expense
expenseForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const category = categoryInput.value;
    const date = dateInput.value;
    const paymentMethod = paymentInput.value;

    if (
        title === "" ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        category === "" ||
        date === "" ||
        paymentMethod === ""
    ) {
        alert("Please enter all details correctly.");
        return;
    }

    if (editingId !== null) {

        const expense = expenses.find(item => item.id === editingId);

        if (expense) {

            expense.title = title;
            expense.amount = amount;
            expense.category = category;
            expense.date = date;
            expense.paymentMethod = paymentMethod;

        }

        alert("Expense updated successfully!");

    } else {

        const newExpense: Expense = {

            id: Date.now(),
            title: title,
            amount: amount,
            category: category,
            date: date,
            paymentMethod: paymentMethod

        };

        expenses.push(newExpense);

        alert("Expense added successfully!");

    }

    saveExpenses();

    expenseForm.reset();

    editingId = null;

    submitButton.textContent = "Add Expense";
    cancelEdit.hidden = true;
    formHeading.textContent = "Add Expense";

    displayExpenses();
    updateDashboard();
    displayMonthlySummary();

});


// Display Expenses
function displayExpenses(): void {

    expenseTable.innerHTML = "";

    let filteredExpenses = [...expenses];

    // Search
    const searchText = searchInput.value.toLowerCase();

    filteredExpenses = filteredExpenses.filter(expense =>
        expense.title.toLowerCase().includes(searchText)
    );

    // Category Filter
    const selectedCategory = categoryFilter.value;

    if (selectedCategory !== "") {

        filteredExpenses = filteredExpenses.filter(expense =>
            expense.category === selectedCategory
        );

    }

    // Sorting
    const sortValue = sortOption.value;

    if (sortValue === "high") {

        filteredExpenses.sort((a, b) => b.amount - a.amount);

    } else if (sortValue === "low") {

        filteredExpenses.sort((a, b) => a.amount - b.amount);

    } else if (sortValue === "new") {

        filteredExpenses.sort((a, b) =>
            b.date.localeCompare(a.date)
        );

    } else if (sortValue === "old") {

        filteredExpenses.sort((a, b) =>
            a.date.localeCompare(b.date)
        );

    }

    // Create table rows
    filteredExpenses.forEach(expense => {

        const row = document.createElement("tr");

        const titleCell = document.createElement("td");
        titleCell.textContent = expense.title;

        const amountCell = document.createElement("td");
        amountCell.textContent = "₹" + expense.amount;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = expense.category;

        const dateCell = document.createElement("td");
        dateCell.textContent = expense.date;

        const paymentCell = document.createElement("td");
        paymentCell.textContent = expense.paymentMethod;

        const actionCell = document.createElement("td");

        // Edit Button
        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "btn btn-warning btn-sm";

        editButton.addEventListener("click", () => {

            editExpense(expense.id);

        });

        // Delete Button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "btn btn-danger btn-sm";

        deleteButton.addEventListener("click", () => {

            deleteExpense(expense.id);

        });

        actionCell.append(editButton, deleteButton);

        row.append(
            titleCell,
            amountCell,
            categoryCell,
            dateCell,
            paymentCell,
            actionCell
        );

        expenseTable.appendChild(row);

    });

}


// Edit Expense
function editExpense(id: number): void {

    const expense = expenses.find(item => item.id === id);

    if (!expense) return;

    editingId = id;

    titleInput.value = expense.title;
    amountInput.value = String(expense.amount);
    categoryInput.value = expense.category;
    dateInput.value = expense.date;
    paymentInput.value = expense.paymentMethod;

    submitButton.textContent = "Update Expense";
    cancelEdit.hidden = false;
    formHeading.textContent = "Edit Expense";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// Cancel Edit
cancelEdit.addEventListener("click", function() {

    expenseForm.reset();

    editingId = null;

    submitButton.textContent = "Add Expense";
    cancelEdit.hidden = true;
    formHeading.textContent = "Add Expense";

});


// Delete Expense
function deleteExpense(id: number): void {

    const confirmation = confirm(
        "Are you sure you want to delete this expense?"
    );

    if (!confirmation) return;

    expenses = expenses.filter(item => item.id !== id);

    saveExpenses();

    displayExpenses();
    updateDashboard();
    displayMonthlySummary();

}


// Update Dashboard
function updateDashboard(): void {

    const total = expenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
    );

    const highest = expenses.length > 0
        ? Math.max(...expenses.map(item => item.amount))
        : 0;

    totalExpenses.textContent = "₹" + total.toFixed(2);

    transactionCount.textContent = String(expenses.length);

    highestExpense.textContent = "₹" + highest.toFixed(2);

}


// Search Event
searchInput.addEventListener("input", displayExpenses);


// Category Filter Event
categoryFilter.addEventListener("change", displayExpenses);


// Sorting Event
sortOption.addEventListener("change", displayExpenses);


// Monthly Summary
function displayMonthlySummary(): void {

    const selectedMonth = summaryMonth.value;

    monthlySummary.innerHTML = "";

    if (selectedMonth === "") {

        monthlySummary.textContent = "Please select a month.";

        return;

    }

    const monthlyExpenses = expenses.filter(expense =>
        expense.date.startsWith(selectedMonth)
    );

    if (monthlyExpenses.length === 0) {

        monthlySummary.textContent =
            "No expenses found for this month.";

        return;

    }

    const categoryTotals: { [key: string]: number } = {};

    monthlyExpenses.forEach(expense => {

        if (categoryTotals[expense.category] === undefined) {

            categoryTotals[expense.category] = 0;

        }

        categoryTotals[expense.category] += expense.amount;

    });

    for (const category in categoryTotals) {

        const paragraph = document.createElement("p");

        paragraph.textContent =
            category + ": ₹" + categoryTotals[category].toFixed(2);

        monthlySummary.appendChild(paragraph);

    }

    const monthlyTotal = monthlyExpenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
    );

    const totalParagraph = document.createElement("h5");

    totalParagraph.textContent =
        "Monthly Total: ₹" + monthlyTotal.toFixed(2);

    monthlySummary.appendChild(totalParagraph);

}


// Month Selection Event
summaryMonth.addEventListener("change", displayMonthlySummary);


// Initial Display
displayExpenses();

updateDashboard();

displayMonthlySummary();
