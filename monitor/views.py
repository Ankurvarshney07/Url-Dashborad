# # monitor/views.py
# from django.shortcuts import render
# from django.http import JsonResponse
# from .models import URL, StatusCheck

# def dashboard(request):
#     """
#     Renders the main dashboard page.
#     """
#     urls = URL.objects.all().order_by('alias')
#     context = {'urls': urls}
#     return render(request, 'monitor/index.html', context)

# def api_latest_statuses(request):
#     """
#     API endpoint that returns a JSON list of the latest status
#     for each monitored URL.
#     """
#     urls = URL.objects.all().prefetch_related('status_checks').order_by('alias')
#     data = []
#     for url_obj in urls:
#         latest_status = url_obj.status_checks.first()
#         status_data = {
#             'id': url_obj.id,
#             'alias': url_obj.alias,
#             'url': url_obj.url,
#             'status_code': latest_status.status_code if latest_status else None,
#             'is_up': latest_status.is_up if latest_status else False,
#             'checked_at': latest_status.checked_at.isoformat() if latest_status else None,
#             'response_time_ms': latest_status.response_time_ms if latest_status else None,
#             'error_message': latest_status.error_message if latest_status else None,
#         }
#         data.append(status_data)
#     return JsonResponse(data, safe=False)










# # monitor/views.py
# from django.shortcuts import render
# from django.http import JsonResponse, HttpResponse
# from django.views.decorators.csrf import csrf_exempt
# import json
# from .models import URL, StatusCheck, MonitorConfig
# from django_celery_beat.models import PeriodicTask, IntervalSchedule
# from django.core.paginator import Paginator, EmptyPage, PageNotAnInteger


# def dashboard(request):
#     """
#     Renders the main dashboard page.
#     """
#     try:
#         config = MonitorConfig.objects.get_or_create(pk=1)[0]
#     except MonitorConfig.DoesNotExist:
#         config = MonitorConfig.objects.create()

#     # Pass the initial page number
#     context = {'poll_interval': config.check_interval_seconds}
#     return render(request, 'monitor/index.html', context)


# def api_latest_statuses(request):
#     """
#     API endpoint that returns a paginated JSON list of the latest status
#     for each monitored URL.
#     """
#     urls = URL.objects.all().order_by('alias')
    
#     # Set up Django Paginator
#     paginator = Paginator(urls, 50)  # Show 50 URLs per page
#     page = request.GET.get('page')
    
#     try:
#         urls_on_page = paginator.page(page)
#     except PageNotAnInteger:
#         urls_on_page = paginator.page(1)
#     except EmptyPage:
#         urls_on_page = paginator.page(paginator.num_pages)

#     data = []
#     for url_obj in urls_on_page:
#         latest_status = url_obj.status_checks.first()
#         status_data = {
#             'id': url_obj.id,
#             'alias': url_obj.alias,
#             'url': url_obj.url,
#             'status_code': latest_status.status_code if latest_status else None,
#             'is_up': latest_status.is_up if latest_status else False,
#             'checked_at': latest_status.checked_at.isoformat() if latest_status else None,
#             'response_time_ms': latest_status.response_time_ms if latest_status else None,
#             'error_message': latest_status.error_message if latest_status else None,
#         }
#         data.append(status_data)

#     # Add pagination info to the JSON response
#     response_data = {
#         'results': data,
#         'has_next': urls_on_page.has_next(),
#         'has_previous': urls_on_page.has_previous(),
#         'page_number': urls_on_page.number,
#         'num_pages': paginator.num_pages,
#     }
#     return JsonResponse(response_data, safe=False)


# @csrf_exempt
# def api_monitor_config(request):
#     """
#     API endpoint to get and update monitoring configuration.
#     """
#     if request.method == 'GET':
#         config, created = MonitorConfig.objects.get_or_create(pk=1)
#         return JsonResponse({'check_interval_seconds': config.check_interval_seconds})
    
#     elif request.method == 'POST':
#         try:
#             data = json.loads(request.body)
#             interval = data.get('interval')
#             if not isinstance(interval, int) or interval < 5:
#                 return JsonResponse({'error': 'Invalid interval value'}, status=400)
            
#             config, created = MonitorConfig.objects.get_or_create(pk=1)
#             config.check_interval_seconds = interval
#             config.save()

#             # Update the Celery Beat periodic task with the new interval
#             schedule, created = IntervalSchedule.objects.get_or_create(
#                 every=interval,
#                 period=IntervalSchedule.SECONDS
#             )
            
#             # Find the existing periodic task and update it
#             try:
#                 task = PeriodicTask.objects.get(name='Check All URLs')
#                 task.interval = schedule
#                 task.save()
#             except PeriodicTask.DoesNotExist:
#                 # If the task doesn't exist, create it
#                 PeriodicTask.objects.create(
#                     name='Check All URLs',
#                     task='monitor.tasks.check_all_urls',
#                     interval=schedule
#                 )
            
#             return JsonResponse({'success': True, 'new_interval': interval})
#         except json.JSONDecodeError:
#             return JsonResponse({'error': 'Invalid JSON'}, status=400)
#         except Exception as e:
#             return JsonResponse({'error': str(e)}, status=500)

