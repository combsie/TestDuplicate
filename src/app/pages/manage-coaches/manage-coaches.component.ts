import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/service/data.service';
import { StatsService } from 'src/app/service/stats.service';

@Component({
  selector: 'app-manage-coaches',
  templateUrl: './manage-coaches.component.html',
  styleUrls: ['./manage-coaches.component.scss']
})
export class ManageCoachesComponent implements OnInit {

  constructor(public dataService: DataService, public stats: StatsService) {
    if (!this.dataService?.coachesList?.coaches?.length) {
      dataService.fetchData(1, dataService.httpService.getCoachesApi, 'coaches', 'coachesList')
    }
  }

  ngOnInit(): void {
  }

  onSearch() {
    this.dataService.fetchData(1, this.dataService.httpService.getCoachesApi, 'coaches', 'coachesList', this.stats.coachesList.fieldText || '')
  }
  clearSearch() {
    this.dataService.fetchData(1, this.dataService.httpService.getCoachesApi, 'coaches', 'coachesList');
    this.stats.coachesList.fieldText = null;
    this.stats.coachesList.isSearched = false;
  }

}
