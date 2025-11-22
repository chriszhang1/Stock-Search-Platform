import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { Observable, of, concat} from 'rxjs';
import { debounceTime, switchMap, finalize, startWith, catchError } from 'rxjs/operators';
import { AutocompleteService } from '../services/autocomplete.service';
import { StockService } from '../services/stock.service';


@Component({
  selector: 'app-search-home',
  templateUrl: './search-home.component.html',
  styleUrls: ['./search-home.component.css']
})
export class SearchHomeComponent implements OnInit {
  ticker = '';
  searchControl = new FormControl();
  filteredOptions!: Observable<any[]>;
  showAlert = false; 
  alertMessage = '';
  isLoading = false;
  isDetailLoading: boolean = false;

  constructor(private stockService: StockService, private autocompleteService: AutocompleteService, private router: Router) { }

  ngOnInit() {
    this.filteredOptions = this.searchControl.valueChanges.pipe(
      debounceTime(300),
      switchMap(value => {
        this.isLoading = true;
        // If the value is not empty, start with an empty array to clear the list
        const startWithEmpty = value ? of([]) : of(null);
        const searchResults = value ? this.autocompleteService.searchStocks(value).pipe(finalize(() => this.isLoading = false), catchError(() => of([]))) : of([]);
        // Concatenate the startWithEmpty (which may be an empty array or null to avoid clearing) with the searchResults
        return concat(startWithEmpty, searchResults);
      }),
      catchError(() => {
        this.isLoading = false;
        return of([]);
      })
    );
  }

  displayFn(stock: any): string {
    return stock;
  }

  onOptionSelected(event: MatAutocompleteSelectedEvent): void {
    const stock = event.option.value;
    this.searchControl.setValue(stock.symbol);
  }

  search(): void {
    this.showAlert = false;
    this.isLoading = false;
    const tickerValue = this.searchControl.value;
    console.log('tickerValue:', tickerValue);
    if (!tickerValue) {
      this.showAlert = true;
      this.alertMessage = 'Please enter a valid ticker.';
      return;
    }
    this.isDetailLoading = true;
    this.stockService.fetchAll(tickerValue.toUpperCase()).subscribe(response => {
      console.log('response:', response);
      if (!response) {
        this.showAlert = true;
        this.isDetailLoading = false;
        this.alertMessage = 'No data found. Please enter a valid ticker.';
      } else {
        this.router.navigate([`/search/${tickerValue}`]);
        this.isDetailLoading = false;
      }
    });
  }

  clear(): void {
    this.searchControl.setValue('');
    this.showAlert = false;
  }
}
