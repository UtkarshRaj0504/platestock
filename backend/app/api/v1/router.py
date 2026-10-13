from fastapi import APIRouter
from app.api.v1.endpoints import (
    health, auth, inventory, recipe, reorder, forecast, waste, optimization, copilot, dashboard
)

api_router = APIRouter()

api_router.include_router(health.router, prefix="/health", tags=["Health"])
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
api_router.include_router(inventory.router, prefix="/ingredients", tags=["Ingredients"])
api_router.include_router(recipe.router, prefix="/recipes", tags=["Recipes"])
api_router.include_router(recipe.router, prefix="/meals", tags=["Meals"]) # Allows /meals/all or /meals as well
api_router.include_router(reorder.router, prefix="/reorder", tags=["Reorder"])
api_router.include_router(forecast.router, prefix="/forecasts", tags=["Forecasts"])
api_router.include_router(waste.router, prefix="/waste", tags=["Waste"])
api_router.include_router(optimization.router, prefix="/optimization", tags=["Optimization"])
api_router.include_router(copilot.router, prefix="/copilot", tags=["Copilot"])
