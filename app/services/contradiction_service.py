import json
import re
import uuid

from app.services.gemini_service import generate_response


def detect_contradictions(statements: list):

    if not statements or len(statements) < 2:
        return []

    evidence = []

    for index, statement in enumerate(statements, start=1):
        evidence.append(
            f"""
Statement {index}:
Document ID: {statement['document_id']}
Document Name: {statement.get('document_name', 'Unknown')}
Page: {statement['page_number']}
Chunk ID: {statement.get('chunk_id', '')}
Text: {statement['text']}
"""
        )

    context = "\n".join(evidence)

    prompt = f"""
You are EVIDENTIA, an evidence analysis assistant.

Analyse the following statements and identify genuine contradictions.

RULES:
1. Use ONLY the supplied evidence.
2. Compare statements that refer to the same event, person or subject.
3. Do not treat additional details or unrelated statements as contradictions.
4. Do not invent facts, sources, page numbers or statements.
5. Only report a contradiction when two or more claims genuinely conflict.
6. If there are no contradictions, return an empty array.
7. Return ONLY valid JSON. No Markdown or explanation outside JSON.

EVIDENCE:
{context}

Return this exact JSON structure:

{{
  "contradictions": [
    {{
      "topic": "Short topic",
      "severity": "Low",
      "claims": [
        {{
          "source": "Exact document name",
          "page": 1,
          "statement": "Exact supporting statement"
        }}
      ],
      "explanation": "Explain the conflict using only the evidence."
    }}
  ]
}}

Severity must be Low, Medium or High.
"""

    response = generate_response(prompt)

    cleaned = re.sub(
        r"^```(?:json)?\s*|\s*```$",
        "",
        response.strip(),
        flags=re.IGNORECASE
    )

    result = json.loads(cleaned)

    formatted = []

    for item in result.get("contradictions", []):

        claims = item.get("claims", [])

        if len(claims) < 2:
            continue

        formatted.append({
            "id": f"CON-{uuid.uuid4().hex[:8].upper()}",
            "topic": item.get("topic", "Unknown"),
            "severity": item.get("severity", "Medium"),
            "claims": [
                {
                    "source": claim.get("source", "Unknown"),
                    "page": claim.get("page", 0),
                    "statement": claim.get("statement", "")
                }
                for claim in claims
            ],
            "explanation": item.get("explanation", ""),
            "status": "requires_review"
        })

    return formatted