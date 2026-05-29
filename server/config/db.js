const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'blog_db.json');

// Initialize the JSON database file if it doesn't exist
if (!fs.existsSync(DB_PATH)) {
  const initialData = {
    users: [],
    posts: [],
    comments: [],
    nextUserId: 1,
    nextPostId: 1,
    nextCommentId: 1
  };
  fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2), 'utf8');
}

// Read data helper
function readDB() {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to read JSON DB:', err);
    return { users: [], posts: [], comments: [] };
  }
}

// Write data helper
function writeDB(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to write JSON DB:', err);
  }
}

console.log(`Pure-JS JSON database ready at: ${DB_PATH}`);

// Expose the db.prepare(sql) API to mimic better-sqlite3 exactly
const db = {
  prepare(sql) {
    const cleanSql = sql.replace(/\s+/g, ' ').trim();

    // 1. SELECT user by email
    if (/SELECT .* FROM users WHERE email = \?/i.test(cleanSql)) {
      return {
        get(email) {
          const data = readDB();
          const user = data.users.find(u => u.email.toLowerCase() === String(email).toLowerCase());
          return user ? { ...user } : undefined;
        }
      };
    }

    // 2. INSERT into users
    if (/INSERT INTO users/i.test(cleanSql)) {
      return {
        run(name, email, hashedPassword) {
          const data = readDB();
          const id = data.nextUserId++;
          const newUser = {
            id,
            name,
            email,
            password: hashedPassword,
            created_at: new Date().toISOString()
          };
          data.users.push(newUser);
          writeDB(data);
          return { lastInsertRowid: id, changes: 1 };
        }
      };
    }

    // 3. SELECT user by id
    if (/SELECT .* FROM users WHERE id = \?/i.test(cleanSql)) {
      return {
        get(id) {
          const data = readDB();
          const user = data.users.find(u => u.id === Number(id));
          if (!user) return undefined;
          return { id: user.id, name: user.name, email: user.email };
        }
      };
    }

    // 4. SELECT posts with author name
    if (/SELECT.*FROM posts JOIN users.*ORDER BY posts\.created_at DESC/i.test(cleanSql)) {
      return {
        all() {
          const data = readDB();
          return data.posts.map(p => {
            const author = data.users.find(u => u.id === p.author_id) || { name: 'Unknown Author' };
            return {
              id: p.id,
              title: p.title,
              excerpt: p.excerpt,
              created_at: p.created_at,
              updated_at: p.updated_at,
              author_id: p.author_id,
              author_name: author.name
            };
          }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        }
      };
    }

    // 5. SELECT single post with author name by id
    if (/SELECT posts\.\*, users\.name AS author_name.*WHERE posts\.id = \?/i.test(cleanSql)) {
      return {
        get(id) {
          const data = readDB();
          const post = data.posts.find(p => p.id === Number(id));
          if (!post) return undefined;
          const author = data.users.find(u => u.id === post.author_id) || { name: 'Unknown Author' };
          return {
            ...post,
            author_name: author.name
          };
        }
      };
    }

    // 6. INSERT post
    if (/INSERT INTO posts/i.test(cleanSql)) {
      return {
        run(title, content, excerpt, author_id) {
          const data = readDB();
          const id = data.nextPostId++;
          const now = new Date().toISOString();
          const newPost = {
            id,
            title,
            content,
            excerpt,
            author_id: Number(author_id),
            created_at: now,
            updated_at: now
          };
          data.posts.push(newPost);
          writeDB(data);
          return { lastInsertRowid: id, changes: 1 };
        }
      };
    }

    // 7. SELECT single post details by id (used for ownership verification)
    if (/SELECT \* FROM posts WHERE id = \?/i.test(cleanSql) || /SELECT id FROM posts WHERE id = \?/i.test(cleanSql)) {
      return {
        get(id) {
          const data = readDB();
          const post = data.posts.find(p => p.id === Number(id));
          return post ? { ...post } : undefined;
        }
      };
    }

    // 8. UPDATE post
    if (/UPDATE posts SET/i.test(cleanSql)) {
      return {
        run(title, content, excerpt, id) {
          const data = readDB();
          const index = data.posts.findIndex(p => p.id === Number(id));
          if (index !== -1) {
            data.posts[index] = {
              ...data.posts[index],
              title,
              content,
              excerpt,
              updated_at: new Date().toISOString()
            };
            writeDB(data);
            return { changes: 1 };
          }
          return { changes: 0 };
        }
      };
    }

    // 9. DELETE post
    if (/DELETE FROM posts WHERE id = \?/i.test(cleanSql)) {
      return {
        run(id) {
          const data = readDB();
          const initialLength = data.posts.length;
          data.posts = data.posts.filter(p => p.id !== Number(id));
          // Cascade delete comments for this post
          data.comments = data.comments.filter(c => c.post_id !== Number(id));
          writeDB(data);
          return { changes: initialLength - data.posts.length };
        }
      };
    }

    // 10. SELECT comments for post with author name
    if (/SELECT comments\.\*, users\.name AS author_name.*WHERE comments\.post_id = \?/i.test(cleanSql)) {
      return {
        all(postId) {
          const data = readDB();
          return data.comments
            .filter(c => c.post_id === Number(postId))
            .map(c => {
              const author = data.users.find(u => u.id === c.author_id) || { name: 'Unknown Author' };
              return {
                ...c,
                author_name: author.name
              };
            })
            .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        }
      };
    }

    // 11. INSERT comment
    if (/INSERT INTO comments/i.test(cleanSql)) {
      return {
        run(content, post_id, author_id) {
          const data = readDB();
          const id = data.nextCommentId++;
          const newComment = {
            id,
            content,
            post_id: Number(post_id),
            author_id: Number(author_id),
            created_at: new Date().toISOString()
          };
          data.comments.push(newComment);
          writeDB(data);
          return { lastInsertRowid: id, changes: 1 };
        }
      };
    }

    // 12. SELECT single comment by id
    if (/SELECT \* FROM comments WHERE id = \?/i.test(cleanSql)) {
      return {
        get(id) {
          const data = readDB();
          const comment = data.comments.find(c => c.id === Number(id));
          return comment ? { ...comment } : undefined;
        }
      };
    }

    // 13. DELETE comment
    if (/DELETE FROM comments WHERE id = \?/i.test(cleanSql)) {
      return {
        run(id) {
          const data = readDB();
          const initialLength = data.comments.length;
          data.comments = data.comments.filter(c => c.id !== Number(id));
          writeDB(data);
          return { changes: initialLength - data.comments.length };
        }
      };
    }

    throw new Error(`Unsupported SQL query in pure-JS JSON DB: ${sql}`);
  }
};

module.exports = db;
