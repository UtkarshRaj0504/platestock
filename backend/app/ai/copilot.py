from typing import Optional, List, Dict
from sqlalchemy.orm import Session
from app.core.config import get_settings
from app.services.inventory import get_expiring_batches, get_ingredients, get_usable_stock
from app.services.reorder import get_reorder_recommendations
from app.services.waste import get_waste_summary
from app.services.recipe import get_recipes

settings = get_settings()

def get_contextual_facts(db: Session) -> Dict[str, any]:
    expiring = get_expiring_batches(db, days=7)
    expiring_info = [
        f"{b.ingredient.name if b.ingredient else 'Item'}: {b.remaining_qty} {b.ingredient.unit if b.ingredient else ''} (expiring {b.expiry_date.strftime('%Y-%m-%d') if b.expiry_date else 'soon'})"
        for b in expiring
    ]

    reorders = get_reorder_recommendations(db)
    reorder_info = [
        f"{r['ingredient_name']}: usable={r['usable_stock']} {r['unit']}, suggest_order={r['suggested_qty']} {r['unit']} (urgency: {r['urgency']})"
        for r in reorders[:5]
    ]

    waste = get_waste_summary(db)
    ingredients = get_ingredients(db)
    recipes = get_recipes(db)

    return {
        "expiring_batches": expiring_info,
        "reorder_recommendations": reorder_info,
        "total_recorded_waste_cost": waste.get("total_recorded_waste_cost", 0.0),
        "total_at_risk_cost": waste.get("total_at_risk_cost", 0.0),
        "active_ingredients_count": len(ingredients),
        "active_recipes": [r.name for r in recipes]
    }

def fallback_rule_based_reply(user_message: str, facts: Dict[str, any]) -> str:
    msg = user_message.lower()

    if any(k in msg for k in ["expir", "spoil", "rot"]):
        if facts["expiring_batches"]:
            items_str = "\n• " + "\n• ".join(facts["expiring_batches"])
            return (
                f"⚠️ **Expiring Batches (Next 7 Days):**\n"
                f"We currently have {len(facts['expiring_batches'])} batches nearing expiry with total financial exposure of ₹{facts['total_at_risk_cost']:.2f}:\n"
                f"{items_str}\n\n"
                f"💡 **Recommendation:** Prioritize using these batches in upcoming meal schedules to avoid food spoilage under FEFO guidelines."
            )
        else:
            return "✅ **Good news:** No inventory batches are set to expire within the next 7 days! All current stock is safely within shelf-life thresholds."

    elif any(k in msg for k in ["low stock", "reorder", "purchase", "order", "shortage"]):
        if facts["reorder_recommendations"]:
            items_str = "\n• " + "\n• ".join(facts["reorder_recommendations"])
            return (
                f"📦 **Reorder Recommendations:**\n"
                f"Based on planned meal demand and safety thresholds, the following items require procurement:\n"
                f"{items_str}\n\n"
                f"💡 You can review and approve purchase orders directly in the Reorder & Purchasing tab."
            )
        else:
            return "✅ All active ingredients currently have sufficient usable stock to satisfy safety levels and planned meals."

    elif any(k in msg for k in ["waste", "loss", "spoiled cost"]):
        return (
            f"📊 **Food Waste Overview:**\n"
            f"• **Total Recorded Waste Cost:** ₹{facts['total_recorded_waste_cost']:.2f}\n"
            f"• **Potential Waste Exposure (At Risk):** ₹{facts['total_at_risk_cost']:.2f}\n\n"
            f"To minimize future waste, check the Waste Management Dashboard for batch-level preventative recommendations."
        )

    elif any(k in msg for k in ["recipe", "menu", "cook"]):
        recipes_str = ", ".join(facts["active_recipes"]) if facts["active_recipes"] else "None"
        return (
            f"🍲 **Active Kitchen Recipes:**\n"
            f"We have the following recipes available: {recipes_str}.\n"
            f"Use the **Smart Menu Optimizer** to automatically select recipes that utilize ingredients nearing expiry!"
        )

    elif any(k in msg for k in ["inventory", "stock", "summary", "how many"]):
        return (
            f"📋 **Inventory Status Summary:**\n"
            f"• **Active Ingredients:** {facts['active_ingredients_count']}\n"
            f"• **Batches Nearing Expiry:** {len(facts['expiring_batches'])}\n"
            f"• **Items Requiring Reorder:** {len(facts['reorder_recommendations'])}\n"
            f"• **Total Recorded Waste:** ₹{facts['total_recorded_waste_cost']:.2f}\n\n"
            f"How else can I assist you with kitchen stock management today?"
        )

    else:
        return (
            f"🤖 **Inventory Copilot:**\n"
            f"I have verified data for {facts['active_ingredients_count']} ingredients and {len(facts['active_recipes'])} recipes.\n"
            f"You can ask me questions like:\n"
            f"• *'Which items are expiring in the next 7 days?'*\n"
            f"• *'What ingredients need to be reordered?'*\n"
            f"• *'What is our total recorded waste cost?'*\n"
            f"• *'Which recipes can utilize expiring items?'*"
        )

def process_chat(db: Session, user_message: str, history: Optional[List[Dict[str, str]]] = None) -> str:
    facts = get_contextual_facts(db)

    # If Groq API key is configured, attempt Groq LLM completion
    if settings.GROQ_API_KEY and len(settings.GROQ_API_KEY.strip()) > 5:
        try:
            from groq import Groq
            client = Groq(api_key=settings.GROQ_API_KEY)

            system_prompt = f"""You are the PlateStock Smart Inventory Copilot for an institutional kitchen (college hostel/canteen).
Your role is to assist kitchen managers and staff using verified inventory numbers.
Currency is Indian Rupee (INR / ₹). Never fabricate stock numbers, expiry dates, or prices.

CURRENT VERIFIED DATABASE CONTEXT:
- Active Ingredients: {facts['active_ingredients_count']}
- Expiring Batches (within 7 days): {facts['expiring_batches']}
- Reorder Recommendations: {facts['reorder_recommendations']}
- Total Recorded Waste Cost: ₹{facts['total_recorded_waste_cost']:.2f}
- Estimated Stock at Expiry Risk: ₹{facts['total_at_risk_cost']:.2f}
- Registered Recipes: {facts['active_recipes']}


GUIDELINES:
1. Always reference exact quantities and dates from the context above.
2. Recommend FEFO (First-Expired-First-Out) principles.
3. Be concise, actionable, and structured with bullet points.
4. If asked about write actions (e.g. placing orders or deleting stock), inform the user that actions must be confirmed through the application UI.
"""
            messages = [{"role": "system", "content": system_prompt}]
            if history:
                for h in history[-4:]:
                    messages.append({"role": h.get("role", "user"), "content": h.get("content", "")})
            messages.append({"role": "user", "content": user_message})

            response = client.chat.completions.create(
                messages=messages,
                model=settings.GROQ_MODEL,
                temperature=0.2,
                max_tokens=600
            )
            return response.choices[0].message.content
        except Exception as e:
            # Fall back gracefully to deterministic rule-based grounded engine
            return fallback_rule_based_reply(user_message, facts)

    # When Groq API is not provided, use the deterministic grounded engine
    return fallback_rule_based_reply(user_message, facts)
