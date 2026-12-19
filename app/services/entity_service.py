import json
from app.services.gemini_service import generate_response


def extract_entities(text: str):
    """
    Extract entities and relationships from document text.
    """

    if not text or not text.strip():
        return {
            "entities": [],
            "relationships": []
        }

    prompt = f"""
You are an information extraction assistant.

Extract entities and relationships from the following document text.

Identify:
- People
- Organizations
- Locations
- Dates
- Events

Return ONLY valid JSON in this format:

{{
    "entities": [
        {{
            "name": "Entity name",
            "type": "PERSON"
        }}
    ],
    "relationships": [
        {{
            "source": "Entity A",
            "relation": "relationship description",
            "target": "Entity B"
        }}
    ]
}}

Do not invent entities or relationships.
If none are found, return empty arrays.

DOCUMENT TEXT:
{text}
"""

    response = generate_response(prompt)

    try:
        result = json.loads(response)
    except json.JSONDecodeError:
        raise ValueError("Gemini returned invalid JSON")

    if not isinstance(result, dict):
        raise ValueError("Invalid entity response")

    if not isinstance(result.get("entities"), list):
        raise ValueError("Invalid entities format")

    if not isinstance(result.get("relationships"), list):
        raise ValueError("Invalid relationships format")

    return result
