import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/service/data.service';
import { StatsService } from 'src/app/service/stats.service';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss']
})
export class NotificationsComponent implements OnInit {
  public actionSelect: any = '';
  public tabId: any = 'All Users';
  public searchQuery: any = '';
  public notificaionList: any = ['', '']
  constructor(public dataService: DataService, public stats: StatsService) {
    dataService.pageTabView = 'All';
    if (!this.dataService.usersDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getUsersDropdownApi, 'users', 'usersDropdown')
    }
  }

  ngOnInit(): void {
  }

  onchange(event: any) {
    this.actionSelect = event.target.value;
  }

  getTabData(tabName: any) { }

  onSearch() { }

  clearSearch() { }
}
