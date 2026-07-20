const expenseName = document.getElementById("expenseName");
const expenseAmount = document.getElementById("expenseAmount");
const category = document.getElementById("category");
const addExpense = document.getElementById("addExpense");
const expenseList = document.getElementById("expenseList");
const total = document.getElementById("total");

let expenses = [];
let editingExpenseId = null;

function updateUI() {
  renderExpenses();
  calculateTotal();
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
function renderExpenses() {
  expenseList.innerHTML = "";

  expenses.forEach((expense) => {
    const li = document.createElement("li");
    const expenseInfo = document.createElement("div");
    expenseInfo.classList.add("expense-info");
    const actions = document.createElement("div");
    actions.classList.add("actions");

    const deleteBtn = document.createElement("button");
    const editBtn = document.createElement("button");

    expenseInfo.innerHTML = `
    <strong>${expense.name}</strong>
    <p>₦${expense.amount.toLocaleString()}</p>
    <small>${expense.category}</small>
  `;

    deleteBtn.textContent = "Delete";
    editBtn.textContent = "Edit";

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(expenseInfo);
    li.appendChild(actions);

    deleteBtn.addEventListener("click", () => {
      expenses = expenses.filter((currentExpense) => {
        return currentExpense.id !== expense.id;
      });
      saveExpenses();
      renderExpenses();
      calculateTotal();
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
  total.textContent = `₦${totalAmount.toLocaleString()}`;
}

function calculateCategoryTotals() {
  const categoryTotals = expenses.reduce((totals, expense) => {
    if (totals[expense.category]) {
      totals[expense.category] += expense.amount;
    } else {
      totals[expense.category] = expense.amount;
    }
    return totals;
  }, {});
}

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

  getExpenses();
  updateUI();
});
