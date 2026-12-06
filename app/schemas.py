
from pydantic import BaseModel, Field
from typing import Any


class QueryRequest(BaseModel):
    question: str = Field(
        min_length=3,
        max_length=1000
    )


class QueryResponse(BaseModel):
    question: str
    sql_query: str
    explanation: str
    results: list[dict[str, Any]]
    row_count: int
    execution_time: float
