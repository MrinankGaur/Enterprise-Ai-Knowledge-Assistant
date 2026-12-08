from sqlalchemy import text

from app.db.postgres import engine


def test_database_connection():
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT current_database(), current_user")
        )

        database, user = result.fetchone()

        print(f"Database: {database}")
        print(f"User: {user}")

        assert database == "enterprise_ai"
        assert user == "enterprise_user"


if __name__ == "__main__":
    test_database_connection()
