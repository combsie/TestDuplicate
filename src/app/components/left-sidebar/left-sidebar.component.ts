import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-left-sidebar',
  templateUrl: './left-sidebar.component.html',
  styleUrls: ['./left-sidebar.component.scss']
})
export class LeftSidebarComponent implements OnInit {

  constructor(public dataService: DataService) { }

  ngOnInit(): void {
  }


  isDropdownActive(rla: any): boolean {
    return rla.isActive;
  }

  logout() {
    this.dataService.httpService.getApiData(this.dataService.httpService.logoutApi).then(async (res: any) => {
      this.dataService.clearData();
      this.dataService.router.navigateByUrl('/login');
      this.dataService.utils.showToast('success', res.message);
    }).catch((errors: any) => {
      // console.error(errors);
      this.dataService.utils.showToast('danger', errors.error.message)
    });
  }
}
