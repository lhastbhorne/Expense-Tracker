const expenseName = document.getElementById("expenseName");
const expenseAmount = document.getElementById("expenseAmount");
const category = document.getElementById("category");
const addExpense = document.getElementById("addExpense");
const expenseList = document.getElementById("expenseList");
const total = document.getElementById("total");
const categorySummary = document.getElementById("categorySummary");
const searchExpense = document.getElementById("searchExpense");
const clearExpenses = document.getElementById("clearExpenses");

let expenses = [];
let editingExpenseId = null;

function updateUI() {
  renderExpenses();
  calculateTotal();
  calculateCategoryTotals();
  clearExpenses.disabled = expenses.length === 0;
}

function formatCurrency(amount) {
  return `₦${amount.toLocaleString()}`;
}

function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function getExpenses() {
  const savedExpenses = localStorage.getItem("expenses");
  if (savedExpenses) {
    expenses = JSON.parse(savedExpenses);
  }
}

function renderExpenses(expensesToDisplay = expenses) {
  expenseList.innerHTML = "";
  if (expenses.length === 0) {
    expenseList.innerHTML = "<p>No expenses yet. Add your first expense.</p>";
  } else {
    expenseList.innerHTML = "<p>No matching expenses found.</p>";
  }
  expensesToDisplay.forEach((expense) => {
    const li = document.createElement("li");
    const expenseInfo = document.createElement("div");
    expenseInfo.classList.add("expense-info");
    const actions = document.createElement("div");
    actions.classList.add("actions");

    const deleteBtn = document.createElement("button");
    const editBtn = document.createElement("button");

    expenseInfo.innerHTML = `
    <strong>${expense.name}</strong>
    <p>${formatCurrency(expense.amount)}</p>
    <small>${expense.category}</small>
  `;

    deleteBtn.textContent = "Delete";
    editBtn.textContent = "Edit";

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(expenseInfo);
    li.appendChild(actions);

    deleteBtn.addEventListener("click", () => {
      if (confirm("Delete this expense?")) {
        expenses = expenses.filter((currentExpense) => {
          return currentExpense.id !== expense.id;
        });
        saveExpenses();
        updateUI();
      }
    });

    editBtn.addEventListener("click", () => {
      editingExpenseId = expense.id;

      expenseName.value = expense.name;
      expenseAmount.value = expense.amount;
      category.value = expense.category;

      addExpense.textContent = "Update Expense";
    });

    expenseList.appendChild(li);
  });
}

function calculateTotal() {
  const totalAmount = expenses.reduce(function (sum, expense) {
    return sum + expense.amount;
  }, 0);
  total.textContent = `${formatCurrency(totalAmount)}`;
}

function calculateCategoryTotals() {
  if (expenses.length === 0) {
    categorySummary.innerHTML = "<p>No category data yet.</p>";
    return;
  }
  categorySummary.innerHTML = "";
  const categoryTotals = expenses.reduce((totals, expense) => {
    if (totals[expense.category]) {
      totals[expense.category] += expense.amount;
    } else {
      totals[expense.category] = expense.amount;
    }
    return totals;
  }, {});
  Object.entries(categoryTotals).forEach((item) => {
    const [category, amount] = item;
    const paragraph = document.createElement("p");
    paragraph.textContent = `${category}: ${formatCurrency(amount)}`;
    categorySummary.appendChild(paragraph);
  });
}

clearExpenses.addEventListener("click", () => {
  if (confirm("Delete all expenses?")) {
    expenses = [];

    saveExpenses();

    updateUI();
  }
});

searchExpense.addEventListener("input", (event) => {
  const searchTerm = event.target.value.toLowerCase();
  const filteredExpenses = expenses.filter((expense) => {
    return expense.name.toLowerCase().includes(searchTerm);
  });
  renderExpenses(filteredExpenses);
});

addExpense.addEventListener("click", () => {
  if (expenseName.value.trim() === "") {
    alert("Enter a valid expense name");
    return;
  }

  if (expenseAmount.value === "" || Number(expenseAmount.value) <= 0) {
    alert("Enter a valid expense amount");
    return;
  }

  if (editingExpenseId === null) {
    // Add a new expense
    expenses.push({
      id: Date.now(),
      name: expenseName.value.trim(),
      amount: Number(expenseAmount.value),
      category: category.value,
    });
    saveExpenses();
  } else {
    // Find the expense we're editing
    const expenseToEdit = expenses.find((expense) => {
      return expense.id === editingExpenseId;
    });

    // Update its properties
    if (expenseToEdit) {
      expenseToEdit.name = expenseName.value.trim();
      expenseToEdit.amount = Number(expenseAmount.value);
      expenseToEdit.category = category.value;
    }

    // Exit edit mode
    editingExpenseId = null;
    addExpense.textContent = "Add Expense";
    saveExpenses();
  }

  // Clear the form
  expenseName.value = "";
  expenseAmount.value = "";
  category.value = "Food";

  updateUI();
});
getExpenses();
updateUI();
