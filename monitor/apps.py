# from django.apps import AppConfig


# class MonitorConfig(AppConfig):
#     default_auto_field = 'django.db.models.BigAutoField'
#     name = 'monitor'



# monitor/apps.py
from django.apps import AppConfig

class MonitorConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'monitor'

    def ready(self):
        # This import is moved inside the ready method to ensure that
        # the Django app registry is fully loaded before importing models.
        # This prevents the AppRegistryNotReady exception.
        from . import tasks
        # You can add other startup logic here


# # monitor/admin.py

