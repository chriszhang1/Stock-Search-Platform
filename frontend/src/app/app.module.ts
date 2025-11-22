import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatTabsModule } from '@angular/material/tabs';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchHomeComponent } from './search-home/search-home.component';
import { SearchDetailsComponent } from './search-details/search-details.component';
import { WatchlistComponent } from './watchlist/watchlist.component';
import { PortfolioComponent } from './portfolio/portfolio.component';
import { NavbarComponent } from './navbar/navbar.component';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { HighchartsChartModule } from 'highcharts-angular';
import { HourlyChartComponent } from './hourly-chart/hourly-chart.component';
import { HistoricalChartComponent } from './historical-chart/historical-chart.component';
import { EpsChartComponent } from './eps-chart/eps-chart.component';
import { TrendChartComponent } from './trend-chart/trend-chart.component';

@NgModule({
  declarations: [
    AppComponent,
    SearchHomeComponent,
    SearchDetailsComponent,
    WatchlistComponent,
    PortfolioComponent,
    NavbarComponent,
    HourlyChartComponent,
    HistoricalChartComponent,
    EpsChartComponent,
    TrendChartComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    AppRoutingModule,
    NgbModule,
    FormsModule,
    ReactiveFormsModule,
    MatProgressSpinnerModule,
    MatAutocompleteModule,
    MatTabsModule,
    HighchartsChartModule
  ],
  providers: [
    provideAnimationsAsync()
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
