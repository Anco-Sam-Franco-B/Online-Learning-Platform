const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');

const forumService = {
  async createTopic({ course_id, user_id, title, content }) {
    const result = await pool.query(
      `INSERT INTO forum_topics (course_id, user_id, title, content) VALUES ($1, $2, $3, $4) RETURNING *`,
      [course_id, user_id, title, content || null]
    );
    return result.rows[0];
  },

  async listTopics(courseId) {
    const result = await pool.query(
      `SELECT ft.*, u.first_name, u.last_name,
       (SELECT COUNT(*) FROM forum_posts WHERE topic_id = ft.id) as post_count
       FROM forum_topics ft
       JOIN users u ON ft.user_id = u.id
       WHERE ft.course_id = $1
       ORDER BY ft.is_pinned DESC, ft.created_at DESC`,
      [courseId]
    );
    return result.rows;
  },

  async getTopic(id) {
    const result = await pool.query(
      `SELECT ft.*, u.first_name, u.last_name
       FROM forum_topics ft
       JOIN users u ON ft.user_id = u.id
       WHERE ft.id = $1`,
      [id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Topic not found');
    return result.rows[0];
  },

  async updateTopic(id, data) {
    const { title, content, is_pinned, is_locked } = data;
    const result = await pool.query(
      `UPDATE forum_topics SET title = COALESCE($1, title), content = COALESCE($2, content),
       is_pinned = COALESCE($3, is_pinned), is_locked = COALESCE($4, is_locked), updated_at = NOW()
       WHERE id = $5 RETURNING *`,
      [title, content, is_pinned, is_locked, id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Topic not found');
    return result.rows[0];
  },

  async removeTopic(id) {
    const result = await pool.query('DELETE FROM forum_topics WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Topic not found');
    return true;
  },

  async createPost({ topic_id, user_id, content, parent_id }) {
    const topic = await pool.query('SELECT is_locked FROM forum_topics WHERE id = $1', [topic_id]);
    if (topic.rows.length === 0) throw new NotFoundError('Topic not found');
    if (topic.rows[0].is_locked) throw new Error('Topic is locked');
    const result = await pool.query(
      `INSERT INTO forum_posts (topic_id, user_id, content, parent_id) VALUES ($1, $2, $3, $4) RETURNING *`,
      [topic_id, user_id, content, parent_id || null]
    );
    return result.rows[0];
  },

  async listPosts(topicId) {
    const result = await pool.query(
      `SELECT fp.*, u.first_name, u.last_name, u.avatar_url
       FROM forum_posts fp
       JOIN users u ON fp.user_id = u.id
       WHERE fp.topic_id = $1
       ORDER BY fp.created_at ASC`,
      [topicId]
    );
    return result.rows;
  },

  async updatePost(id, content) {
    const result = await pool.query(
      'UPDATE forum_posts SET content = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [content, id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Post not found');
    return result.rows[0];
  },

  async removePost(id) {
    const result = await pool.query('DELETE FROM forum_posts WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Post not found');
    return true;
  },
};

module.exports = forumService;
