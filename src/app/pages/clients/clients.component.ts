import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-clients',
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.scss']
})
export class ClientsComponent implements OnInit {

  constructor(public dataService: DataService) {
    if (!this.dataService?.usersList?.employees?.length) {
      dataService.fetchData(1, dataService.httpService.getEmployeesApi, 'employees', 'usersList')
    }
  }

  ngOnInit(): void {
  }

  onSearch() {
    this.dataService.fetchData(1, this.dataService.httpService.getEmployeesApi, 'employees', 'usersList', this.dataService.stats.usersList.fieldText || '')
  }
  clearSearch() {
    this.dataService.fetchData(1, this.dataService.httpService.getEmployeesApi, 'employees', 'usersList');
    this.dataService.stats.usersList.fieldText = null;
    this.dataService.stats.usersList.isSearched = false;
  }

}
