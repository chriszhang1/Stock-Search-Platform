import { Injectable } from '@angular/core';
import { Router, NavigationEnd, Navigation } from '@angular/router';
import { filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class NavigationService {
  private previousUrl: string | null = null;
  private currentUrl: string = '/';

  constructor(private router: Router) {
    // Note the change in the filter() line for correct type inference
    // this.router.events.pipe(
    //   filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    // ).subscribe((event: NavigationEnd) => {
    //     this.previousUrl = this.currentUrl;
    //     this.currentUrl = event.url;
    //   });
  }

  public getPreviousUrl(): string | null {
    return this.previousUrl;
  }

  public setPreviousUrl(url: string): void {
    this.previousUrl = url;
  }

  public getCurrentUrl(): string{
    return this.currentUrl;
  }

  public setCurrentUrl(url: string): void {
    this.currentUrl = url;
  }
}
