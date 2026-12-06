
from fastapi import APIRouter, HTTPException

from app.schemas import QueryRequest, QueryResponse

from app.services.schema_service import get_database_schema
from app.services.ai_service import generate_sql
from app.services.sql_service import execute_sql

router = APIRouter(
    prefix="/api",
    tags=["AI SQL Assistant"]
)


@router.post("/query", response_model=QueryResponse)
def ask_database(request: QueryRequest):

    try:
        # Step 1: Get database schema
        schema = get_database_schema()

        # Step 2: Generate SQL using AI
        ai_response = generate_sql(
            request.question,
            schema
        )

        # Step 3: Execute generated SQL
        execution = execute_sql(
            ai_response["sql"]
        )

        # Step 4: Return response
        return {
            "question": request.question,
            "sql_query": ai_response["sql"],
            "explanation": ai_response["explanation"],
            "results": execution["results"],
            "row_count": execution["row_count"],
            "execution_time": execution["execution_time"]
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc)
        )

    except RuntimeError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc)
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Something went wrong while processing the query"
        )


@router.get("/schema")
def view_schema():

    try:
        return {
            "schema": get_database_schema()
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve database schema"
        )
