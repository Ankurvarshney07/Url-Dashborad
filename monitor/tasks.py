# # monitor/tasks.py
# import requests
# from celery import shared_task
# from django.utils import timezone
# from .models import URL, StatusCheck
# import logging

# logger = logging.getLogger(__name__)

# @shared_task(bind=True, default_retry_delay=60, max_retries=3)
# def check_url_status(self, url_id):
#     """
#     A Celery task that pings a URL and stores its status code,
#     response time, and a boolean indicating if it's up.
#     """
#     try:
#         url_obj = URL.objects.get(id=url_id)
#         start_time = timezone.now()
        
#         # Use a reasonable timeout to prevent tasks from hanging
#         response = requests.get(url_obj.url, timeout=10)
        
#         end_time = timezone.now()
#         response_time_ms = (end_time - start_time).total_seconds() * 1000
        
#         # Determine if the status code indicates "up" (e.g., 2xx and 3xx)
#         is_up = 200 <= response.status_code < 400
#         status_code = response.status_code
#         error_message = None

#     except requests.RequestException as e:
#         # Handle network-related errors (DNS failure, refused connection, timeout, etc.)
#         status_code = None
#         is_up = False
#         response_time_ms = None
#         error_message = str(e)
#         logger.error(f"Request failed for {url_obj.url}: {e}")
#     except URL.DoesNotExist:
#         # Handle the case where the URL object was deleted between scheduling and execution
#         logger.warning(f"URL with id {url_id} not found. Task aborted.")
#         return f"URL with id {url_id} not found."
#     except Exception as e:
#         # Catch any other unexpected errors
#         status_code = None
#         is_up = False
#         response_time_ms = None
#         error_message = f"An unexpected error occurred: {e}"
#         logger.error(f"An unexpected error occurred for URL ID {url_id}: {e}")

#     # Create and save the status check result
#     StatusCheck.objects.create(
#         url=url_obj,
#         status_code=status_code,
#         is_up=is_up,
#         response_time_ms=response_time_ms,
#         error_message=error_message
#     )
    
#     return f"Status check for {url_obj.alias} completed with status {status_code}"

# @shared_task
# def check_all_urls():
#     """
#     Celery Beat task to schedule checks for all URLs.
#     """
#     urls_to_check = URL.objects.all()
#     for url in urls_to_check:
#         check_url_status.delay(url.id)
#     logger.info(f"Scheduled status checks for {len(urls_to_check)} URLs.")
#     return f"Scheduled status checks for {len(urls_to_check)} URLs."








# # monitor/tasks.py
# import requests
# from celery import shared_task
# from django.utils import timezone
# from .models import URL, StatusCheck
# import logging
# from xml.etree import ElementTree

# logger = logging.getLogger(__name__)

# @shared_task
# def crawl_sitemap_for_urls(sitemap_url):
#     """
#     Crawls a sitemap URL, extracts other URLs (or sub-sitemaps), and
#     schedules new tasks accordingly. This function is now recursive.
#     """
#     try:
#         print(f"=============================== >>>>>>>>> {sitemap_url}")
#         response = requests.get(sitemap_url, timeout=15)
#         response.raise_for_status()
#         root = ElementTree.fromstring(response.content)
#         urls_added = 0

#         # Check if this is a sitemap index file
#         if root.tag == '{http://www.sitemaps.org/schemas/sitemap/0.9}sitemapindex':
#             sub_sitemaps = []
#             for sitemap_element in root.findall('{http://www.sitemaps.org/schemas/sitemap/0.9}sitemap'):
#                 loc_element = sitemap_element.find('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')
#                 if loc_element is not None:
#                     sub_sitemaps.append(loc_element.text)
            
#             # Schedule a new task for each sub-sitemap
#             for sub_sitemap in sub_sitemaps:
#                 crawl_sitemap_for_urls.delay(sub_sitemap)
            
#             logger.info(f"Sitemap index at {sitemap_url} processed. Scheduled {len(sub_sitemaps)} sub-sitemaps.")
#             return f"Sitemap index at {sitemap_url} processed. Scheduled {len(sub_sitemaps)} sub-sitemaps."

