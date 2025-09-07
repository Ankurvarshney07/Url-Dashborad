# # monitor/urls.py
# from django.urls import path
# from . import views

# urlpatterns = [
#     path('', views.dashboard, name='dashboard'),
#     path('api/statuses/', views.api_latest_statuses, name='api_latest_statuses'),
# ]



# # monitor/urls.py
# from django.urls import path
# from . import views

# urlpatterns = [
#     path('', views.dashboard, name='dashboard'),
#     path('api/statuses/', views.api_latest_statuses, name='api_latest_statuses'),
#     path('api/config/', views.api_monitor_config, name='api_monitor_config'),
#     path('api/sitemap-crawl/', views.api_sitemap_crawl, name='api_sitemap_crawl'),
# ]



# monitor/urls.py
from django.urls import path
from . import views

urlpatterns = [
    path('', views.dashboard, name='dashboard'),
    path('api/statuses/', views.api_latest_statuses, name='api_latest_statuses'),
    path('api/config/', views.api_monitor_config, name='api_monitor_config'),
    path('api/sitemap-crawl/', views.api_sitemap_crawl, name='api_sitemap_crawl'),
    path('api/domains/', views.api_domains, name='api_domains'),
]