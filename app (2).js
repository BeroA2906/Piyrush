// ============ Global State ============
const state = {
    currentSymbol: 'BTCUSD',
    timeframe: '1d',
    chartType: 'candlestick',
    isDarkMode: localStorage.getItem('darkMode') === 'true',
    indicators: {
        sma: false,
        ema: false,
        rsi: false,
        macd: false,
        bollinger: false,
        stochastic: false
    },
    priceChart: null,
    symbolData: {}
};

// ============ Market Data ============
const marketData = {
    BTCUSD: {
        name: 'Bitcoin',
        prices: generateCandleData(45000, 100),
        open: 44180,
        high: 46050,
        low: 43920,
        volume: '28.5B',
        marketCap: '880B'
    },
    EURUSD: {
        name: 'Euro',
        prices: generateCandleData(1.0950, 100),
        open: 1.0920,
        high: 1.1020,
        low: 1.0880,
        volume: '$2.3T',
        marketCap: 'N/A'
    },
    AAPL: {
        name: 'Apple Inc',
        prices: generateCandleData(195.45, 100),
        open: 193.20,
        high: 197.50,
        low: 192.80,
        volume: '52.3M',
        marketCap: '3.2T'
    }
};

// ============ Utility Functions ============
function generateCandleData(basePrice, count) {
    const data = [];
    let currentPrice = basePrice;
    const now = new Date();

    for (let i = count - 1; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);

        const open = currentPrice + (Math.random() - 0.5) * basePrice * 0.02;
        const close = currentPrice + (Math.random() - 0.5) * basePrice * 0.02;
        const high = Math.max(open, close) + Math.random() * basePrice * 0.01;
        const low = Math.min(open, close) - Math.random() * basePrice * 0.01;

        data.push({
            date: date.toISOString().split('T')[0],
            open: parseFloat(open.toFixed(2)),
            high: parseFloat(high.toFixed(2)),
            low: parseFloat(low.toFixed(2)),
            close: parseFloat(close.toFixed(2)),
            volume: Math.floor(Math.random() * 1000000)
        });

        currentPrice = close;
    }

    return data;
}

function updatePriceInfo() {
    const symbol = marketData[state.currentSymbol];
    if (!symbol) return;

    const latestPrice = symbol.prices[symbol.prices.length - 1];
    const previousPrice = symbol.prices[symbol.prices.length - 2];

    const priceChange = latestPrice.close - previousPrice.close;
    const priceChangePercent = ((priceChange / previousPrice.close) * 100).toFixed(2);

    document.getElementById('symbolName').textContent = symbol.name;
    document.getElementById('symbolCode').textContent = state.currentSymbol;
    document.getElementById('currentPrice').textContent = `$${latestPrice.close.toLocaleString()}`;
    
    const changeElement = document.getElementById('priceChange');
    changeElement.textContent = `${priceChange >= 0 ? '+' : ''}${priceChangePercent}% (${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)})`;
    changeElement.className = `price-change ${priceChange >= 0 ? 'positive' : 'negative'}`;

    document.getElementById('openPrice').textContent = `$${symbol.open}`;
    document.getElementById('highPrice').textContent = `$${symbol.high}`;
    document.getElementById('lowPrice').textContent = `$${symbol.low}`;
    document.getElementById('volume').textContent = symbol.volume;
    document.getElementById('marketCap').textContent = symbol.marketCap;
}

