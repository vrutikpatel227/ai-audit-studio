import ssl
from urllib.parse import parse_qs, urlencode, urlparse, urlunparse

from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.config import settings


def _can_import_psycopg() -> bool:
    try:
        import psycopg  # noqa: F401
        return True
    except Exception:
        return False


def _prepare_db_config(raw_url: str) -> tuple[str, dict]:
    if raw_url.startswith("sqlite"):
        return raw_url, {"check_same_thread": False}

    url = raw_url
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql://", 1)

    if _can_import_psycopg():
        if "+psycopg" not in url:
            url = url.replace("postgresql://", "postgresql+psycopg://", 1)
        return url, {}

    # Fallback to pure-Python pg8000 (handles Neon SSL cleanly without native DLLs)
    url = url.replace("postgresql+psycopg://", "postgresql+pg8000://", 1)
    if "+pg8000" not in url:
        url = url.replace("postgresql://", "postgresql+pg8000://", 1)

    parsed = urlparse(url)
    qs = parse_qs(parsed.query)
    needs_ssl = "sslmode" in qs or "neon.tech" in (parsed.hostname or "")
    qs.pop("sslmode", None)
    qs.pop("channel_binding", None)
    clean_query = urlencode(qs, doseq=True)
    clean_url = urlunparse(parsed._replace(query=clean_query))

    c_args = {"ssl_context": ssl.create_default_context()} if needs_ssl else {}
    return clean_url, c_args


DB_URL, connect_args = _prepare_db_config(settings.DATABASE_URL)

engine = create_engine(
    DB_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
)

# Enforce foreign key cascades in SQLite
if DB_URL.startswith("sqlite"):

    @event.listens_for(engine, "connect")
    def set_sqlite_pragma(dbapi_connection, _connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()


SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
