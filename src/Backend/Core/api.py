from ninja import NinjaAPI
from API.api import api_router

api = NinjaAPI()

api.add_router("/", api_router)