#         # If it's a standard sitemap (urlset), add the URLs to the database
#         elif root.tag == '{http://www.sitemaps.org/schemas/sitemap/0.9}urlset':
#             for url_element in root.findall('{http://www.sitemaps.org/schemas/sitemap/0.9}url'):
#                 loc_element = url_element.find('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')
#                 if loc_element is not None:
#                     url = loc_element.text
#                     alias = url.split('//')[-1].replace('/', '-')
                    
#                     if not URL.objects.filter(url=url).exists():
#                         URL.objects.create(url=url, alias=alias)
#                         urls_added += 1
            
#             logger.info(f"Sitemap at {sitemap_url} crawled and added {urls_added} new URLs.")
#             return f"Sitemap at {sitemap_url} crawled and added {urls_added} new URLs."
        
#         else:
#             logger.warning(f"Sitemap format not recognized for URL: {sitemap_url}")
#             return f"Sitemap format not recognized for URL: {sitemap_url}"

#     except requests.RequestException as e:
#         logger.error(f"Failed to crawl sitemap at {sitemap_url}: {e}")
#         return f"Failed to crawl sitemap at {sitemap_url}: {e}"
#     except Exception as e:
#         logger.error(f"An unexpected error occurred while parsing sitemap {sitemap_url}: {e}")
#         return f"An unexpected error occurred while parsing sitemap {sitemap_url}: {e}"


# @shared_task(bind=True, default_retry_delay=60, max_retries=3)
# def check_url_status(self, url_id):
#     """
#     A Celery task that pings a URL and stores its status code,
#     response time, and a boolean indicating if it's up.
    
#     Optimized to only create a new StatusCheck row if the status code changes.
#     """
#     try:
#         url_obj = URL.objects.get(id=url_id)
#         start_time = timezone.now()
        
#         response = requests.get(url_obj.url, timeout=10)
        
#         end_time = timezone.now()
#         response_time_ms = (end_time - start_time).total_seconds() * 1000
        
#         is_up = 200 <= response.status_code < 400
#         status_code = response.status_code
#         error_message = None

#     except requests.RequestException as e:
#         status_code = None
#         is_up = False
#         response_time_ms = None
#         error_message = str(e)
#         logger.error(f"Request failed for {url_obj.url}: {e}")
#     except URL.DoesNotExist:
#         logger.warning(f"URL with id {url_id} not found. Task aborted.")
#         return f"URL with id {url_id} not found."
#     except Exception as e:
#         status_code = None
#         is_up = False
#         response_time_ms = None
#         error_message = f"An unexpected error occurred: {e}"
#         logger.error(f"An unexpected error occurred for URL ID {url_id}: {e}")

#     latest_status_check = StatusCheck.objects.filter(url=url_obj).order_by('-checked_at').first()

#     if latest_status_check and latest_status_check.status_code == status_code:
#         latest_status_check.checked_at = timezone.now()
#         latest_status_check.response_time_ms = response_time_ms
#         latest_status_check.save(update_fields=['checked_at', 'response_time_ms'])
#         logger.info(f"Status for {url_obj.alias} is unchanged ({status_code}). Updated last check time.")
#     else:
#         StatusCheck.objects.create(
#             url=url_obj,
#             status_code=status_code,
#             is_up=is_up,
#             response_time_ms=response_time_ms,
#             error_message=error_message
#         )
#         logger.info(f"Status for {url_obj.alias} changed to {status_code}. Created new entry.")
    
#     url_obj.last_status_code = status_code
#     url_obj.save(update_fields=['last_status_code'])

#     return f"Status check for {url_obj.alias} completed with status {status_code}"

# @shared_task
# def check_all_urls():
#     """
#     Celery Beat task to schedule checks for all URLs.
#     """
#     urls_to_check = URL.objects.all()
#     for url in urls_to_check:
#         check_url_status.delay(url.id)
#     logger.info(f"Scheduled status checks for {len(urls_to_check)} URLs.")
#     return f"Scheduled status checks for {len(urls_to_check)} URLs."





# # monitor/tasks.py
# import requests
# from celery import shared_task
# from django.utils import timezone
# from .models import URL, StatusCheck
# import logging
# from xml.etree import ElementTree

# logger = logging.getLogger(__name__)

