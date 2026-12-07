
# QueryPilot – AI SQL Query Assistant

QueryPilot is an AI-powered SQL assistant that converts
natural language questions into SQL queries and executes
them against a PostgreSQL database.

## Features

- Natural Language to SQL generation
- OpenAI API integration
- Automatic database schema inspection
- SQL query validation using SQLGlot
- Read-only PostgreSQL database access
- SQL query execution
- Database results in a frontend dashboard
- Query execution time and row count
- Interactive FastAPI Swagger documentation

## Tech Stack

**Backend**
- Python
- FastAPI
- SQLAlchemy
- PostgreSQL
- OpenAI API
- SQLGlot

**Frontend**
- HTML
- CSS
- JavaScript

## Project Architecture

User Question
     |
     v
Frontend Dashboard
     |
     v
FastAPI Backend
     |
     v
Database Schema Inspection
     |
     v
OpenAI API
     |
     v
SQL Generation
     |
     v
SQL Validation
     |
     v
PostgreSQL Database
     |
     v
Query Results

## Installation

1. Clone the repository.

2. Create a virtual environment.

   python -m venv venv

3. Activate the environment.

   Windows:
   .\venv\Scripts\Activate.ps1

4. Install dependencies.

   pip install -r requirements.txt

5. Create a .env file using .env.example.

6. Configure your PostgreSQL database.

7. Run the application.

   uvicorn app.main:app --reload

## Access Application

Frontend:
http://127.0.0.1:8000/ui

Swagger Documentation:
http://127.0.0.1:8000/docs

## Security

- Database application user has read-only permissions.
- SQL queries are validated before execution.
- API credentials are stored in environment variables.

## Demo
link :- https://querypilot-ai-sql-assistant.onrender.com/ui

## Future Improvements

- User authentication
- Query history persistence
- CSV export
- Interactive data visualization
- Multi-database support
- AI-based SQL optimization
