
from sqlalchemy import inspect
from app.database import engine


def get_database_schema() -> str:
    inspector = inspect(engine)

    schema_description = []

    tables = inspector.get_table_names()

    for table in tables:
        columns = inspector.get_columns(table)

        schema_description.append(
            f"Table: {table}"
        )

        for column in columns:
            schema_description.append(
                f"- {column['name']}: {column['type']}"
            )

        foreign_keys = inspector.get_foreign_keys(table)

        for fk in foreign_keys:
            referred_table = fk["referred_table"]

            schema_description.append(
                f"- Foreign key: {table}."
                f"{fk['constrained_columns']} -> "
                f"{referred_table}."
                f"{fk['referred_columns']}"
            )

        schema_description.append("")

    return "\n".join(schema_description)
