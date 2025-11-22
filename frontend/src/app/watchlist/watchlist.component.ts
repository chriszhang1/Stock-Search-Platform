import { Component, OnInit } from '@angular/core';
import { StockService } from '../services/stock.service';
import { Router } from '@angular/router'; // Ensure the path is correct

@Component({
  selector: 'app-watchlist',
  templateUrl: './watchlist.component.html',
  styleUrls: ['./watchlist.component.css']
})

export class WatchlistComponent implements OnInit {
  watchlist: any[] = [];
  isLoading = false; // Assumes this is already populated with your initial data

  constructor(private stockService: StockService, private router: Router) {}

  ngOnInit() {
    this.isLoading = true;
    this.loadWatchlist();
    this.isLoading = false;
  }

  loadWatchlist() {
    this.stockService.getWatchlist().subscribe(watchlist => {
      // Assuming watchlist is an array of stock symbols
      watchlist.forEach((stock: any) => {
        this.fetchStockDetails(stock);
      });
    });
  }

  fetchStockDetails(stock: any) {
    this.stockService.getStockQuote(stock.symbol).subscribe(quoteData => {
      // Add the quote data to the stock object
      stock.quote = quoteData;
      // Update the watchlist array to trigger change detection
      this.watchlist = [...this.watchlist, stock];
    });
  }

  removeFromWatchlist(symbol: string) {
    this.stockService.removeStockFromWatchlist(symbol).subscribe(() => {
      // Update the local state to reflect the change
      this.watchlist = this.watchlist.filter(stock => stock.symbol !== symbol);
    }, error => {
      console.error('Error removing stock from watchlist:', error);
    });
  }

  navigateToTicker(ticker: string) {
    this.stockService.fetchAll(ticker).subscribe(response => { 
        this.router.navigate([`/search/${ticker}`]);
    });
  }
}
