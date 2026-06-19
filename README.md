# AetherScrape  - Website Intelligence & SEO Analytics Platform

## Project Overview

AetherScrape is a modern, enterprise-grade Django-based Website Intelligence Platform that seamlessly combines web scraping, deep SEO auditing, keyword analysis, website analytics, data visualization, and reporting into a single robust application.

Designed for performance and scale, the platform extracts comprehensive website information, analyzes content structures, generates actionable insights, tracks historical data, and provides highly interactive analytics dashboards to help users monitor their web presence effectively.

---

## Key Features

### Website Scraping
* **Page Title Extraction:** Accurately retrieves document titles.
* **Meta Description Extraction:** Captures SEO meta descriptions.
* **Headings (H1-H6):** Structures and maps all heading tags.
* **Paragraph Content Extraction:** Extracts readable text content.
* **Internal Links Detection:** Maps and counts same-domain routing.
* **External Links Detection:** Identifies outbound linking structures.
* **Image Analysis:** Scans for media elements and missing alt tags.

### SEO Analysis
* **SEO Score Generation:** Algorithmic scoring based on best practices.
* **Keyword Analysis:** Extracts and ranks dominant keywords.
* **Internal Link Analysis:** Evaluates site navigation density.
* **Content Statistics:** Measures text-to-HTML ratios and readability.
* **Website Insights:** Delivers actionable recommendations.

### Analytics Dashboard
* **SEO Trend Visualization:** Tracks score changes over time.
* **Domain Distribution Analysis:** Breaks down scraped target demographics.
* **Scraping Activity Tracking:** Monitors usage and system metrics.
* **Interactive Charts using Chart.js:** Beautiful, animated data representations.

### Data Management
* **Scraping History:** Persistent storage of all past audits.
* **Search and Filtering:** Quickly find past reports by domain or query.
* **Record Management:** View, analyze, or delete historical data.
* **Database Storage:** Efficient SQLite/Django ORM integration.

### Export System
* **CSV Export:** Download tabular data for spreadsheet analysis.
* **Downloadable Reports:** Offline access to audit results.

### User Experience
* **Premium Dark SaaS UI:** A professional, high-contrast dark theme.
* **Responsive Design:** Flawless experience across all devices.
* **Glassmorphism Interface:** Modern frosted glass UI components.
* **Interactive Dashboard:** Dynamic counters, glowing charts, and smooth transitions.

---

## Technology Stack

### Backend
* **Python**
* **Django**
* **Django ORM**

### Web Scraping
* **BeautifulSoup4**
* **Requests**
* **lxml**

### Data Processing
* **Pandas**
* **NumPy**

### Frontend
* **HTML5**
* **CSS3**
* **JavaScript**
* **Bootstrap 5**
* **Chart.js**

### Database
* **SQLite**

---

## Project Architecture

The architecture of SmartScrape Pro is divided into highly modular and decoupled layers to ensure maintainability and performance:

* **Scraping Engine:** A robust Python backend utilizing `requests` and `BeautifulSoup4` to fetch and parse DOM elements concurrently, with built-in timeout and error handling.
* **SEO Analyzer:** A custom logic layer that processes the raw scraped data (headings, links, meta tags) to calculate an aggregate SEO score and identify content bottlenecks.
* **Analytics Engine:** Powered by `Pandas` and `NumPy`, this engine aggregates historical database records to compute trends, averages, and domain distributions.
* **Export Module:** A service that serializes Django QuerySets into downloadable CSV formats for external reporting.
* **Dashboard Layer:** A client-side presentation layer built with vanilla JavaScript, Bootstrap 5, and Chart.js, communicating asynchronously with the backend via RESTful endpoints.
* **Database Layer:** Django ORM managing an SQLite database for persistent storage of scrape configurations, raw results, and historical logs.

---

## Project Structure

