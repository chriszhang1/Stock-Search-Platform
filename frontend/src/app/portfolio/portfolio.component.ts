import { Component, OnInit } from '@angular/core';
import { StockService } from '../services/stock.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-portfolio',
  templateUrl: './portfolio.component.html',
  styleUrl: './portfolio.component.css'
})
export class PortfolioComponent implements OnInit {
  stockQuantity: number = 0;
  portfolio: any[] = []; 
  balance: number = 0;
  showBuyAlert = false; 
  showSellAlert = false;
  alertMessage = '';
  buyQuantity: number = 0;
  sellQuantity: number = 0;
  isLoading = false;

  constructor(private stockService: StockService, private router: Router) {}

  ngOnInit() {
    this.isLoading = true;
    this.loadPortfolio();
    this.loadBalance();
    this.isLoading = false;
  }

  loadPortfolio() {
    this.stockService.getPortfolio().subscribe(portfolio => {
      this.portfolio = [];
      portfolio.forEach((stock: any) => {
        this.fetchStockDetails(stock);
      });
    });
  }

  loadBalance(): void {
    this.stockService.getBalance().subscribe(balance => {
      console.log('balance:', balance);
      this.balance = balance;
    });
  }

  fetchStockDetails(stock: any) {
    this.stockService.getStockQuote(stock.symbol).subscribe(quoteData => {
      // Add the quote data to the stock object
      stock.quote = quoteData;
      // Update the watchlist array to trigger change detection
      this.portfolio = [...this.portfolio, stock];
      
    });
  }

  buyStock(ticker: string, quantity: number, price: number): void {
    this.stockService.buyStock(ticker, quantity, price).subscribe(() => {
      console.log('Stock bought successfully');
      this.loadPortfolio();
      this.loadBalance();
      // show a self closing success alert
      this.showBuyAlert = true;
      this.alertMessage = `${ticker} bought successfully!`;
      setTimeout(() => {
        this.showBuyAlert = false;
        this.alertMessage = '';
      }, 5000);
    });
  }

  sellStock(ticker: string, quantity: number, price: number): void {
    this.stockService.sellStock(ticker, quantity, price).subscribe(() => {
      console.log('Stock sold successfully');
      this.loadPortfolio();
      this.loadBalance();
      // show a self closing success alert
      this.showSellAlert = true;
      this.alertMessage = `${ticker} sold successfully!`;
      setTimeout(() => {
        this.showSellAlert = false;
        this.alertMessage = '';
      }, 5000);
    });
  }

}
