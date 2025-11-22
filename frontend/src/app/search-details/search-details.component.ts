// search-details.component.ts
import { Component, OnInit } from '@angular/core';
import { StockService } from '../services/stock.service';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-search-details',
  templateUrl: './search-details.component.html',
  styleUrls: ['./search-details.component.css']
})

export class SearchDetailsComponent implements OnInit {
  stockDetails: any = null;
  active = 1;
  selectedNews: any = null;
  newsData: Array<any> = [];
  isInWatchlist: boolean = false;
  isInPortfolio: boolean = false;
  buyQuantity: number = 0;
  sellQuantity: number = 0;
  balance: number = 0;
  stockQuantity: number = 0;
  showBuyAlert = false; 
  showSellAlert = false; 
  alertMessage = '';

  constructor(private stockService: StockService, private route: ActivatedRoute, private router: Router) { }

  ngOnInit(): void {
    this.stockService.getStockDetails().subscribe(data => {;
      this.stockDetails = data;
      this.isInWatchlist = this.stockDetails.isInWatchlist;
      this.isInPortfolio = this.stockDetails.isInPortfolio;
      this.newsData = this.stockDetails.newsData;
      if (this.newsData) {
        this.newsData = this.newsData.filter(news => news.headline && news.image);
        if (this.newsData.length > 20) {
          this.newsData = this.newsData.slice(0, 20);
        }
      }
      console.log('stockDetails:', this.stockDetails);
    });
    this.loadBalance();
    this.loadStockQuantity();
    console.log(this.stockQuantity);
  }

  toggleWatchlistStatus(searchData: any) {
    if (this.isInWatchlist) {
      this.stockService.removeStockFromWatchlist(searchData.ticker).subscribe(() => {
        this.isInWatchlist = false;
        this.stockService.setIsInWatchlist(false);
        // Handle UI update or show a message
      });
    } else {
      this.stockService.addStockToWatchlist(searchData.ticker, searchData.name).subscribe(() => {
        this.isInWatchlist = true;
        this.stockService.setIsInWatchlist(true);
        // Handle UI update or show a message
      });
    }
  }

  navigateToTicker(ticker: string) {
    this.stockService.fetchAll(ticker).subscribe(response => { 
        this.router.navigate([`/search/${ticker}`]);
    });
  }

  isMarketOpen(): boolean {
    const currentTime = Math.floor(Date.now() / 1000); // Current time in Unix timestamp (seconds)
    const lastUpdateTime = this.stockDetails.quoteData?.t; // Last update time in Unix timestamp (seconds)
    const timeDifference = currentTime - lastUpdateTime; // Difference in seconds
    return timeDifference <= 300; // 300 seconds = 5 minutes
  }

  selectNews(news: any): void {
    console.log('news:', news);
    this.selectedNews = news;
  }

  loadBalance(): void {
    this.stockService.getBalance().subscribe(balance => {
      console.log('balance:', balance);
      this.balance = balance;
    });
  }

  loadStockQuantity(): void {
    this.stockService.getStockQuantity(this.stockDetails.searchData.ticker).subscribe(stockQuantity => {
      console.log('stockQuantity:', stockQuantity);
      this.stockQuantity = stockQuantity;
    });
  }

  buyStock(ticker: string, quantity: number, price: number): void {
    this.stockService.buyStock(ticker, quantity, price).subscribe(() => {
      console.log('Stock bought successfully');
      this.loadBalance();
      this.loadStockQuantity();
      this.stockService.checkStockInPortfolio(ticker).subscribe(isInPortfolio => {
        this.isInPortfolio = isInPortfolio;
      });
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
      this.loadBalance();
      this.loadStockQuantity();
      this.stockService.checkStockInPortfolio(ticker).subscribe(isInPortfolio => {
        this.isInPortfolio = isInPortfolio;
      });
      // show a self closing success alert
      this.showSellAlert = true;
      this.alertMessage = `${ticker} sold successfully!`;
      setTimeout(() => {
        this.showSellAlert = false;
        this.alertMessage = '';
      }, 5000);
    });
  }

  calculateBuyTotal(): number {
    return this.buyQuantity * (this.stockDetails.quoteData?.c || 0);
  }

  calculateSellTotal(): number { 
    return this.sellQuantity * (this.stockDetails.quoteData?.c || 0);
  }

  shareOnTwitter() {
    const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(this.selectedNews.headline)}&url=${encodeURIComponent(this.selectedNews.url)}`;
    window.open(tweetUrl, '_blank');
  }

  getEncodedUrl(url: string): string {
    return encodeURIComponent(url);
  }

}