```text
Web-Scraper/
│
├── web_scraper/          # Main Django Project Config
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
│
├── scraper/              # Core Scraping & Analytics Application
│   ├── scraper.py        # BeautifulSoup4 & Requests Logic
│   ├── analytics.py      # Pandas Data Processing Engine
│   ├── models.py         # SQLite Database Schema
│   ├── views.py          # API Endpoints & Template Rendering
│   └── urls.py           # Application Routing
│
├── templates/            # Modular Django Templates
│   ├── base.html         # Master Layout
│   ├── dashboard.html    # Executive Overview
│   ├── audit.html        # New URL Scan Interface
│   ├── history.html      # Data Table & Management
│   ├── analytics.html    # Visual Data Insights
│   ├── export.html       # CSV Export Interface
│   ├── report_detail.html# Individual Audit Deep Dive
│   └── components/
│       ├── sidebar.html
│       └── navbar.html
│
├── static/               # Frontend Assets
│   ├── css/
│   │   └── style.css     # Glassmorphism & Custom Styling
│   └── js/
│       └── script.js     # Vanilla JS API Interactions & Chart.js Config
│
├── db.sqlite3            # Relational Database
├── manage.py             # Django Management Utility
├── requirements.txt      # Python Dependencies
└── README.md             # Project Documentation
```

---

## Installation

### Clone Repository
```bash
git clone <repository-url>
```

### Create Virtual Environment
```bash
python -m venv venv
```

### Activate Environment
**Windows:**
```bash
venv\Scripts\activate
```
**Linux/Mac:**
```bash
source venv/bin/activate
```

### Install Dependencies
```bash
pip install -r requirements.txt
```

### Apply Migrations
```bash
python manage.py migrate
```

### Run Development Server
```bash
python manage.py runserver
```

---

## Application Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### New Audit
![Audit](screenshots/audit.png)

### Analytics
![Analytics](screenshots/analytics.png)

### History
![History](screenshots/history.png)

### Report Details
![Report](screenshots/report.png)

### Export
![Export](screenshots/export.png)

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **POST** | `/api/scrape/` | Initiates a new web scrape/audit for a given URL |
| **GET** | `/api/records/` | Retrieves paginated historical scrape records |
| **GET** | `/api/records/{id}/` | Fetches detailed data for a specific scrape record |
| **POST** | `/api/records/{id}/delete/` | Deletes a specific historical record |
| **POST** | `/api/records/delete_all/` | Clears all historical data from the database |
| **GET** | `/api/analytics/` | Returns aggregated metrics, trends, and domain stats |
| **GET** | `/api/export_csv/` | Generates and downloads a CSV of the data records |

---

## Future Enhancements

* Multi-Page Website Crawling
* User Authentication
* PDF Report Generation
* Django REST Framework APIs
* PostgreSQL Support
* Docker Deployment
* Competitor Analysis
* Scheduled Scraping

---

## Learning Outcomes

Throughout the development of this 8-week project, several critical competencies were acquired and refined:

* **Django Development:** Building robust MVC architectures, ORM queries, and handling secure form/API data.
* **Web Scraping:** Mastering the DOM structure, navigating dynamic content, and extracting semantic data using BeautifulSoup.
* **API Integration:** Designing RESTful endpoints for seamless client-server communication.
* **Data Analytics:** Using Pandas to clean, aggregate, and process relational data efficiently.
* **Chart.js Visualization:** Creating interactive, animated, and custom-styled frontend data visualizations.
* **Database Management:** Structuring relational models, indexing, and optimizing queries.
* **Frontend Development:** Writing clean, modular vanilla JavaScript for dynamic SPA-like behavior.
* **Responsive UI Design:** Implementing modern CSS techniques (glassmorphism, flexbox/grid) alongside Bootstrap 5 for a premium SaaS feel.

---

## Developed By

**Name:** Ganesh N. Pachbhai  
**ID:**  CITS2523  
**Role:** Full Stack Developer | Python Developer  
**Project:** AetherScrape  
**Year:** 2026  
**Internship:** CodeTech IT Solutions  

---