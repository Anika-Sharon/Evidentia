
import json
import re
import uuid

from app.services.gemini_service import generate_response


def extract_timeline_events(chunks: list):
    if not chunks:
        return []

    all_events = []

    for chunk in chunks:
        text = chunk.get("text", "")

        if not text.strip():
            continue

        prompt = f"""
You are EVIDENTIA, an evidence timeline extraction assistant.

Extract all dates and their associated events from the evidence.

Return ONLY valid JSON in this format:

{{
    "events": [
        {{
            "date": "15 January 2024",
            "description": "Project review meeting took place",
            "confidence": 0.95
        }}
    ]
}}

Rules:
1. Extract only dates explicitly supported by the text.
2. Do not invent dates or events.
3. Preserve conflicting dates as separate events.
4. Confidence must be a number between 0 and 1.
5. If no events are found, return an empty events array.
6. Do not include Markdown or explanations.

EVIDENCE:
{text}
"""

        response = generate_response(prompt)

        cleaned_response = re.sub(
            r"```(?:json)?|```",
            "",
            response
        ).strip()

        try:
            result = json.loads(cleaned_response)
        except json.JSONDecodeError:
            raise ValueError("Gemini returned invalid timeline JSON")

        if not isinstance(result, dict):
            raise ValueError("Invalid timeline response")

        events = result.get("events", [])

        if not isinstance(events, list):
            raise ValueError("Invalid events format")

        for event in events:
            date = str(event.get("date", "")).strip()
            description = str(event.get("description", "")).strip()

            if not date or not description:
                continue

            try:
                confidence = float(event.get("confidence", 0.5))
            except (ValueError, TypeError):
                confidence = 0.5

            confidence = max(0.0, min(1.0, confidence))

            all_events.append({
                "id": f"EVT-{uuid.uuid4().hex[:8].upper()}",
                "time": date,
                "date": date,
                "description": description,
                "source": chunk.get("document_name", "Unknown"),
                "page_number": chunk.get("page_number", 1),
                "confidence": confidence
            })

    return all_events

