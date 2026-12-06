
import time

import sqlglot
from sqlglot import exp
from sqlalchemy import text

from app.database import engine


MAX_ROWS = 100
STATEMENT_TIMEOUT = "5000ms"


def validate_sql(sql: str) -> str:

    try:
        statements = sqlglot.parse(
            sql,
            read="postgres"
        )

        if len(statements) != 1 or statements[0] is None:
            raise ValueError("Only one SQL statement is allowed")

        parsed = statements[0]

        # Only SELECT queries are allowed.
        if not isinstance(parsed, exp.Query):
            raise ValueError("Only SELECT queries are allowed")

        # Block SELECT INTO, which can create a table.
        if parsed.args.get("into") is not None:
            raise ValueError("SELECT INTO is not allowed")

        # Block data-modifying statements inside CTEs.
        for node in parsed.walk():
            if isinstance(
                node,
                (exp.Insert, exp.Update, exp.Delete,
                 exp.Drop, exp.Create, exp.Alter,
                 exp.Command)
            ):
                raise ValueError("Unsafe SQL operation detected")

        return parsed.sql(dialect="postgres")

    except ValueError:
        raise

    except Exception as exc:
        raise ValueError("Invalid SQL syntax") from exc


def execute_sql(sql: str) -> dict:

    safe_sql = validate_sql(sql)

    start_time = time.perf_counter()

    try:
        with engine.connect() as connection:

            with connection.begin():

                # Make this transaction read-only.
                connection.exec_driver_sql(
                    "SET TRANSACTION READ ONLY"
                )

                # Limit query execution time.
                connection.exec_driver_sql(
                    f"SET LOCAL statement_timeout = '{STATEMENT_TIMEOUT}'"
                )

                result = connection.execute(
                    text(safe_sql)
                )

                rows = [
                    dict(row)
                    for row in result.mappings().fetchmany(
                        MAX_ROWS
                    )
                ]

        execution_time = round(
            time.perf_counter() - start_time,
            4
        )

        return {
            "results": rows,
            "row_count": len(rows),
            "execution_time": execution_time
        }

    except Exception as exc:
        raise RuntimeError(
            f"Database query failed: {str(exc)}"
        ) from exc
