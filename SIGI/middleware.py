import os
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from django.utils import timezone


class LocalTimezoneMiddleware:

    def __init__(self, get_response):
        self.get_response = get_response

        timezone_name = os.environ.get('SIGI_TIME_ZONE', 'UTC')

        print("VARIABLE SIGI_TIME_ZONE:", timezone_name)

        try:
            self.local_timezone = ZoneInfo(timezone_name)
            print("ZONA HORARIA CARGADA:", timezone_name)

        except ZoneInfoNotFoundError:
            self.local_timezone = ZoneInfo('UTC')
            print("ERROR: Zona horaria no encontrada. Usando UTC.")

    def __call__(self, request):
        timezone.activate(self.local_timezone)

        try:
            response = self.get_response(request)
            return response
        finally:
            timezone.deactivate()