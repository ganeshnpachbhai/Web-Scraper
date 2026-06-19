import requests
from bs4 import BeautifulSoup
from urllib.parse import urlparse, urljoin
import json


class SimpleScraper:
    def __init__(self, timeout=10):
        self.timeout = timeout

    def validate_url(self, url):
        parsed = urlparse(url)
        return parsed.scheme in ('http', 'https') and parsed.netloc

    def fetch(self, url):
        if not self.validate_url(url):
            raise ValueError('Invalid URL')
        
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
            'Accept-Language': 'en-US,en;q=0.9',
            'Referer': 'https://www.google.com/'
        }
        
        try:
            resp = requests.get(url, timeout=self.timeout, headers=headers)
            resp.raise_for_status()
            return resp.text
        except requests.exceptions.HTTPError as e:
            # If the server explicitly blocks us with 403, try returning the text anyway 
            # if we have it, or raise a friendlier error.
            if e.response.status_code == 403:
                raise ValueError(f"Access Denied (403): The website '{urlparse(url).netloc}' is blocking automated access.")
            raise ValueError(f"HTTP Error: {e.response.status_code} on {urlparse(url).netloc}")
        except requests.exceptions.RequestException as e:
            raise ValueError(f"Connection Error: Could not reach the website. Details: {str(e)}")

    def scrape(self, url):
        html = self.fetch(url)
        soup = BeautifulSoup(html, 'lxml')

        title = soup.title.string.strip() if soup.title and soup.title.string else ''

        meta = soup.find('meta', attrs={'name': 'description'})
        meta_description = meta.get('content', '').strip() if meta else ''

        headings = {'h1': [], 'h2': [], 'h3': []}
        for level in headings.keys():
            for tag in soup.find_all(level):
                if tag.string:
                    headings[level].append(tag.get_text(strip=True))

        links = []
        for a in soup.find_all('a', href=True):
            href = a['href'].strip()
            full = urljoin(url, href)
            links.append(full)

        images = []
        for img in soup.find_all('img'):
            src = img.get('src') or ''
            if src:
                images.append(urljoin(url, src))

        paragraphs = [p.get_text(strip=True) for p in soup.find_all('p') if p.get_text(strip=True)]

        data = {
            'url': url,
            'title': title,
            'meta_description': meta_description,
            'headings': headings,
            'links': links,
            'images': images,
            'paragraphs': paragraphs,
            'links_count': len(links),
            'images_count': len(images),
            'headings_count': sum(len(v) for v in headings.values()),
            'paragraph_count': len(paragraphs),
        }

        # Enhanced SEO & Analytics
        from .seo_analyzer import calculate_seo_score
        from .keyword_analyzer import analyze_keywords
        from .robots_checker import check_robots_txt

        data['seo_score'] = calculate_seo_score(data)
        data['keywords'] = analyze_keywords(paragraphs)
        robots_info = check_robots_txt(url)
        data['robots_txt_exists'] = robots_info['exists']

        parsed_domain = urlparse(url).netloc.lower()
        internal_links = 0
        external_links = 0
        for link in links:
            link_domain = urlparse(link).netloc.lower()
            if not link_domain or link_domain == parsed_domain:
                internal_links += 1
            else:
                external_links += 1

        data['internal_links_count'] = internal_links
        data['external_links_count'] = external_links

        return data


def domain_from_url(url):
    parsed = urlparse(url)
    return parsed.netloc.lower()
