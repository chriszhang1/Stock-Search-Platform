import { Component, OnInit } from '@angular/core';
import * as Highcharts from 'highcharts';
import { StockService } from '../services/stock.service';

@Component({
  selector: 'app-trend-chart',
  templateUrl: './trend-chart.component.html',
  styleUrl: './trend-chart.component.css'
})
export class TrendChartComponent implements OnInit {
  Highcharts: typeof Highcharts = Highcharts;
  chartOptions: Highcharts.Options = {};
  displayFlag = false;

  constructor(private stockService: StockService) {}

  ngOnInit(): void {
      this.stockService.getStockDetails().subscribe(stockDetails => {
        if (stockDetails && stockDetails.trendData) {
          this.displayFlag = true;
          this.chartOptions = {
            chart: {
              type: 'column'
            },
            title: {
              text: 'Recommendation Trends'
            },
            xAxis: {
              categories: stockDetails.trendData.period
            },
            yAxis: {
              min: 0,
              title: {
                text: '#Analysis'
              }
            },
            
            tooltip: {
              headerFormat: '<b>{point.x}</b><br/>',
              pointFormat: '{series.name}: {point.y}'
            },
            plotOptions: {
              column: {
                stacking: 'normal',
                dataLabels: {
                  enabled: true
                }
              }
            },
            series: [{
              data: stockDetails.trendData.strongBuy,
              type: 'column',
              name: 'Strong Buy'
            }, {
              data: stockDetails.trendData.buy,
              type: 'column',
              name: 'Buy'
            }, {
              data: stockDetails.trendData.hold,
              type: 'column',
              name: 'Hold'
            }, {
              data: stockDetails.trendData.sell,
              type: 'column',
              name: 'Sell'
            }, {
              data: stockDetails.trendData.strongSell,
              type: 'column',
              name: 'Strong Sell'
            }]
          };
        }
      });
  }
}
