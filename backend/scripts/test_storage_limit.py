"""
Simple script to test storage quota enforcement.

Usage:
  python scripts/test_storage_limit.py

It will:
- Register a test user (username based on timestamp).
- Log in to obtain a bearer token.
- Upload small files repeatedly until the server returns 413 (quota exceeded).

Requires: `requests`
"""
import io
import time
import requests
import sys

API = "http://localhost:8000"


def register_and_login(limit_bytes: int = 1024 * 1024 * 5):
    username = f"test_user_{int(time.time())}"
    password = "password123"
    print(f"Registering user {username} with limit={limit_bytes} bytes")
    r = requests.post(f"{API}/auth/register", json={"usuario": username, "password": password, "almacenamiento_limite": limit_bytes})
    if r.status_code not in (200, 201):
        print("Failed to register:", r.status_code, r.text)
        sys.exit(1)
    # login
    r = requests.post(f"{API}/auth/login", json={"usuario": username, "password": password})
    if r.status_code != 200:
        print("Failed to login:", r.status_code, r.text)
        sys.exit(1)
    token = r.json().get("access_token")
    return username, token


def upload_until_quota(token: str, size_each: int = 256 * 1024):
    headers = {"Authorization": f"Bearer {token}"}
    count = 0
    while True:
        count += 1
        # create a pseudo-file in-memory
        data = io.BytesIO(b"0" * size_each)
        files = {"upload": (f"file_{count}.bin", data, "application/octet-stream")}
        print(f"Uploading file #{count} ({size_each} bytes)")
        r = requests.post(f"{API}/files/upload", files=files, headers=headers)
        print(r.status_code, r.text[:200])
        if r.status_code == 413:
            print("Quota exceeded as expected after", count, "uploads")
            break
        elif r.status_code >= 400:
            print("Upload failed:", r.status_code, r.text)
            break
        time.sleep(0.2)


if __name__ == '__main__':
    limit = 1024 * 1024 * 2  # 2 MB default for quick test
    username, token = register_and_login(limit)
    upload_until_quota(token, size_each=256 * 1024)
    print("Done. You can query /auth/me for user storage info.")
