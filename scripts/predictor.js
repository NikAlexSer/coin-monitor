const K = 10;
const QUERY_RANGE = 180;
const { forEach } = require('p-iteration');

let predictor = {},
    fs = require('fs'),
    fetch = require('node-fetch'),
    currentPriceUrl = 'https://api.coindesk.com/v1/bpi/currentprice.json',
    historicalPriceUrl = 'https://api.coindesk.com/v1/bpi/historical/close.json';


predictor.getPriceAtDate = async function(date) {
    const results = await fetch(historicalPriceUrl+'?start='+date+'&end='+date);
    const resultsJson = await results.json();

    console.log(resultsJson.bpi[date]);
    predictor.price = resultsJson.bpi[date];
    return resultsJson.bpi[date]
};

predictor.dateFormatter = function(day, month, year) {
    let date = new Date();

    date.setMonth(month);
    date.setDate(day);
    date.setFullYear(year);
    let dateFormatted = date.toISOString().split('T')[0];
    predictor.date = dateFormatted;
    predictor.dateNotFormated = date;
    //console.log(dateFormatted);
    return date;
};

predictor.queryChartHistory = async function (chartsApiUrl, nDays) {

    let nDaysBack = predictor.dateFormatter(predictor.day, predictor.month, predictor.year);
    //console.log(nDaysBack, predictor.dateNotFormated)
    nDaysBack.setDate(nDaysBack.getDate() - (nDays+1));
    nDaysBack = nDaysBack.toISOString().split('T')[0];

    let nMonthsBack = predictor.dateFormatter(predictor.day, predictor.month, predictor.year);
    //console.log(nMonthsBack, predictor.dateNotFormated)
    nMonthsBack.setDate(nMonthsBack.getDate() - (nDays+1) - QUERY_RANGE);
    nMonthsBack = nMonthsBack.toISOString().split('T')[0];

    let today = predictor.dateFormatter(predictor.day, predictor.month, predictor.year);
    //console.log(today, predictor.dateNotFormated)
    today.setDate(today.getDate() - 1);
    today = today.toISOString().split('T')[0];

    const results = await fetch(chartsApiUrl+'?start='+nMonthsBack+'&end='+nDaysBack);
    const resultsJson = await results.json();

    const fullResults = await fetch(chartsApiUrl+'?start='+nMonthsBack+'&end='+today);
    this.coinDeskApiResults = await fullResults.json();

    //console.log(resultsJson);

    let currentPrice = predictor.price
    const similarities = await calculateSimilarity(resultsJson, currentPrice);
    //console.log(predictor.price)
    //console.log(similarities)
    const kNearest = await getNearestNeighbours(similarities);
    //console.log(kNearest);

    //console.log(predictor.coinDeskApiResults)
    const finalResults = await getFinalResults(kNearest,nDays);
    //console.log(finalResults);

    return finalResults;
}

async function calculateSimilarity(data, currentBTCValue) {
    let similarities = [];
    Object.keys(data.bpi).forEach( (key,index) => {
        let similarity = {
            date: key,
            similarityScore: currentBTCValue - data.bpi[key]
        };
        similarities.push(similarity);
    });
    return similarities;
}

async function getNearestNeighbours(similarities) {
    let absSimilarities = [];
    similarities.forEach( (similarity) => {
        absSimilarities.push({
            date: similarity.date,
            similarityScore: Math.abs(similarity.similarityScore)
        })
    });
    absSimilarities = absSimilarities.sort(function(a,b) {
        return (a.similarityScore > b.similarityScore) ? 1 : ((b.similarityScore > a.similarityScore) ? -1 : 0);
    });
    let kNearest = [];
    for(let i = 0; i < K; i++) {
        kNearest.push(absSimilarities[i].date);
    }
    return kNearest;
}

async function getFinalResults(kNearest,nDays) {
    let finalResults = [];
    let finalResult = {};

    await forEach(kNearest, async(date) => {
        let dateTime = new Date(date);
        let pastDate = dateTime.toISOString().split('T')[0];

        let futureDate = new Date(date);
        futureDate.setDate(futureDate.getDate() + nDays);
        futureDate = futureDate.toISOString().split('T')[0];

        let valueForThatDay = predictor.coinDeskApiResults.bpi[pastDate];
        let valueForFutureDay = predictor.coinDeskApiResults.bpi[futureDate];

        finalResult = {
            start: valueForThatDay,
            end: valueForFutureDay
        };

        finalResults.push(finalResult);
    });
    return finalResults;
}

predictor.calculatePrediction = async function (data,currentBitcoinValue) {
    let finalPredictionData = {
        raw: 0,
        percentage: 0,
        positive: '',
        finalValue: 0
    }
    let sum = 0;
    await forEach(data, async (value) => {
        sum += value.end - value.start;
    })

    sum = sum / K;
    finalPredictionData.raw = sum;
    finalPredictionData.finalValue = currentBitcoinValue + sum;
    finalPredictionData.positive = sum > 0 ? 'true' : 'false';
    finalPredictionData.percentage = ((finalPredictionData.finalValue - currentBitcoinValue) / currentBitcoinValue) * 100;
    return finalPredictionData;
}


module.exports = predictor;
