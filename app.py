
from flask import Flask, render_template, request, jsonify
import sqlite3
from pathlib import Path

app = Flask(__name__)
DB = Path("/data/database.db")
Path("/data").mkdir(parents=True, exist_ok=True)

def get_db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                amount REAL NOT NULL,
                type TEXT NOT NULL,
                category TEXT NOT NULL,
                date TEXT NOT NULL
            )
        """)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/transactions", methods=["GET"])
def get_transactions():
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM transactions ORDER BY id DESC"
        ).fetchall()

    return jsonify([dict(row) for row in rows])


@app.route("/api/transactions", methods=["POST"])
def add_transaction():
    data = request.get_json(silent=True) or {}

    title = str(data.get("title", "")).strip()
    category = str(data.get("category", "")).strip()
    transaction_type = data.get("type")
    date = data.get("date")

    try:
        amount = float(data.get("amount"))
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid amount"}), 400

    if not title or not category or not date:
        return jsonify({"error": "All fields are required"}), 400

    if amount <= 0 or transaction_type not in ["income", "expense"]:
        return jsonify({"error": "Invalid transaction"}), 400

    with get_db() as conn:
        cursor = conn.execute("""
            INSERT INTO transactions
            (title, amount, type, category, date)
            VALUES (?, ?, ?, ?, ?)
        """, (title, amount, transaction_type, category, date))

        transaction_id = cursor.lastrowid

        row = conn.execute(
            "SELECT * FROM transactions WHERE id = ?",
            (transaction_id,)
        ).fetchone()

    return jsonify(dict(row)), 201

@app.route("/api/transactions/<int:transaction_id>", methods=["PUT"])
def update_transaction(transaction_id):
    data = request.get_json(silent=True) or {}

    title = str(data.get("title", "")).strip()
    category = str(data.get("category", "")).strip()
    transaction_type = data.get("type")
    date = data.get("date")

    try:
        amount = float(data.get("amount"))
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid amount"}), 400

    if not title or not category or not date:
        return jsonify({"error": "All fields are required"}), 400

    if amount <= 0 or transaction_type not in ["income", "expense"]:
        return jsonify({"error": "Invalid transaction"}), 400

    with get_db() as conn:
        cursor = conn.execute("""
            UPDATE transactions
            SET title=?, amount=?, type=?, category=?, date=?
            WHERE id=?
        """, (title, amount, transaction_type, category, date, transaction_id))

    if cursor.rowcount == 0:
        return jsonify({"error": "Transaction not found"}), 404

    return jsonify({"message": "Transaction updated"})


@app.route("/api/transactions/<int:transaction_id>", methods=["DELETE"])
def delete_transaction(transaction_id):
    with get_db() as conn:
        cursor = conn.execute(
            "DELETE FROM transactions WHERE id = ?",
            (transaction_id,)
        )

    if cursor.rowcount == 0:
        return jsonify({"error": "Transaction not found"}), 404

    return jsonify({"message": "Transaction deleted"})


@app.route("/api/summary")
def summary():
    with get_db() as conn:
        income = conn.execute(
            "SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type='income'"
        ).fetchone()[0]

        expense = conn.execute(
            "SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type='expense'"
        ).fetchone()[0]

    return jsonify({
        "income": income,
        "expense": expense,
        "balance": income - expense
    })


init_db()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
