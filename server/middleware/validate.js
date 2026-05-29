// Returns middleware that checks req.body for required fields.
// Usage: router.post('/route', requireFields('title', 'content'), handler)
function requireFields(...fields) {
  return (req, res, next) => {
    const missing = fields.filter((f) => {
      const value = req.body[f];
      return value === undefined || value === null || String(value).trim() === '';
    });

    if (missing.length > 0) {
      return res.status(400).json({
        error: `Missing required fields: ${missing.join(', ')}`,
      });
    }

    next();
  };
}

module.exports = { requireFields };
