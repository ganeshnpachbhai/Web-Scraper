import json
from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse, HttpResponse, HttpResponseBadRequest
from django.views.decorators.http import require_POST, require_GET
from django.views.decorators.csrf import csrf_exempt
from django.core.paginator import Paginator
from django.utils.dateparse import parse_datetime
from django.db.models import Count, Q
import pandas as pd

from .models import ScrapeResult
from .scraper import SimpleScraper, domain_from_url
from .analytics import get_analytics


def index(request):
    return render(request, 'index.html')

def dashboard(request):
    return render(request, 'dashboard.html')

def audit(request):
    return render(request, 'audit.html')

def history(request):
    return render(request, 'history.html')

def analytics_page(request):
    return render(request, 'analytics.html')

def export_page(request):
    return render(request, 'export.html')

def report_detail_page(request, pk):
    return render(request, 'report_detail.html', {'record_id': pk})


@require_POST
def scrape_url(request):
    try:
        data = json.loads(request.body.decode('utf-8'))
        url = data.get('url')
    except Exception:
        return HttpResponseBadRequest('Invalid payload')

    if not url:
        return HttpResponseBadRequest('Missing url')

    scraper = SimpleScraper(timeout=10)
    try:
        result = scraper.scrape(url)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=400)

    # save to DB
    sr = ScrapeResult.objects.create(
        url=result['url'],
        domain=domain_from_url(result['url']),
        title=result['title'],
        meta_description=result['meta_description'],
        headings=json.dumps(result['headings']),
        links=json.dumps(result['links']),
        images=json.dumps(result['images']),
        paragraphs=json.dumps(result['paragraphs']),
        keywords=json.dumps(result.get('keywords', [])),
        paragraph_count=result['paragraph_count'],
        links_count=result['links_count'],
        images_count=result['images_count'],
        headings_count=result['headings_count'],
        seo_score=result.get('seo_score', 0),
        internal_links_count=result.get('internal_links_count', 0),
        external_links_count=result.get('external_links_count', 0),
        robots_txt_exists=result.get('robots_txt_exists', False),
    )

    return JsonResponse({'id': sr.id, 'url': sr.url, 'seo_score': sr.seo_score})


@require_GET
def list_records(request):
    q = request.GET.get('q', '')
    domain_filter = request.GET.get('domain', '')
    ordering = request.GET.get('ordering', '-scraped_at')
    page = int(request.GET.get('page', 1))
    per_page = int(request.GET.get('per_page', 10))

    qs = ScrapeResult.objects.all()
    if q:
        qs = qs.filter(Q(url__icontains=q) | Q(title__icontains=q))
    if domain_filter:
        qs = qs.filter(domain__icontains=domain_filter)

    if request.GET.get('start') and request.GET.get('end'):
        try:
            start = parse_datetime(request.GET.get('start'))
            end = parse_datetime(request.GET.get('end'))
            if start and end:
                qs = qs.filter(scraped_at__range=(start, end))
        except Exception:
            pass

    qs = qs.order_by(ordering)

    paginator = Paginator(qs, per_page)
    page_obj = paginator.get_page(page)

    items = []
    for obj in page_obj:
        items.append({
            'id': obj.id,
            'url': obj.url,
            'title': obj.title,
            'domain': obj.domain,
            'links_count': obj.links_count,
            'images_count': obj.images_count,
            'headings_count': obj.headings_count,
            'paragraph_count': obj.paragraph_count,
            'seo_score': obj.seo_score,
            'scraped_at': obj.scraped_at.isoformat(),
        })

    return JsonResponse({
        'items': items,
        'page': page_obj.number,
        'num_pages': paginator.num_pages,
        'total': paginator.count,
    })


@require_GET
def record_detail(request, pk):
    obj = get_object_or_404(ScrapeResult, pk=pk)
    data = {
        'id': obj.id,
        'url': obj.url,
        'domain': obj.domain,
        'title': obj.title,
        'meta_description': obj.meta_description,
        'headings': json.loads(obj.headings or '{}'),
        'links': json.loads(obj.links or '[]'),
        'images': json.loads(obj.images or '[]'),
        'paragraphs': json.loads(obj.paragraphs or '[]'),
        'keywords': json.loads(obj.keywords or '[]'),
        'paragraph_count': obj.paragraph_count,
        'links_count': obj.links_count,
        'images_count': obj.images_count,
        'headings_count': obj.headings_count,
        'seo_score': obj.seo_score,
        'internal_links_count': obj.internal_links_count,
        'external_links_count': obj.external_links_count,
        'robots_txt_exists': obj.robots_txt_exists,
        'scraped_at': obj.scraped_at.isoformat(),
    }
    return JsonResponse(data)


@require_POST
def delete_record(request, pk):
    obj = get_object_or_404(ScrapeResult, pk=pk)
    obj.delete()
    return JsonResponse({'deleted': True})


@require_POST
def delete_all(request):
    ScrapeResult.objects.all().delete()
    return JsonResponse({'deleted_all': True})


@require_GET
def analytics(request):
    data = get_analytics()
    return JsonResponse(data)


@require_GET
def export_csv(request):
    ids = request.GET.get('ids')
    qs = ScrapeResult.objects.all()
    if ids:
        id_list = [int(x) for x in ids.split(',') if x.isdigit()]
        qs = qs.filter(id__in=id_list)

    if not qs.exists():
        return HttpResponse('No data', status=404)

    # Convert to DataFrame
    df = pd.DataFrame(list(qs.values()))
    
    # We should clean up some fields or remove them if they are too large
    columns_to_keep = [
        'id', 'url', 'domain', 'title', 'seo_score', 
        'links_count', 'images_count', 'headings_count', 'paragraph_count',
        'internal_links_count', 'external_links_count', 'robots_txt_exists', 
        'scraped_at'
    ]
    
    # Only keep available columns
    df = df[[c for c in columns_to_keep if c in df.columns]]

    csv = df.to_csv(index=False)
    resp = HttpResponse(csv, content_type='text/csv')
    resp['Content-Disposition'] = 'attachment; filename="seo_analysis_export.csv"'
    return resp

