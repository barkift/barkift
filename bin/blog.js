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

loadPosts();

// islocalhost ? setInterval(loadPosts, 100000) : null;