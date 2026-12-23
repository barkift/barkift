const matter = require('gray-matter');
const { marked } = require('marked');

const ROOT = __dirname;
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

const blogList = document.getElementById("blog-list");

async function loadPosts() {
    if (!blogList) return;
    
    try {
        /*const islocalhost =
            window.location.hostname === "localhost" ||
            window.location.hostname === "127.0.0.1";*/

        const response = await fetch(/* islocalhost ? "/api/posts" : */"./api/posts.json");

        if (!response.ok) {
            throw new Error("not able to load ;(");
        }

        const posts = await response.json();

        blogList.replaceChildren();

        if (!Array.isArray(posts) || posts.length === 0) {
            blogList.textContent = "no blog posts, yet";
            return;
        }

        posts.sort((a, b) =>
            new Date(b.date) - new Date(a.date)
        )

        posts.forEach(post => {
            const card = document.createElement("article");
            card.className = "blog-card";
            card.style.marginTop = "2em";
            card.style.marginBottom = "2em";

            const title = document.createElement("h2");
            title.textContent = post.title;
            title.style.marginTop = "1em";

            const description = document.createElement("p");
            description.textContent = post.description;
            description.style.marginBottom = "0.2em";

            const date = document.createElement("small");
            date.textContent = post.date;
            date.style.marginBottom = "20px";

            const link = document.createElement("a");
            link.href = `/post.html?slug=${encodeURIComponent(post.slug)}`;
            link.textContent = "read";

            if (post.image) {
                const image = document.createElement("img");
                image.src = post.image;
                image.alt = post.title;
                image.style.width = "20%";
                card.appendChild(image);
            }

            card.append(title, description, date, link);
            blogList.appendChild(card);
        });

    } catch (error) {
        console.error('blog load failed:', error);

        if (blogList) {
            blogList.textContent = "didn't load posts noob";
        }
    }
}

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

loadPosts();

// islocalhost ? setInterval(loadPosts, 100000) : null;