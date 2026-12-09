from app.db.postgres import Base, engine
from app.models import Document

print("Creating database tables...")

Base.metadata.create_all(bind=engine)

print("Database tables created successfully!")