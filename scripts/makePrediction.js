let fs = require('fs'),
    fetch = require('node-fetch'),
    currentPriceUrl = 'https://api.coindesk.com/v1/bpi/currentprice.json',
    historicalPriceUrl = 'https://api.coindesk.com/v1/bpi/historical/close.json';

async function getPriceAtDate(date) {
    const results = await fetch(historicalPriceUrl+'?start='+date+'&end='+date);
    const resultsJson = await results.json();

    console.log(resultsJson.bpi[date])
}

getPriceAtDate('2018-05-01');


const K = 10;
const QUERY_RANGE = 60;
const { forEach } = require('p-iteration');

let currentPrice = 0;

function getCurrentPrice(currentPriceUrl) {
    const request = async (currentPriceUrl) => {
        let results = await fetch(currentPriceUrl);

        results = await results.json();
        currentPrice = results.bpi.USD.rate_float;
        console.log(currentPrice)
    };

    request(currentPriceUrl);
}

getCurrentPrice(currentPriceUrl);

async function queryChartHistory(chartsApiUrl, nDays) {

    let nDaysBack = new Date();
    nDaysBack.setDate(nDaysBack.getDate() - (nDays+1));
    nDaysBack = nDaysBack.toISOString().split('T')[0];

    let nMonthsBack = new Date();
    nMonthsBack.setDate(nMonthsBack.getDate() - (nDays+1) - QUERY_RANGE);
    nMonthsBack = nMonthsBack.toISOString().split('T')[0];

    let today = new Date();
    today.setDate(today.getDate() - 1);
    today = today.toISOString().split('T')[0];

    const results = await fetch(chartsApiUrl+'?start='+nMonthsBack+'&end='+nDaysBack);
    const resultsJson = await results.json();

    const fullResults = await fetch(chartsApiUrl+'?start='+nMonthsBack+'&end='+today);
    this.coinDeskApiResults = await fullResults.json();

    //console.log(resultsJson);

    const similarities = await calculateSimilarity(resultsJson, currentPrice);
    const kNearest = await getNearestNeighbours(similarities);
    const finalResults = await getFinalResults(kNearest,nDays);
    console.log(kNearest);
    console.log(finalResults);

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

        let valueForThatDay = this.coinDeskApiResults.bpi[pastDate];
        let valueForFutureDay = this.coinDeskApiResults.bpi[futureDate];

        finalResult = {
            start: valueForThatDay,
            end: valueForFutureDay
        };

        finalResults.push(finalResult);
    });
    return finalResults;
}

async function calculatePrediction(data,currentBitcoinValue) {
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

function run() {
    queryChartHistory(historicalPriceUrl, 1)
        .then( (finalResults) => {
            return calculatePrediction(finalResults, currentPrice);
        })
        .then( (prediction) => {
            this.prediction = prediction;

            console.log('Time of prediction: '+new Date().getHours()+':'+new Date().getMinutes());
            console.log('Prediction for the next '+1+' days is: '+this.prediction.finalValue);
            if(this.prediction.positive == 'true') {
                console.log('Gain: '+this.prediction.raw);
                console.log('Gain prctg: '+this.prediction.percentage);
            }
            else {
                console.log('Loss: '+this.prediction.raw);
                console.log('Loss prctg: '+this.prediction.percentage);
            }
        })
}

getPriceAtDate('2018-05-01')

run()