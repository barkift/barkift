/* const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = 3000;

const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.txt': 'text/plain'
};

const server = http.createServer((req, res) => {

    const urlPath = decodeURIComponent(
        new URL(req.url, 'http://localhost').pathname
    );

    const requestedPath = urlPath === '/'
        ? '/index.html'
        : urlPath;

    const filePath = path.resolve(ROOT, '.' + requestedPath);

    if (
        filePath !== ROOT &&
        !filePath.startsWith(ROOT + path.sep)
    ) {
        res.writeHead(403);
        return res.end('forbidden');
    }

    fs.stat(filePath, (err, stats) => {

        if (err || !stats.isFile()) {
            res.writeHead(404);
            return res.end('404 file not found');
        }

        const contentType =
            mimeTypes[path.extname(filePath).toLowerCase()]
            || 'application/octet-stream';

        res.writeHead(200, {
            'Content-Type': contentType
        });

        fs.createReadStream(filePath).pipe(res);

    });

});

server.listen(PORT, () => {
    console.log(`web server running at http://localhost:${PORT}`);
}); */



const http = require('http');
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');

const ROOT = __dirname;
const PORT = 3000;
const POSTS_DIR = path.join(ROOT, 'pages', 'posts');

const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.txt': 'text/plain',
    '.md': 'text/markdown'
};

// Send JSON response
function sendJSON(res, status, data) {
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8'
    });

    res.end(JSON.stringify(data));
}

// Discover blog posts
function getPosts() {
    if (!fs.existsSync(POSTS_DIR)) {
        return [];
    }

    return fs.readdirSync(POSTS_DIR)
        .filter(file => file.endsWith('.md'))
        .map(file => {
            const slug = path.basename(file, '.md');
            const filePath = path.join(POSTS_DIR, file);

            const content = fs.readFileSync(filePath, 'utf8');
            const parsed = matter(content);

            return {
                slug,
                title: parsed.data.title || slug,
                description: parsed.data.description || '',
                date: parsed.data.date || '',
                lastupdate: parsed.data.date || '',
                image: parsed.data.image || ''
            };
        })
        .sort((a, b) =>
            new Date().toISOString().replaceAll('-', ' ').replace('T', 'T ')
        );
}

// Handle incoming requests
const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(
        new URL(req.url, 'http://localhost').pathname
    );

    console.log("Incoming request:", req.method, urlPath);

    const url = new URL(req.url, `http://localhost:${PORT}`);

    // API: Get all blog posts
    if (req.method === 'GET' && urlPath === '/api/posts') {
        return sendJSON(res, 200, getPosts());
    }

    // API: Get individual blog post
    if (
        req.method === 'GET' &&
        urlPath.startsWith('/api/posts/')
    ) {
        const slug = urlPath.slice('/api/posts/'.length);

        if (!/^[a-zA-Z0-9_-]+$/.test(slug)) {
            return sendJSON(res, 400, {
                error: 'Invalid slug'
            });
        }

        const filePath = path.join(POSTS_DIR, `${slug}.md`);

        if (!fs.existsSync(filePath)) {
            return sendJSON(res, 404, {
                error: 'Post not found'
            });
        }

        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const parsed = matter(content);

            return sendJSON(res, 200, {
                slug,
                ...parsed.data,
                content: marked.parse(parsed.content)
            });

        } catch (error) {
            return sendJSON(res, 500, {
                error: 'Unable to read post'
            });
        }
    }

    // Static file serving
    const requestedPath = urlPath === '/'
        ? '/index.html'
        : urlPath;

    const filePath = path.resolve(ROOT, '.' + requestedPath);

    // Prevent directory traversal
    if (
        filePath !== ROOT &&
        !filePath.startsWith(ROOT + path.sep)
    ) {
        res.writeHead(403);
        return res.end('Forbidden');
    }

    if (req.method === 'GET' && urlPath === '/api/posts') {

        fs.readdir(POSTS_DIR, (err, files) => {

            if (err) {
                res.writeHead(500);
                return res.end('Unable to read posts directory');
            }

            const posts = files.filter(file =>
                file.endsWith('.md')
            );

            res.writeHead(200, {
                'Content-Type': 'application/json'
            });

            res.end(JSON.stringify(posts));
        });

        return;
    }

    fs.stat(filePath, (err, stats) => {

        if (err || !stats.isFile()) {
            res.writeHead(404);
            return res.end('404 file not found');
        }

        const contentType =
            mimeTypes[path.extname(filePath).toLowerCase()]
            || 'application/octet-stream';

        res.writeHead(200, {
            'Content-Type': `${contentType}; charset=utf-8`
        });

        fs.createReadStream(filePath).pipe(res);

    });

});

server.listen(PORT, () => {
    console.log(`Web server running at http://localhost:${PORT}`);
    console.log(`Blog API running at http://localhost:${PORT}/api/posts`);
});
