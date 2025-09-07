# # monitor/models.py
# from django.db import models

# class URL(models.Model):
#     """
#     Model to store a URL to be monitored.
#     """
#     url = models.URLField(unique=True, verbose_name="URL to Monitor")
#     alias = models.CharField(max_length=255, unique=True, verbose_name="Alias/Name")
#     created_at = models.DateTimeField(auto_now_add=True)
#     updated_at = models.DateTimeField(auto_now=True)

#     def __str__(self):
#         return self.alias or self.url

#     class Meta:
#         verbose_name = "URL to Monitor"
#         verbose_name_plural = "URLs to Monitor"


# class StatusCheck(models.Model):
#     """
#     Model to store the results of a status check for a specific URL.
#     """
#     url = models.ForeignKey(URL, on_delete=models.CASCADE, related_name='status_checks')
#     status_code = models.PositiveSmallIntegerField(
#         null=True, blank=True,
#         verbose_name="HTTP Status Code"
#     )
#     is_up = models.BooleanField(default=False)
#     checked_at = models.DateTimeField(auto_now_add=True)
#     response_time_ms = models.FloatField(null=True, blank=True)
#     error_message = models.TextField(null=True, blank=True)

#     def __str__(self):
#         return f"{self.url.alias} - {self.status_code} at {self.checked_at}"

#     class Meta:
#         ordering = ['-checked_at']
#         verbose_name = "Status Check Result"
#         verbose_name_plural = "Status Check Results"




# # monitor/models.py
# from django.db import models
# from django.core.validators import MinValueValidator

# class URL(models.Model):
#     """
#     Model to store a URL to be monitored.
    
#     Includes a last_status_code for database optimization.
#     """
#     url = models.URLField(unique=True, verbose_name="URL to Monitor")
#     alias = models.CharField(max_length=255, unique=True, verbose_name="Alias/Name")
#     created_at = models.DateTimeField(auto_now_add=True)
#     updated_at = models.DateTimeField(auto_now=True)
#     last_status_code = models.PositiveSmallIntegerField(
#         null=True, blank=True,
#         verbose_name="Last Known HTTP Status Code"
#     )

#     def __str__(self):
#         return self.alias or self.url

#     class Meta:
#         verbose_name = "URL to Monitor"
#         verbose_name_plural = "URLs to Monitor"


# class StatusCheck(models.Model):
#     """
#     Model to store the results of a status check for a specific URL.
#     """
#     url = models.ForeignKey(URL, on_delete=models.CASCADE, related_name='status_checks')
#     status_code = models.PositiveSmallIntegerField(
#         null=True, blank=True,
#         verbose_name="HTTP Status Code"
#     )
#     is_up = models.BooleanField(default=False)
#     checked_at = models.DateTimeField(auto_now_add=True)
#     response_time_ms = models.FloatField(null=True, blank=True)
#     error_message = models.TextField(null=True, blank=True)

#     def __str__(self):
#         return f"{self.url.alias} - {self.status_code} at {self.checked_at}"

#     class Meta:
#         ordering = ['-checked_at']
#         verbose_name = "Status Check Result"
#         verbose_name_plural = "Status Check Results"


# class MonitorConfig(models.Model):
#     """
#     Model to store global monitoring configuration.
#     """
#     check_interval_seconds = models.PositiveIntegerField(
#         default=30,
#         validators=[MinValueValidator(5)],
#         verbose_name="Check Interval (seconds)"
#     )

#     def __str__(self):
#         return f"Monitoring Config: {self.check_interval_seconds}s interval"

#     class Meta:
#         verbose_name = "Monitor Configuration"
#         verbose_name_plural = "Monitor Configuration"




# monitor/models.py
from django.db import models
from django.core.validators import MinValueValidator

class URL(models.Model):
    """
    Model to store a URL to be monitored.
    
    Includes a last_status_code for database optimization.
    """
    url = models.URLField(unique=True, verbose_name="URL to Monitor")
    alias = models.CharField(max_length=255, unique=True, verbose_name="Alias/Name")
    domain = models.CharField(max_length=255, verbose_name="Domain/Entity Name", blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_status_code = models.PositiveSmallIntegerField(
        null=True, blank=True,
        verbose_name="Last Known HTTP Status Code"
    )
    page_score = models.FloatField(
        null=True, blank=True,
        verbose_name="Page Performance Score (0-100)"
    )   

    def __str__(self):
        return self.alias or self.url

    class Meta:
        verbose_name = "URL to Monitor"
        verbose_name_plural = "URLs to Monitor"


class StatusCheck(models.Model):
    """
    Model to store the results of a status check for a specific URL.
    """
    url = models.ForeignKey(URL, on_delete=models.CASCADE, related_name='status_checks')
    status_code = models.PositiveSmallIntegerField(
        null=True, blank=True,
        verbose_name="HTTP Status Code"
    )
    is_up = models.BooleanField(default=False)
    checked_at = models.DateTimeField(auto_now_add=True)
    response_time_ms = models.FloatField(null=True, blank=True)
    error_message = models.TextField(null=True, blank=True)
    performance_metrics = models.JSONField(
        null=True, blank=True,
        verbose_name="Detailed Performance Metrics"
    )

    def __str__(self):
        return f"{self.url.alias} - {self.status_code} at {self.checked_at}"

    class Meta:
        ordering = ['-checked_at']
        verbose_name = "Status Check Result"
        verbose_name_plural = "Status Check Results"


class MonitorConfig(models.Model):
    """
    Model to store global monitoring configuration.
    """
    check_interval_seconds = models.PositiveIntegerField(
        default=30,
        validators=[MinValueValidator(5)],
        verbose_name="Check Interval (seconds)"
    )

    def __str__(self):
        return f"Monitoring Config: {self.check_interval_seconds}s interval"

    class Meta:
        verbose_name = "Monitor Configuration"
        verbose_name_plural = "Monitor Configuration"
