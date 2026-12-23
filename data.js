// Puts the books of search.json in Elasticsearch: node data.js
const crypto = require('crypto');
const elastic = require('./elastic');
const cities = require('./search.json');

var bulk = [];
cities.forEach(city =>{
  // Id made from the text, running the import again updates the book instead of adding it twice
  bulk.push({index:{ _id: crypto.createHash('sha1').update(city.text).digest('hex') }})
  bulk.push(city)
})

async function run() {
  await elastic.createIndex();
  const response = await elastic.bulk(bulk);
  // Elasticsearch answers without an error even when some books were refused
  if( response.errors ) throw new Error("Some books were not imported: " +
    JSON.stringify(response.items.filter(item => item.index.error).slice(0, 5)));
  // 2 lines per book in bulk
  console.log("Successfully imported %s", bulk.length / 2);
}

run().catch(err => {
  console.error("Import:", err.message);
  process.exitCode = 1;
});
