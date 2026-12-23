// CodePen demo of the animated text, puts each letter in its own span. Not used by the search engine
$('.txt').html(function(i, html) {
  var chars = $.trim(html).split("");

  return '<span>' + chars.join('</span><span>') + '</span>';
});