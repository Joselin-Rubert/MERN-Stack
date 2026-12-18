'use strict';

/* =========================================================
   MoneyMate — Income & Expense Tracker
   Vanilla JavaScript (ES6+)
   ========================================================= */

/* ---------------------------------------------------------
   1. Constants and configuration
   --------------------------------------------------------- */
const STORAGE_KEYS = {
  transactions: 'moneymate.transactions.v1',
  theme: 'moneymate.theme'
};

// A fixed colour per category keeps the chart and table consistent.
const CATEGORY_COLORS = {
  Salary: '#22c55e',
  Freelancing: '#14b8a6',
  Business: '#14d6c6',
  Investments: '#059669',
  Gifts: '#f472b6',
  'Other Income': '#64748b',
  Food: '#f97316',
  Shopping: '#c92e7c',
  Travel: '#0ea5e9',
  Education: '#8b5cf6',
  Entertainment: '#f59e0b',
  Healthcare: '#ef4444',
  Bills: '#6366f1',
  Other: '#64748b'
};

const INCOME_CATEGORIES = ['Salary', 'Freelancing', 'Business', 'Investments', 'Gifts', 'Other Income'];
const EXPENSE_CATEGORIES = ['Food', 'Shopping', 'Travel', 'Education', 'Entertainment', 'Healthcare', 'Bills', 'Other'];
const DEFAULT_CATEGORY_COLOR = '#64748b';
const MAX_AMOUNT = 999999999;

const moneyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric'
});

const headerDateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric'
});

const headerShortDateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short'
});

/* ---------------------------------------------------------
   2. DOM references
   --------------------------------------------------------- */
const el = {
  // Header
  currentDateLong: document.getElementById('current-date-long'),
  currentDateShort: document.getElementById('current-date-short'),
  themeToggle: document.getElementById('theme-toggle'),

  // Summary cards
  totalIncome: document.getElementById('total-income'),
  totalExpense: document.getElementById('total-expense'),
  totalBalance: document.getElementById('total-balance'),
  incomeCount: document.getElementById('income-count'),
  expenseCount: document.getElementById('expense-count'),
  balanceNote: document.getElementById('balance-note'),

  // Transaction form
  form: document.getElementById('transaction-form'),
  description: document.getElementById('description'),
  amount: document.getElementById('amount'),
  typeExpense: document.getElementById('type-expense'),
  typeIncome: document.getElementById('type-income'),
  typeOptions: document.querySelector('.type-options'),
  category: document.getElementById('category'),
  transactionDate: document.getElementById('transaction-date'),
  descriptionError: document.getElementById('description-error'),
  amountError: document.getElementById('amount-error'),
  typeError: document.getElementById('type-error'),
  categoryError: document.getElementById('category-error'),
  dateError: document.getElementById('date-error'),

  // History and filters
  txCount: document.getElementById('tx-count'),
  resultsMeta: document.getElementById('results-meta'),
  filterSearch: document.getElementById('filter-search'),
  filterTypeButtons: Array.from(document.querySelectorAll('[data-filter-type]')),
  filterCategory: document.getElementById('filter-category'),
  filterDate: document.getElementById('filter-date'),
  clearFilters: document.getElementById('clear-filters'),
  tableView: document.getElementById('table-view'),
  txBody: document.getElementById('transactions-body'),
  txCards: document.getElementById('tx-cards'),
  empty: document.getElementById('tx-empty'),
  emptyTitle: document.getElementById('empty-title'),
  emptyText: document.getElementById('empty-text'),
  emptyAction: document.getElementById('empty-action'),

  // Analytics
  chartList: document.getElementById('chart-list'),
  chartTotal: document.getElementById('chart-total'),
  insightTotal: document.getElementById('insight-total'),
  insightTopCategory: document.getElementById('insight-top-category'),
  insightTopAmount: document.getElementById('insight-top-amount'),
  insightSpentPercent: document.getElementById('insight-spent-percent'),
  insightSpentMeta: document.getElementById('insight-spent-meta'),
  spentProgress: document.getElementById('spent-progress'),
  spentBar: document.getElementById('spent-bar'),

  // Feedback
  toast: document.getElementById('toast'),
  toastText: document.getElementById('toast-text'),
  toastIconUse: document.getElementById('toast-icon-use'),
  toastClose: document.getElementById('toast-close'),
  confirmDialog: document.getElementById('confirm-dialog'),
  confirmText: document.getElementById('confirm-text'),

  // Export buttons
  exportButtons: Array.from(document.querySelectorAll('.js-export'))
};

