import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, interval, timer, forkJoin, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { map, startWith, switchMap, catchError, tap } from 'rxjs/operators';

interface StockData {
  searchData: any;
  quoteData: any;
  peerData: any; // This might be an array or object containing peer data
  hourlyData: any;
  newsData: any; // Assuming this could be an array or similar
  historicalData: any;
  insiderData: any;
  trendData: any;
  epsData: any;
  isInWatchlist: any,
  isInPortfolio: any, 
  isDetailLoading: any // This might be an array or object containing historical data
}

@Injectable({
  providedIn: 'root'
})
export class StockService {
  public stockDetailsSubject = new BehaviorSubject<StockData>({
    searchData: null,
    quoteData: null,
    peerData: null, // Initialized as part of the structure
    hourlyData: null,
    newsData: null, // Initialized as part of the structure
    historicalData: null,
    insiderData: null,
    trendData: null,
    epsData: null,
    isInWatchlist: null,
    isInPortfolio: null,
    isDetailLoading: null // Initialized as part of the structure
  });

  constructor(private http: HttpClient) { }

  // searchTicker(ticker: string): Observable<any> {
  //   return this.http.get(`${environment.backendBaseUrl}/api/search/${ticker}`).pipe(
  //     tap(searchData => {
  //       if (Object.keys(searchData).length) {
  //         const currentData = this.stockDetailsSubject.getValue();
  //         this.stockDetailsSubject.next({ ...currentData, searchData });
  //         // After successfully fetching search data, fetch related data
  //         this.fetchQuote(ticker);
  //         this.fetchPeer(ticker);
  //         this.fetchNews(ticker, this.getOneWeekAgo(), this.getCurrentDate());
  //         //this.fetchPriceHistory(ticker);
  //         console.log('quoteData:', this.stockDetailsSubject.getValue().quoteData);
  //         if (this.stockDetailsSubject.getValue().quoteData) {
  //           if (this.isMarketOpen()) {
  //             console.log('Market is open');
  //             this.startQuoteRefresh(ticker);
  //             this.fetchHourly(ticker, this.getPreviousDate(), this.getCurrentDate());
  //           } else {
  //             console.log('Market is closed');
  //             const currentDate = this.getCurrentDateFromTimestamp(this.stockDetailsSubject.getValue().quoteData.t);
  //             const previousDate = this.getPreviousDateFromTimestamp(this.stockDetailsSubject.getValue().quoteData.t);
  //             this.fetchHourly(ticker, previousDate, currentDate);
  //           }
  //         }
  //       }
  //     }),
  //     catchError(error => {
  //       throw error;
  //     })
  //   );
  // }

  fetchAll(ticker: string): Observable<any> {
    const currentData = this.stockDetailsSubject.getValue();
    this.stockDetailsSubject.next({ ...currentData, isDetailLoading: true });
    return this.fetchDetail(ticker).pipe(
      switchMap(searchData => {
        if (Object.keys(searchData).length) {
          return this.fetchQuote(ticker).pipe(
            switchMap(() => forkJoin([
              this.fetchPeer(ticker),
              this.fetchNews(ticker, this.getOneWeekAgo(), this.getCurrentDate()),
              this.fetchHistorical(ticker, this.getTwoYearsAgo(), this.getCurrentDate()),
              this.fetchInsider(ticker, this.getCurrentDate()),
              this.fetchTrend(ticker),
              this.fetchEps(ticker),
              this.checkStockInWatchlist(ticker),
              this.checkStockInPortfolio(ticker)
            ])),
            tap(() => {
              const updatedData = this.stockDetailsSubject.getValue();
              if (updatedData.quoteData) {
                if (this.isMarketOpen()) {
                  console.log('Market is open');
                  this.startQuoteRefresh(ticker);
                  this.fetchHourly(ticker, this.getPreviousDate(), this.getCurrentDate());
                } else {
                  console.log('Market is closed');
                  const currentDate = this.getCurrentDateFromTimestamp(updatedData.quoteData.t);
                  const previousDate = this.getPreviousDateFromTimestamp(updatedData.quoteData.t);
                  this.fetchHourly(ticker, previousDate, currentDate);
                }
              }
              console.log(this.stockDetailsSubject.getValue());

              console.log('All data fetched for', ticker);
              const currentData = this.stockDetailsSubject.getValue();
              this.stockDetailsSubject.next({ ...currentData, isDetailLoading: false });
            })
          );
        } else {
          return of(null);
        }
      }),
      catchError(error => {
        console.error('Error fetching all data', error);
        throw error;
      })
    );
  }
  

