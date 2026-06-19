from django.urls import path
from . import views

app_name = 'scraper'

urlpatterns = [
    path('', views.dashboard, name='dashboard'),
    path('audit/', views.audit, name='audit'),
    path('history/', views.history, name='history'),
    path('analytics/', views.analytics_page, name='analytics_page'),
    path('export/', views.export_page, name='export_page'),
    path('report/<int:pk>/', views.report_detail_page, name='report_detail'),
    
    # Existing API endpoints
    path('api/scrape/', views.scrape_url, name='api-scrape'),
    path('api/records/', views.list_records, name='api-records'),
    path('api/records/<int:pk>/', views.record_detail, name='api-record-detail'),
    path('api/records/<int:pk>/delete/', views.delete_record, name='api-delete'),
    path('api/records/delete_all/', views.delete_all, name='api-delete-all'),
    path('api/analytics/', views.analytics, name='api-analytics'),
    path('api/export_csv/', views.export_csv, name='api-export-csv'),
]
