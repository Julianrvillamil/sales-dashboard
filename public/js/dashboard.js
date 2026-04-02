document.addEventListener('DOMContentLoaded', async () => {
  const res = await fetch('/api/data');
  const data = await res.json();
  const months = data.monthly_data;

  const totalRevenue = months.reduce((s, m) => s + m.revenue, 0);
  const totalExpenses = months.reduce((s, m) => s + m.expenses, 0);
  const netProfit = totalRevenue - totalExpenses;
  const totalUnits = months.reduce((s, m) => s + m.units_sold, 0);

  const fmt = (n) => '$' + n.toLocaleString('en-US');

  document.getElementById('totalRevenue').textContent = fmt(totalRevenue);
  document.getElementById('totalExpenses').textContent = fmt(totalExpenses);
  document.getElementById('netProfit').textContent = fmt(netProfit);
  document.getElementById('totalUnits').textContent = totalUnits.toLocaleString('en-US');
  document.getElementById('yearLabel').textContent = data.year;

  document.getElementById('avgRevenue').textContent = `Avg ${fmt(Math.round(totalRevenue / 12))}/mo`;
  document.getElementById('avgExpenses').textContent = `Avg ${fmt(Math.round(totalExpenses / 12))}/mo`;
  document.getElementById('profitMargin').textContent = `${((netProfit / totalRevenue) * 100).toFixed(1)}% margin`;
  document.getElementById('avgUnits').textContent = `Avg ${Math.round(totalUnits / 12).toLocaleString()}/mo`;

  document.getElementById('lastUpdated').textContent =
    `Last updated: ${new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`;

  const labels = months.map(m => m.month.substring(0, 3));

  const chartDefaults = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { font: { size: 12, family: "'Segoe UI', system-ui, sans-serif" }, padding: 16, usePointStyle: true, pointStyleWidth: 8 }
      }
    }
  };

  // Line chart: Revenue vs Expenses
  new Chart(document.getElementById('lineChart'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Revenue',
          data: months.map(m => m.revenue),
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59,130,246,0.08)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: '#3b82f6',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointHoverRadius: 6,
        },
        {
          label: 'Expenses',
          data: months.map(m => m.expenses),
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239,68,68,0.06)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: '#ef4444',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointHoverRadius: 6,
        }
      ]
    },
    options: {
      ...chartDefaults,
      scales: {
        y: {
          beginAtZero: false,
          grid: { color: '#f1f5f9' },
          ticks: {
            callback: v => '$' + (v / 1000) + 'k',
            font: { size: 11 },
            color: '#94a3b8'
          }
        },
        x: {
          grid: { display: false },
          ticks: { font: { size: 11 }, color: '#94a3b8' }
        }
      },
      plugins: {
        ...chartDefaults.plugins,
        tooltip: {
          backgroundColor: '#1e293b',
          titleFont: { size: 13 },
          bodyFont: { size: 12 },
          padding: 12,
          cornerRadius: 8,
          callbacks: { label: ctx => `${ctx.dataset.label}: $${ctx.raw.toLocaleString()}` }
        }
      }
    }
  });

  // Bar chart: Units sold
  new Chart(document.getElementById('barChart'), {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Units Sold',
        data: months.map(m => m.units_sold),
        backgroundColor: months.map((_, i) => {
          const opacity = 0.5 + (i / months.length) * 0.5;
          return `rgba(59,130,246,${opacity})`;
        }),
        borderRadius: 6,
        borderSkipped: false,
        maxBarThickness: 48,
      }]
    },
    options: {
      ...chartDefaults,
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: '#f1f5f9' },
          ticks: { font: { size: 11 }, color: '#94a3b8' }
        },
        x: {
          grid: { display: false },
          ticks: { font: { size: 11 }, color: '#94a3b8' }
        }
      },
      plugins: {
        ...chartDefaults.plugins,
        tooltip: {
          backgroundColor: '#1e293b',
          titleFont: { size: 13 },
          bodyFont: { size: 12 },
          padding: 12,
          cornerRadius: 8,
          callbacks: { label: ctx => `Units: ${ctx.raw.toLocaleString()}` }
        }
      }
    }
  });

  // Doughnut chart: aggregate top products across all months
  const productTotals = {};
  months.forEach(m => {
    m.top_products.forEach(p => {
      productTotals[p.name] = (productTotals[p.name] || 0) + p.revenue;
    });
  });
  const sorted = Object.entries(productTotals).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const doughnutColors = ['#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b', '#ec4899'];

  new Chart(document.getElementById('doughnutChart'), {
    type: 'doughnut',
    data: {
      labels: sorted.map(([name]) => name),
      datasets: [{
        data: sorted.map(([, rev]) => rev),
        backgroundColor: doughnutColors,
        borderWidth: 0,
        hoverOffset: 8,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { size: 11, family: "'Segoe UI', system-ui, sans-serif" },
            padding: 14,
            usePointStyle: true,
            pointStyleWidth: 8,
          }
        },
        tooltip: {
          backgroundColor: '#1e293b',
          titleFont: { size: 13 },
          bodyFont: { size: 12 },
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: ctx => {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
              const pct = ((ctx.raw / total) * 100).toFixed(1);
              return `$${ctx.raw.toLocaleString()} (${pct}%)`;
            }
          }
        }
      }
    }
  });
});
