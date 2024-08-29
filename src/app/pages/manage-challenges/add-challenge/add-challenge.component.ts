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
  constructor(public dataService: DataService, public activeRoute: ActivatedRoute) {

  }

  ngOnInit(): void {
    this.cForm = new FormGroup({
      name: new FormControl('', [Validators.required]),
      email: new FormControl('', [Validators.required, Validators.email]),
      gender: new FormControl(null),
      organizations: new FormControl([]),
      users: new FormControl([]),
    });

    this.activeRoute.params.subscribe((res: any) => {
      this.challengeId = Number(res.id) || null;
      if (this.challengeId) {
        this.initializeData();
        // this.getSinglechallengeData();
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
    this.cForm.get('profile_image')?.reset();
  }

  initializeData() {
    debugger
    this.challengeData = this.dataService.coachesList?.coaches?.find((x: any) => x.id == this.challengeId);
    if (this.challengeData?.id) {
      if (!this.challengeData?.users?.length && !this.challengeData?.organizations?.length) {
        this.getSinglechallengeData();
        return
      }
      this.patchData(this.challengeData);
    } else {
      this.getSinglechallengeData();
    }
  }


  getSinglechallengeData() {
    this.dataService.httpService.getApiData(this.dataService.httpService.getSingleCoachApi + this.challengeId).then((res: any) => {
      debugger
      this.challengeData = res.coach;
      this.patchData(res.coach);
      let coachIndex = this.dataService.coachesList?.coaches?.findIndex((c: any) => c.id == this.challengeData.id);
      if (coachIndex > -1) {
        this.dataService.coachesList.coaches[coachIndex] = this.challengeData;
      }
    }).catch((errors: any) => {
      if (errors.error.message == "Coach Not Found") {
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
    debugger;
    let users: any = [];
    Data.users?.forEach((x: any) => {
      users.push(x.id)
    })
    let organizations: any = [];
    Data.organizations?.forEach((x: any) => {
      organizations.push(x.id)
    })
    this.cForm.patchValue({
      name: Data.name,
      email: Data.email,
      gender: Data.gender || null,
      users: users || null,
      organizations: organizations || null
    });

    this.imageUrl = Data.profile_image || '';
  }

  onEdit() {
    debugger
    this.isEdit = !this.isEdit;
    if (!this.dataService.organizationsDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getOrganizationDropdown, 'organizations', 'organizationsDropdown')
    }
    if (!this.dataService.coachesDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getCoachesDropdown, 'coaches', 'coachesDropdown')
    }
    if (this.isEdit) {
      this.patchData(this.challengeData);
    }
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
          debugger
          if (Array.isArray(value)) {
            debugger
            value.forEach((item, idx) => {
              appendedFormData.append(`${key}[${idx}]`, item);
            })
            // appendedFormData.append(key, value); // Convert arrays to JSON string
          } else {
            appendedFormData.append(key, value);
          }
        }
      });
      debugger
      if (this.imageObj instanceof File || this.imageObj instanceof Blob) {
        appendedFormData.append('profile_image', this.imageObj);
      }
      const apiName = this.challengeId
        ? this.dataService.httpService.updateCoachApi + this.challengeId
        : this.dataService.httpService.addCoachApi;
      debugger
      this.dataService.httpService.postApiData(apiName, appendedFormData).then((res: any) => {
        debugger
        this.imageObj = {};
        debugger
        this.challengeData = res.coach;
        this.imageUrl = this.challengeData.profile_image || null;
        if (this.dataService.coachesList?.coaches?.length) {
          let coachIndex = this.dataService.coachesList?.coaches?.findIndex((c: any) => c.id == this.challengeData.id);
          if (coachIndex > -1) {
            this.dataService.coachesList.coaches[coachIndex] = this.challengeData;
          } else {
            this.dataService.coachesList.coaches.unshift(this.challengeData)
            this.dataService.router.navigateByUrl('/coaches')
          }
        } else {
          this.dataService.router.navigateByUrl('/coach-detail/' + this.challengeData.id)
        }
        this.isEdit = false;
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
        if (this.dataService.coachesList?.coaches?.length) {
          let coachIndex = this.dataService.coachesList?.coaches?.findIndex((c: any) => c.id == this.challengeData.id);
          if (coachIndex > -1) {
            this.dataService.coachesList.coaches[coachIndex] = this.challengeData;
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
        if (this.dataService.coachesList?.coaches?.length) {
          let coachIndex = this.dataService.coachesList?.coaches?.findIndex((c: any) => c.id == this.challengeData.id);
          if (coachIndex > -1) {
            this.dataService.coachesList.coaches.splice(coachIndex, 1);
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
