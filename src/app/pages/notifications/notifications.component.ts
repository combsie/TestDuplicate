import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { pageFilter } from 'src/app/models/filter';
import { DataService } from 'src/app/service/data.service';
import { StatsService } from 'src/app/service/stats.service';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss']
})
export class NotificationsComponent implements OnInit {
  public pageFilter: any = new pageFilter;
  public filterApplied: boolean = false;
  public actionSelect: any = '';
  public searchQuery: any = '';
  public notificaionList: any = []
  public form: any = {}
  public isSubmited: boolean = false;

  constructor(public dataService: DataService, public stats: StatsService, private fb: FormBuilder) {
    dataService.pageTabView = 'All Users';
    if (!this.dataService?.notificationsList?.allUsersNotifications?.notifications.length) {
      this.getFreshData(this.dataService.pageTabView)
    }
    if (!this.dataService.usersDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getUsersDropdownApi, 'users', 'usersDropdown')
    }
  }

  ngOnInit() {
    this.form = this.fb.group({
      user_type: [null, Validators.required],  // userType is 'allUsers' or 'individual'
      users: [[], Validators.required],  // Users for individual selection
      title: ['', Validators.required],
      message: ['', Validators.required],
    });
  }

  onchange(event: any) {
    this.clearSearch();
    this.actionSelect = event.target.value;  // This will track 'individual' or 'allUsers'
    if (this.actionSelect === 'All Users') {
      this.form.get('users')?.clearValidators();  // Remove validation for allUsers
    } else {
      this.form.get('users')?.setValidators([Validators.required]);  // Apply validation for individual user
    }
    this.form.get('users')?.updateValueAndValidity();
  }

  onSubmit() {
    this.isSubmited = true;
    debugger
    if (this.form.valid) {
      this.dataService.isLoading = true;
      const formData = this.form.value;
      this.dataService.httpService.postApiData(this.dataService.httpService.sendNotifications, formData).then((res: any) => {
        debugger
        if (formData.user_type == 'All Users') {
          this.dataService.notificationsList.allUsersNotifications.notifications.unshift(res.notification);
        } else {
          this.dataService.notificationsList.IndividualUsersNotifications.notifications.unshift(res.notification);
        }
        this.dataService.utils.showToast('success', res.message)
        document.getElementById('closedRModal')?.click();
        this.isSubmited = false;
        this.dataService.isLoading = false;
        this.resetForm();
      }).catch((errors: any) => {
        this.dataService.onApiError(errors)
      })
    } else {
      console.log('Form is not valid');
    }
  }

  resetForm() {
    this.form.reset();
    this.isSubmited = false;
    this.actionSelect = 'All Users'
  }
  // patchData() {
  //   this.form.patchValue({
  //     userType: 'individual',  // Example: Set default user type
  //     users: ['userId1', 'userId2'],  // Example: Set selected users
  //     title: 'Sample Title',  // Example: Set default title
  //     description: 'Sample Description',  // Example: Set default description
  //   });
  // }

  getFreshData(tabView: any) {
    debugger;
    this.dataService.pageTabView = tabView;
    const subStorageKey = tabView === 'All Users' ? 'allUsersNotifications' : 'IndividualUsersNotifications';
    const notificationsExist = this.dataService.notificationsList?.[subStorageKey]?.notifications?.length > 0;

    if (notificationsExist) {
      this.clearSearch();
      return; // If notifications already exist and are not empty, exit early
    }
    this.dataService.fetchData(
      1, // Page number
      this.dataService.httpService.getNotificaitons, // API URL
      'notifications', // Key for the data we're fetching
      'notificationsList', // Main storage key
      '', // Optional search term (empty in this case)
      `&user_type=${tabView}`, // Filter parameters, based on the tabView
      subStorageKey // Sub storage key (either allUsersNotifications or IndividualUsersNotifications)
    );
  }



  getNotifications() {
    return this.dataService.pageTabView === 'All Users'
      ? this.dataService.notificationsList?.allUsersNotifications?.notifications ?? []
      : this.dataService.notificationsList?.IndividualUsersNotifications?.notifications ?? [];
  }

  onSearch() {
    debugger;

    let filterQuery = ''; // Initialize the filter query
    this.filterApplied = false; // Reset the filter applied flag

    // Check if there's no search text (fieldText)
    if (!this.dataService.stats.notificationsList.fieldText?.length) {
      // If no search term is provided, apply filters based on pageFilter
      ['status', 'user_type', 'organization_id'].forEach((filterKey) => {
        if (this.pageFilter[filterKey]) {
          filterQuery += `&${filterKey}=${this.pageFilter[filterKey]}`; // Add filters to the query string
          this.filterApplied = true; // Indicate that a filter is applied
        }
      });
    }
    filterQuery = `&user_type=${this.dataService.pageTabView}`
    // Dynamically set the subStorageKey based on the tab view
    const subStorageKey = this.dataService.pageTabView === 'All Users' ? 'allUsersNotifications' : 'IndividualUsersNotifications';

    // Fetch the notifications data if they don't exist or if the user initiated a search
    this.dataService.fetchData(
      1, // Page number
      this.dataService.httpService.getNotificaitons, // API URL
      'notifications', // The data key for notifications
      'notificationsList', // The main storage key for notifications
      this.dataService.stats.notificationsList.fieldText, // Search text (fieldText)
      filterQuery, // Filter parameters (status, user_type, etc.)
      subStorageKey // Sub-storage key (either allUsersNotifications or IndividualUsersNotifications)
    ).then(() => {
      debugger;
      // Optionally, reset the search state or UI after data is fetched
      document.getElementById('closeFilter')?.click(); // Close filter modal if necessary
    }).catch((error) => {
      // Handle errors if any during the API request
      console.error('Error fetching notifications data:', error);
    });

    // Mark as searched once the search query has been initiated
    this.dataService.stats.notificationsList.isSearched = true;
  }

  clearSearch() {
    // this.getFreshData(this.dataService.pageTabView)
    this.dataService.stats.notificationsList.fieldText = null;
    this.dataService.stats.notificationsList.isSearched = false;
    this.pageFilter = new pageFilter;
    this.filterApplied = false;
  }

  // getFilterFields() {
  //   if (!this.dataService.organizationsDropdown?.length) {
  //     this.dataService.fetchDropdownData(50, this.dataService.httpService.getOrganizationDropdown, 'organizations', 'organizationsDropdown').then(() => {
  //     })
  //   }
  //   this.dataService.stats.coachesList.fieldText = null

  // }

  ngOnDestroy() {
    if (this.filterApplied) {
      this.getFreshData(this.dataService.pageTabView)
    }
  }
}
