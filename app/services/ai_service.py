
import os
import json

from openai import OpenAI
from dotenv import load_dotenv

from app.utils.prompts import (
    SYSTEM_PROMPT,
    build_user_prompt
)

# Load environment variables
load_dotenv()

# Read OpenAI configuration
api_key = os.getenv("OPENAI_API_KEY")

model = os.getenv(
    "OPENAI_MODEL",
    "gpt-4.1-mini"
)

if not api_key:
    raise RuntimeError("OPENAI_API_KEY is missing")

# Initialize OpenAI client
client = OpenAI(api_key=api_key)


def generate_sql(question: str, schema: str) -> dict:

    prompt = build_user_prompt(question, schema)

    response = client.chat.completions.create(
        model=model,

        messages=[
            {
                "role": "system",
                "content": SYSTEM_PROMPT
            },
            {
                "role": "user",
                "content": prompt
            }
        ],

        temperature=0,

        response_format={
            "type": "json_object"
        }
    )

    content = response.choices[0].message.content

    if not content:
        raise ValueError("OpenAI returned an empty response")

    data = json.loads(content)

    sql = data.get("sql")
    explanation = data.get("explanation")

    if not isinstance(sql, str) or not sql.strip():
        raise ValueError("AI did not generate SQL")

    if not isinstance(explanation, str):
        explanation = "SQL generated successfully."

    return {
        "sql": sql.strip(),
        "explanation": explanation
    }
