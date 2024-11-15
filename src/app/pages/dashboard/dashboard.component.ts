import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  public statsList: any = []
  constructor(public dataService: DataService) {
    debugger
    if (this.dataService.dashboardStats.status == "200") {
      this.initializeStats(this.dataService.dashboardStats);
    } else {
      this.dataService.getDashboardData();
    }
  }

  ngOnInit(): void {
    this.dataService.dataUpdater.subscribe((res: any) => {
      debugger
      if (res == 'statsFetched') {
        this.initializeStats(this.dataService.dashboardStats);
      }
    })
  }

  initializeStats(stats: any) {
    this.statsList = [
      {
        title: 'Total Organizations',
        value: stats.total_organizations,
        icon: '../../../assets/images/manage-organization.svg',
        link: '/manage-organizations'
      },
      {
        title: 'Total Employees',
        value: stats.total_employees,
        icon: '../../../assets/images/user-icon.svg',
        link: '/users'
      },
      {
        title: 'Total Users',
        value: stats.total_users,
        icon: '../../../assets/images/user-icon.svg',
        link: '/users'
      },
      {
        title: 'Total Coaches',
        value: stats.total_coaches,
        icon: '../../../assets/images/coach.svg',
        link: '/coaches'
      }
    ]
    debugger
    this.statsList = this.statsList.filter((item: any) => item.value != null);
  }
}
