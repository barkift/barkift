const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const ROOT = __dirname;
const POSTS_DIR = path.join(ROOT, 'pages', 'posts');
const OUTPUT_FILE = path.join(ROOT, 'api', 'posts.json');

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
                description: parsed.data.description || parsed.data.desc || '',
                date: parsed.data.date || '',
                lastupdate: parsed.data.lastupdate || parsed.data.date || '',
                image: parsed.data.image || ''
            };

        })

        .sort((a, b) =>
            new Date(b.date) - new Date(a.date)
        );
}

function generatePosts() {

    try {

        const posts = getPosts();

        fs.mkdirSync(path.dirname(OUTPUT_FILE), {
            recursive: true
        });

        fs.writeFileSync(
            OUTPUT_FILE,
            JSON.stringify(posts, null, 4) + '\n',
            'utf8'
        );

        console.log(`Generated posts.json (${posts.length} posts)`);

    } catch (error) {

        console.error('Failed to generate posts.json:', error);
        process.exitCode = 1;

    }
}

generatePosts();