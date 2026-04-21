import os

DATABASE_URL = os.environ.get(
    "DATABASE_URL", 
    "postgresql://postgres:localpassword@localhost:5432/ludus_db"
)