# @shared_task
# def crawl_sitemap_for_urls(sitemap_url, domain=None):
#     """
#     Crawls a sitemap URL, extracts other URLs (or sub-sitemaps), and
#     schedules new tasks accordingly. This function is now recursive and
#     limits the number of URLs added.
#     """
#     try:
#         response = requests.get(sitemap_url, timeout=15)
#         response.raise_for_status()
#         root = ElementTree.fromstring(response.content)
#         urls_added = 0
#         limit = 1000  # New limit per sitemap file

#         # Check if this is a sitemap index file
#         if root.tag == '{http://www.sitemaps.org/schemas/sitemap/0.9}sitemapindex':
#             sub_sitemaps = []
#             for sitemap_element in root.findall('{http://www.sitemaps.org/schemas/sitemap/0.9}sitemap'):
#                 loc_element = sitemap_element.find('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')
#                 if loc_element is not None:
#                     sub_sitemaps.append(loc_element.text)
            
#             # Schedule a new task for each sub-sitemap, passing the domain
#             for sub_sitemap in sub_sitemaps:
#                 crawl_sitemap_for_urls.delay(sub_sitemap, domain)
            
#             logger.info(f"Sitemap index at {sitemap_url} processed. Scheduled {len(sub_sitemaps)} sub-sitemaps.")
#             return f"Sitemap index at {sitemap_url} processed. Scheduled {len(sub_sitemaps)} sub-sitemaps."

#         # If it's a standard sitemap (urlset), add the URLs to the database
#         elif root.tag == '{http://www.sitemaps.org/schemas/sitemap/0.9}urlset':
#             for url_element in root.findall('{http://www.sitemaps.org/schemas/sitemap/0.9}url'):
#                 if urls_added >= limit:
#                     logger.info(f"Reached URL limit ({limit}) for sitemap {sitemap_url}.")
#                     break
                    
#                 loc_element = url_element.find('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')
#                 if loc_element is not None:
#                     url = loc_element.text
#                     # The alias is derived from the URL path
#                     alias = url.split('//')[-1].replace('/', '-')
                    
#                     if not URL.objects.filter(url=url).exists():
#                         URL.objects.create(url=url, alias=alias, domain=domain)
#                         urls_added += 1
            
#             logger.info(f"Sitemap at {sitemap_url} crawled and added {urls_added} new URLs.")
#             return f"Sitemap at {sitemap_url} crawled and added {urls_added} new URLs."
        
#         else:
#             logger.warning(f"Sitemap format not recognized for URL: {sitemap_url}")
#             return f"Sitemap format not recognized for URL: {sitemap_url}"

#     except requests.RequestException as e:
#         logger.error(f"Failed to crawl sitemap at {sitemap_url}: {e}")
#         return f"Failed to crawl sitemap at {sitemap_url}: {e}"
#     except Exception as e:
#         logger.error(f"An unexpected error occurred while parsing sitemap {sitemap_url}: {e}")
#         return f"An unexpected error occurred while parsing sitemap {sitemap_url}: {e}"


# @shared_task(bind=True, default_retry_delay=60, max_retries=3)
# def check_url_status(self, url_id):
#     """
#     A Celery task that pings a URL and stores its status code,
#     response time, and a boolean indicating if it's up.
    
#     Optimized to only create a new StatusCheck row if the status code changes.
#     """
#     try:
#         url_obj = URL.objects.get(id=url_id)
#         start_time = timezone.now()
        
#         response = requests.get(url_obj.url, timeout=10)
        
#         end_time = timezone.now()
#         response_time_ms = (end_time - start_time).total_seconds() * 1000
        
#         is_up = 200 <= response.status_code < 400
#         status_code = response.status_code
#         error_message = None

#     except requests.RequestException as e:
#         status_code = None
#         is_up = False
#         response_time_ms = None
#         error_message = str(e)
#         logger.error(f"Request failed for {url_obj.url}: {e}")
#     except URL.DoesNotExist:
#         logger.warning(f"URL with id {url_id} not found. Task aborted.")
#         return f"URL with id {url_id} not found."
#     except Exception as e:
#         status_code = None
#         is_up = False
#         response_time_ms = None
#         error_message = f"An unexpected error occurred: {e}"
#         logger.error(f"An unexpected error occurred for URL ID {url_id}: {e}")

