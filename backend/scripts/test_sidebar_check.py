"""
Simple script to check user storage values used by the sidebar.

Usage:
  python scripts/test_sidebar_check.py <username> <password>

It logs in and prints `almacenamiento_usado` and `almacenamiento_limite`.

Requires: `requests`
"""
import sys
import requests

API = "http://localhost:8000"


def login_and_print(username: str, password: str):
    r = requests.post(f"{API}/auth/login", json={"usuario": username, "password": password})
    if r.status_code != 200:
        print("Login failed:", r.status_code, r.text)
        return
    token = r.json().get("access_token")
    headers = {"Authorization": f"Bearer {token}"}
    r = requests.get(f"{API}/auth/me", headers=headers)
    if r.status_code != 200:
        print("Failed to get /auth/me:", r.status_code, r.text)
        return
    data = r.json()
    used = data.get('almacenamiento_usado') or 0
    limit = data.get('almacenamiento_limite') or 0
    pct = (used / limit * 100) if limit else None
    print(f"User: {username}")
    print(f"  Used: {used} bytes")
    print(f"  Limit: {limit} bytes")
    if pct is not None:
        print(f"  Usage: {pct:.1f}%")
    else:
        print("  Usage: unlimited or limit not set")


if __name__ == '__main__':
    if len(sys.argv) < 3:
        print("Usage: python scripts/test_sidebar_check.py <username> <password>")
        sys.exit(1)
    login_and_print(sys.argv[1], sys.argv[2])
