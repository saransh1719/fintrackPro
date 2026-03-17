// --- DOM Elements ---
const balance = document.getElementById('balance');
const moneyPlus = document.getElementById('money-plus');
const moneyMinus = document.getElementById('money-minus');
const list = document.getElementById('list');
const form = document.getElementById('transaction-form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const category = document.getElementById('category'); 
const themeToggle = document.getElementById('theme-toggle'); 
const ctx = document.getElementById('expenseChart').getContext('2d');

// --- Global State ---
const localStorageTransactions = JSON.parse(localStorage.getItem('transactions'));
let transactions = localStorage.getItem('transactions') !== null ? localStorageTransactions : [];
let expenseChart;

// --- Theme Management ---
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggle.innerText = '☀️ Light Mode';
    }
}

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    
    themeToggle.innerText = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// --- Core Functions ---
function addTransaction(e) {
    e.preventDefault();

    if (text.value.trim() === '' || amount.value.trim() === '') {
        alert('Please add a description and amount');
        return;
    }

    const transaction = {
        id: Math.floor(Math.random() * 100000000),
        text: text.value,
        amount: +amount.value,
        category: category.value 
    };

    transactions.push(transaction);

    addTransactionDOM(transaction);
    updateValues();
    updateChart();
    updateLocalStorage();

    text.value = '';
    amount.value = '';
}

function addTransactionDOM(transaction) {
    const sign = transaction.amount < 0 ? '-' : '+';
    const item = document.createElement('li');

    item.classList.add(transaction.amount < 0 ? 'minus' : 'plus');

    item.innerHTML = `
        <div>
            <span class="category-badge">${transaction.category}</span>
            ${transaction.text}
        </div>
        <div>
            <span>${sign}₹${Math.abs(transaction.amount)}</span>
            <button class="delete-btn" onclick="removeTransaction(${transaction.id})">x</button>
        </div>
    `;

    list.appendChild(item);
}

function updateValues() {
    const amounts = transactions.map(transaction => transaction.amount);
    const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);
    
    const income = amounts.filter(item => item > 0).reduce((acc, item) => (acc += item), 0).toFixed(2);
    const expense = (amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) * -1).toFixed(2);

    balance.innerText = `₹${total}`;
    moneyPlus.innerText = `+₹${income}`;
    moneyMinus.innerText = `-₹${expense}`;
}

window.removeTransaction = function(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    updateLocalStorage();
    init(); 
}

function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// --- Chart.js Integration (Expense Breakdown) ---
function initChart() {
    const config = {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#a55eea'],
                borderWidth: 0,
                cutout: '70%'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right' },
                title: { display: true, text: 'Expense Breakdown' }
            }
        }
    };
    expenseChart = new Chart(ctx, config);
}

function updateChart() {
    // 1. Group data by category (Only for expenses)
    const expenseData = {};
    
    transactions.forEach(t => {
        if (t.amount < 0) { // Only graph expenses
            if (expenseData[t.category]) {
                expenseData[t.category] += Math.abs(t.amount);
            } else {
                expenseData[t.category] = Math.abs(t.amount);
            }
        }
    });

    // 2. Extract labels and values for the chart
    const labels = Object.keys(expenseData);
    const data = Object.values(expenseData);

    // 3. Update chart
    if(expenseChart) {
        expenseChart.data.labels = labels.length > 0 ? labels : ['No Expenses'];
        expenseChart.data.datasets[0].data = data.length > 0 ? data : [1]; // Shows grey ring if empty
        expenseChart.data.datasets[0].backgroundColor = data.length > 0 
            ? ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#a55eea'] 
            : ['#e0e0e0']; // Grey color for empty state
        
        expenseChart.update();
    }
}

// --- Initialization ---
function init() {
    initTheme();
    list.innerHTML = ''; 
    transactions.forEach(addTransactionDOM);
    updateValues();
    
    if(expenseChart) {
        expenseChart.destroy();
    }
    initChart();
    updateChart();
}

init();
form.addEventListener('submit', addTransaction);