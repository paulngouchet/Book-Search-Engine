// Web server of the book search engine, port 3001: gives the 2 pages and sends the searches to Elasticsearch
// Started with node index.js, data.js must run once before to fill the index book5
const elasticsearch = require('elasticsearch');
const client = new elasticsearch.Client({
   hosts: [ 'http://localhost:9200']
});
const express = require( 'express' );
const app     = express();
const bodyParser = require('body-parser')
const path    = require( 'path' );
// Text of the last book clicked, shared by all the visitors
var current_book;

// Only a message in the log, the server starts even when Elasticsearch is down
client.ping({
     requestTimeout: 30000,
 }, function(error) {
     if (error) {
         console.error('elasticsearch cluster is down!');
     } else {
         console.log('Everything is ok');
     }
 });

// bodyParser is not used by the routes below, they are all GET
app.use(bodyParser.json())
app.set( 'port', process.env.PORT || 3001 );
// Pictures of the public folder
app.use( express.static( path.join( __dirname, 'public' )));

// Every website can call this server from the browser
app.use(function(req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header('Access-Control-Allow-Methods', 'PUT, GET, POST, DELETE, OPTIONS');
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
});

// Home page with the search box
app.get('/', function(req, res){
  res.sendFile('template.html', {
     root: path.join( __dirname, 'views' )
   });
})

// Page of one book, color is the text of the book clicked on the home page
app.get('/v2', function(req, res){
  //console.log("i was clicked Billi")
  current_book = req.query.color
  console.log(current_book)
  res.sendFile('template2.html', {
     root: path.join( __dirname, 'views' )
   });
})

app.get('/current', function(req, res){
  console.log(current_book)
  console.log("displaying the new boook")
  res.send(current_book)
})

// Search in the field text, q is what the user typed. Returns the raw Elasticsearch hits
app.get('/search', function (req, res){
  let body = {
    // 200 books maximum
    size: 200,
    from: 0,
    query: {
      match: {
          text: {
               "query" : req.query['q']

           }
      }
    }
  }

  client.search({index:'book5',  body:body, type:'book5s_list'})
  .then(results => {
    console.log(results.hits.hits)
    res.send(results.hits.hits);

  })
  // The page receives an empty list when Elasticsearch has a problem
  .catch(err=>{
    console.log(err)
    res.send([]);
  });

})

app .listen( app.get( 'port' ), function(){
  console.log( 'Express server listening on port ' + app.get( 'port' ));
} );
