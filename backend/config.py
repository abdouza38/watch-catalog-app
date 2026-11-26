import os

import pyodbc
from sqlalchemy.engine import URL


DEFAULT_SQLSERVER_CONFIG = {
    "server": os.getenv("SQLSERVER_SERVER", "."),
    "database": os.getenv("SQLSERVER_DATABASE", "PWBWatchsData"),
    "username": os.getenv("SQLSERVER_USERNAME", "sa"),
    "password": os.getenv("SQLSERVER_PASSWORD", ""),
    "trust_server_certificate": os.getenv("SQLSERVER_TRUST_SERVER_CERTIFICATE", "yes"),
}


def get_preferred_driver() -> str:
    preferred_drivers = [
        "ODBC Driver 18 for SQL Server",
        "ODBC Driver 17 for SQL Server",
        "SQL Server",
    ]

    try:
        installed_drivers = pyodbc.drivers()
    except Exception:
        installed_drivers = []

    for driver in preferred_drivers:
        if driver in installed_drivers:
            return driver

    return preferred_drivers[0]


def build_sqlalchemy_url(database_name: str | None = None) -> str:
    config = DEFAULT_SQLSERVER_CONFIG
    target_database = database_name or config["database"]

    return URL.create(
        "mssql+pyodbc",
        username=config["username"],
        password=config["password"],
        host=config["server"],
        database=target_database,
        query={
            "driver": os.getenv("SQLSERVER_DRIVER", get_preferred_driver()),
            "TrustServerCertificate": config["trust_server_certificate"],
        },
    ).render_as_string(hide_password=False)


class Config:
    SQLALCHEMY_DATABASE_URI = build_sqlalchemy_url()
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JSON_SORT_KEYS = False
    SQLSERVER_DATABASE_NAME = DEFAULT_SQLSERVER_CONFIG["database"]