// ============ Chart Management ============
function initChart() {
    const canvas = document.getElementById('priceChart');
    const ctx = canvas.getContext('2d');

    const symbol = marketData[state.currentSymbol];
    const prices = symbol.prices;

    // Prepare data for Chart.js
    const chartData = {
        labels: prices.map(p => p.date),
        datasets: [
            {
                label: `${state.currentSymbol} Close Price`,
                data: prices.map(p => p.close),
                borderColor: '#0066ff',
                backgroundColor: 'rgba(0, 102, 255, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                pointRadius: 0,
                pointHoverRadius: 6
            }
        ]
    };

    if (state.priceChart) {
        state.priceChart.destroy();
    }

    state.priceChart = new Chart(ctx, {
        type: 'line',
        data: chartData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: state.isDarkMode ? '#ffffff' : '#1a1a1a',
                        font: { size: 12 }
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: state.isDarkMode ? 'rgba(0, 0, 0, 0.8)' : 'rgba(255, 255, 255, 0.8)',
                    titleColor: state.isDarkMode ? '#ffffff' : '#1a1a1a',
                    bodyColor: state.isDarkMode ? '#ffffff' : '#1a1a1a',
                    borderColor: '#0066ff',
                    borderWidth: 1,
                    padding: 10,
                    displayColors: true
                }
            },
            scales: {
                y: {
                    grid: {
                        color: state.isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                        drawBorder: false
                    },
                    ticks: {
                        color: state.isDarkMode ? '#b0b0b0' : '#666666'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: state.isDarkMode ? '#b0b0b0' : '#666666',
                        maxTicksLimit: 10
                    }
                }
            }
        }
    });
}

// ============ Event Listeners ============
document.addEventListener('DOMContentLoaded', () => {
    // Initialize
    if (state.isDarkMode) {
        document.body.classList.add('dark-mode');
        document.getElementById('themeToggle').textContent = '☀️';
    }

    initChart();
    updatePriceInfo();

    // Symbol selection
    document.querySelectorAll('.symbol-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.symbol-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            state.currentSymbol = item.dataset.symbol;
            initChart();
            updatePriceInfo();
        });
    });

    // Category filter
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            console.log('Category selected:', btn.dataset.category);
        });
    });

    // Timeframe selection
    document.querySelectorAll('.timeframe-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.timeframe-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.timeframe = btn.dataset.timeframe;
            console.log('Timeframe changed to:', state.timeframe);
            // Regenerate chart with different timeframe
            initChart();
        });
    });

    // Chart type selection
    document.querySelectorAll('.chart-type-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.chart-type-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.chartType = btn.dataset.chartType;
            console.log('Chart type changed to:', state.chartType);
        });
    });

    // Indicators
    document.querySelectorAll('.indicator-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', () => {
            state.indicators[checkbox.dataset.indicator] = checkbox.checked;
            console.log('Indicator toggled:', checkbox.dataset.indicator, checkbox.checked);
        });
    });

    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', () => {
        state.isDarkMode = !state.isDarkMode;
        document.body.classList.toggle('dark-mode');
        document.getElementById('themeToggle').textContent = state.isDarkMode ? '☀️' : '🌙';
        localStorage.setItem('darkMode', state.isDarkMode);
        
        // Reinitialize chart for theme change
        if (state.priceChart) {
            initChart();
        }
    });

    // Modal handlers
    document.getElementById('drawingTools').addEventListener('click', () => {
        document.getElementById('toolsModal').classList.add('active');
    });

    document.getElementById('indicators').addEventListener('click', () => {
        document.getElementById('indicatorModal').classList.add('active');
    });

    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('active');
        });
    });

    // Close modal on outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });

    // Search functionality
    document.getElementById('searchInput').addEventListener('keyup', (e) => {
        const query = e.target.value.toUpperCase();
        console.log('Searching for:', query);
        // Implement search logic here
    });

    // Drawing tools
    document.querySelectorAll('.drawing-tool').forEach(tool => {
        tool.addEventListener('click', () => {
            console.log('Drawing tool selected:', tool.dataset.tool);
        });
    });

    // Auto-update prices
    setInterval(() => {
        const symbol = marketData[state.currentSymbol];
        if (symbol && symbol.prices.length > 0) {
            const lastPrice = symbol.prices[symbol.prices.length - 1];
            const change = (Math.random() - 0.5) * lastPrice.close * 0.005;
            lastPrice.close += change;
            updatePriceInfo();
        }
    }, 3000); // Update every 3 seconds
});

// ============ Responsive Behavior ============
window.addEventListener('resize', () => {
    if (state.priceChart) {
        setTimeout(() => state.priceChart.resize(), 100);
    }
});

// Prevent context menu on drawing tools
document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.drawing-tool')) {
        e.preventDefault();
    }
});