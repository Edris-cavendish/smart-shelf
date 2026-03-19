from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests
import os
from typing import List
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Smart-Shelf API", description="Backend for Smart-Shelf pantry management app")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class RecipeRequest(BaseModel):
    inventory: str

class Recipe(BaseModel):
    name: str
    ingredients: List[str]
    instructions: str

class RecipeResponse(BaseModel):
    recipes: List[Recipe]

KIMI_API_URL = "https://api.moonshot.cn/v1/chat/completions"
KIMI_API_KEY = os.getenv("KIMI_API_KEY", "")

@app.get("/")
async def root():
    return {"message": "Smart-Shelf API is running"}

@app.post("/generate-recipes", response_model=RecipeResponse)
async def generate_recipes(request: RecipeRequest):
    """Generate 3 simple recipes using current pantry inventory via Kimi 2.5"""
    
    if not KIMI_API_KEY:
        # Return mock recipes if no API key
        return RecipeResponse(recipes=[
            Recipe(
                name="Simple Stir Fry",
                ingredients=["vegetables", "protein", "oil"],
                instructions="Heat oil in pan. Add ingredients and stir fry for 5-7 minutes. Season to taste."
            ),
            Recipe(
                name="Kitchen Sink Soup",
                ingredients=["vegetables", "broth", "seasonings"],
                instructions="Boil water, add all ingredients, simmer for 20 minutes."
            ),
            Recipe(
                name="Quick Pantry Pasta",
                ingredients=["pasta", "sauce", "vegetables"],
                instructions="Cook pasta, sauté ingredients separately, combine and serve."
            )
        ])
    
    try:
        prompt = f"""I have the following items in my pantry: {request.inventory}

Please suggest 3 simple recipes I can make using only these ingredients. 
For each recipe, provide:
1. Recipe name
2. List of ingredients from my pantry that are used
3. Simple step-by-step instructions

Format your response as JSON like this:
{{
  "recipes": [
    {{
      "name": "Recipe Name",
      "ingredients": ["ingredient1", "ingredient2"],
      "instructions": "Step by step instructions here"
    }}
  ]
}}"""

        headers = {
            "Authorization": f"Bearer {KIMI_API_KEY}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": "kimi-latest",
            "messages": [
                {"role": "system", "content": "You are a helpful cooking assistant. Always respond with valid JSON."},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.7,
            "response_format": {"type": "json_object"}
        }
        
        response = requests.post(KIMI_API_URL, headers=headers, json=payload, timeout=30)
        response.raise_for_status()
        
        data = response.json()
        content = data["choices"][0]["message"]["content"]
        
        import json
        recipes_data = json.loads(content)
        
        recipes = [Recipe(**r) for r in recipes_data.get("recipes", [])]
        
        if len(recipes) == 0:
            raise HTTPException(status_code=500, detail="No recipes generated")
            
        return RecipeResponse(recipes=recipes)
        
    except requests.exceptions.RequestException as e:
        raise HTTPException(status_code=503, detail=f"Kimi API error: {str(e)}")
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, detail=f"Invalid response format: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating recipes: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
