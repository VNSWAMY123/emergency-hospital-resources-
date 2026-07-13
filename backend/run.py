"""Main entry point to run the backend server."""

from pathlib import Path
import os
import socket
import sys

import uvicorn


BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))


def _find_available_port(start_port: int = 8000, max_tries: int = 100) -> int:
    """Return the first available port at or above ``start_port``."""
    for port in range(start_port, start_port + max_tries):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            if sock.connect_ex(("127.0.0.1", port)) != 0:
                return port
    raise RuntimeError(f"No available port found in range {start_port}-{start_port + max_tries - 1}")


if __name__ == "__main__":
    port_value = os.getenv("PORT")
    port = int(port_value) if port_value else _find_available_port(8000)

    print(f"Starting backend server on http://0.0.0.0:{port}")

    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=port,
        reload=True,
        log_level="info",
    )