// Helps show and clear validation messages for each form field.
const FORM_FIELDS = {
  description: { input: el.description, error: el.descriptionError },
  amount: { input: el.amount, error: el.amountError },
  type: { input: el.typeOptions, error: el.typeError, radios: [el.typeExpense, el.typeIncome] },
  category: { input: el.category, error: el.categoryError },
  date: { input: el.transactionDate, error: el.dateError }
};

/* ---------------------------------------------------------
   3. Application state
   --------------------------------------------------------- */
let transactions = loadTransactions();
let toastTimer = null;

const filters = {
  search: '',
  type: 'all',
  category: 'all',
  date: ''
};

/* ---------------------------------------------------------
   4. Small reusable utilities
   --------------------------------------------------------- */
function formatMoney(value) {
  const number = Number(value);
  return moneyFormatter.format(Number.isFinite(number) ? number : 0);
}

function formatDate(isoDate) {
  const date = new Date(`${isoDate}T00:00:00`);
  return Number.isNaN(date.getTime()) ? isoDate : dateFormatter.format(date);
}

function pluralize(count, singular, plural = `${singular}s`) {
  return count === 1 ? singular : plural;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[character]));
}

function toLocalISODate(date) {
  const offsetInMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetInMs).toISOString().slice(0, 10);
}

function getTodayISO() {
  return toLocalISODate(new Date());
}

function daysAgoISO(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toLocalISODate(date);
}

