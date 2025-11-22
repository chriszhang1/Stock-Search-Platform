import { Component, OnInit } from '@angular/core';
import * as Highcharts from 'highcharts';
import { StockService } from '../services/stock.service';

@Component({
  selector: 'app-eps-chart',
  templateUrl: './eps-chart.component.html',
  styleUrl: './eps-chart.component.css'
})
export class EpsChartComponent implements OnInit {
  Highcharts: typeof Highcharts = Highcharts;
  chartOptions: Highcharts.Options = {};
  displayFlag = false;

  constructor(private stockService: StockService) {}

  ngOnInit(): void {
      this.stockService.getStockDetails().subscribe(stockDetails => {
        if (stockDetails && stockDetails.epsData) {
          this.displayFlag = true;
          this.chartOptions = {
            chart: {
              type: 'spline'
            },
            title: {
              text: 'Historical EPS Surprises'
            },
            xAxis: {
              categories: stockDetails.epsData.map((item: any) => item.period),
              labels: {
                formatter: function() {
                  const item = stockDetails.epsData.find((d: any) => d.period === this.value);
                  return `<span>${this.value}</span><br/><span>Surprise: ${item ? item.surprise.toFixed(4) : ''}</span>`;
                },
                useHTML: true
              }
            },
            yAxis: {
              title: {
                text: 'Quarterly EPS'
              }
            },
            tooltip: {
              shared: true,
              pointFormat: '{series.name}: <b>{point.y}</b><br/>',
              xDateFormat: '%Y-%m-%d',
            },
            plotOptions: {
              spline: {
                marker: {
                  enabled: true
                }
              }
            },
            series: [{
              name: 'Actual',
              type: 'spline',
              data: stockDetails.epsData.map((item: any) => item.actual),
              color: 'blue', // or any other color you prefer
              marker: {
                symbol: 'circle'
              }
            }, {
              name: 'Estimate',
              type: 'spline',
              data: stockDetails.epsData.map((item: any) => item.estimate),
              color: 'darkblue', // or any other color you prefer
              marker: {
                symbol: 'diamond'
              }
            }],
            responsive: {
              rules: [{
                condition: {
                  maxWidth: 500
                },
                chartOptions: {
                  legend: {
                    layout: 'horizontal',
                    align: 'center',
                    verticalAlign: 'bottom'
                  }
                }
              }]
            }
          };
        }
      });
  }

}
