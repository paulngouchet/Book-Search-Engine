// Load the books of search.json in Elasticsearch, run once by hand with node data.js
// Running it twice adds every book twice, there is no id
const elasticsearch = require('elasticsearch');
// Same local Elasticsearch as index.js
const client = new elasticsearch.Client({
   hosts: [ 'http://localhost:9200']
});

// Only a message in the log, the import goes on even when Elasticsearch is down
client.ping({
     requestTimeout: 30000,
 }, function(error) {
     if (error) {
         console.error('elasticsearch cluster is down!');
     } else {
         console.log('Everything is ok');
     }
 });

 // Gives an error when the index already exists, the import still works
 client.indices.create({
     index: 'book5'
 }, function(error, response, status) {
     if (error) {
         console.log(error);
     } else {
         console.log("created new index", response);
     }
 });


// The variable name comes from the tutorial, this is the list of books {text, thumbnail}
const cities = require('./search.json');
// The bulk format needs 2 lines per book: where to put it, then the book
var bulk = [];
cities.forEach(city =>{
  bulk.push({index:{
                _index:"book5",
                _type:"book5s_list",
            }

        })
  bulk.push(city)
})


client.bulk({body:bulk}, function( err, response  ){
        if( err ){
            // .red and .green need the colors package, without it they print undefined
            console.log("Failed Bulk operation".red, err)
        } else {
            // bulk.length is 2 times the number of books
            console.log("Successfully imported %s".green, bulk.length);
        }
    });
