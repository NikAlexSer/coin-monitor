let predictor = require('./predictor.js'),
    currentPriceUrl = 'https://api.coindesk.com/v1/bpi/currentprice.json',
    historicalPriceUrl = 'https://api.coindesk.com/v1/bpi/historical/close.json';

console.log(predictor);

predictor.day = 25;
predictor.month = 4;
predictor.year = 2018;

predictor.dateFormatter(25, 4, 2018);
predictor.getPriceAtDate('2018-05-25').then(function() {
    console.log(predictor.date, predictor.price)
}).then(function() {
    console.log('STEP')
    return predictor.queryChartHistory(historicalPriceUrl, 1)
}).then(function (finalResults) {
    console.log(finalResults)
    return predictor.calculatePrediction(finalResults, predictor.price)
}).then( function(prediction) {
    predictor.prediction = prediction;
    console.log(prediction)

    console.log('Time of prediction: '+new Date().getHours()+':'+new Date().getMinutes());
    console.log('Current price ', predictor.price)
    console.log('Prediction for the next '+1+' days is: '+predictor.prediction.finalValue);
    if(predictor.prediction.positive == 'true') {
        console.log('Gain: '+predictor.prediction.raw);
        console.log('Gain prctg: '+predictor.prediction.percentage);
    }
    else {
        console.log('Loss: '+predictor.prediction.raw);
        console.log('Loss prctg: '+predictor.prediction.percentage);
    }
})

let lol = {}
lol.prediction = []
predictor.month = 3;
predictor.year = 2018;
let i = 1;

async function kek() {
    if(i > 30) {
        console.log(lol.prediction)
        return
    }
    let temp = [];
    predictor.dateFormatter(i, predictor.month, predictor.year);
    console.log('ZIGA', predictor.date)
    temp.push(predictor.date)
    predictor.getPriceAtDate(predictor.date).then(function() {
        console.log(predictor.date, predictor.price)
        temp.push(predictor.price)
    }).then(function() {
        return predictor.queryChartHistory(historicalPriceUrl, 1)
    }).then(function (finalResults) {
        return predictor.calculatePrediction(finalResults, predictor.price)
    }).then( function(prediction) {
        predictor.prediction = prediction;
        temp.push(predictor.prediction.finalValue)
        lol.prediction.push(temp)
        i++;
        kek()
    })
}
kek()



