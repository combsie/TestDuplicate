import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-manage-organizations',
  templateUrl: './manage-organizations.component.html',
  styleUrls: ['./manage-organizations.component.scss']
})
export class ManageOrganizationsComponent implements OnInit {
  public selectedItem: number = -1;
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


}