// Returns true only for a real calendar date in YYYY-MM-DD format.
function isValidISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && toLocalISODate(date) === value;
}

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `tx-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function getSelectedType() {
  const checked = document.querySelector('input[name="type"]:checked');
  return checked ? checked.value : 'expense';
}

function allowedCategories(type) {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

function populateCategoryOptions(type, selectedValue) {
  const categories = allowedCategories(type);
  const placeholder = new Option('Select a category', '', true, false);
  placeholder.disabled = true;
  const options = categories.map((category) => new Option(category, category));
  el.category.replaceChildren(placeholder, ...options);
  el.category.value = categories.includes(selectedValue) ? selectedValue : '';
}

function syncCategoryOptions(selectedValue = el.category.value) {
  populateCategoryOptions(getSelectedType(), selectedValue);
}

function populateFilterCategories() {
  const options = [new Option('All categories', 'all')];

  [['Income', INCOME_CATEGORIES], ['Expense', EXPENSE_CATEGORIES]].forEach(([label, categories]) => {
    const group = document.createElement('optgroup');
    group.label = label;
    categories.forEach((category) => group.appendChild(new Option(category, category)));
    options.push(group);
  });

  el.filterCategory.replaceChildren(...options);
  el.filterCategory.value = 'all';
}

/* ---------------------------------------------------------
   5. LocalStorage persistence
   --------------------------------------------------------- */
function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.transactions);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // Clean up any malformed records instead of trusting stored data blindly.
    return parsed
      .filter((item) => item && typeof item === 'object')
      .map((item) => {
        const amount = Number(item.amount);
        const rawDate = typeof item.date === 'string' ? item.date : '';
        const description = typeof item.description === 'string' ? item.description.trim() : '';
        const type = item.type === 'income' ? 'income' : 'expense';
        const allowed = allowedCategories(type);
        const category = allowed.includes(item.category)
          ? item.category
          : (type === 'income' ? 'Other Income' : 'Other');

        if (!description || !Number.isFinite(amount) || amount <= 0 || !isValidISODate(rawDate)) {
          return null;
        }

        return {
          id: typeof item.id === 'string' && item.id ? item.id : createId(),
          description: description.slice(0, 80),
          amount,
          type,
          category,
          date: rawDate,
          createdAt: Number.isFinite(Number(item.createdAt)) ? Number(item.createdAt) : Date.now()
        };
      })
      .filter(Boolean);
  } catch (error) {
    console.warn('MoneyMate: saved transactions could not be loaded.', error);
    return [];
  }
}

function saveTransactions() {
  try {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
    return true;
  } catch (error) {
    console.error('MoneyMate: transactions could not be saved.', error);
    showToast('Your browser blocked saving data. Try exporting a backup.', 'danger');
    return false;
  }
}

/* ---------------------------------------------------------
   6. Calculations
   --------------------------------------------------------- */
function calculateTotals() {
  return transactions.reduce((totals, transaction) => {
    if (transaction.type === 'income') {
      totals.income += transaction.amount;
      totals.incomeCount += 1;
    } else {
      totals.expense += transaction.amount;
      totals.expenseCount += 1;
    }
    return totals;
  }, { income: 0, expense: 0, incomeCount: 0, expenseCount: 0 });
}

function getExpenseBreakdown() {
  const byCategory = transactions.reduce((map, transaction) => {
    if (transaction.type === 'expense') {
      map[transaction.category] = (map[transaction.category] || 0) + transaction.amount;
    }
    return map;
  }, {});

  // Highest spending category first.
  return Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
}

function sortLatestFirst(a, b) {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return b.createdAt - a.createdAt;
}

function getFilteredTransactions() {
  const searchTerm = filters.search.trim().toLowerCase();

  return transactions
    .filter((transaction) => filters.type === 'all' || transaction.type === filters.type)
    .filter((transaction) => filters.category === 'all' || transaction.category === filters.category)
    .filter((transaction) => !filters.date || transaction.date === filters.date)
    .filter((transaction) => !searchTerm || transaction.description.toLowerCase().includes(searchTerm))
    .sort(sortLatestFirst);
}

function hasActiveFilters() {
  return Boolean(
    filters.search.trim() ||
    filters.type !== 'all' ||
    filters.category !== 'all' ||
    filters.date
  );
}

/* ---------------------------------------------------------
   7. Rendering — summary cards
   --------------------------------------------------------- */
function renderSummary() {
  const { income, expense, incomeCount, expenseCount } = calculateTotals();
  const balance = income - expense;

  el.totalIncome.textContent = formatMoney(income);
  el.totalExpense.textContent = formatMoney(expense);
  el.totalBalance.textContent = formatMoney(balance);

  el.totalBalance.classList.toggle('is-negative', balance < 0);

  el.incomeCount.textContent = incomeCount
    ? `${incomeCount} income ${pluralize(incomeCount, 'entry', 'entries')}`
    : 'No income entries yet';

  el.expenseCount.textContent = expenseCount
    ? `${expenseCount} expense ${pluralize(expenseCount, 'entry', 'entries')}`
    : 'No expense entries yet';

  if (income > 0) {
    const savedPercent = Math.round((balance / income) * 100);
    el.balanceNote.textContent = balance < 0
      ? 'Spending exceeds your income'
      : `You kept ${savedPercent}% of your income`;
  } else if (expense > 0) {
    el.balanceNote.textContent = 'No income recorded yet';
  } else {
    el.balanceNote.textContent = 'Add income to start tracking';
  }
}

/* ---------------------------------------------------------
   8. Rendering — transaction table and mobile cards
   --------------------------------------------------------- */
function categoryDot(category) {
  const color = CATEGORY_COLORS[category] || DEFAULT_CATEGORY_COLOR;
  return `<span class="cat-dot" style="--dot: ${color}" aria-hidden="true"></span>`;
}

function typeBadge(type) {
  const isIncome = type === 'income';
  const icon = isIncome ? 'i-arrow-down-left' : 'i-arrow-up-right';
  return `
    <span class="badge badge--${isIncome ? 'income' : 'expense'}">
      <svg class="icon" aria-hidden="true"><use href="#${icon}"></use></svg>
      ${isIncome ? 'Income' : 'Expense'}
    </span>`;
}

function buildTableRow(transaction) {
  const isIncome = transaction.type === 'income';
  const safeDescription = escapeHtml(transaction.description);
  const amountClass = isIncome ? 'amount--income' : 'amount--expense';
  const sign = isIncome ? '+' : '−';

  return `
    <tr>
      <td class="cell-desc">${safeDescription}</td>
      <td class="cell-category">${categoryDot(transaction.category)}${escapeHtml(transaction.category)}</td>
      <td>${typeBadge(transaction.type)}</td>
      <td class="cell-date">${formatDate(transaction.date)}</td>
      <td class="cell-amount ${amountClass}">${sign}${formatMoney(transaction.amount)}</td>
      <td class="cell-action">
        <button class="delete-btn js-delete" type="button" data-id="${escapeHtml(transaction.id)}" aria-label="Delete ${safeDescription}">
          <svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>
        </button>
      </td>
    </tr>`;
}

function buildTransactionCard(transaction) {
  const isIncome = transaction.type === 'income';
  const safeDescription = escapeHtml(transaction.description);
  const amountClass = isIncome ? 'amount--income' : 'amount--expense';
  const sign = isIncome ? '+' : '−';

  return `
    <article class="tx-card">
      <div class="tx-card-top">
        <div class="tx-card-info">
          <p class="tx-card-desc">${safeDescription}</p>
          <p class="tx-card-meta">
            ${categoryDot(transaction.category)}
            <span>${escapeHtml(transaction.category)}</span>
            <span class="meta-sep" aria-hidden="true">•</span>
            <span>${formatDate(transaction.date)}</span>
          </p>
        </div>
        <button class="delete-btn js-delete" type="button" data-id="${escapeHtml(transaction.id)}" aria-label="Delete ${safeDescription}">
          <svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>
        </button>
      </div>
      <div class="tx-card-bottom">
        ${typeBadge(transaction.type)}
        <span class="tx-card-amount ${amountClass}">${sign}${formatMoney(transaction.amount)}</span>
      </div>
    </article>`;
}

function renderEmptyState(noTransactionsAtAll) {
  if (noTransactionsAtAll) {
    el.emptyTitle.textContent = 'No transactions yet';
    el.emptyText.textContent = 'Add your first income or expense using the form, or load a few sample entries to explore the dashboard.';
    el.emptyAction.textContent = 'Load sample data';
  } else {
    el.emptyTitle.textContent = 'No matching transactions';
    el.emptyText.textContent = 'Try a different search term, or reset the filters to see everything again.';
    el.emptyAction.textContent = 'Clear filters';
  }
}

function renderTransactions() {
  const filtered = getFilteredTransactions();
  const total = transactions.length;

  el.txCount.textContent = String(total);
  el.txCount.setAttribute('aria-label', `${total} total ${pluralize(total, 'transaction', 'transactions')}`);

  if (total === 0) {
    el.resultsMeta.textContent = 'No transactions yet';
  } else if (hasActiveFilters()) {
    el.resultsMeta.textContent = `Showing ${filtered.length} of ${total} ${pluralize(total, 'transaction', 'transactions')}`;
  } else {
    el.resultsMeta.textContent = `Showing all ${total} ${pluralize(total, 'transaction', 'transactions')}`;
  }

  const hasRows = filtered.length > 0;
  el.tableView.hidden = !hasRows;
  el.txCards.hidden = !hasRows;
  el.empty.hidden = hasRows;

  if (!hasRows) {
    el.txBody.innerHTML = '';
    el.txCards.innerHTML = '';
    renderEmptyState(total === 0);
    return;
  }

  el.txBody.innerHTML = filtered.map(buildTableRow).join('');
  el.txCards.innerHTML = filtered.map(buildTransactionCard).join('');
}

/* ---------------------------------------------------------
   9. Rendering — chart and insights
   --------------------------------------------------------- */
function renderChart() {
  const breakdown = getExpenseBreakdown();
  const totalExpense = breakdown.reduce((sum, [, amount]) => sum + amount, 0);
  el.chartTotal.textContent = formatMoney(totalExpense);

  if (breakdown.length === 0) {
    el.chartList.innerHTML = `
      <div class="chart-empty">
        <svg class="icon" aria-hidden="true"><use href="#i-chart"></use></svg>
        <p>No expenses recorded yet. Add one to see the category breakdown.</p>
      </div>`;
    return;
  }

  const largestAmount = breakdown[0][1];

  el.chartList.innerHTML = breakdown.map(([category, amount]) => {
    const color = CATEGORY_COLORS[category] || DEFAULT_CATEGORY_COLOR;
    const barWidth = Math.max(4, Math.round((amount / largestAmount) * 100));
    const percentOfExpenses = totalExpense > 0 ? (amount / totalExpense) * 100 : 0;

    return `
      <div class="chart-row" role="listitem">
        <div class="chart-info">
          <span class="chart-category">${categoryDot(category)}${escapeHtml(category)}</span>
          <span class="chart-amount">${formatMoney(amount)}<span class="chart-percent">${percentOfExpenses.toFixed(1)}%</span></span>
        </div>
        <div class="chart-track">
          <span class="chart-fill" style="--bar-color: ${color}; width: ${barWidth}%"></span>
        </div>
      </div>`;
  }).join('');
}

function renderInsights() {
  const { income, expense } = calculateTotals();
  const breakdown = getExpenseBreakdown();
  const [topCategory, topAmount] = breakdown[0] || [];

  el.insightTotal.textContent = String(transactions.length);

  if (topCategory) {
    el.insightTopCategory.textContent = topCategory;
    el.insightTopAmount.textContent = `${formatMoney(topAmount)} spent`;
  } else {
    el.insightTopCategory.textContent = '—';
    el.insightTopAmount.textContent = 'No expenses yet';
  }

  if (income > 0) {
    const percentSpent = (expense / income) * 100;
    const roundedPercent = Math.round(percentSpent * 10) / 10;
    const barWidth = Math.min(100, Math.max(0, percentSpent));

    el.insightSpentPercent.textContent = `${roundedPercent.toFixed(1)}%`;
    el.insightSpentMeta.textContent = percentSpent > 100
      ? 'You are spending more than you earn'
      : `of ${formatMoney(income)} income`;
    el.spentBar.style.width = `${barWidth}%`;
    el.spentBar.classList.toggle('is-over', percentSpent > 100);
    el.spentProgress.setAttribute('aria-valuenow', String(Math.round(barWidth)));
  } else {
    el.insightSpentPercent.textContent = '—';
    el.insightSpentMeta.textContent = expense > 0
      ? 'Add income to compare'
      : 'Add income and expenses to compare';
    el.spentBar.style.width = '0%';
    el.spentBar.classList.remove('is-over');
    el.spentProgress.setAttribute('aria-valuenow', '0');
  }
}

/* ---------------------------------------------------------
   10. Master render + export state
   --------------------------------------------------------- */
function updateExportState() {
  el.exportButtons.forEach((button) => {
    button.disabled = transactions.length === 0;
  });
}

function refreshDashboard() {
  renderSummary();
  renderTransactions();
  renderChart();
  renderInsights();
  updateExportState();
}

/* ---------------------------------------------------------
   11. Form validation and submission
   --------------------------------------------------------- */
function clearFieldError(fieldKey) {
  const field = FORM_FIELDS[fieldKey];
  if (!field) return;

  field.error.textContent = '';
  field.input.classList.remove('is-invalid');

  if (field.radios) {
    field.radios.forEach((radio) => radio.removeAttribute('aria-invalid'));
  } else {
    field.input.removeAttribute('aria-invalid');
  }
}

function clearAllErrors() {
  Object.keys(FORM_FIELDS).forEach(clearFieldError);
}

function setFieldError(fieldKey, message) {
  const field = FORM_FIELDS[fieldKey];
  if (!field) return;

  field.error.textContent = message;
  field.input.classList.add('is-invalid');

  if (field.radios) {
    field.radios.forEach((radio) => radio.setAttribute('aria-invalid', 'true'));
  } else {
    field.input.setAttribute('aria-invalid', 'true');
  }
}

function focusField(fieldKey) {
  const field = FORM_FIELDS[fieldKey];
  if (!field) return;
  const target = field.radios ? field.radios[0] : field.input;
  target.focus();
}

function readFormValues() {
  return {
    description: el.description.value.trim(),
    rawAmount: el.amount.value.trim(),
    amount: Number(el.amount.value),
    type: getSelectedType(),
    category: el.category.value,
    date: el.transactionDate.value
  };
}

function validateForm(values) {
  const errors = {};

  if (!values.description) {
    errors.description = 'Please enter a short description.';
  }

  if (!values.rawAmount) {
    errors.amount = 'Please enter an amount.';
  } else if (!Number.isFinite(values.amount) || values.amount <= 0) {
    errors.amount = 'Amount must be greater than ₹0.';
  } else if (values.amount > MAX_AMOUNT) {
    errors.amount = 'That amount is too large. Please enter a smaller value.';
  }

  if (!values.type) {
    errors.type = 'Choose income or expense.';
  }

  if (!allowedCategories(values.type).includes(values.category)) {
    errors.category = values.type
      ? `Please choose a ${values.type} category.`
      : 'Please choose a category.';
  }

  if (!values.date) {
    errors.date = 'Please choose a date.';
  } else if (!isValidISODate(values.date)) {
    errors.date = 'Please choose a valid date.';
  }

  return errors;
}

function resetFormDefaults() {
  el.form.reset();
  el.typeExpense.checked = true;
  syncCategoryOptions();
  el.transactionDate.value = getTodayISO();
}

function handleFormSubmit(event) {
  event.preventDefault();
  clearAllErrors();

  const values = readFormValues();
  const errors = validateForm(values);
  const errorKeys = Object.keys(errors);

  if (errorKeys.length > 0) {
    errorKeys.forEach((key) => setFieldError(key, errors[key]));
    focusField(errorKeys[0]);
    showToast('Please fix the highlighted fields.', 'danger');
    return;
  }

  const transaction = {
    id: createId(),
    description: values.description.slice(0, 80),
    amount: Math.round(values.amount * 100) / 100,
    type: values.type,
    category: values.category,
    date: values.date,
    createdAt: Date.now()
  };

  transactions.push(transaction);
  saveTransactions();
  resetFormDefaults();
  refreshDashboard();

  showToast(
    `${values.type === 'income' ? 'Income' : 'Expense'} added — ${formatMoney(transaction.amount)}`,
    'success'
  );

  el.description.focus();
}

function handleFormActivity(event) {
  const target = event.target;

  if (target.name === 'type') {
    clearFieldError('type');
    clearFieldError('category');
    syncCategoryOptions();
  } else if (target.id === 'description') {
    clearFieldError('description');
  } else if (target.id === 'amount') {
    clearFieldError('amount');
  } else if (target.id === 'category') {
    clearFieldError('category');
  } else if (target.id === 'transaction-date') {
    clearFieldError('date');
  }
}

/* ---------------------------------------------------------
   12. Delete flow
   --------------------------------------------------------- */
function askForDeleteConfirmation(transaction) {
  const dialog = el.confirmDialog;

  // Fallback for very old browsers without <dialog> support.
  if (!dialog || typeof dialog.showModal !== 'function') {
    return Promise.resolve(
      window.confirm(`Delete "${transaction.description}"? This cannot be undone.`)
    );
  }

  el.confirmText.textContent = `"${transaction.description}" (${formatMoney(transaction.amount)}) will be removed from your history.`;
  dialog.returnValue = '';
  dialog.showModal();

  return new Promise((resolve) => {
    const handleClose = () => {
      dialog.removeEventListener('close', handleClose);
      resolve(dialog.returnValue === 'confirm');
    };
    dialog.addEventListener('close', handleClose);
  });
}

async function deleteTransaction(id) {
  const transaction = transactions.find((item) => item.id === id);
  if (!transaction) return;

  const confirmed = await askForDeleteConfirmation(transaction);
  if (!confirmed) return;

  transactions = transactions.filter((item) => item.id !== id);
  saveTransactions();
  refreshDashboard();
  showToast('Transaction deleted.', 'danger');
}

function handleTransactionClick(event) {
  const deleteButton = event.target.closest('.js-delete');
  if (!deleteButton) return;
  deleteTransaction(deleteButton.dataset.id);
}

/* ---------------------------------------------------------
   13. Search and filters
   --------------------------------------------------------- */
function clearFilters() {
  filters.search = '';
  filters.type = 'all';
  filters.category = 'all';
  filters.date = '';

  el.filterSearch.value = '';
  el.filterCategory.value = 'all';
  el.filterDate.value = '';

  el.filterTypeButtons.forEach((button) => {
    const isActive = button.dataset.filterType === 'all';
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });

  renderTransactions();
  showToast('Filters cleared.', 'info');
}

function setupFilterEvents() {
  el.filterSearch.addEventListener('input', (event) => {
    filters.search = event.target.value;
    renderTransactions();
  });

  el.filterTypeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      filters.type = button.dataset.filterType;

      el.filterTypeButtons.forEach((otherButton) => {
        const isActive = otherButton === button;
        otherButton.classList.toggle('is-active', isActive);
        otherButton.setAttribute('aria-pressed', String(isActive));
      });

      renderTransactions();
    });
  });

  el.filterCategory.addEventListener('change', (event) => {
    filters.category = event.target.value;
    renderTransactions();
  });

  el.filterDate.addEventListener('change', (event) => {
    filters.date = event.target.value;
    renderTransactions();
  });

  el.clearFilters.addEventListener('click', clearFilters);
}

/* ---------------------------------------------------------
   14. CSV export
   --------------------------------------------------------- */
function escapeCsvValue(value) {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function exportTransactions() {
  if (transactions.length === 0) {
    showToast('Add a transaction before exporting.', 'info');
    return;
  }

  const headers = ['Description', 'Category', 'Type', 'Date', 'Amount (INR)'];
  const rows = [...transactions]
    .sort(sortLatestFirst)
    .map(({ description, category, type, date, amount }) => [
      description,
      category,
      type,
      date,
      amount.toFixed(2)
    ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvValue).join(','))
    .join('\r\n');

  // The BOM helps Excel read ₹ / Unicode characters correctly.
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = downloadUrl;
  link.download = `moneymate-transactions-${getTodayISO()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  showToast('CSV exported. Check your downloads folder.', 'success');
}

