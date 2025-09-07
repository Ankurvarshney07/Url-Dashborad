# monitor/admin.py
from django.contrib import admin
from .models import URL, StatusCheck

@admin.register(URL)
class URLAdmin(admin.ModelAdmin):
    list_display = ('alias', 'url', 'created_at')
    search_fields = ('alias', 'url')

@admin.register(StatusCheck)
class StatusCheckAdmin(admin.ModelAdmin):
    list_display = ('url', 'status_code', 'is_up', 'response_time_ms', 'checked_at')
    list_filter = ('is_up', 'status_code')
    search_fields = ('url__alias', 'url__url')
    readonly_fields = ('url', 'status_code', 'is_up', 'response_time_ms', 'checked_at', 'error_message')
    list_per_page = 50  # Limit the number of items per page for better performance

