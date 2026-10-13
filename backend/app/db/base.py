from app.db.session import Base
from app.models.user import User  # noqa
from app.models.inventory import Ingredient, IngredientBatch  # noqa
from app.models.recipe import Recipe, RecipeIngredient, ScheduledMeal  # noqa
from app.models.forecast import ForecastRecord  # noqa
from app.models.optimization import MenuOptimizationRun, MenuOptimizationCandidate  # noqa
from app.models.waste import WasteRecord, WasteRiskAssessment  # noqa

