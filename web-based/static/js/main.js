
let expenses = [];
let filteredExpenses = [];
let chart = null;

const expenseForm = document.getElementById('expenseForm');
const expensesTableBody = document.getElementById('expensesTableBody');
const statusText = document.getElementById('statusText');
const goalText = document.getElementById('goalText');
const selectAll = document.getElementById('selectAll');
const csvFileInput = document.getElementById('csvFileInput');

document.addEventListener('DOMContentLoaded', function() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
    
    const currentYear = new Date().getFullYear();
    const yearSelect = document.getElementById('filterYear');
    for (let year = currentYear - 5; year <= currentYear + 5; year++) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearSelect.appendChild(option);
    }
    
    loadExpenses();
    updateStatus();
    
    setupEventListeners();
});

function setupEventListeners() {
    expenseForm.addEventListener('submit', addExpense);
    
    document.getElementById('addIncomeBtn').addEventListener('click', quickAddIncome);
    
    document.getElementById('setGoalBtn').addEventListener('click', setSavingsGoal);
    
    document.getElementById('applyFiltersBtn').addEventListener('click', applyFilters);
    document.getElementById('exportFilteredBtn').addEventListener('click', exportFiltered);
    
    document.getElementById('loadCsvBtn').addEventListener('click', () => csvFileInput.click());
    document.getElementById('saveCsvBtn').addEventListener('click', saveCSV);
    csvFileInput.addEventListener('change', loadCSV);
    
    document.getElementById('categoryChartBtn').addEventListener('click', showCategoryChart);
    document.getElementById('monthlyTrendBtn').addEventListener('click', showMonthlyTrend);
    
    document.getElementById('deleteSelectedBtn').addEventListener('click', deleteSelected);
    
    selectAll.addEventListener('change', function() {
        const checkboxes = document.querySelectorAll('.select-row');
        checkboxes.forEach(checkbox => {
            checkbox.checked = this.checked;
        });
    });
}

async function loadExpenses() {
    try {
        const response = await fetch('/api/expenses');
        expenses = await response.json();
        refreshTable();
    } catch (error) {
        console.error('Error loading expenses:', error);
    }
}

