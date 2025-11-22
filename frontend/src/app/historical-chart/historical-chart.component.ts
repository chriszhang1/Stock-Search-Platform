import { Component, OnInit } from '@angular/core';
import * as Highcharts from 'highcharts/highstock';
import sma from 'highcharts/indicators/indicators';
import vbp from 'highcharts/indicators/volume-by-price';
import HC_exporting from 'highcharts/modules/exporting';
import more from 'highcharts/highcharts-more';
import { StockService } from '../services/stock.service';
sma(Highcharts);
vbp(Highcharts);
HC_exporting(Highcharts);

// more(Highcharts);


@Component({
  selector: 'app-historical-chart',
  templateUrl: './historical-chart.component.html',
  styleUrls: ['./historical-chart.component.css']
})
export class HistoricalChartComponent implements OnInit {
  Highcharts: typeof Highcharts = Highcharts;
  chartOptions: Highcharts.Options = {};
  displayFlag = false;
  name: string = '';

  constructor(private stockService: StockService) {} // Inject your StockService

  ngOnInit() {
    this.stockService.getStockDetails().subscribe(stockDetails => {
      if (stockDetails && stockDetails.historicalData) {
        this.displayFlag = true;
        this.name = stockDetails.searchData.ticker;
        this.processData(stockDetails.historicalData.results);
      }
    });
  }

  processData(data: any[]) {
    const ohlc: any = [];
    const volume: any = [];
    const groupingUnits: [string, number[]][] = [
      ['week', [1]], 
      ['month', [1, 2, 3, 4, 6]]
    ];


    data.forEach((item) => {
      ohlc.push([
        item.t, // timestamp
        item.o, // open
        item.h, // high
        item.l, // low
        item.c  // close
      ]);

      volume.push([
        item.t, // timestamp
        item.v  // volume
      ]);
    });

    this.chartOptions = {
      rangeSelector: {
        enabled: true,
        selected: 1,
        inputEnabled: true,
        buttons: [{
          type: 'month',
          count: 1,
          text: '1m'
        }, {
          type: 'month',
          count: 3,
          text: '3m'
        }, {
          type: 'month',
          count: 6,
          text: '6m'
        }, {
          type: 'ytd',
          text: 'YTD'
        }, {
          type: 'year',
          count: 1,
          text: '1y'
        }, {
          type: 'all',
          text: 'All'
        }]
      },
      
      title: {
          text: `${this.name} Historical`
      },

      subtitle: {
          text: 'With SMA and Volume by Price technical indicators'
      },

      yAxis: [{
          startOnTick: false,
          endOnTick: false,
          labels: {
              align: 'right',
              x: -3
          },
          title: {
              text: 'OHLC'
          },
          opposite: true,
          height: '60%',
          lineWidth: 2,
          resize: {
              enabled: true
          }
      }, {
          labels: {
              align: 'right',
              x: -3
          },
          title: {
              text: 'Volume'
          },
          opposite: true,
          top: '65%',
          height: '35%',
          offset: 0,
          lineWidth: 2
      }],

      xAxis: {
          type: 'datetime',
          dateTimeLabelFormats: {
            day: '%e %b', // "28 May"
            month: '%b \'%y', // "May '24"
            year: '%Y' // "2024"
          }
      },

      tooltip: {
          split: true
      },

      plotOptions: {
          series: {
              dataGrouping: {
                  units: groupingUnits
              }
          }
      },

      series: [{
          type: 'candlestick',
          name: this.name,
          id: this.name,
          zIndex: 2,
          data: ohlc
      }, {
          type: 'column',
          name: 'Volume',
          id: 'volume',
          data: volume,
          yAxis: 1
      }, {
          type: 'vbp',
          linkedTo: this.name,
          params: {
              volumeSeriesID: 'volume'
          },
          dataLabels: {
              enabled: false
          },
          zoneLines: {
              enabled: false
          }
      }, {
          type: 'sma',
          linkedTo: this.name,
          zIndex: 1,
          marker: {
              enabled: false
          }
      }],

      navigator: {
        enabled: true
      }

    };
  }
}
