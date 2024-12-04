import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { pageFilter } from 'src/app/models/filter';
import { DataService } from 'src/app/service/data.service';
import { StatsService } from 'src/app/service/stats.service';

@Component({
  selector: 'app-intro-videos',
  templateUrl: './intro-videos.component.html',
  styleUrls: ['./intro-videos.component.scss']
})
export class IntroVideosComponent implements OnInit {
  public pageFilter: any = new pageFilter;
  public filterApplied: boolean = false;
  public searchQuery: any = '';
  public form: any = {}
  public isSubmited: boolean = false;
  public selectedItem: any = {}
  public isEdit: boolean = false;
  public imageUrl: any = ''

  constructor(public dataService: DataService, public stats: StatsService, private fb: FormBuilder) {
    this.dataService.setTabViewValue(['General', 'Nutrition'])
    if (!this.dataService?.introVideos?.nutritionVideos?.videos.length) {
      this.getFreshData('Nutrition')
    }
    if (!this.dataService?.introVideos?.generalVideos?.videos.length) {
      this.getFreshData('General')
    }

  }

  ngOnInit() {
  }



  getFreshData(tabView: any) {
    debugger
    this.dataService.pageTabView = tabView;
    const subStorageKey = tabView === 'General' ? 'generalVideos' : 'nutritionVideos';
    const videoExits = this.dataService.introVideos?.[subStorageKey]?.videos?.length > 0;

    if (videoExits) {
      this.clearSearch();
      return; // If notifications already exist and are not empty, exit early
    }
    this.dataService.fetchData(
      1,
      this.dataService.httpService.introVideos,
      'videos',
      'introVideos',
      '',
      `&type=${tabView}`,
      subStorageKey);
  }


  loadMoreVideos(tabView: any) {
    const currentPage = this.getVideos()?.page;
    const totalPage = this.getVideos()?.total_page;
    const subStorageKey = tabView === 'General' ? 'generalVideos' : 'nutritionVideos';
    if (currentPage !== undefined && totalPage !== undefined && currentPage < totalPage) {
      this.dataService.fetchData(
        currentPage + 1,
        this.dataService.httpService.introVideos,
        'videos',
        'introVideos',
        this.stats.introVideos.fieldText,
        `&type=${tabView}`,
        subStorageKey);
    }
  }

  getVideos() {
    switch (this.dataService.pageTabView) {
      case 'General':
        return this.dataService.introVideos?.generalVideos ?? [];
      case 'Nutrition':
        return this.dataService.introVideos?.nutritionVideos ?? [];
      default:
        return []; // Return an empty array if none of the cases match
    }
  }

  onSearch() {
    debugger;

    let filterQuery = ''; // Initialize the filter query
    this.filterApplied = false; // Reset the filter applied flag

    // Check if there's no search text (fieldText)
    if (!this.dataService.stats.introVideos.fieldText?.length) {
      // If no search term is provided, apply filters based on pageFilter
      ['status', 'user_type', 'organization_id'].forEach((filterKey) => {
        if (this.pageFilter[filterKey]) {
          filterQuery += `&${filterKey}=${this.pageFilter[filterKey]}`; // Add filters to the query string
          this.filterApplied = true; // Indicate that a filter is applied
        }
      });
    }
    filterQuery = `&type=${this.dataService.pageTabView}`
    // Dynamically set the subStorageKey based on the tab view
    const subStorageKey = this.dataService.pageTabView === 'General' ? 'generalVideos' : 'nutritionVideos';

    // Fetch the notifications data if they don't exist or if the user initiated a search
    this.dataService.fetchData(
      1, // Page number
      this.dataService.httpService.introVideos, // API URL
      'videos', // The data key for notifications
      'introVideos', // The main storage key for notifications
      this.dataService.stats.introVideos.fieldText, // Search text (fieldText)
      filterQuery, // Filter parameters (status, user_type, etc.)
      subStorageKey // Sub-storage key (either generalVideos or nutritionVideos)
    ).then(() => {
      debugger;
      // Optionally, reset the search state or UI after data is fetched
      document.getElementById('closeFilter')?.click(); // Close filter modal if necessary
    }).catch((error) => {
      // Handle errors if any during the API request
      console.error('Error fetching notifications data:', error);
    });

    // Mark as searched once the search query has been initiated
    this.dataService.stats.introVideos.isSearched = true;
  }

  clearSearch() {
    // this.getFreshData(this.dataService.pageTabView)
    this.dataService.stats.introVideos.fieldText = null;
    this.dataService.stats.introVideos.isSearched = false;
    this.pageFilter = new pageFilter;
    this.filterApplied = false;
  }


  ngOnDestroy() {
    if (this.filterApplied) {
      this.getFreshData(this.dataService.pageTabView)
    }
  }
}