function refreshTable(data = null) {
    const tableData = data || expenses;
    filteredExpenses = [...tableData];
    
    expensesTableBody.innerHTML = '';
    
    tableData.forEach((expense, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="checkbox" class="select-row" data-index="${index}"></td>
            <td>${expense[0]}</td>
            <td>${expense[1]}</td>
            <td>${expense[2]}</td>
            <td>₹${parseFloat(expense[3]).toFixed(2)}</td>
        `;
        expensesTableBody.appendChild(row);
    });
    
    selectAll.checked = false;
    
    updateStatus();
}

async function addExpense(e) {
    e.preventDefault();
    
    const date = document.getElementById('date').value;
    const name = document.getElementById('name').value;
    const category = document.getElementById('category').value;
    const amount = document.getElementById('amount').value;
    
    if (!date || !name || !category || !amount) {
        alert('Please fill all fields');
        return;
    }
    
    try {
        const response = await fetch('/api/expenses', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                date: date,
                name: name,
                category: category,
                amount: amount
            })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            document.getElementById('name').value = '';
            document.getElementById('category').value = '';
            document.getElementById('amount').value = '';
            
            loadExpenses();
        } else {
            alert(result.error);
        }
    } catch (error) {
        console.error('Error adding expense:', error);
        alert('Error adding expense');
    }
}

async function quickAddIncome() {
    const amount = document.getElementById('incomeAmount').value;
    
    if (!amount) {
        alert('Please enter an amount');
        return;
    }
    
    try {
        const response = await fetch('/api/expenses', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                date: new Date().toISOString().split('T')[0],
                name: 'Income',
                category: 'Income',
                amount: amount
            })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            document.getElementById('incomeAmount').value = '';
            
            loadExpenses();
        } else {
            alert(result.error);
        }
    } catch (error) {
        console.error('Error adding income:', error);
        alert('Error adding income');
    }
}

async function setSavingsGoal() {
    const goal = document.getElementById('goalAmount').value;
    
    try {
        const response = await fetch('/api/goal', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                goal: goal
            })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            document.getElementById('goalAmount').value = '';
            updateStatus();
        } else {
            alert(result.error);
        }
    } catch (error) {
        console.error('Error setting goal:', error);
        alert('Error setting goal');
    }
}

async function updateStatus() {
    try {
        const response = await fetch('/api/status');
        const status = await response.json();
        
        statusText.textContent = `Income: ₹${status.income.toFixed(2)} | Expense: ₹${status.expense.toFixed(2)} | Balance: ₹${status.balance.toFixed(2)}`;
        
        if (status.goal > 0) {
            goalText.textContent = `Savings goal: ₹${status.goal.toFixed(2)} (${status.progress.toFixed(1)}%)`;
        } else {
            goalText.textContent = 'Savings goal: Not set';
        }
    } catch (error) {
        console.error('Error updating status:', error);
    }
}

async function applyFilters() {
    const category = document.getElementById('filterCategory').value;
    const month = document.getElementById('filterMonth').value;
    const year = document.getElementById('filterYear').value;
    
    try {
        const response = await fetch('/api/expenses/filtered', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                category: category,
                month: month,
                year: year
            })
        });
        
        const filteredData = await response.json();
        refreshTable(filteredData);
    } catch (error) {
        console.error('Error applying filters:', error);
        alert('Error applying filters');
    }
}

async function exportFiltered() {
    if (filteredExpenses.length === 0) {
        alert('No filtered data to export. Apply filters first.');
        return;
    }
    
    try {
        const response = await fetch('/api/expenses/export_filtered', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                data: filteredExpenses
            })
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'filtered_expenses.csv';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } else {
            const result = await response.json();
            alert(result.error);
        }
    } catch (error) {
        console.error('Error exporting filtered data:', error);
        alert('Error exporting filtered data');
    }
}

async function loadCSV(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const response = await fetch('/api/expenses/load', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (response.ok) {
            alert(`Loaded ${result.count} records from CSV`);
            loadExpenses();
        } else {
            alert(result.error);
        }
    } catch (error) {
        console.error('Error loading CSV:', error);
        alert('Error loading CSV');
    }
    
    csvFileInput.value = '';
}

async function saveCSV() {
    try {
        const response = await fetch('/api/expenses/save', {
            method: 'POST'
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'expenses.csv';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } else {
            const result = await response.json();
            alert(result.error);
        }
    } catch (error) {
        console.error('Error saving CSV:', error);
        alert('Error saving CSV');
    }
}

async function deleteSelected() {
    const selectedCheckboxes = document.querySelectorAll('.select-row:checked');
    
    if (selectedCheckboxes.length === 0) {
        alert('Please select at least one row to delete');
        return;
    }
    
    if (!confirm(`Are you sure you want to delete ${selectedCheckboxes.length} record(s)?`)) {
        return;
    }
    
    const indices = Array.from(selectedCheckboxes)
        .map(checkbox => parseInt(checkbox.getAttribute('data-index')))
        .sort((a, b) => b - a);
    
    try {
        for (const index of indices) {
            await fetch(`/api/expenses/${index}`, {
                method: 'DELETE'
            });
        }
        
        loadExpenses();
    } catch (error) {
        console.error('Error deleting expenses:', error);
        alert('Error deleting expenses');
    }
}

async function showCategoryChart() {
    try {
        const response = await fetch('/api/chart/category');
        const data = await response.json();
        
        if (!response.ok) {
            alert(data.error);
            return;
        }
        
        const chartModal = new bootstrap.Modal(document.getElementById('chartModal'));
        document.getElementById('chartModalLabel').textContent = 'Expenses by Category';
        document.getElementById('chartCanvas').getContext('2d').clearRect(0, 0, 800, 400);
        
        if (chart) {
            chart.destroy();
        }
        
        const ctx = document.getElementById('chartCanvas').getContext('2d');
        chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.categories,
                datasets: [{
                    label: 'Amount (₹)',
                    data: data.amounts,
                    backgroundColor: 'rgba(29, 211, 176, 0.7)',
                    borderColor: 'rgba(29, 211, 176, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        labels: {
                            color: '#F8F9FA'
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: '#F8F9FA'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    x: {
                        ticks: {
                            color: '#F8F9FA'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    }
                }
            }
        });
        
        chartModal.show();
    } catch (error) {
        console.error('Error showing category chart:', error);
        alert('Error showing category chart');
    }
}

async function showMonthlyTrend() {
    try {
        const response = await fetch('/api/chart/monthly');
        const data = await response.json();
        
        if (!response.ok) {
            alert(data.error);
            return;
        }
        
        const chartModal = new bootstrap.Modal(document.getElementById('chartModal'));
        document.getElementById('chartModalLabel').textContent = 'Monthly Expense Trend';
        document.getElementById('chartCanvas').getContext('2d').clearRect(0, 0, 800, 400);
        
        if (chart) {
            chart.destroy();
        }
        
        const ctx = document.getElementById('chartCanvas').getContext('2d');
        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.months,
                datasets: [{
                    label: 'Amount (₹)',
                    data: data.amounts,
                    borderColor: 'rgba(255, 159, 28, 1)',
                    backgroundColor: 'rgba(255, 159, 28, 0.2)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        labels: {
                            color: '#F8F9FA'
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: '#F8F9FA'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    x: {
                        ticks: {
                            color: '#F8F9FA'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    }
                }
            }
        });
        
        chartModal.show();
    } catch (error) {
        console.error('Error showing monthly trend chart:', error);
        alert('Error showing monthly trend chart');
    }
}