import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-challenge-detail',
  templateUrl: './challenge-detail.component.html',
  styleUrls: ['./challenge-detail.component.scss']
})
export class ChallengeDetailComponent implements OnInit {
  public challengeData: any = {}
  public challengeId: any = null;
  public organizationId: any = null;
  constructor(public dataService: DataService, public activeRoute: ActivatedRoute) {
    dataService.pageTabView = 'Leaderboard'
  }

  ngOnInit(): void {
    this.activeRoute.params.subscribe((res: any) => {
      debugger
      let params = res.id.split('__') || null
      this.challengeId = params[0] || null;
      this.organizationId = params[1] || null
      if (this.challengeId) {
        this.initializeData();
        // this.getSinglechallengeData();
      } else {
        this.dataService.router.navigateByUrl('/manage-challenges')
      }
    });
  }

  initializeData() {
    debugger
    this.challengeData = this.dataService.challengesList?.challenges?.find((x: any) => x.id == this.challengeId);
    if (!this.challengeData?.id || (this.organizationId && !this.challengeData?.employees.length)) {
      this.getSingleChallengeData();
    }
  }

  getSingleChallengeData() {
    debugger
    let path = this.organizationId ? (this.challengeId + '?organization_id=' + this.organizationId) : this.challengeId;
    let finalPath = this.dataService.httpService.getSingleChallengeApi + path;
    debugger
    this.dataService.httpService.getApiData(finalPath).then((res: any) => {
      debugger
      this.challengeData = res.challenge;
      // let challengeIndex = this.dataService.challengesList?.challenges?.findIndex((c: any) => c.id == this.challengeData.id);
      // if (challengeIndex > -1) {
      //   this.dataService.challengesList.challenges[challengeIndex] = this.challengeData;
      // }
    }).catch((errors: any) => {
      if (errors.error.message == "Challenge Not Found") {
        this.dataService.utils.showToast('danger', errors.error.message);
        window.history.back();
        return
      }
      this.dataService.onApiError(errors);
    }).finally(() => {
      this.dataService.isLoading = false;
    });
  }

  getTabData(tabView: any) {
    this.dataService.pageTabView = tabView;
  }
}
