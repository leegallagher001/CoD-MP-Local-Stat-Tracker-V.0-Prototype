// Node's built-in HTTP module lets this file act as a small web server.
const http = require("node:http");

// The file-system module reads the HTML, CSS, JavaScript, and image files.
const fs = require("node:fs/promises");

// The path module builds and checks file paths safely on Windows.
const path = require("node:path");

// __dirname is the folder containing this server.js file.
// We only serve files located inside this project folder.
const rootDirectory = __dirname;

// Live Server commonly uses port 5500. PORT can override it if that port is busy.
const port = Number(process.env.PORT) || 5500;

// Browsers need the correct content type to interpret each kind of file.
const contentTypes = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml"
};

// Create the HTTP server. This server delivers the website files only;
// JSON Server on port 3000 remains responsible for saving match entries.
const server = http.createServer(async (request, response) => {
    // A static website only needs GET (read a file) and HEAD (read its headers).
    // Reject other methods rather than allowing unintended file operations.
    if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { Allow: "GET, HEAD" });
        response.end();
        return;
    }

    // Convert the requested URL into a pathname, such as "/CSS/index.css".
    // decodeURIComponent also handles URL-encoded characters in file names.
    let pathname;
    try {
        pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    } catch (error) {
        // A malformed URL cannot be mapped to a file.
        response.writeHead(400);
        response.end("Bad request");
        return;
    }

    // Visiting the site root ("/") should show the same page as index.html.
    // For other URLs, remove the leading slash to make a project-relative path.
    const requestedPath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");

    // Resolve the requested file against the project folder. The checks below
    // ensure a URL cannot use ".." to reach files outside that folder.
    const filePath = path.resolve(rootDirectory, requestedPath);
    const relativePath = path.relative(rootDirectory, filePath);

    if (
        relativePath === ".." ||
        relativePath.startsWith(`..${path.sep}`) ||
        path.isAbsolute(relativePath) ||
        // Keep the database and this server's source out of the web-accessible files.
        relativePath.toLowerCase() === "server.js" ||
        relativePath.toLowerCase() === "db.json"
    ) {
        response.writeHead(404);
        response.end("Not found");
        return;
    }

    // Only serve file types used by the website. For example, this also prevents
    // a request for an arbitrary project file from returning its contents.
    const contentType = contentTypes[path.extname(filePath).toLowerCase()];
    if (!contentType) {
        response.writeHead(404);
        response.end("Not found");
        return;
    }

    try {
        // Read the requested file; readFile returns a Buffer, suitable for text
        // and image files alike.
        const content = await fs.readFile(filePath);

        // Send the right MIME type and prevent the browser from guessing another.
        response.writeHead(200, {
            "Content-Type": contentType,
            "X-Content-Type-Options": "nosniff"
        });

        // HEAD requests receive the same headers as GET, but no file body.
        response.end(request.method === "HEAD" ? undefined : content);
    } catch (error) {
        // A missing file or a directory URL is a normal "not found" response.
        if (error.code === "ENOENT" || error.code === "EISDIR") {
            response.writeHead(404);
            response.end("Not found");
            return;
        }

        // Log unexpected file-system failures and return a generic server error.
        console.error(`Could not serve ${requestedPath}:`, error);
        response.writeHead(500);
        response.end("Internal server error");
    }
});

// Report startup issues, such as port 5500 already being used by Live Server.
server.on("error", (error) => {
    console.error(`Could not start the app server on port ${port}:`, error.message);
    process.exitCode = 1;
});

// Bind only to this computer, not to other devices on the network.
server.listen(port, "127.0.0.1", () => {
    console.log(`App server running at http://127.0.0.1:${port}`);
});
