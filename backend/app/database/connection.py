import psycopg2
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.config.config import settings

# Automatically check and create database if it doesn't exist
def ensure_database_exists():
    try:
        # Check connection to the target database
        conn = psycopg2.connect(
            dbname=settings.DB_NAME,
            user=settings.DB_USER,
            password=settings.DB_PASSWORD,
            host=settings.DB_HOST,
            port=settings.DB_PORT
        )
        conn.close()
        print(f"Database '{settings.DB_NAME}' already exists.")
    except psycopg2.OperationalError as e:
        # If database does not exist error
        if "does not exist" in str(e):
            print(f"Database '{settings.DB_NAME}' does not exist. Creating...")
            try:
                # Connect to default postgres DB to run CREATE DATABASE
                conn = psycopg2.connect(
                    dbname="postgres",
                    user=settings.DB_USER,
                    password=settings.DB_PASSWORD,
                    host=settings.DB_HOST,
                    port=settings.DB_PORT
                )
                conn.autocommit = True
                cursor = conn.cursor()
                cursor.execute(f'CREATE DATABASE {settings.DB_NAME};')
                cursor.close()
                conn.close()
                print(f"Database '{settings.DB_NAME}' created successfully.")
            except Exception as create_error:
                print(f"Failed to create database: {create_error}")
        else:
            print(f"Operational database error: {e}")

# Run database existence check before creating the engine
ensure_database_exists()

# Create engine and session maker
engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
