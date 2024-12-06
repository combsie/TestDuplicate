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
        title: 'New Submitions',
        value: stats.new_submissions,
        icon: '../../../assets/images/manage-organization.svg',
        link: '/organization-submitions'
      },
      {
        title: 'Total Employees',
        value: stats.total_employees,
        icon: '../../../assets/images/user-icon.svg',
        link: '/employees'
      },
      {
        title: 'Total Clients',
        value: stats.total_users,
        icon: '../../../assets/images/user-icon.svg',
        link: '/clients'
      },
      {
        title: 'Total Coaches',
        value: stats.total_coaches,
        icon: '../../../assets/images/coach.svg',
        link: '/coaches'
      },
      {
        title: 'Total Videos',
        value: stats.total_videos,
        icon: '../../../assets/images/play-icon.svg',
        link: '/manage-videos'
      },
      {
        title: 'Total Exercises',
        value: stats.total_exercises,
        icon: '../../../assets/images/gym-icon.svg',
        link: '/manage-exercises'
      },
      {
        title: 'Total Workouts',
        value: stats.total_workouts,
        icon: '../../../assets/images/gym-icon.svg',
        link: '/manage-workouts'
      },
      {
        title: 'Total Plans',
        value: stats.total_plans,
        icon: '../../../assets/images/plan-icon.svg',
        link: '/plans'
      },
      {
        title: 'Total Challenges',
        value: stats.total_challenges,
        icon: '../../../assets/images/goal-icon.svg',
        link: '/manage-challenges'
      },

    ]
    debugger
    this.statsList = this.statsList.filter((item: any) => item.value != null);
  }
}
