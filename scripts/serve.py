from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


if __name__ == "__main__":
    parser = ArgumentParser(description="Preview the generated blog.")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=4173)
    parser.add_argument("--strictPort", action="store_true", help="The server always uses the requested port.")
    options = parser.parse_args()

    directory = Path(__file__).resolve().parents[1] / "docs"
    handler = partial(SimpleHTTPRequestHandler, directory=directory)
    with ThreadingHTTPServer((options.host, options.port), handler) as server:
        print(f"Preview: http://{options.host}:{options.port}/", flush=True)
        server.serve_forever()
