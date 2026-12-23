const postContent = document.getElementById('post-content');

async function loadPost() {
    if (!postContent) return;
    
    try {
        const params = new URLSearchParams(window.location.search);
        const slug = params.get('slug');

        if (!slug || !/^[a-zA-Z0-9_-]+$/.test(slug)) {
            throw new Error('Invalid post slug');
        }

        const response = await fetch(
            `./pages/posts/${encodeURIComponent(slug)}.md`
        );

        if (!response.ok) {
            throw new Error('Post not found');
        }

        const markdown = await response.text();

        const match = markdown.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);

        let metadata = {};
        let content = markdown;

        if (match) {
            content = markdown.slice(match[0].length);

            match[1].split(/\r?\n/).forEach(line => {
                const separator = line.indexOf(':');

                if (separator === -1) return;

                const key = line.slice(0, separator).trim();
                let value = line.slice(separator + 1).trim();

                metadata[key] = value;
            });
        }

        document.getElementById('post-title').textContent =
            metadata.title || slug;

        document.getElementById('post-date').textContent =
            metadata.date || 'Unknown';

        document.getElementById('post-updated').textContent =
            metadata.lastupdate || metadata.date || 'Unknown';

        postContent.innerHTML = marked.parse(content);

        document.title = metadata.title || slug;

    } catch (error) {
        console.error('the bug has broken:', error);

        if (postContent) {
            postContent.textContent = 'woops you are imagining ...';
        }
    }
}

loadPost();
