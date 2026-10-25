#!/usr/bin/env python3
"""Development transport only: forward a private LAN socket to the Incan lab.

This does not parse diagrams, serve application content or execute requests.
All HTTP handling remains in the existing Incan application on loopback.
"""

import argparse
import ipaddress
import select
import socket
import socketserver


class Forwarder(socketserver.BaseRequestHandler):
    def handle(self):
        try:
            with socket.create_connection(("127.0.0.1", self.server.upstream_port), timeout=5) as upstream:
                peers = {self.request: upstream, upstream: self.request}
                self.request.settimeout(30)
                upstream.settimeout(30)
                while True:
                    ready, _, _ = select.select(list(peers), [], [], 30)
                    if not ready:
                        return
                    for source in ready:
                        chunk = source.recv(65536)
                        if not chunk:
                            return
                        peers[source].sendall(chunk)
        except (OSError, TimeoutError):
            return


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bind", required=True, help="The Mac's private Wi-Fi IPv4 address")
    parser.add_argument("--port", type=int, default=4184, help="Local Incan preview port (default: diagram lab 4184)")
    args = parser.parse_args()
    address = ipaddress.ip_address(args.bind)
    if address.version != 4 or not address.is_private or address.is_loopback or address.is_unspecified:
        parser.error("Bind to a specific private LAN IPv4 address")
    if not 1024 <= args.port <= 65535:
        parser.error("Use an unprivileged preview port between 1024 and 65535")
    with Server((str(address), args.port), Forwarder) as server:
        server.upstream_port = args.port
        print(f"Incan LAN preview: http://{address}:{args.port}/", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
