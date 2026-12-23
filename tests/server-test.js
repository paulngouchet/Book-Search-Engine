// The real server and the real import, with a fake Elasticsearch
const assert = require('assert');
const http = require('http');
const path = require('path');
const { execFile } = require('child_process');
const { describe, it, before, after } = require('node:test');

let books = {}, seen = [], created = false, answer = 200;
const elastic = http.createServer((req, res) => {
  let body = '';
  req.on('data', d => body += d).on('end', () => {
    seen.push(req.method + ' ' + req.url);
    const send = (status, json) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(json)); };
    if (answer !== 200) return send(answer, { error: { type: 'broken' } });
    if (req.method === 'PUT') {
      if (created) return send(400, { error: { type: 'resource_already_exists_exception' } });
      created = true;
      return send(200, {});
    }
    if (req.url.endsWith('/_bulk')) {
      assert.ok(body.endsWith('\n'));
      const lines = body.trim().split('\n').map(JSON.parse);
      for (let i = 0; i < lines.length; i += 2) books[lines[i].index._id] = lines[i + 1];
      return send(200, { errors: false, items: [] });
    }
    const words = JSON.parse(body).query.match.text.query;
    send(200, { hits: { hits: Object.values(books).filter(b => b.text.includes(words)).map(b => ({ _source: b })) } });
  });
});

describe('book search', function() {
  let server, base;
  before(async function() {
    await new Promise(r => elastic.listen(0, '127.0.0.1', r));
    process.env.ELASTICSEARCH_URL = 'http://127.0.0.1:' + elastic.address().port;
    process.env.PORT = '0';
    server = require('../index');
    if (!server.listening) await new Promise(r => server.once('listening', r));
    base = 'http://127.0.0.1:' + server.address().port;
  });
  after(() => { server.close(); elastic.close(); });

  const load = () => new Promise(r => execFile(process.execPath, [path.join(__dirname, '../data.js')], (err, out, errors) => r({ code: err ? err.code : 0, out, errors })));

  it('imports the books, 2 times gives the same books', async function() {
    assert.match((await load()).out, /imported 315/);
    const count = Object.keys(books).length;
    assert.strictEqual((await load()).code, 0);
    assert.strictEqual(Object.keys(books).length, count);
  });

  it('finds a book and ignores what is not a text', async function() {
    const text = Object.values(books)[0].text;
    const found = await (await fetch(base + '/search?' + new URLSearchParams({ q: text }))).json();
    assert.strictEqual(found[0]._source.text, text);
    seen = [];
    for (const q of ['', '?q=', '?q[a]=b']) assert.deepStrictEqual(await (await fetch(base + '/search' + q)).json(), []);
    assert.deepStrictEqual(seen, []);
  });

  it('says when Elasticsearch has a problem', async function() {
    answer = 500;
    const reply = await fetch(base + '/search?q=a');
    assert.strictEqual(reply.status, 502);
    assert.strictEqual(reply.headers.get('access-control-allow-origin'), null);
    const run = await load();
    assert.strictEqual(run.code, 1);
    assert.match(run.errors, /answered 500/);
    answer = 200;
  });
});
