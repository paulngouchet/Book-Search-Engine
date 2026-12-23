# Book Search Engine with Node.js, Vue.js and Elasticsearch

Type a sentence and get the books with the closest description. Click on a book to see it with the similar ones.

## What is in the folders
| Path | What |
|---|---|
| `index.js` | server: 2 pages and `/search` |
| `elastic.js` | calls to Elasticsearch |
| `data.js`, `search.json` | import of the 315 books |
| `views/template.html` | search page |
| `views/template2.html` | page of one book |
| `public/images/` | pictures of the pages |
| `tests/` | tests with a fake Elasticsearch |
| `views/index.html`, `views/css`, `views/js`, `views/scss`, `cities.json`, `gift.json`, `file.json`, `file2.json`, `imperfection.json` | not used by the app |

## What you need
- Node 20 or newer
- Elasticsearch 7 or newer

## Install and run
Start Elasticsearch, then:
```
npm install
node data.js
node index.js
```
`node data.js` is needed only once. Open http://localhost:3001. It was tried with a fake Elasticsearch, not with a real one.

| Setting | For | Example |
|---|---|---|
| `ELASTICSEARCH_URL` | `http://localhost:9200` when empty | `http://localhost:9200` |
| `ELASTICSEARCH_API_KEY` | when the security of Elasticsearch is on | `your-api-key` |
| `PORT` | 3001 when empty | `3001` |

## Tests
```
npm test
```

## How it works
```
page -> /search?q=text -> Elasticsearch match on the description -> 200 books maximum -> one card per book
```
The page of a book searches its whole description: the first result is the book, the others are the similar ones.

## Known limits
- It compares words, not the meaning: "car" does not find "automobile".
- The search looks only in the description, not in the title or the author.
- The pictures of the books come from Google Books, they can disappear.

## State
Personal project of 2020, not in use.

## Credits
- Built from the tutorial "Build a real-time search engine with Node, Vue and Elasticsearch" of scotch.io.
- The demo in `views/index.html` comes from CodePen, see `views/license.txt`.
