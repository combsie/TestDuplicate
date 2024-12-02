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
  public selectedItem: any = {}

  constructor(public dataService: DataService, public stats: StatsService, private fb: FormBuilder) {
    dataService.pageTabView = 'All Users';
    if (!this.dataService?.notificationsList?.allUsersNotifications?.notifications.length) {
      this.getFreshData(this.dataService.pageTabView)
    }
    if (!this.dataService.organizationsDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getOrganizationDropdown, 'organizations', 'organizationsDropdown')
    }
    if (!this.dataService.usersDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getAllUsersDropdownApi, 'users', 'allUsersDropdown')
    }
  }

  ngOnInit() {
    this.form = this.fb.group({
      user_type: [null, Validators.required],  // userType is 'allUsers' or 'individual'
      users: [[], Validators.required],  // Users for individual selection
      organizations: [[], Validators.required],
      title: ['', Validators.required],
      message: ['', Validators.required],
    });
  }

  onchange(event: any) {
    this.clearSearch();
    this.actionSelect = event.target.value;
    const usersControl = this.form.get('users');
    const organizationsControl = this.form.get('organizations');
    usersControl?.clearValidators();
    organizationsControl?.clearValidators();
    if (this.actionSelect === 'All Users') {
      usersControl?.clearValidators();
      organizationsControl?.clearValidators();
    } else if (this.actionSelect === 'Individual Users') {
      usersControl?.setValidators([Validators.required]);
      organizationsControl?.clearValidators();
    } else if (this.actionSelect === 'Organizations') {
      organizationsControl?.setValidators([Validators.required]);
      usersControl?.clearValidators();
    }
    usersControl?.updateValueAndValidity();
    organizationsControl?.updateValueAndValidity();
  }

  onSubmit() {
    this.isSubmited = true;
    if (this.form.valid) {
      this.dataService.isLoading = true;
      const formData = this.form.value;
      debugger
      if (formData.user_type == 'All Users') {
        delete formData.users;
        delete formData.organizations;
      } else if (formData.user_type == 'Individual Users') {
        delete formData.organizations;
      } else if (formData.user_type == 'Organizations') {
        delete formData.users;
      }
      this.dataService.httpService.postApiData(this.dataService.httpService.sendNotifications, formData).then((res: any) => {
        debugger
        if (formData.user_type === 'All Users') {
          if (!this.dataService.notificationsList.allUsersNotifications) {
            this.dataService.notificationsList.allUsersNotifications = {};
          }
          this.dataService.notificationsList.allUsersNotifications.notifications =
            this.dataService.notificationsList.allUsersNotifications.notifications || [];
          this.dataService.notificationsList.allUsersNotifications.notifications.unshift(res.notification);
        } else if (formData.user_type === 'Organizations') {
          if (!this.dataService.notificationsList.organizationNotifications) {
            this.dataService.notificationsList.organizationNotifications = {};
          }
          this.dataService.notificationsList.organizationNotifications.notifications =
            this.dataService.notificationsList.organizationNotifications.notifications || [];
          this.dataService.notificationsList.organizationNotifications.notifications.unshift(res.notification);
        } else {
          if (!this.dataService.notificationsList.IndividualUsersNotifications) {
            this.dataService.notificationsList.IndividualUsersNotifications = {};
          }
          this.dataService.notificationsList.IndividualUsersNotifications.notifications =
            this.dataService.notificationsList.IndividualUsersNotifications.notifications || [];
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

  getFreshData(tabView: any) {
    this.dataService.pageTabView = tabView;
    const subStorageKey = tabView === 'All Users' ? 'allUsersNotifications' : tabView === 'Organizations' ? 'organizationNotifications' : 'IndividualUsersNotifications';
    const notificationsExist = this.dataService.notificationsList?.[subStorageKey]?.notifications?.length > 0;

    if (notificationsExist) {
      this.clearSearch();
      return; // If notifications already exist and are not empty, exit early
    }
    this.dataService.fetchData(
      1,
      this.dataService.httpService.getNotificaitons,
      'notifications',
      'notificationsList',
      '',
      `&user_type=${tabView}`,
      subStorageKey);
  }


  loadMoreNotifications(tabView: any) {
    const currentPage = this.getNotifications()?.page;
    const totalPage = this.getNotifications()?.total_page;
    const subStorageKey = tabView === 'All Users' ? 'allUsersNotifications' : tabView === 'Organizations' ? 'organizationNotifications' : 'IndividualUsersNotifications';
    if (currentPage !== undefined && totalPage !== undefined && currentPage < totalPage) {
      this.dataService.fetchData(
        currentPage + 1,
        this.dataService.httpService.getNotificaitons,
        'notifications',
        'notificationsList',
        this.stats.notificationsList.fieldText,
        `&user_type=${tabView}`,
        subStorageKey);
    }
  }

  getNotifications() {
    switch (this.dataService.pageTabView) {
      case 'All Users':
        return this.dataService.notificationsList?.allUsersNotifications ?? [];
      case 'Organizations':
        return this.dataService.notificationsList?.organizationNotifications ?? [];
      case 'Individual Users':
        return this.dataService.notificationsList?.IndividualUsersNotifications ?? [];
      default:
        return []; // Return an empty array if none of the cases match
    }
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

  delete() {
    if (this.selectedItem.id) {
      this.dataService.isLoading = true;
      let path: any = this.dataService.httpService.deleteNotification + this.selectedItem.id;

      this.dataService.httpService.deleteApiData(path).then((res: any) => {
        if (this.dataService.pageTabView === 'All Users') {
          if (this.dataService.notificationsList?.allUsersNotifications?.notifications?.length) {
            let notificationIndex = this.dataService.notificationsList.allUsersNotifications.notifications.findIndex((n: any) => n.id == this.selectedItem.id);
            if (notificationIndex > -1) {
              this.dataService.notificationsList.allUsersNotifications.notifications.splice(notificationIndex, 1);
            }
          }
        } else if (this.dataService.pageTabView === 'Organizations') {
          if (this.dataService.notificationsList?.organizationNotifications?.notifications?.length) {
            let notificationIndex = this.dataService.notificationsList.organizationNotifications.notifications.findIndex((n: any) => n.id == this.selectedItem.id);
            if (notificationIndex > -1) {
              this.dataService.notificationsList.organizationNotifications.notifications.splice(notificationIndex, 1);
            }
          }
        } else {
          if (this.dataService.notificationsList?.IndividualUsersNotifications?.notifications?.length) {
            let notificationIndex = this.dataService.notificationsList.IndividualUsersNotifications.notifications.findIndex((n: any) => n.id == this.selectedItem.id);
            if (notificationIndex > -1) {
              this.dataService.notificationsList.IndividualUsersNotifications.notifications.splice(notificationIndex, 1);
            }
          }
        }
        this.selectedItem = {};
        document.getElementById('closedModal')?.click();
        this.dataService.utils.showToast('success', res.message);
        this.dataService.isLoading = false;

      }).catch((errors: any) => {
        this.dataService.onApiError(errors);
      }).finally(() => {
        this.dataService.isLoading = false;
      });
    }
  }


  ngOnDestroy() {
    if (this.filterApplied) {
      this.getFreshData(this.dataService.pageTabView)
    }
  }
}
