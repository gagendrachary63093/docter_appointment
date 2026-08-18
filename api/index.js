const app = require('../server/server');
const { initializeDatabase } = require('../server/database');

let dbInitPromise = null;

module.exports = async (req, res) => {
  if (!dbInitPromise) {
    dbInitPromise = initializeDatabase().catch((err) => {
      console.error('Vercel Serverless DB Init Error:', err);
      dbInitPromise = null;
      throw err;
    });
  }

  try {
    await dbInitPromise;
  } catch (err) {
    return res.status(500).json({ error: 'Database initialization failed on serverless instance.' });
  }

  return app(req, res);
};
