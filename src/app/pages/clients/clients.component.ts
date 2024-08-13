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
      this.dataService.getUsersData(1);
    }
  }

  ngOnInit(): void {
  }

}
