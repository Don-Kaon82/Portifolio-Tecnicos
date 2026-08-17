const fs = require("fs");
const http = require("http");
const path = require("path");

const root = __dirname;
const preferredPort = Number(process.env.PORT || 5500);
const clients = new Set();

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
};

const liveReloadSnippet = `
<script>
  new EventSource("/__live-reload").onmessage = function (event) {
    if (event.data === "reload") window.location.reload();
  };
</script>`;

const sendFile = (response, filePath) => {
  const extension = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[extension] || "application/octet-stream";

  if (extension === ".html") {
    fs.readFile(filePath, "utf8", (error, content) => {
      if (error) {
        response.writeHead(500);
        response.end("Erro ao ler arquivo.");
        return;
      }

      response.writeHead(200, { "Content-Type": contentType });
      response.end(content.replace("</body>", `${liveReloadSnippet}</body>`));
    });
    return;
  }

  const stream = fs.createReadStream(filePath);
  stream.on("open", () => response.writeHead(200, { "Content-Type": contentType }));
  stream.on("error", () => {
    response.writeHead(500);
    response.end("Erro ao carregar arquivo.");
  });
  stream.pipe(response);
};

const server = http.createServer((request, response) => {
  if (request.url === "/__live-reload") {
    response.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    response.write("data: connected\n\n");
    clients.add(response);
    request.on("close", () => clients.delete(response));
    return;
  }

  const requestPath = decodeURIComponent(request.url.split("?")[0]);
  const safePath = path.normalize(requestPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(root, safePath === "/" ? "index.html" : safePath);

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end("Acesso negado.");
    return;
  }

  fs.stat(filePath, (error, stats) => {
    if (error || !stats.isFile()) {
      response.writeHead(404);
      response.end("Arquivo nao encontrado.");
      return;
    }

    sendFile(response, filePath);
  });
});

let reloadTimer;
fs.watch(root, { recursive: true }, (_event, filename) => {
  if (!filename || filename.includes("node_modules") || filename.includes(".git")) return;
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => {
    clients.forEach((client) => client.write("data: reload\n\n"));
  }, 120);
});

const listen = (port) => {
  server.once("error", (error) => {
    if (error.code === "EADDRINUSE") {
      listen(port + 1);
      return;
    }
    throw error;
  });

  server.listen(port, "127.0.0.1", () => {
    console.log(`Live Server rodando em http://127.0.0.1:${port}/index.html`);
  });
};

listen(preferredPort);
