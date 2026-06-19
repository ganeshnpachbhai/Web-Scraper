
document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;
    if (path === '/') {
        initDashboard();
    } else if (path.includes('/audit/')) {
        initAudit();
    } else if (path.includes('/history/')) {
        initHistory();
    }
});

function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            obj.innerHTML = end; // Ensure exact final value
        }
    };
    window.requestAnimationFrame(step);
}

// Glow plugin for Chart.js
const glowPlugin = {
    id: 'glow',
    beforeDatasetsDraw: (chart) => {
        const ctx = chart.ctx;
        ctx.save();
        ctx.shadowColor = 'rgba(59, 130, 246, 0.6)';
        ctx.shadowBlur = 15;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 5;
    },
    afterDatasetsDraw: (chart) => {
        chart.ctx.restore();
    }
};

async function initDashboard() {
    try {
        const [recordsRes, analyticsRes] = await Promise.all([
            fetch('/api/records/?page=1&per_page=5'),
            fetch('/api/analytics/')
        ]);
        const records = await recordsRes.json();
        const analytics = await analyticsRes.json();

        // Animate Stats
        const avgSeo = Math.round(analytics.avg_seo_score || 0);
        const totalAudits = analytics.total_records || 0;
        const totalDomains = analytics.total_urls || 0;
        
        let trendChange = 0;
        if(analytics.seo_trend && analytics.seo_trend.length > 1) {
            const last = analytics.seo_trend[analytics.seo_trend.length-1].score;
            const prev = analytics.seo_trend[analytics.seo_trend.length-2].score;
            trendChange = last - prev;
        }
        
        animateValue(document.getElementById('stat-avg-seo'), 0, avgSeo, 1000);
        animateValue(document.getElementById('stat-total-audits'), 0, totalAudits, 1000);
        animateValue(document.getElementById('stat-total-domains'), 0, totalDomains, 1000);
        animateValue(document.getElementById('stat-trend-change'), 0, Math.abs(Math.round(trendChange)), 1000);
        
        // Update trend text
        const tcEl = document.getElementById('stat-trend-change');
        if(trendChange >= 0) { tcEl.textContent = '+' + tcEl.textContent; }
        else { tcEl.textContent = '-' + tcEl.textContent; }

        if(analytics.seo_trend && analytics.seo_trend.length > 1) {
            const diff = analytics.seo_trend[analytics.seo_trend.length-1].score - analytics.seo_trend[0].score;
            const trendLabel = document.getElementById('trend-seo');
            if(diff >= 0) { trendLabel.textContent = `+${diff.toFixed(1)}%`; trendLabel.parentElement.className = 'mt-2 text-success fs-8 fw-semibold trend-indicator'; trendLabel.previousElementSibling.className = 'bi bi-arrow-up-right'; }
            else { trendLabel.textContent = `${diff.toFixed(1)}%`; trendLabel.parentElement.className = 'mt-2 text-danger fs-8 fw-semibold trend-indicator'; trendLabel.previousElementSibling.className = 'bi bi-arrow-down-right'; }
        }

        // Recent Records
        const tbody = document.getElementById('recent-records-tbody');
        if (records.items && records.items.length > 0) {
            tbody.innerHTML = records.items.map(item => `
                <tr>
                    <td class="fw-semibold text-primary">${item.domain}</td>
                    <td><span class="d-inline-block text-truncate" style="max-width: 200px;">${item.url}</span></td>
                    <td><span class="badge ${item.seo_score >= 80 ? 'bg-success' : (item.seo_score >= 50 ? 'bg-warning' : 'bg-danger')}">${item.seo_score}</span></td>
                    <td class="text-muted fs-7">${new Date(item.scraped_at).toLocaleDateString()}</td>
                    <td><a href="/report/${item.id}/" class="btn btn-sm btn-outline-secondary">View</a></td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted">No records found.</td></tr>';
        }

        // Charts Setup
        Chart.register(glowPlugin);

        // SEO Trend Line Chart
        const ctxTrend = document.getElementById('seoTrendChart').getContext('2d');
        if(analytics.seo_trend) {
            // Gradient Line
            const gradientStroke = ctxTrend.createLinearGradient(0, 0, 500, 0);
            gradientStroke.addColorStop(0, '#3B82F6');
            gradientStroke.addColorStop(1, '#8B5CF6');

            // Gradient Fill
            const gradientFill = ctxTrend.createLinearGradient(0, 0, 0, 300);
            gradientFill.addColorStop(0, 'rgba(59, 130, 246, 0.4)');
            gradientFill.addColorStop(1, 'rgba(139, 92, 246, 0.0)');

            new Chart(ctxTrend, {
                type: 'line',
                data: {
                    labels: analytics.seo_trend.map(t => new Date(t.date).toLocaleDateString('en-US', {month: 'short', day: 'numeric'})),
                    datasets: [{
                        label: 'SEO Score',
                        data: analytics.seo_trend.map(t => t.score),
                        borderColor: gradientStroke,
                        backgroundColor: gradientFill,
                        borderWidth: 4,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 6,
                        pointHoverRadius: 10,
                        pointBackgroundColor: '#111827',
                        pointBorderColor: '#3B82F6',
                        pointBorderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    animation: {
                        duration: 2000,
                        easing: 'easeOutQuart'
                    },
                    interaction: {
                        mode: 'index',
                        intersect: false,
                    },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: 'rgba(17, 24, 39, 0.95)',
                            titleColor: '#F8FAFC',
                            bodyColor: '#F8FAFC',
                            borderColor: '#3B82F6',
                            borderWidth: 1,
                            padding: 12,
                            displayColors: false,
                            titleFont: { size: 13 },
                            bodyFont: { size: 14, weight: 'bold' },
                            callbacks: {
                                label: function(context) {
                                    let diffText = '';
                                    if(context.dataIndex > 0) {
                                        const prev = context.dataset.data[context.dataIndex - 1];
                                        const diff = context.raw - prev;
                                        if(diff > 0) diffText = ` (▲ +${diff.toFixed(1)})`;
                                        else if(diff < 0) diffText = ` (▼ ${diff.toFixed(1)})`;
                                        else diffText = ' (=)';
                                    }
                                    return `SEO Score: ${context.raw}${diffText}`;
                                }
                            }
                        }
                    },
                    scales: {
                        y: { min: 0, max: 100, grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false }, ticks: {color: '#94A3B8', padding: 10} },
                        x: { grid: { display: false, drawBorder: false }, ticks: {color: '#94A3B8', padding: 10} }
                    }
                }
            });
        }

        // Domain Distribution Doughnut Chart
        const ctxDomain = document.getElementById('domainChart').getContext('2d');
        if(analytics.domain_frequency) {
            const colors = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444'];
            
            // Create gradients for segments
            const segmentGradients = colors.map(color => {
                const grad = ctxDomain.createLinearGradient(0, 0, 0, 200);
                grad.addColorStop(0, color);
                grad.addColorStop(1, color + '80'); // add transparency
                return grad;
            });

            new Chart(ctxDomain, {
                type: 'doughnut',
                data: {
                    labels: analytics.domain_frequency.map(d => d.domain),
                    datasets: [{
                        data: analytics.domain_frequency.map(d => d.count),
                        backgroundColor: segmentGradients,
                        hoverBackgroundColor: colors,
                        borderWidth: 2,
                        borderColor: '#111827',
                        hoverOffset: 4,
                        cutout: '70%'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    animation: { animateScale: true, animateRotate: true, duration: 1500 },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: 'rgba(17, 24, 39, 0.95)',
                            borderColor: 'rgba(255,255,255,0.1)',
                            borderWidth: 1,
                            padding: 10,
                            bodyFont: { size: 14 }
                        }
                    }
                }
            });

            // Center Text
            const totalD = analytics.domain_frequency.reduce((acc, curr) => acc + curr.count, 0);
            animateValue(document.getElementById('doughnut-center-count'), 0, totalD, 1000);

            // Custom Legend HTML
            const legendContainer = document.getElementById('custom-domain-legend');
            legendContainer.innerHTML = analytics.domain_frequency.map((d, i) => {
                const percent = totalD > 0 ? Math.round((d.count / totalD) * 100) : 0;
                return `
                <div class="legend-pill">
                    <div class="legend-color" style="background: ${colors[i % colors.length]}"></div>
                    <div class="legend-domain" title="${d.domain}">${d.domain}</div>
                    <div class="legend-value">${d.count}</div>
                    <div class="legend-percent">${percent}%</div>
                </div>
                `;
            }).join('');
        }

    } catch (e) {
        console.error(e);
    }
}

// --- AUDIT ---
function initAudit() {
    const form = document.getElementById('audit-form');
    const input = document.getElementById('audit-url');
    const btnText = document.getElementById('audit-btn-text');
    const spinner = document.getElementById('audit-spinner');
    const btn = document.getElementById('audit-btn');
    const msg = document.getElementById('audit-message');

    if(!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const url = input.value.trim();
        if(!url) return;

        btn.disabled = true;
        btnText.classList.add('d-none');
        spinner.classList.remove('d-none');
        msg.classList.add('d-none');

        try {
            const res = await fetch('/api/scrape/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CSRFToken': window.csrftoken },
                body: JSON.stringify({ url })
            });
            const data = await res.json();
            
            if(!res.ok) throw new Error(data.error || 'Failed to analyze URL');

            msg.className = 'alert alert-success mt-4';
            msg.innerHTML = `<i class="bi bi-check-circle-fill me-2"></i> Audit complete! SEO Score: <strong>${data.seo_score}</strong>. Redirecting...`;
            msg.classList.remove('d-none');
            
            setTimeout(() => {
                window.location.href = `/report/${data.id}/`;
            }, 1500);

        } catch (err) {
            msg.className = 'alert alert-danger mt-4';
            msg.innerHTML = `<i class="bi bi-exclamation-triangle-fill me-2"></i> ${err.message}`;
            msg.classList.remove('d-none');
            btn.disabled = false;
            btnText.classList.remove('d-none');
            spinner.classList.add('d-none');
        }
    });
}

// --- HISTORY ---
function initHistory() {
    let currentPage = 1;
    let searchQuery = '';
    const tbody = document.getElementById('history-tbody');
    const searchInput = document.getElementById('history-search');
    
    async function fetchHistory() {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center py-5"><div class="spinner-border text-primary"></div></td></tr>';
        try {
            const res = await fetch(`/api/records/?page=${currentPage}&q=${encodeURIComponent(searchQuery)}`);
            const data = await res.json();
            
            document.getElementById('history-count').textContent = `Showing ${data.items.length} of ${data.total} results`;
            
            if(data.items.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center py-5 text-muted">No records found.</td></tr>';
                document.getElementById('history-pagination').innerHTML = '';
                return;
            }

            tbody.innerHTML = data.items.map(item => `
                <tr>
                    <td>
                        <div class="fw-semibold text-primary">${item.domain}</div>
                        <div class="text-muted fs-8 text-truncate" style="max-width:250px;">${item.url}</div>
                    </td>
                    <td><span class="badge ${item.seo_score >= 80 ? 'bg-success' : (item.seo_score >= 50 ? 'bg-warning' : 'bg-danger')}">${item.seo_score}</span></td>
                    <td>
                        <span class="badge bg-dark border text-muted fw-normal"><i class="bi bi-link-45deg"></i> ${item.links_count}</span>
                        <span class="badge bg-dark border text-muted fw-normal"><i class="bi bi-image"></i> ${item.images_count}</span>
                    </td>
                    <td class="text-muted fs-7">${new Date(item.scraped_at).toLocaleDateString()}</td>
                    <td class="text-end">
                        <a href="/report/${item.id}/" class="btn btn-sm btn-icon"><i class="bi bi-eye"></i></a>
                        <button class="btn btn-sm btn-icon text-danger" onclick="deleteRecord(${item.id})"><i class="bi bi-trash"></i></button>
                    </td>
                </tr>
            `).join('');

            let pagHtml = '';
            for(let i=1; i<=data.num_pages; i++){
                pagHtml += `<li class="page-item ${i===currentPage ? 'active' : ''}"><button class="page-link" onclick="window.goToPage(${i})">${i}</button></li>`;
            }
            document.getElementById('history-pagination').innerHTML = pagHtml;

        } catch(e) {}
    }

    window.goToPage = (p) => { currentPage = p; fetchHistory(); };
    window.deleteRecord = async (id) => {
        if(confirm('Delete record?')) {
            await fetch(`/api/records/${id}/delete/`, { method:'POST', headers:{'X-CSRFToken':window.csrftoken} });
            fetchHistory();
        }
    };

    let timeout = null;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            searchQuery = e.target.value;
            currentPage = 1;
            fetchHistory();
        }, 500);
    });

    document.getElementById('delete-all-btn').addEventListener('click', async () => {
        if(confirm('Delete ALL records?')) {
            await fetch('/api/records/delete_all/', { method:'POST', headers:{'X-CSRFToken':window.csrftoken} });
            fetchHistory();
        }
    });

    fetchHistory();
}
