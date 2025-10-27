// ?start=2013-09-01&end=2013-09-05 for historical

let currentPriceUrl = 'https://api.coindesk.com/v1/bpi/currentprice.json',
    historicalPriceUrl = 'https://api.coindesk.com/v1/bpi/historical/close.json',
    fetch = require('node-fetch'),
    fs = require('fs');

function dateNowFormatter() {
    let dateNow = new Date(),
        currentDay = dateNow.getDate() > 9 ? dateNow.getDate() : '0' + dateNow.getDate(),
        currentMonth = (dateNow.getMonth() + 1) > 9 ? (dateNow.getMonth() + 1) : '0' + (dateNow.getMonth() + 1),
        currentYear = dateNow.getFullYear(),
        currendDate = currentYear + '-' + currentMonth + '-' + currentDay;

    return currendDate;
}

function getCurrentPrice(currentPriceUrl) {
    const request = async (currentPriceUrl) => {
        let results = await fetch(currentPriceUrl),
            btcPrice = {};
        results = await results.json();
        btcPrice.usd = results.bpi.USD.rate_float;
        console.log(btcPrice)

        fs.writeFile('../data/bitcoinLastPrice.json', JSON.stringify(btcPrice));
    };

    request(currentPriceUrl);
}

/*
    startDate = '2016-09-01'
    endDate = '2018-05-01'
*/
function getHistoricalPrice(historicalPriceUrl, startDate) {
    let endDate = dateNowFormatter(),
        urlParams = '?start=' + startDate + '&end=' + endDate,
        url = historicalPriceUrl + urlParams;


    console.log(endDate)
    const request = async (url) => {
        let results = await fetch(url);
        results = await results.json();

        fs.writeFile('../data/bitcoinHistorical.json', JSON.stringify(results.bpi));
    };

    request(url);
}

getHistoricalPrice(historicalPriceUrl, '2016-09-01');
getCurrentPrice(currentPriceUrl);