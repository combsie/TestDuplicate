import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-challenge-detail',
  templateUrl: './challenge-detail.component.html',
  styleUrls: ['./challenge-detail.component.scss']
})
export class ChallengeDetailComponent implements OnInit {
  public challengeData: any = {}
  constructor(public dataService: DataService) {
    dataService.pageTabView = 'Leaderboard'
  }

  ngOnInit(): void {
    if (!this.dataService?.usersList?.employees?.length) {
      this.getFreshData();
    }
  }

  getFreshData() {
    this.dataService.fetchData(1, this.dataService.httpService.getEmployeesApi, 'employees', 'usersList')
  }
  getTabData(tabView: any) {
    this.dataService.pageTabView = tabView;
  }
}
