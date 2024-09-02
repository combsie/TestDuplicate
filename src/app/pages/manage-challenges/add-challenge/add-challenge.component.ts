import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-add-challenge',
  templateUrl: './add-challenge.component.html',
  styleUrls: ['./add-challenge.component.scss']
})
export class AddChallengeComponent implements OnInit {
  public isEdit: boolean = false;
  public isSubmitted: boolean = false;
  public challengeId: any = null;
  public cForm: any = null;
  public challengeData: any = {}
  public imageUrl: any = null;
  public imageObj: any = {};
  public organizationCoaches: any = []

  constructor(public dataService: DataService, public activeRoute: ActivatedRoute) {

  }

  ngOnInit(): void {
    this.cForm = new FormGroup({
      title: new FormControl('', [Validators.required]),
      organizations: new FormControl([]),
      coaches: new FormControl([]),
      type: new FormControl('Threshold', [Validators.required]),
      prize: new FormControl('', [Validators.required]),
      challenge_type: new FormControl('', [Validators.required]),
      challenge_description: new FormControl(''),
      start_date: new FormControl('', [Validators.required]),
      duration: new FormControl('', [Validators.required]),
      end_date: new FormControl(''),
      description: new FormControl('', [Validators.required]),
    });

    this.activeRoute.params.subscribe((res: any) => {
      this.challengeId = Number(res.id) || null;
      if (this.challengeId) {
        this.initializeData();
      } else {
        this.onEdit();
      }
    });
  }

  get f() {
    return this.cForm.controls;
  }

  onImageSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file instanceof Blob) {
      this.imageObj = file;
      const reader = new FileReader();
      reader.onload = (e) => this.imageUrl = e.target?.result;
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.imageUrl = null;
    this.cForm.get('cover_image')?.reset();
  }

  initializeData() {
    debugger
    this.challengeData = this.dataService.challengesList?.challenges?.find((x: any) => x.id == this.challengeId);
    if (this.challengeData?.id) {
      this.onEdit();
    } else {
      this.getSingleChallengeData();
    }
  }


  getSingleChallengeData() {
    debugger
    let path = this.challengeId;
    let finalPath = this.dataService.httpService.getSingleChallengeApi + path;
    debugger
    this.dataService.httpService.getApiData(finalPath).then((res: any) => {
      debugger
      this.challengeData = res.challenge;
      this.onEdit();
      let challengeIndex = this.dataService.challengesList?.challenges?.findIndex((c: any) => c.id == this.challengeData.id);
      if (challengeIndex > -1) {
        this.dataService.challengesList.challenges[challengeIndex] = this.challengeData;
      }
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

  patchData(Data: any) {
    debugger
    // let organizations: any = [];
    // let coaches: any = [];
    // Data.organizations?.forEach((x: any) => {
    //   organizations.push(x.id);
    //   coaches.push(x.coach.id)
    // })
    this.cForm.patchValue({
      title: Data.title || null,
      organizations: Data.organization_id || null,
      coaches: Data.coach_id || null,
      type: Data.type || null,
      prize: Data.prize || null,
      challenge_type: Data.challenge_type || null,
      challenge_description: Data.challenge_description || null,
      start_date: Data.start_date || null,
      duration: Data.duration || null,
      end_date: Data.end_date || null,
      description: Data.description || null,
    });

    this.imageUrl = Data.cover_image || '';
  }

  onEdit() {
    if (this.challengeData?.id) {
      this.isEdit = true;
    }
    debugger
    if (!this.dataService.challengeTypeDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getChallengeTypeDropdown, 'challenge_types', 'challengeTypeDropdown')
    }
    if (!this.dataService.organizationsDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getOrganizationDropdown, 'organizations', 'organizationsDropdown').then((res: any) => {
        this.getCoaches()
      })
    } else {
      this.getCoaches();
    }
    if (this.isEdit) {
      this.patchData(this.challengeData);
    }
  }

  getCoaches() {
    debugger
    this.dataService.organizationsDropdown.forEach((or: any) => {
      if (or.coach_id) {
        this.organizationCoaches.push(or.coach)
      }
    })
  }

  onSubmitForm() {
    this.isSubmitted = true;
    if (this.cForm.valid) {
      this.dataService.isLoading = true;
      this.isSubmitted = false;
      const appendedFormData: FormData = new FormData();
      Object.keys(this.cForm.controls).forEach(key => {
        const value = this.cForm.get(key)?.value;
        if (value !== null && value !== undefined) {
          if (Array.isArray(value)) {
            value.forEach((item, idx) => {
              appendedFormData.append(`${key}[${idx}]`, item);
            });
          } else {
            appendedFormData.append(key, value);
          }
        }
      });

      if (this.isEdit) {
        // Convert 'organizations' field to an array format
        let orgValue: any[] = [];
        let orgData = appendedFormData.get('organizations');

        if (orgData) {
          // Remove the existing 'organizations' field
          appendedFormData.delete('organizations');

          // Add new organization data
          orgValue.push(orgData);
          orgValue.forEach((item, idx) => {
            appendedFormData.append(`organizations[${idx}]`, item);
          });
        }

        // Convert 'coaches' field to an array format
        let coachValue: any[] = [];
        let coachData = appendedFormData.get('coaches');

        if (coachData) {
          // Remove the existing 'coaches' field
          appendedFormData.delete('coaches');

          // Add new coach data
          coachValue.push(coachData);
          coachValue.forEach((item, idx) => {
            appendedFormData.append(`coaches[${idx}]`, item);
          });
        }
      }

      debugger
      if (this.imageObj instanceof File || this.imageObj instanceof Blob) {
        appendedFormData.append('cover_image', this.imageObj);
      }
      const apiName = this.challengeId
        ? this.dataService.httpService.updateChallengeApi + this.challengeId
        : this.dataService.httpService.addChallengeApi;
      debugger
      this.dataService.httpService.postApiData(apiName, appendedFormData).then((res: any) => {
        debugger
        this.imageObj = {};
        debugger
        this.challengeData = res.challenge;
        this.imageUrl = this.challengeData.cover_image || null;
        if (this.dataService.challengesList?.challenges?.length) {
          let challengeIndex = this.dataService.challengesList?.challenges?.findIndex((c: any) => c.id == this.challengeData.id);
          if (challengeIndex > -1) {
            this.dataService.challengesList.challenges[challengeIndex] = this.challengeData;
          } else {
            this.dataService.challengesList.challenges.unshift(this.challengeData)
            this.dataService.router.navigateByUrl('/manage-challenges')
          }
        } else {
          this.dataService.router.navigateByUrl('/challenge-detail/' + this.challengeData.id)
        }
        this.dataService.utils.showToast('success', res.message);
      }).catch((errors: any) => {
        this.dataService.utils.showToast('danger', errors.error.message);
        this.dataService.onApiError(errors);
      }).finally(() => {
        this.dataService.isLoading = false;
      });
    }
  }


  action() {
    debugger
    if (this.challengeId) {
      this.dataService.isLoading = true;
      let data = { is_active: this.challengeData.is_active == 0 ? this.challengeData.is_active = 1 : this.challengeData.is_active = 0 };
      let path: any = this.dataService.httpService.updateCoachApi + this.challengeId;
      this.dataService.httpService.postApiData(path, data).then((res: any) => {
        debugger
        this.challengeData = res.coach;
        if (this.dataService.challengesList?.challenges?.length) {
          let challengeIndex = this.dataService.challengesList?.challenges?.findIndex((c: any) => c.id == this.challengeData.id);
          if (challengeIndex > -1) {
            this.dataService.challengesList.challenges[challengeIndex] = this.challengeData;
          }
        }
        document.getElementById('closeActionModal')?.click();
        this.dataService.utils.showToast('success', res.message);
        this.dataService.isLoading = false;
      }).catch((errors: any) => {
        this.dataService.onApiError(errors);
      }).finally(() => {
        this.dataService.isLoading = false;
      });
    }
  }

  delete() {
    if (this.challengeId) {
      this.dataService.isLoading = true;
      let path: any = this.dataService.httpService.deleteCoachApi + this.challengeId;
      this.dataService.httpService.deleteApiData(path).then((res: any) => {
        if (this.dataService.challengesList?.challenges?.length) {
          let challengeIndex = this.dataService.challengesList?.challenges?.findIndex((c: any) => c.id == this.challengeData.id);
          if (challengeIndex > -1) {
            this.dataService.challengesList.challenges.splice(challengeIndex, 1);
          }
        }
        this.challengeData = {}
        this.challengeId = null;
        document.getElementById('closedModal')?.click();
        this.dataService.router.navigateByUrl('/coaches');
        this.dataService.utils.showToast('success', res.message);
        this.dataService.isLoading = false;
      }).catch((errors: any) => {
        this.dataService.onApiError(errors);
      }).finally(() => {
        this.dataService.isLoading = false;
      });
    }
  }


  getCustomOrganizations(event: any) {
    debugger
    this.dataService.fetchDropdownData(10, this.dataService.httpService.getOrganizationDropdown, 'organizations', 'organizationsDropdown', event)
  }

}
