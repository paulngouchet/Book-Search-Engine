const express = require( 'express' );
const app     = express();
const path    = require( 'path' );
const elastic = require( './elastic' );

app.set( 'port', process.env.PORT || 3001 );
app.use( express.static( path.join( __dirname, 'public' )));

app.get('/', function(req, res){
  res.sendFile('template.html', {
     root: path.join( __dirname, 'views' )
   });
})

app.get('/v2', function(req, res){
  // The page reads the book in its own url (color). It was kept in a global variable here
  // and returned by /current, so 2 visitors received the book of the other one
  //console.log("i was clicked Billi")
  res.sendFile('template2.html', {
     root: path.join( __dirname, 'views' )
   });
})

app.get('/search', function (req, res){
  // ?q[a]=b gives an object and not a text, Elasticsearch must only receive a text
  if (typeof req.query['q'] !== 'string' || req.query['q'].trim() === '') {
    return res.send([]);
  }
  elastic.search(req.query['q'])
  .then(results => {
    res.send(results);
  })
  .catch(err=>{
    // 502 so the page can tell a problem from a search without result
    console.log(err)
    res.status(502).send([]);
  });

})

const server = app.listen( app.get( 'port' ), function(){
  console.log( 'Express server listening on port ' + server.address().port );
} );
module.exports = server;
