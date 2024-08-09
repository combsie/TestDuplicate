import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-manage-preferences',
  templateUrl: './manage-preferences.component.html',
  styleUrls: ['./manage-preferences.component.scss']
})
export class ManagePreferencesComponent implements OnInit {
  public selectedItem: number = -1;
  constructor(public dataService: DataService) {
    dataService.pageTabView = 'Dietary Restrictions'
  }

  ngOnInit(): void {
  }

}
