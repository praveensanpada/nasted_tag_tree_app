import os

# MySQL connection URL - can be overridden by environment variable
DATABASE_URL: str = os.getenv(
    "DATABASE_URL",
    "mysql+pymysql://cv_ml:pPAFNeIZhaccpCca@192.168.4.74:3306/cv3_ml",
)