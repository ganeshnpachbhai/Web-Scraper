
from django.contrib import admin
from .models import ScrapeResult


@admin.register(ScrapeResult)
class ScrapeResultAdmin(admin.ModelAdmin):
	list_display = ('url', 'domain', 'title', 'scraped_at', 'links_count', 'images_count')
	search_fields = ('url', 'title', 'domain')
	list_filter = ('domain',)

# Register your models here.
