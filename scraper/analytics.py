import pandas as pd
from .models import ScrapeResult

def get_analytics():
    qs = ScrapeResult.objects.all().values(
        'url', 'domain', 'links_count', 'images_count', 
        'headings_count', 'paragraph_count', 'scraped_at', 'seo_score'
    )
    df = pd.DataFrame(list(qs))
    if df.empty:
        return {
            'total_records': 0,
            'avg_links': 0,
            'avg_images': 0,
            'avg_headings': 0,
            'avg_paragraphs': 0,
            'avg_seo_score': 0,
            'top_domain': None,
            'total_urls': 0,
            'domain_frequency': [],
            'daily_activity': [],
            'seo_trend': []
        }

    # Format domain frequency
    domain_counts = df['domain'].value_counts().head(5).to_dict()
    domain_freq = [{'domain': k, 'count': v} for k, v in domain_counts.items()]

    # Format daily activity
    df['date'] = pd.to_datetime(df['scraped_at']).dt.date
    daily_counts = df['date'].value_counts().sort_index().tail(7).to_dict()
    daily_act = [{'date': str(k), 'count': v} for k, v in daily_counts.items()]

    # SEO Trend
    seo_trend_df = df.groupby('date')['seo_score'].mean().round(1).tail(7).to_dict()
    seo_trend = [{'date': str(k), 'score': v} for k, v in seo_trend_df.items()]

    return {
        'total_records': int(len(df)),
        'avg_links': float(df['links_count'].mean()),
        'avg_images': float(df['images_count'].mean()),
        'avg_headings': float(df['headings_count'].mean()),
        'avg_paragraphs': float(df['paragraph_count'].mean()),
        'avg_seo_score': float(df['seo_score'].mean()),
        'top_domain': df['domain'].mode().iat[0] if not df['domain'].mode().empty else None,
        'total_urls': int(df['url'].nunique()),
        'domain_frequency': domain_freq,
        'daily_activity': daily_act,
        'seo_trend': seo_trend
    }