/* ---------------------------------------------------------
   15. Theme (dark / light)
   --------------------------------------------------------- */
function getPreferredTheme() {
  let savedTheme = null;

  try {
    savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
  } catch (error) {
    savedTheme = null;
  }

  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme;
  }

  const prefersDark = window.matchMedia
    && window.matchMedia('(prefers-color-scheme: dark)').matches;

  return prefersDark ? 'dark' : 'light';
}

function applyTheme(theme, persist) {
  const nextTheme = theme === 'dark' ? 'dark' : 'light';
  const isDark = nextTheme === 'dark';

  document.documentElement.dataset.theme = nextTheme;

  el.themeToggle.setAttribute('aria-pressed', String(isDark));
  el.themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  el.themeToggle.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', isDark ? '#070b16' : '#f3f5fb');
  }

  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEYS.theme, nextTheme);
    } catch (error) {
      console.warn('MoneyMate: theme preference could not be saved.', error);
    }
  }
}

function toggleTheme() {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme, true);
}

/* ---------------------------------------------------------
   16. Header date and navigation
   --------------------------------------------------------- */
function renderHeaderDate() {
  const now = new Date();
  const isoDate = toLocalISODate(now);

  el.currentDateLong.dateTime = isoDate;
  el.currentDateShort.dateTime = isoDate;
  el.currentDateLong.textContent = headerDateFormatter.format(now);
  el.currentDateShort.textContent = headerShortDateFormatter.format(now);
}

