from flask import Flask
from app.db import init_db
from app.routes import bp


def create_app():
    app = Flask(__name__)
    app.config["MAX_CONTENT_LENGTH"] = 500 * 1024 * 1024  # 500MB for large exports

    init_db()
    app.register_blueprint(bp)

    return app


app = create_app()
