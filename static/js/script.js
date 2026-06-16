const qs = sel => document.querySelector(sel);
const qsa = sel => document.querySelectorAll(sel);

const urlInput = qs('#url-input');
const scrapeBtn = qs('#scrape-btn');
const loader = qs('.loader');
const btnText = qs('.btn-text');
const dashboardCards = qs('#dashboard-cards');
const recordsTbody = qs('#records-tbody');
const totalBadge = qs('#total-badge');
const latestResultSec = qs('#latest-result');
const searchInput = qs('#search-input');
const domainFilter = qs('#domain-filter');
const themeToggle = qs('#theme-toggle');

let domainsChart, activityChart, linksPieChart, seoTrendChart;

// Dark Mode Logic
const currentTheme = localStorage.getItem('theme') || 'light';
if (currentTheme === 'dark') {
    document.body.classList.add('dark-mode');
    document.body.classList.remove('light-mode');
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i> Light Mode';
}

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('theme', 'dark');
        themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i> Light Mode';
    } else {
        localStorage.setItem('theme', 'light');
        themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i> Dark Mode';
    }
    // Redraw charts to update colors if needed
    loadAnalytics();
});

function showToast(msg, type='success') {
    const container = qs('#toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = type === 'success' ? `<i class="fa-solid fa-circle-check"></i> ${msg}` : `<i class="fa-solid fa-circle-exclamation"></i> ${msg}`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

function getCookie(name) {
    const v = document.cookie.match('(^|;)\\s*' + name + '=\\s*([^;]+)');
    return v ? v.pop() : '';
}

// Scrape functionality
scrapeBtn.addEventListener('click', async () => {
    const url = urlInput.value.trim();
    if(!url) return showToast('Please enter a URL', 'error');
    
    loader.classList.remove('hidden');
    btnText.textContent = 'Scraping...';
    scrapeBtn.disabled = true;

    try {
        const res = await fetch('/api/scrape/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken') },
            body: JSON.stringify({url})
        });
        const data = await res.json();
        
        if (res.ok) {
            showToast('Website Scraped & Analyzed Successfully!');
            urlInput.value = '';
            await loadRecords();
            await loadAnalytics();
            await showLatestResult(data.id);
        } else {
            showToast(data.error || 'Scrape failed', 'error');
        }
    } catch(e) {
        showToast('Network error', 'error');
    }
    
    loader.classList.add('hidden');
    btnText.textContent = 'Scrape & Analyze';
    scrapeBtn.disabled = false;
});

// Load Analytics
async function loadAnalytics() {
    const res = await fetch('/api/analytics/');
    const d = await res.json();
    
    totalBadge.innerHTML = `<i class="fa-solid fa-layer-group"></i> ${d.total_records} Records`;

    dashboardCards.innerHTML = `
        <div class="stat-card glass">
            <div class="stat-value">${d.total_records}</div>
            <div class="stat-label"><i class="fa-solid fa-database"></i> Total Records</div>
        </div>
        <div class="stat-card glass">
            <div class="stat-value">${d.avg_seo_score.toFixed(1)}</div>
            <div class="stat-label"><i class="fa-solid fa-ranking-star"></i> Avg SEO Score</div>
        </div>
        <div class="stat-card glass">
            <div class="stat-value">${d.avg_links.toFixed(1)}</div>
            <div class="stat-label"><i class="fa-solid fa-link"></i> Avg Links</div>
        </div>
        <div class="stat-card glass">
            <div class="stat-value">${d.avg_images.toFixed(1)}</div>
            <div class="stat-label"><i class="fa-solid fa-image"></i> Avg Images</div>
        </div>
        <div class="stat-card glass">
            <div class="stat-value" style="font-size:1.5rem; word-break:break-all;">${d.top_domain || '-'}</div>
            <div class="stat-label"><i class="fa-solid fa-globe"></i> Top Domain</div>
        </div>
        <div class="stat-card glass">
            <div class="stat-value">${d.total_urls}</div>
            <div class="stat-label"><i class="fa-solid fa-sitemap"></i> Unique URLs</div>
        </div>
    `;

    renderCharts(d);
}