function setupNavigation() {
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = ['overview', 'add', 'transactions', 'analytics']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', isActive);

      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const targetId = link.getAttribute('href').slice(1);
      setActiveLink(targetId);
    });
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveLink(entry.target.id);
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

    sections.forEach((section) => observer.observe(section));
  } else {
    setActiveLink('overview');
  }
}

/* ---------------------------------------------------------
   17. Toast feedback
   --------------------------------------------------------- */
function hideToast() {
  el.toast.classList.remove('is-visible');
  window.clearTimeout(toastTimer);
}

function showToast(message, variant = 'success') {
  const iconMap = {
    success: '#i-check',
    danger: '#i-alert',
    info: '#i-info'
  };

  el.toastText.textContent = message;
  el.toast.dataset.variant = variant;
  el.toastIconUse.setAttribute('href', iconMap[variant] || iconMap.success);

  // Restart the transition even when two toasts appear quickly.
  el.toast.classList.remove('is-visible');
  void el.toast.offsetWidth;
  el.toast.classList.add('is-visible');

  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(hideToast, 3400);
}

/* ---------------------------------------------------------
   18. Sample data (only used from the empty state)
   --------------------------------------------------------- */
function loadSampleData() {
  if (transactions.length > 0) return;

  const samples = [
    { description: 'Monthly salary', amount: 52000, type: 'income', category: 'Salary', date: daysAgoISO(11) },
    { description: 'Freelance landing page', amount: 12500, type: 'income', category: 'Freelancing', date: daysAgoISO(6) },
    { description: 'Monthly rent', amount: 14500, type: 'expense', category: 'Bills', date: daysAgoISO(10) },
    { description: 'Groceries and essentials', amount: 2380.5, type: 'expense', category: 'Food', date: daysAgoISO(2) },
    { description: 'Streaming subscription', amount: 649, type: 'expense', category: 'Entertainment', date: daysAgoISO(4) },
    { description: 'Running shoes', amount: 2999, type: 'expense', category: 'Shopping', date: daysAgoISO(7) },
    { description: 'Metro card recharge', amount: 500, type: 'expense', category: 'Travel', date: daysAgoISO(1) },
    { description: 'Dental check-up', amount: 1200, type: 'expense', category: 'Healthcare', date: daysAgoISO(8) }
  ];

  const now = Date.now();
  const sampleTransactions = samples.map((sample, index) => ({
    ...sample,
    id: createId(),
    createdAt: now - index
  }));

  transactions = [...transactions, ...sampleTransactions];
  saveTransactions();
  refreshDashboard();
  showToast('Sample data loaded. Delete any entry to explore.', 'info');
}

