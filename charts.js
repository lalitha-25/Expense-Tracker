let catChart = null;
let trendChart = null;

window.updateCharts = (filteredData) => {
    renderCategoryChart(filteredData);
    renderMonthlyChart(filteredData);
};

function renderCategoryChart(data) {
    const ctx = document.getElementById('categoryChart').getContext('2d');

    // Only expenses for category breakdown
    const expenses = data.filter(t => t.type === 'expense');
    const categories = {};

    expenses.forEach(t => {
        categories[t.category] = (categories[t.category] || 0) + t.amount;
    });

    const labels = Object.keys(categories);
    const values = Object.values(categories);

    if (catChart) catChart.destroy();

    catChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: labels.map(label => {
                    const colors = {
                        Food: '#f59e0b',
                        Transport: '#3b82f6',
                        Shopping: '#ec4899',
                        Utilities: '#8b5cf6',
                        Entertainment: '#f43f5e',
                        Salary: '#10b981',
                        Other: '#64748b'
                    };
                    return colors[label] || '#94a3b8';
                }),
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#94a3b8', font: { size: 10 } }
                },
                title: {
                    display: true,
                    text: 'Expense by Category',
                    color: '#000000',
                    font: { size: 14 }
                }
            }
        }
    });
}

function renderMonthlyChart(data) {
    const ctx = document.getElementById('monthlyChart').getContext('2d');

    // Group by month
    const monthlyData = {};
    data.forEach(t => {
        const month = t.date.substring(0, 7); // YYYY-MM
        if (!monthlyData[month]) monthlyData[month] = { income: 0, expense: 0 };
        if (t.type === 'income') monthlyData[month].income += t.amount;
        else monthlyData[month].expense += t.amount;
    });

    const labels = Object.keys(monthlyData).sort();
    const incomeData = labels.map(m => monthlyData[m].income);
    const expenseData = labels.map(m => monthlyData[m].expense);

    if (trendChart) trendChart.destroy();

    trendChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Income',
                    data: incomeData,
                    backgroundColor: '#34d399',
                    borderRadius: 5
                },
                {
                    label: 'Expense',
                    data: expenseData,
                    backgroundColor: '#fb7185',
                    borderRadius: 5
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#94a3b8' }
                },
                title: {
                    display: true,
                    text: 'Income vs Expense Trend',
                    color: '#000000',
                    font: { size: 14 }
                }
            }
        }
    });
}
