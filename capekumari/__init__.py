"""Configure PyMySQL as the MySQLdb driver for Django."""

try:
    import pymysql

    # Satisfy Django 5.x minimum mysqlclient version check when using PyMySQL
    if getattr(pymysql, "version_info", (0,)) < (2, 2, 1):
        pymysql.version_info = (2, 2, 1, "final", 0)
    pymysql.install_as_MySQLdb()
except ImportError:
    pass