  getCurrentDate(): string {
    const currentDate = new Date();
    const year = currentDate.getFullYear().toString();
    const month = (currentDate.getMonth() + 1).toString().padStart(2, '0'); // getMonth() is zero-indexed
    const day = currentDate.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getTwoYearsAgo(): string {
    const currentDate = new Date();
    currentDate.setFullYear(currentDate.getFullYear() - 2); // Subtract 2 years from the current date
    const year = currentDate.getFullYear().toString();
    const month = (currentDate.getMonth() + 1).toString().padStart(2, '0'); // getMonth() is zero-indexed
    const day = currentDate.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getOneWeekAgo(): string {
    const currentDate = new Date();
    currentDate.setDate(currentDate.getDate() - 7); // Subtract 7 days from the current date
    const year = currentDate.getFullYear().toString();
    const month = (currentDate.getMonth() + 1).toString().padStart(2, '0'); // getMonth() is zero-indexed
    const day = currentDate.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getPreviousDate(): string {
    const date = new Date();
    date.setDate(date.getDate() - 1); // Subtract one day from the current date
    const year = date.getFullYear().toString();
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // getMonth() is zero-indexed
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getCurrentDateFromTimestamp(unixTimestampSeconds: number): string {
    const date = new Date(unixTimestampSeconds * 1000);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Month is 0-indexed
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  
  getPreviousDateFromTimestamp(unixTimestampSeconds: number): string {
    const date = new Date(unixTimestampSeconds * 1000);
    date.setDate(date.getDate() - 1); // Set to the previous day
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Month is 0-indexed
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  isMarketOpen(): boolean {
    const currentTime = Math.floor(Date.now() / 1000); // Current time in Unix timestamp (seconds)
    const lastUpdateTime = this.stockDetailsSubject.getValue().quoteData?.t; // Last update time in Unix timestamp (seconds)
    const timeDifference = currentTime - lastUpdateTime; // Difference in seconds
    return timeDifference <= 300; // 300 seconds = 5 minutes
  }

  startQuoteRefresh(ticker: string): void {
    timer(15000, 15000).pipe(
      switchMap(() => this.http.get(`${environment.backendBaseUrl}/api/quote/${ticker}`)),
      catchError(error => {
        // Handle error
        throw error;
      })
    ).subscribe(quoteData => {
      const currentData = this.stockDetailsSubject.getValue();
      // Update only the quoteData part of the BehaviorSubject
      this.stockDetailsSubject.next({ ...currentData, quoteData });
    });
  }

  fetchDetail(ticker: string): Observable<any> {
    return this.http.get(`${environment.backendBaseUrl}/api/search/${ticker}`).pipe(
      tap(searchData => {
        if (Object.keys(searchData).length) {
          const currentData = this.stockDetailsSubject.getValue();
          this.stockDetailsSubject.next({ ...currentData, searchData });
        }
      }),
      catchError(error => {
        console.error('Error fetching search details', error);
        throw error;
      })
    );
  }

  fetchQuote(ticker: string): Observable<any> {
    return this.http.get(`${environment.backendBaseUrl}/api/quote/${ticker}`).pipe(
      tap(quoteData => {
        const currentData = this.stockDetailsSubject.getValue();
        this.stockDetailsSubject.next({ ...currentData, quoteData });
      }),
      catchError(error => {
        throw error;
      })
    );
  }

  fetchPeer(ticker: string): Observable<any> {
    return this.http.get(`${environment.backendBaseUrl}/api/peer/${ticker}`).pipe(
      tap(peerData => {
        const currentData = this.stockDetailsSubject.getValue();
        // Update only the peerData part of the BehaviorSubject
        this.stockDetailsSubject.next({ ...currentData, peerData });
      }),
      catchError(error => {
        // Handle error
        throw error;
      })
    ); // Execute the observable
  }

  fetchHourly(ticker: string, from: string, to: string): void {
    this.http.get(`${environment.backendBaseUrl}/api/hourly/${ticker}/${from}/${to}`).pipe(
      tap(hourlyData => {
        const currentData = this.stockDetailsSubject.getValue();
        // Update only the hourlyData part of the BehaviorSubject
        this.stockDetailsSubject.next({ ...currentData, hourlyData });
      }),
      catchError(error => {
        // Handle error
        throw error;
      })
    ).subscribe(); // Execute the observable
  }

  fetchNews(ticker: string, from: string, to: string): Observable<any> {
    return this.http.get(`${environment.backendBaseUrl}/api/news/${ticker}/${from}/${to}`).pipe(
      tap(newsData => {
        const currentData = this.stockDetailsSubject.getValue();
        // Update only the newsData part of the BehaviorSubject
        this.stockDetailsSubject.next({ ...currentData, newsData });
      }),
      catchError(error => {
        // Handle error
        throw error;
      })
    ); // Execute the observable
  }

  fetchHistorical(ticker: string, from: string, to: string): Observable<any> {
    return this.http.get(`${environment.backendBaseUrl}/api/historical/${ticker}/${from}/${to}`).pipe(
      tap(historicalData => {
        const currentData = this.stockDetailsSubject.getValue();
        // Update only the priceHistoryData part of the BehaviorSubject
        this.stockDetailsSubject.next({ ...currentData, historicalData });
      }),
      catchError(error => {
        // Handle error
        throw error;
      })
    ); // Execute the observable
  }

  fetchInsider(ticker: string, to: string): Observable<any> {
    return this.http.get(`${environment.backendBaseUrl}/api/insider/${ticker}/${to}`).pipe(
      tap(insiderData => {
        const currentData = this.stockDetailsSubject.getValue();
        // Update only the insiderData part of the BehaviorSubject
        this.stockDetailsSubject.next({ ...currentData, insiderData });
      }),
      catchError(error => {
        // Handle error
        throw error;
      })
    ); // Execute the observable
  }

  fetchTrend(ticker: string): Observable<any> {
    return this.http.get(`${environment.backendBaseUrl}/api/trend/${ticker}`).pipe(
      tap(trendData => {
        const currentData = this.stockDetailsSubject.getValue();
        // Update only the trendData part of the BehaviorSubject
        this.stockDetailsSubject.next({ ...currentData, trendData });
      }),
      catchError(error => {
        // Handle error
        throw error;
      })
    ); // Execute the observable
  }

  fetchEps(ticker: string): Observable<any> {
    return this.http.get(`${environment.backendBaseUrl}/api/eps/${ticker}`).pipe(
      tap(epsData => {
        const currentData = this.stockDetailsSubject.getValue();
        // Update only the epsData part of the BehaviorSubject
        this.stockDetailsSubject.next({ ...currentData, epsData });
      }),
      catchError(error => {
        // Handle error
        throw error;
      })
    ); // Execute the observable
  }

  getStockDetails(): Observable<StockData> {
    return this.stockDetailsSubject.asObservable();
  }

  getBalance(): Observable<any> {
    return this.http.get(`${environment.backendBaseUrl}/api/balance`);
  }

  getStockQuantity(ticker: string): Observable<any> {
    return this.http.get(`${environment.backendBaseUrl}/api/portfolio/quantity/${ticker}`);
  }

  getWatchlist(): Observable<any> {
    return this.http.get(`${environment.backendBaseUrl}/api/watchlist`);
  }

  getPortfolio(): Observable<any> {
    return this.http.get(`${environment.backendBaseUrl}/api/portfolio`);
  }

  checkStockInWatchlist(ticker: string): Observable<boolean> {
    // This should call an endpoint that checks if the stock is in the watchlist
    return this.http.get<boolean>(`${environment.backendBaseUrl}/api/watchlist/check/${ticker}`).pipe(
      tap(isInWatchlist => {
        const currentData = this.stockDetailsSubject.getValue();
        // Update only the isInWatchlist part of the BehaviorSubject
        this.stockDetailsSubject.next({ ...currentData, isInWatchlist });
      }),
      catchError(error => {
        // Handle error
        throw error;
      })
    );
  }

  checkStockInPortfolio(ticker: string): Observable<boolean> {
    // This should call an endpoint that checks if the stock is in the watchlist
    return this.http.get<boolean>(`${environment.backendBaseUrl}/api/portfolio/check/${ticker}`).pipe(
      tap(isInPortfolio => {
        const currentData = this.stockDetailsSubject.getValue();
        // Update only the isInWatchlist part of the BehaviorSubject
        this.stockDetailsSubject.next({ ...currentData, isInPortfolio });
      }),
      catchError(error => {
        // Handle error
        throw error;
      })
    );
  }

  addStockToWatchlist(symbol: string, name: string) {
    return this.http.post(`${environment.backendBaseUrl}/api/watchlist`, { symbol, name });
  }

  buyStock(symbol: string, quantity: number, price: number) {
    return this.http.post(`${environment.backendBaseUrl}/api/portfolio/buy`, { symbol, quantity, price });
  }

  sellStock(symbol: string, quantity: number, price: number) {
    return this.http.post(`${environment.backendBaseUrl}/api/portfolio/sell`, { symbol, quantity, price });
  }

  removeStockFromWatchlist(ticker: string): Observable<any> {
    return this.http.delete(`${environment.backendBaseUrl}/api/watchlist/${ticker}`);
  }

  removeStockFromPortfolio(ticker: string): Observable<any> {
    return this.http.delete(`${environment.backendBaseUrl}/api/portfolio/${ticker}`);
  }

  setIsInWatchlist(isInWatchlist: boolean): void {
    const currentData = this.stockDetailsSubject.getValue();
    this.stockDetailsSubject.next({ ...currentData, isInWatchlist });
  }

  setIsInPortfolio(isInPortfolio: boolean): void {
    const currentData = this.stockDetailsSubject.getValue();
    this.stockDetailsSubject.next({ ...currentData, isInPortfolio });
  }

  getStockQuote(ticker: string): Observable<any> {
    return this.http.get(`${environment.backendBaseUrl}/api/quote/${ticker}`);
  }

  clearStockDetails(): void {
    this.stockDetailsSubject.next({
      searchData: null,
      quoteData: null,
      peerData: null,
      hourlyData: null,
      newsData: null,
      historicalData: null,
      insiderData: null,
      trendData: null,
      epsData: null,
      isInWatchlist: null,
      isInPortfolio: null,
      isDetailLoading: true 
    });
  }
}
