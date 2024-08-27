import { Component, OnInit } from '@angular/core';
import { pageFilter } from 'src/app/models/filter';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-manage-organizations',
  templateUrl: './manage-organizations.component.html',
  styleUrls: ['./manage-organizations.component.scss']
})
export class ManageOrganizationsComponent implements OnInit {
  public selectedItem: number = -1;
  public pageFilter: any = new pageFilter;
  public filterApplied: boolean = false;
  public list: any = [
    '1', '1', '1', '1', '1', '1', '1', '1', '1', '1', '1', '1', '1', '1', '1',
  ]
  constructor(public dataService: DataService) {
    if (!this.dataService?.organizationsList?.organizations?.length) {
      dataService.fetchData(1, dataService.httpService.getOrganizationsApi, 'organizations', 'organizationsList')
    }
  }

  ngOnInit(): void {
  }

  // onSearch() {
  //   this.dataService.fetchData(1, this.dataService.httpService.getOrganizationsApi, 'organizations', 'organizationsList', this.dataService.stats.organizationsList.fieldText || '');
  // }

  onSearch() {
    debugger
    let filterQuery = '';
    if (!this.dataService.stats.organizationsList.fieldText?.length) {
      if (this.pageFilter.department) {
        filterQuery += `&department=${this.pageFilter.department}`;
        this.filterApplied = true;
      }

      if (this.pageFilter.status) {
        filterQuery += `&status=${this.pageFilter.status}`;
        this.filterApplied = true;
      }
    }
    this.dataService.fetchData(
      1,
      this.dataService.httpService.getOrganizationsApi,
      'organizations',
      'organizationsList',
      this.dataService.stats.organizationsList.fieldText, filterQuery
    ).then(() => {
      debugger
      var closeFilter = document.getElementById('closeFilter');
      closeFilter?.click();
    });
  }


  clearSearch() {
    this.dataService.fetchData(1, this.dataService.httpService.getOrganizationsApi, 'organizations', 'organizationsList');
    this.dataService.stats.organizationsList.fieldText = null;
    this.dataService.stats.organizationsList.isSearched = false;
    this.pageFilter = new pageFilter;
    this.filterApplied = false;
  }

  getFilterFields() {
    this.dataService.stats.organizationsList.fieldText = null
    if (!this.dataService.departmentsDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getDepartmentsDropdownApi, 'departments', 'departmentsDropdown')
    }

  }
}
