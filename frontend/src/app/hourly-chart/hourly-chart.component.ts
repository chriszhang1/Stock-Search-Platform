import { Component, OnInit } from '@angular/core';
import * as Highcharts from 'highcharts';
import { StockService } from '../services/stock.service';

@Component({
  selector: 'app-hourly-chart',
  templateUrl: './hourly-chart.component.html',
  styleUrl: './hourly-chart.component.css'
})
export class HourlyChartComponent implements OnInit {
  Highcharts: typeof Highcharts = Highcharts;
  chartOptions: Highcharts.Options = {};
  displayFlag = false;

  constructor(private stockService: StockService) {}

  ngOnInit() {
    this.stockService.getStockDetails().subscribe(stockDetails => {
      if (stockDetails && stockDetails.hourlyData && stockDetails.hourlyData.results) {
        this.displayFlag = true;
        this.chartOptions = {
          title: {
            text: `${stockDetails.hourlyData.ticker} Hourly Price Variation`
          },
          xAxis: {
            type: 'datetime'
          },
          yAxis: {
            title: {
                text: 'Price'
            }
          },
          series: [{
            data: stockDetails.hourlyData.results.map((detail: any) => ({
              x: detail.t,
              y: detail.c
            })),
            type: 'line',
            name: `${stockDetails.hourlyData.ticker} Stock Price`
          }]
        };
      }
    });
  }
}
