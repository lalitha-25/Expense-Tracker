// State Management
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let transactions = [];

// DOM Elements
const authContainer = document.getElementById('auth-container');
const dashboard = document.getElementById('dashboard');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authBtnText = document.getElementById('auth-btn-text');
const authToggle = document.getElementById('auth-toggle');
const authToggleMsg = document.getElementById('auth-toggle-msg');
const userDisplay = document.getElementById('user-display');
const logoutBtn = document.getElementById('logout-btn');

const transList = document.getElementById('transaction-list');
const transForm = document.getElementById('transaction-form');
const transModal = document.getElementById('transaction-modal');
const addTransBtn = document.getElementById('add-transaction-btn');
const closeModal = document.getElementById('close-modal');

// Summary elements
const balEl = document.getElementById('total-balance');
const incEl = document.getElementById('total-income');
const expEl = document.getElementById('total-expense');

// Filters
const filterCat = document.getElementById('filter-category');
const filterMonth = document.getElementById('filter-month');

let isLoginMode = true;

// Initialize App
function init() {
    if (currentUser) {
        showDashboard();
    } else {
        showAuth();
    }
}

// Auth Functions
function showAuth() {
    authContainer.style.display = 'flex';
    dashboard.style.display = 'none';
}

function showDashboard() {
    authContainer.style.display = 'none';
    dashboard.style.display = 'block';
    userDisplay.innerText = `👋 Welcome, ${currentUser.email.split('@')[0]}`;
    loadTransactions();
    renderUI();
}

authToggle.addEventListener('click', (e) => {
    e.preventDefault();
    isLoginMode = !isLoginMode;
    authTitle.innerText = isLoginMode ? 'Welcome Back' : 'Create Account';
    authBtnText.innerText = isLoginMode ? 'Sign In' : 'Sign Up';
    authToggleMsg.innerText = isLoginMode ? "Don't have an account?" : "Already have an account?";
    authToggle.innerText = isLoginMode ? 'Sign Up' : 'Sign In';
});

authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    const users = JSON.parse(localStorage.getItem('users')) || [];

    if (isLoginMode) {
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            showDashboard();
        } else {
            alert('Invalid credentials');
        }
    } else {
        if (users.find(u => u.email === email)) {
            alert('User already exists');
            return;
        }
        const newUser = { email, password };
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        currentUser = newUser;
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        showDashboard();
    }
    authForm.reset();
});

logoutBtn.addEventListener('click', () => {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showAuth();
});

// Transaction Logic
function loadTransactions() {
    const allTransactions = JSON.parse(localStorage.getItem('transactions')) || [];
    transactions = allTransactions.filter(t => t.userId === currentUser.email);
}

function saveTransactions() {
    let allTransactions = JSON.parse(localStorage.getItem('transactions')) || [];
    // Remove current user's old transactions from the global list
    allTransactions = allTransactions.filter(t => t.userId !== currentUser.email);
    // Add current user's transactions back
    allTransactions = [...allTransactions, ...transactions];
    localStorage.setItem('transactions', JSON.stringify(allTransactions));
}

function renderUI() {
    const filtered = filterTransactions();
    renderList(filtered);
    updateSummary(filtered);
    if (window.updateCharts) window.updateCharts(filtered);
}

function filterTransactions() {
    return transactions.filter(t => {
        const matchesCat = filterCat.value === 'all' || t.category === filterCat.value;
        const matchesMonth = !filterMonth.value || t.date.startsWith(filterMonth.value);
        return matchesCat && matchesMonth;
    });
}

