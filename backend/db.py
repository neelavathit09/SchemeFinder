# -*- coding: utf-8 -*-
"""
MySQL 8 connection management with connection pooling and parameterized queries.
"""
from contextlib import contextmanager
import mysql.connector
from mysql.connector import pooling, Error as MySQLError
from config import Config


_pool = None


def get_pool():
    """Lazily initialize and return the MySQL connection pool."""
    global _pool
    if _pool is None:
        _pool = pooling.MySQLConnectionPool(
            pool_name="schemefinder_pool",
            pool_size=Config.DB_POOL_SIZE,
            pool_reset_session=True,
            host=Config.DB_HOST,
            port=Config.DB_PORT,
            user=Config.DB_USER,
            password=Config.DB_PASSWORD,
            database=Config.DB_NAME,
            charset="utf8mb4",
            use_unicode=True,
            autocommit=True,
        )
    return _pool


def reset_pool():
    """Reset cached pool (useful in tests when env config changes)."""
    global _pool
    _pool = None


@contextmanager
def get_db_cursor(dictionary=True):
    """Yield a MySQL cursor from the pool and safely close connection & cursor."""
    conn = None
    cursor = None
    try:
        pool = get_pool()
        conn = pool.get_connection()
        cursor = conn.cursor(dictionary=dictionary)
        yield cursor
    finally:
        if cursor is not None:
            try:
                cursor.close()
            except MySQLError:
                pass
        if conn is not None:
            try:
                conn.close()
            except MySQLError:
                pass


def test_db_connection():
    """Verify database connectivity and return scheme count."""
    with get_db_cursor(dictionary=True) as cursor:
        cursor.execute("SELECT COUNT(*) AS scheme_count FROM schemes")
        row = cursor.fetchone()
        return {"connected": True, "scheme_count": int(row["scheme_count"])}
