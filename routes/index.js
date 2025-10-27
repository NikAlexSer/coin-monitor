var express = require('express');
var router = express.Router();
var collector = require('../scripts/data-collector');
var tickerApiUrl = "https://blockchain.info/ticker";

console.log(collector)
collector.refreshBitcoinPrices(tickerApiUrl)

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Coin Monitor', price: price });
});

module.exports = router;
