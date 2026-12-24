const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const port = Number(process.env.PORT || 4173);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".apk": "application/vnd.android.package-archive",
  ".zip": "application/zip",
  ".wasm": "application/wasm",
  ".data": "application/octet-stream",
};

function contentType(filePath) {
  if (filePath.endsWith(".wasm.br")) return "application/wasm";
  if (filePath.endsWith(".js.br")) return "application/javascript; charset=utf-8";
  if (filePath.endsWith(".data.br")) return "application/octet-stream";
  return types[path.extname(filePath)] || "application/octet-stream";
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const relativePath = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  let filePath = path.resolve(root, relativePath);

  if (filePath !== root && !filePath.startsWith(root + path.sep)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, (statErr, stats) => {
    if (!statErr && stats.isDirectory()) {
      if (!urlPath.endsWith("/")) {
        res.writeHead(302, { Location: urlPath + "/" });
        res.end();
        return;
      }
      filePath = path.join(filePath, "index.html");
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }

      const headers = {
        "Content-Type": contentType(filePath),
        "Content-Length": data.length,
        "Cache-Control": "no-store",
      };

      if (filePath.endsWith(".br")) {
        headers["Content-Encoding"] = "br";
      }

      res.writeHead(200, headers);
      res.end(req.method === "HEAD" ? undefined : data);
    });
  });
});

server.listen(port, () => {
  console.log(`CatSnake site at http://localhost:${port}`);
});