function renderList(list) {
    transList.innerHTML = list.length === 0 ? '<p style="text-align: center; color: var(--text-muted); margin-top: 2rem;">No transactions found.</p>' : '';

    list.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(t => {
        const catData = getCategoryData(t.category);
        const item = document.createElement('div');
        item.className = 'transaction-item glass';
        item.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1rem;">
                <div style="width: 40px; height: 40px; border-radius: 50%; background: ${catData.color}20; display: flex; align-items: center; justify-content: center; color: ${catData.color}">
                    <i class="fas ${catData.icon}"></i>
                </div>
                <div>
                    <div style="font-weight: 500;">${t.description}</div>
                    <div style="font-size: 0.8rem; color: var(--text-muted);">${t.category} • ${t.date}</div>
                </div>
            </div>
            <div style="display: flex; align-items: center; gap: 1rem;">
                <div style="font-weight: 700; color: ${t.type === 'income' ? 'var(--income)' : 'var(--expense)'}">
                    ${t.type === 'income' ? '+' : '-'} ₹${Math.abs(t.amount).toLocaleString()}
                </div>
                <button onclick="editTransaction('${t.id}')" style="background: none; border: none; color: var(--text-muted); cursor: pointer;"><i class="fas fa-edit"></i></button>
                <button onclick="deleteTransaction('${t.id}')" style="background: none; border: none; color: var(--expense); cursor: pointer;"><i class="fas fa-trash"></i></button>
            </div>
        `;
        transList.appendChild(item);
    });
}

function getCategoryData(cat) {
    const categories = {
        Food: { icon: 'fa-utensils', color: '#f59e0b' },
        Transport: { icon: 'fa-car', color: '#3b82f6' },
        Shopping: { icon: 'fa-shopping-bag', color: '#ec4899' },
        Utilities: { icon: 'fa-bolt', color: '#8b5cf6' },
        Entertainment: { icon: 'fa-film', color: '#f43f5e' },
        Salary: { icon: 'fa-money-bill-wave', color: '#10b981' },
        Other: { icon: 'fa-box', color: '#64748b' }
    };
    return categories[cat] || { icon: 'fa-question', color: '#94a3b8' };
}

function updateSummary(list) {
    const income = list.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = list.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    const balance = income - expense;

    balEl.innerText = `₹ ${balance.toLocaleString()}`;
    incEl.innerText = `₹ ${income.toLocaleString()}`;
    expEl.innerText = `₹ ${expense.toLocaleString()}`;
}

// CRUD Operations
transForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-id').value || Date.now().toString();
    const description = document.getElementById('trans-desc').value;
    const amount = parseFloat(document.getElementById('trans-amount').value);
    const type = document.getElementById('trans-type').value;
    const category = document.getElementById('trans-category').value;
    const date = document.getElementById('trans-date').value;

    const newTrans = { id, userId: currentUser.email, description, amount, type, category, date };

    const existingIndex = transactions.findIndex(t => t.id === id);
    if (existingIndex > -1) {
        transactions[existingIndex] = newTrans;
    } else {
        transactions.push(newTrans);
    }

    saveTransactions();
    renderUI();
    closeTransModal();
});

window.deleteTransaction = (id) => {
    if (confirm('Are you sure you want to delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveTransactions();
        renderUI();
    }
};

window.editTransaction = (id) => {
    const t = transactions.find(t => t.id === id);
    if (t) {
        document.getElementById('edit-id').value = t.id;
        document.getElementById('trans-desc').value = t.description;
        document.getElementById('trans-amount').value = t.amount;
        document.getElementById('trans-type').value = t.type;
        document.getElementById('trans-category').value = t.category;
        document.getElementById('trans-date').value = t.date;
        document.getElementById('modal-title').innerText = 'Edit Transaction';
        document.getElementById('delete-modal-btn').style.display = 'block';
        transModal.style.display = 'flex';
    }
};

// Handle delete from modal
document.getElementById('delete-modal-btn').addEventListener('click', () => {
    const id = document.getElementById('edit-id').value;
    if (id) {
        deleteTransaction(id);
        closeTransModal();
    }
});

// Modal Controls
addTransBtn.addEventListener('click', () => {
    transForm.reset();
    document.getElementById('edit-id').value = '';
    document.getElementById('modal-title').innerText = 'Add Transaction';
    document.getElementById('delete-modal-btn').style.display = 'none';
    transModal.style.display = 'flex';
});

closeModal.addEventListener('click', closeTransModal);

function closeTransModal() {
    transModal.style.display = 'none';
}

// Filter Listeners
filterCat.addEventListener('change', renderUI);
filterMonth.addEventListener('change', renderUI);

// Start
init();
