from django.db import models
from django.utils import timezone


class ScrapeResult(models.Model):
	url = models.URLField(max_length=2048)
	domain = models.CharField(max_length=255, blank=True)
	title = models.TextField(blank=True)
	meta_description = models.TextField(blank=True)
	headings = models.TextField(blank=True)  # JSON string of headings
	links = models.TextField(blank=True)  # JSON string list
	images = models.TextField(blank=True)  # JSON string list
	paragraphs = models.TextField(blank=True) # JSON string list
	keywords = models.TextField(blank=True) # JSON string list
	
	paragraph_count = models.IntegerField(default=0)
	links_count = models.IntegerField(default=0)
	images_count = models.IntegerField(default=0)
	headings_count = models.IntegerField(default=0)
	
	seo_score = models.IntegerField(default=0)
	internal_links_count = models.IntegerField(default=0)
	external_links_count = models.IntegerField(default=0)
	robots_txt_exists = models.BooleanField(default=False)
	
	scraped_at = models.DateTimeField(default=timezone.now)

	class Meta:
		ordering = ['-scraped_at']

	def __str__(self):
		return f"{self.url} @ {self.scraped_at.isoformat()}"