// Render Chart.js
function renderCharts(data) {
    if(domainsChart) domainsChart.destroy();
    if(activityChart) activityChart.destroy();
    if(seoTrendChart) seoTrendChart.destroy();

    const isDark = document.body.classList.contains('dark-mode');
    const textColor = isDark ? '#cbd5e1' : '#64748b';
    const gridColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)';

    Chart.defaults.color = textColor;
    Chart.defaults.scale.grid.color = gridColor;

    const ctxDomain = qs('#domains-chart').getContext('2d');
    domainsChart = new Chart(ctxDomain, {
        type: 'bar',
        data: {
            labels: data.domain_frequency.map(x => x.domain),
            datasets: [{
                label: 'Scrapes',
                data: data.domain_frequency.map(x => x.count),
                backgroundColor: 'rgba(37, 99, 235, 0.5)',
                borderColor: '#2563eb',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: { responsive: true }
    });

    const ctxActivity = qs('#activity-chart').getContext('2d');
    activityChart = new Chart(ctxActivity, {
        type: 'line',
        data: {
            labels: data.daily_activity.map(x => x.date),
            datasets: [{
                label: 'Scrapes per Day',
                data: data.daily_activity.map(x => x.count),
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.3,
                fill: true
            }]
        },
        options: { responsive: true }
    });

    const ctxSeo = qs('#seo-trend-chart').getContext('2d');
    seoTrendChart = new Chart(ctxSeo, {
        type: 'line',
        data: {
            labels: data.seo_trend.map(x => x.date),
            datasets: [{
                label: 'Average SEO Score',
                data: data.seo_trend.map(x => x.score),
                borderColor: '#8b5cf6',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                tension: 0.3,
                fill: true
            }]
        },
        options: { 
            responsive: true,
            scales: { y: { min: 0, max: 100 } }
        }
    });
}

// Load Records Table
async function loadRecords() {
    const q = searchInput.value.trim();
    const domain = domainFilter.value.trim();
    const res = await fetch(`/api/records/?q=${encodeURIComponent(q)}&domain=${encodeURIComponent(domain)}`);
    const data = await res.json();
    
    recordsTbody.innerHTML = '';
    data.items.forEach(it => {
        const tr = document.createElement('tr');
        const scoreColor = it.seo_score > 70 ? '#10b981' : it.seo_score > 40 ? '#f59e0b' : '#ef4444';
        
        tr.innerHTML = `
            <td><i class="fa-solid fa-globe" style="color:var(--text-muted); margin-right:4px;"></i> ${it.domain}</td>
            <td><a href="${it.url}" target="_blank" title="${it.url}">${(it.title || it.url).slice(0,35)}...</a></td>
            <td>${it.links_count}</td>
            <td>${it.images_count}</td>
            <td><span class="badge" style="background:${scoreColor};color:white"><i class="fa-solid fa-star"></i> ${it.seo_score}</span></td>
            <td>${new Date(it.scraped_at).toLocaleDateString()}</td>
            <td>
                <button class="btn btn-secondary" style="padding:0.4rem 0.6rem" onclick="showLatestResult(${it.id})"><i class="fa-solid fa-eye"></i></button>
                <button class="btn btn-danger" style="padding:0.4rem 0.6rem" onclick="deleteRecord(${it.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        recordsTbody.appendChild(tr);
    });
}

// Generate Structure Tree HTML
function generateStructureTree(headings) {
    let html = '<div class="tree-node"><div class="tree-node-item"><i class="fa-solid fa-house tree-icon"></i> <b>Document Root</b></div>';
    
    ['h1', 'h2', 'h3'].forEach(level => {
        if (headings[level] && headings[level].length) {
            html += `<div class="tree-node"><div class="tree-node-item"><i class="fa-solid fa-heading tree-icon"></i> <b>${level.toUpperCase()} Tags (${headings[level].length})</b></div>`;
            headings[level].forEach(text => {
                html += `<div class="tree-node"><div class="tree-node-item"><i class="fa-regular fa-file-lines tree-icon"></i> ${text}</div></div>`;
            });
            html += `</div>`;
        }
    });
    
    html += '</div>';
    return html;
}

// Show Latest Result / Detail
async function showLatestResult(id) {
    const res = await fetch(`/api/records/${id}/`);
    const d = await res.json();
    
    latestResultSec.classList.remove('hidden');
    latestResultSec.dataset.currentId = id;
    
    const scoreColor = d.seo_score > 70 ? '#10b981' : d.seo_score > 40 ? '#f59e0b' : '#ef4444';
    qs('#seo-score-val').textContent = d.seo_score;
    qs('#seo-score-val').style.color = scoreColor;
    qs('#seo-progress').style.background = `conic-gradient(${scoreColor} ${d.seo_score * 3.6}deg, var(--glass-border) 0deg)`;
    
    qs('#latest-title').textContent = d.title || 'No Title Found';
    qs('#latest-domain span').textContent = d.domain;
    qs('#latest-meta').textContent = d.meta_description || 'No meta description found.';
    qs('#latest-time').textContent = new Date(d.scraped_at).toLocaleString();
    
    qs('#latest-links-count').textContent = d.links_count;
    qs('#latest-images-count').textContent = d.images_count;
    qs('#latest-headings-count').textContent = d.headings_count;
    qs('#latest-paragraphs-count').textContent = d.paragraph_count;
    
    qs('#latest-internal').textContent = d.internal_links_count;
    qs('#latest-external').textContent = d.external_links_count;
    
    qs('#robots-status').innerHTML = d.robots_txt_exists 
        ? '<span style="color:#10b981"><i class="fa-solid fa-check-circle"></i> Accessible</span>' 
        : '<span style="color:#ef4444"><i class="fa-solid fa-times-circle"></i> Not Found</span>';
        
    const kwContainer = qs('#latest-keywords');
    kwContainer.innerHTML = '';
    d.keywords.forEach(kw => {
        const t = document.createElement('span');
        t.className = 'tag';
        t.textContent = `${kw.word} (${kw.count})`;
        kwContainer.appendChild(t);
    });
    
    // Render Link Pie Chart
    if(linksPieChart) linksPieChart.destroy();
    const ctxPie = qs('#links-pie-chart').getContext('2d');
    linksPieChart = new Chart(ctxPie, {
        type: 'doughnut',
        data: {
            labels: ['Internal', 'External'],
            datasets: [{
                data: [d.internal_links_count, d.external_links_count],
                backgroundColor: ['#3b82f6', '#f59e0b'],
                borderWidth: 0
            }]
        },
        options: { 
            responsive: false, 
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        }
    });
    
    // Populate Tabs
    const renderList = (arr) => arr.length ? `<ul>${arr.map(x=>`<li>${x}</li>`).join('')}</ul>` : '<p>No data</p>';
    
    let headingsHtml = '';
    ['h1','h2','h3'].forEach(h => {
        if(d.headings[h] && d.headings[h].length) {
            headingsHtml += `<h4>${h.toUpperCase()}</h4><ul>${d.headings[h].map(x=>`<li>${x}</li>`).join('')}</ul>`;
        }
    });
    
    qs('#tab-structure').innerHTML = generateStructureTree(d.headings);
    qs('#tab-headings').innerHTML = headingsHtml || '<p>No headings found.</p>';
    qs('#tab-links').innerHTML = renderList(d.links);
    qs('#tab-images').innerHTML = renderList(d.images);
    qs('#tab-paragraphs').innerHTML = renderList(d.paragraphs);
    
    latestResultSec.scrollIntoView({behavior: 'smooth'});
}

// Tabs Logic
qsa('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const target = btn.dataset.target;
        qsa('.tab-btn').forEach(b => b.classList.remove('active'));
        qsa('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        qs(`#${target}`).classList.add('active');
    });
});

// Sidebar Navigation
qsa('.nav-links a').forEach(link => {
    link.addEventListener('click', (e) => {
        qsa('.nav-links li').forEach(li => li.classList.remove('active'));
        link.parentElement.classList.add('active');
    });
});

// Delete logic
let deleteTargetId = null;
const confirmModal = qs('#confirm-modal');
async function deleteRecord(id) {
    deleteTargetId = id;
    confirmModal.classList.remove('hidden');
}

qs('#cancel-delete').addEventListener('click', () => confirmModal.classList.add('hidden'));
qs('#confirm-delete').addEventListener('click', async () => {
    if(!deleteTargetId) return;
    const res = await fetch(`/api/records/${deleteTargetId}/delete/`, {
        method: 'POST',
        headers: { 'X-CSRFToken': getCookie('csrftoken') }
    });
    if(res.ok) {
        showToast('Record deleted');
        loadRecords();
        loadAnalytics();
        if(latestResultSec.dataset.currentId == deleteTargetId) {
            latestResultSec.classList.add('hidden');
        }
    }
    confirmModal.classList.add('hidden');
    deleteTargetId = null;
});

qs('#delete-all-btn').addEventListener('click', async () => {
    if(!confirm('Are you sure you want to delete EVERYTHING?')) return;
    const res = await fetch('/api/records/delete_all/', {
        method: 'POST',
        headers: { 'X-CSRFToken': getCookie('csrftoken') }
    });
    if(res.ok) {
        showToast('All records deleted');
        loadRecords();
        loadAnalytics();
        latestResultSec.classList.add('hidden');
    }
});

qs('#export-all-btn').addEventListener('click', () => {
    window.location = '/api/export_csv/';
});

searchInput.addEventListener('input', () => { clearTimeout(window.searchTimeout); window.searchTimeout = setTimeout(loadRecords, 300); });
domainFilter.addEventListener('input', () => { clearTimeout(window.filterTimeout); window.filterTimeout = setTimeout(loadRecords, 300); });

// Init
loadRecords();
loadAnalytics();