#     latest_status_check = StatusCheck.objects.filter(url=url_obj).order_by('-checked_at').first()

#     if latest_status_check and latest_status_check.status_code == status_code:
#         latest_status_check.checked_at = timezone.now()
#         latest_status_check.response_time_ms = response_time_ms
#         latest_status_check.save(update_fields=['checked_at', 'response_time_ms'])
#         logger.info(f"Status for {url_obj.alias} is unchanged ({status_code}). Updated last check time.")
#     else:
#         StatusCheck.objects.create(
#             url=url_obj,
#             status_code=status_code,
#             is_up=is_up,
#             response_time_ms=response_time_ms,
#             error_message=error_message
#         )
#         logger.info(f"Status for {url_obj.alias} changed to {status_code}. Created new entry.")
    
#     url_obj.last_status_code = status_code
#     url_obj.save(update_fields=['last_status_code'])

#     return f"Status check for {url_obj.alias} completed with status {status_code}"

# @shared_task
# def check_all_urls():
#     """
#     Celery Beat task to schedule checks for all URLs.
#     """
#     urls_to_check = URL.objects.all()
#     for url in urls_to_check:
#         check_url_status.delay(url.id)
#     logger.info(f"Scheduled status checks for {len(urls_to_check)} URLs.")
#     return f"Scheduled status checks for {len(urls_to_check)} URLs."







# monitor/tasks.py
import requests
from celery import shared_task
from django.utils import timezone
from .models import URL, StatusCheck
import logging
from xml.etree import ElementTree
import random # For dummy data


logger = logging.getLogger(__name__)

@shared_task
def crawl_sitemap_for_urls(sitemap_url, domain=None):
    """
    Crawls a sitemap URL, extracts other URLs (or sub-sitemaps), and
    schedules new tasks accordingly. This function is now recursive and
    limits the number of URLs added.
    """
    try:
        response = requests.get(sitemap_url, timeout=15)
        response.raise_for_status()
        root = ElementTree.fromstring(response.content)
        urls_added = 0
        limit = 5  # New limit per sitemap file

        # Check if this is a sitemap index file
        if root.tag == '{http://www.sitemaps.org/schemas/sitemap/0.9}sitemapindex':
            sub_sitemaps = []
            for sitemap_element in root.findall('{http://www.sitemaps.org/schemas/sitemap/0.9}sitemap'):
                loc_element = sitemap_element.find('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')
                if loc_element is not None:
                    sub_sitemaps.append(loc_element.text)
            
            # Schedule a new task for each sub-sitemap, passing the domain
            for sub_sitemap in sub_sitemaps:
                crawl_sitemap_for_urls.delay(sub_sitemap, domain=domain)
            
            logger.info(f"Sitemap index at {sitemap_url} processed. Scheduled {len(sub_sitemaps)} sub-sitemaps.")
            return f"Sitemap index at {sitemap_url} processed. Scheduled {len(sub_sitemaps)} sub-sitemaps."

        # If it's a standard sitemap (urlset), add the URLs to the database
        elif root.tag == '{http://www.sitemaps.org/schemas/sitemap/0.9}urlset':
            for url_element in root.findall('{http://www.sitemaps.org/schemas/sitemap/0.9}url'):
                if urls_added >= limit:
                    logger.info(f"Reached URL limit ({limit}) for sitemap {sitemap_url}.")
                    break
                    
                loc_element = url_element.find('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')
                if loc_element is not None:
                    url = loc_element.text
                    # The alias is derived from the URL path
                    alias = url.split('//')[-1].replace('/', '-')
                    
                    if not URL.objects.filter(url=url).exists():
                        URL.objects.create(url=url, alias=alias, domain=domain)
                        urls_added += 1
            
            logger.info(f"Sitemap at {sitemap_url} crawled and added {urls_added} new URLs.")
            return f"Sitemap at {sitemap_url} crawled and added {urls_added} new URLs."
        
        else:
            logger.warning(f"Sitemap format not recognized for URL: {sitemap_url}")
            return f"Sitemap format not recognized for URL: {sitemap_url}"

    except requests.RequestException as e:
        logger.error(f"Failed to crawl sitemap at {sitemap_url}: {e}")
        return f"Failed to crawl sitemap at {sitemap_url}: {e}"
    except Exception as e:
        logger.error(f"An unexpected error occurred while parsing sitemap {sitemap_url}: {e}")
        return f"An unexpected error occurred while parsing sitemap {sitemap_url}: {e}"


