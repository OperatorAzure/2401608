const express = require("express");
const path = require("path");
const { validateSearchTerm } = require("./validators/searchTerm");
const { recordSearch } = require("./db");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.static(path.join(__dirname, "..", "html")));

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

app.get("/search", (req, res) => {
  const result = validateSearchTerm(req.query.term);

  if (!result.valid) {
    // Failing the allowlist is treated as a rejected/attack input:
    // send the user back to the home page with a cleared form.
    return res.redirect("/");
  }

  // result.value is now a validated, trimmed, allowlisted search term.
  recordSearch(result.value);

  res.send(`<!DOCTYPE html>
<html>
<head><title>Search Results</title></head>
<body>
  <h1>Search Results</h1>
  <p>You searched for: ${escapeHtml(result.value)}</p>
  <a href="/"><button type="button">Back to home</button></a>
</body>
</html>`);
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Backend listening on port ${PORT}`);
  });
}

module.exports = app;
