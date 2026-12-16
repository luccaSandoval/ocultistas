"""Servidor local de teste: python3 testes/servidor.py [porta]

/       a página como ela é publicada (sem respostas, pois depende do claude.ai)
/teste  a mesma página com as respostas simuladas de testes/simulacao.js
"""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SIMULACAO = '<script src="/testes/simulacao.js"></script>'


class Pagina(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        if self.path.split("?")[0] != "/teste":
            return super().do_GET()
        html = (RAIZ / "index.html").read_text(encoding="utf-8")
        corpo = html.replace("</head>", SIMULACAO + "\n</head>", 1).encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers()
        self.wfile.write(corpo)


if __name__ == "__main__":
    porta = int(sys.argv[1]) if len(sys.argv) > 1 else 8767
    print(f"Teste em http://localhost:{porta}/teste")
    ThreadingHTTPServer(
        ("127.0.0.1", porta), partial(Pagina, directory=str(RAIZ))
    ).serve_forever()