@shared_task(bind=True, default_retry_delay=60, max_retries=3)
def check_url_status(self, url_id):
    """
    A Celery task that pings a URL and stores its status code,
    response time, and a boolean indicating if it's up.
    
    Optimized to only create a new StatusCheck row if the status code changes.
    """
    try:
        url_obj = URL.objects.get(id=url_id)
        start_time = timezone.now()
        
        response = requests.get(url_obj.url, timeout=10)
        
        end_time = timezone.now()
        response_time_ms = (end_time - start_time).total_seconds() * 1000
        
        is_up = 200 <= response.status_code < 400
        status_code = response.status_code
        error_message = None

        # --- Page Performance Metrics Integration (Placeholder) ---
        page_score = None
        performance_metrics = None
        if is_up: # Only fetch performance metrics if the URL is up
            # In a real application, you would call an external API here, e.g.:
            # from your_app.utils import get_pagespeed_metrics
            # page_score, performance_metrics = get_pagespeed_metrics(url_obj.url)
            
            # --- Dummy Data for Demonstration ---
            page_score = random.randint(30, 100) # Random score between 30 and 100
            performance_metrics = {
                "LCP": f"{random.uniform(1.5, 4.0):.2f}s", # Largest Contentful Paint
                "CLS": f"{random.uniform(0.0, 0.25):.2f}", # Cumulative Layout Shift
                "FCP": f"{random.uniform(1.0, 3.0):.2f}s", # First Contentful Paint
                "SI": f"{random.uniform(2.0, 5.0):.2f}s"  # Speed Index
            }
            # --- End Dummy Data ---

    except requests.RequestException as e:
        status_code = None
        is_up = False
        response_time_ms = None
        error_message = str(e)
        page_score = None
        performance_metrics = None
        logger.error(f"Request failed for {url_obj.url}: {e}" if url_obj else f"Request failed for URL ID {url_id}: {e}")
    except URL.DoesNotExist:
        logger.warning(f"URL with id {url_id} not found. Task aborted.")
        return f"URL with id {url_id} not found."
    except Exception as e:
        status_code = None
        is_up = False
        response_time_ms = None
        error_message = f"An unexpected error occurred: {e}"
        page_score = None
        performance_metrics = None
        logger.error(f"An unexpected error occurred for URL ID {url_id}: {e}")

    # Ensure url_obj is not None before proceeding with database operations
    if url_obj is None:
        return f"Failed to retrieve URL object for ID {url_id}."

    latest_status_check = StatusCheck.objects.filter(url=url_obj).order_by('-checked_at').first()

    if latest_status_check and latest_status_check.status_code == status_code:
        latest_status_check.checked_at = timezone.now()
        latest_status_check.response_time_ms = response_time_ms
        latest_status_check.performance_metrics = performance_metrics

        latest_status_check.save(update_fields=['checked_at', 'response_time_ms', 'performance_metrics'])
        logger.info(f"Status for {url_obj.alias} is unchanged ({status_code}). Updated last check time.")
    else:
        StatusCheck.objects.create(
            url=url_obj,
            status_code=status_code,
            is_up=is_up,
            response_time_ms=response_time_ms,
            error_message=error_message,
            performance_metrics=performance_metrics
        )
        logger.info(f"Status for {url_obj.alias} changed to {status_code}. Created new entry.")
    
    url_obj.last_status_code = status_code
    url_obj.page_score = page_score
    url_obj.save(update_fields=['last_status_code' ,'page_score'])

    return f"Status check for {url_obj.alias} completed with status {status_code}"

@shared_task
def check_all_urls():
    """
    Celery Beat task to schedule checks for all URLs.
    """
    urls_to_check = URL.objects.all()
    for url in urls_to_check:
        check_url_status.delay(url.id)
    logger.info(f"Scheduled status checks for {len(urls_to_check)} URLs.")
    return f"Scheduled status checks for {len(urls_to_check)} URLs."