/* ---------------------------------------------------------
   19. Event wiring and initial start
   --------------------------------------------------------- */
function setupEventListeners() {
  el.form.addEventListener('submit', handleFormSubmit);
  el.form.addEventListener('input', handleFormActivity);
  el.form.addEventListener('change', handleFormActivity);

  el.txBody.addEventListener('click', handleTransactionClick);
  el.txCards.addEventListener('click', handleTransactionClick);

  setupFilterEvents();

  el.emptyAction.addEventListener('click', () => {
    if (transactions.length === 0) {
      loadSampleData();
    } else {
      clearFilters();
    }
  });

  el.exportButtons.forEach((button) => {
    button.addEventListener('click', exportTransactions);
  });

  el.themeToggle.addEventListener('click', toggleTheme);
  el.toastClose.addEventListener('click', hideToast);

  // Clicking the dimmed backdrop closes the confirmation dialog.
  if (el.confirmDialog) {
    el.confirmDialog.addEventListener('click', (event) => {
      if (event.target === el.confirmDialog) {
        el.confirmDialog.close('cancel');
      }
    });
  }
}

function init() {
  applyTheme(getPreferredTheme(), false);
  renderHeaderDate();

  // Default the form date to today.
  el.transactionDate.value = getTodayISO();
  syncCategoryOptions();
  populateFilterCategories();

  setupEventListeners();
  setupNavigation();
  refreshDashboard();
}

init();
