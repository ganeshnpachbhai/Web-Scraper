# Web Scraper Dashboard

Simple Django single-page dashboard that scrapes webpages using BeautifulSoup and stores results in SQLite.

Quick start:

1. Create a virtualenv and activate it.
2. Install requirements: `pip install -r requirements.txt`.
3. Run migrations: `python manage.py migrate`.
4. Create superuser: `python manage.py createsuperuser`.
5. Run server: `python manage.py runserver`.

The SPA is served at `/` and exposes API endpoints under `/api/`.
