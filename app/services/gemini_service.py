import os
from google import genai
from dotenv import load_dotenv

load_dotenv()

_client = None
MODEL_NAME = "gemini-3.5-flash-lite"


def get_gemini_client():
    global _client

    if _client is None:
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise ValueError("GEMINI_API_KEY is missing in .env file")

        _client = genai.Client(api_key=api_key)

    return _client


def generate_response(prompt: str):
    """
    Generate an AI response using Gemini.
    """

    if not prompt or not prompt.strip():
        raise ValueError("Prompt cannot be empty")

    client = get_gemini_client()

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt
    )

    return response.text