# @csrf_exempt
# def api_sitemap_crawl(request):
#     """
#     API endpoint to trigger a sitemap crawl.
#     """
#     if request.method == 'POST':
#         try:
#             data = json.loads(request.body)
#             sitemap_url = data.get('sitemap_url')
#             if not sitemap_url:
#                 return JsonResponse({'error': 'sitemap_url is required'}, status=400)

#             from .tasks import crawl_sitemap_for_urls
#             crawl_sitemap_for_urls.delay(sitemap_url)
            
#             return JsonResponse({'success': True, 'message': 'Sitemap crawl task scheduled.'})
#         except json.JSONDecodeError:
#             return JsonResponse({'error': 'Invalid JSON'}, status=400)
#         except Exception as e:
#             return JsonResponse({'error': str(e)}, status=500)

#     return JsonResponse({'error': 'Only POST requests are allowed'}, status=405)




# monitor/views.py
from django.shortcuts import render
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
import json
from .models import URL, StatusCheck, MonitorConfig
from django_celery_beat.models import PeriodicTask, IntervalSchedule
from django.core.paginator import Paginator, EmptyPage, PageNotAnInteger


def dashboard(request):
    """
    Renders the main dashboard page.
    """
    try:
        config = MonitorConfig.objects.get_or_create(pk=1)[0]
    except MonitorConfig.DoesNotExist:
        config = MonitorConfig.objects.create()

    context = {'poll_interval': config.check_interval_seconds}
    return render(request, 'monitor/index.html', context)


def api_latest_statuses(request):
    """
    API endpoint that returns a paginated JSON list of the latest status
    for each monitored URL.
    """
    domain_filter = request.GET.get('domain')
    if domain_filter and domain_filter != 'all':
        urls = URL.objects.filter(domain=domain_filter).order_by('alias')
    else:
        urls = URL.objects.all().order_by('alias')
    
    # Set up Django Paginator
    paginator = Paginator(urls, 50)  # Show 50 URLs per page
    page = request.GET.get('page')
    
    try:
        urls_on_page = paginator.page(page)
    except PageNotAnInteger:
        urls_on_page = paginator.page(1)
    except EmptyPage:
        urls_on_page = paginator.page(paginator.num_pages)

    data = []
    for url_obj in urls_on_page:
        latest_status = url_obj.status_checks.first()
        status_data = {
            'id': url_obj.id,
            'alias': url_obj.alias,
            'url': url_obj.url,
            'status_code': latest_status.status_code if latest_status else None,
            'is_up': latest_status.is_up if latest_status else False,
            'checked_at': latest_status.checked_at.isoformat() if latest_status else None,
            'response_time_ms': latest_status.response_time_ms if latest_status else None,
            'error_message': latest_status.error_message if latest_status else None,
            'page_score': url_obj.page_score if url_obj.page_score is not None else 'N/A', # Add page score
            'performance_metrics': latest_status.performance_metrics if latest_status else None, # Add detailed metrics
        }
        data.append(status_data)

    # Add pagination info to the JSON response
    response_data = {
        'results': data,
        'has_next': urls_on_page.has_next(),
        'has_previous': urls_on_page.has_previous(),
        'page_number': urls_on_page.number,
        'num_pages': paginator.num_pages,
    }
    return JsonResponse(response_data, safe=False)


@csrf_exempt
def api_monitor_config(request):
    """
    API endpoint to get and update monitoring configuration.
    """
    if request.method == 'GET':
        config, created = MonitorConfig.objects.get_or_create(pk=1)
        return JsonResponse({'check_interval_seconds': config.check_interval_seconds})
    
    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
            interval = data.get('interval')
            if not isinstance(interval, int) or interval < 5:
                return JsonResponse({'error': 'Invalid interval value'}, status=400)
            
            config, created = MonitorConfig.objects.get_or_create(pk=1)
            config.check_interval_seconds = interval
            config.save()

            # Update the Celery Beat periodic task with the new interval
            schedule, created = IntervalSchedule.objects.get_or_create(
                every=interval,
                period=IntervalSchedule.SECONDS
            )
            
            # Find the existing periodic task and update it
            try:
                task = PeriodicTask.objects.get(name='Check All URLs')
                task.interval = schedule
                task.save()
            except PeriodicTask.DoesNotExist:
                # If the task doesn't exist, create it
                PeriodicTask.objects.create(
                    name='Check All URLs',
                    task='monitor.tasks.check_all_urls',
                    interval=schedule
                )
            
            return JsonResponse({'success': True, 'new_interval': interval})
        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON'}, status=400)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def api_sitemap_crawl(request):
    """
    API endpoint to trigger a sitemap crawl.
    """
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            sitemap_url = data.get('sitemap_url')
            domain = data.get('domain')
            if not sitemap_url:
                return JsonResponse({'error': 'sitemap_url is required'}, status=400)

            from .tasks import crawl_sitemap_for_urls
            crawl_sitemap_for_urls.delay(sitemap_url, domain)
            
            return JsonResponse({'success': True, 'message': 'Sitemap crawl task scheduled.'})
        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON'}, status=400)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

    return JsonResponse({'error': 'Only POST requests are allowed'}, status=405)


def api_domains(request):
    """
    API endpoint that returns a list of all unique domains being monitored.
    """
    domains = URL.objects.values_list('domain', flat=True).distinct().order_by('domain')
    return JsonResponse(list(domains), safe=False)
