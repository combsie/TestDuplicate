import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-manage-departments',
  templateUrl: './manage-departments.component.html',
  styleUrls: ['./manage-departments.component.scss']
})
export class ManageDepartmentsComponent implements OnInit {
  public selectedItem: number = -1;
  constructor(public dataService: DataService) {
    this.dataService.pageTabView = 'departments'
  }

  ngOnInit(): void {
  }

}
