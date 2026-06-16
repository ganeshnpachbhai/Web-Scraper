import requests
from urllib.parse import urlparse

def check_robots_txt(url, timeout=5):
    parsed = urlparse(url)
    base_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    try:
        resp = requests.get(base_url, timeout=timeout)
        return {
            'exists': resp.status_code == 200,
            'accessible': resp.status_code == 200,
            'content': resp.text[:500] if resp.status_code == 200 else ''
        }
    except Exception:
        return {'exists': False, 'accessible': False, 'content': ''}
