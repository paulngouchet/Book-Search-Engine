// Calls to Elasticsearch 7, 8 or 9. Used by index.js (search) and data.js (import)
const URL_BASE = (process.env.ELASTICSEARCH_URL || 'http://localhost:9200').replace(/\/$/, '');
const INDEX = 'book5';

async function call(method, path, body, type) {
  const headers = { 'Content-Type': type || 'application/json' };
  // Elasticsearch 8 and 9 ask for a key when their security is on
  if (process.env.ELASTICSEARCH_API_KEY) headers.Authorization = 'ApiKey ' + process.env.ELASTICSEARCH_API_KEY;
  const answer = await fetch(URL_BASE + path, { method, headers, body, signal: AbortSignal.timeout(30000) });
  const json = await answer.json();
  if (!answer.ok) throw Object.assign(new Error('Elasticsearch answered ' + answer.status), { type: json.error && json.error.type });
  return json;
}

exports.search = async function (text) {
  const query = { size: 200, from: 0, query: { match: { text: { query: text } } } };
  return (await call('POST', '/' + INDEX + '/_search', JSON.stringify(query))).hits.hits;
};

// Creates the index, or keeps the one already there
exports.createIndex = async function () {
  try {
    await call('PUT', '/' + INDEX);
  } catch (err) {
    if (err.type !== 'resource_already_exists_exception') throw err;
  }
};

// lines: one line that says where, then the book, and so on. Every line ends with a newline
exports.bulk = lines => call('POST', '/' + INDEX + '/_bulk', lines.map(line => JSON.stringify(line) + '\n').join(''), 'application/x-ndjson');
