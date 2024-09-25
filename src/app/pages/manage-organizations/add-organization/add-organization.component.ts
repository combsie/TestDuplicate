import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { DataService } from 'src/app/service/data.service';
import { urlValidator } from 'src/app/validations/urlValidator';

@Component({
  selector: 'app-add-organization',
  templateUrl: './add-organization.component.html',
  styleUrls: ['./add-organization.component.scss']
})
export class AddOrganizationComponent implements OnInit {
  public isEdit: boolean = false;
  public isSubmitted: boolean = false;
  public orId: any = null;
  public oForm: any = null;
  public orData: any = {}
  public imageUrl: any = null;
  public imageObj: any = {};
  public csvFileObj: any = {}
  constructor(public dataService: DataService, public activeRoute: ActivatedRoute, private sanitizer: DomSanitizer) {

  }

  ngOnInit(): void {
    this.oForm = new FormGroup({
      name: new FormControl('', [Validators.required]),
      address: new FormControl('', [Validators.required]),
      website: new FormControl(null, [Validators.required, urlValidator()]),
      poc_name: new FormControl(null, [Validators.required]),
      poc_email: new FormControl('', [Validators.required, Validators.email]),
      poc_phone: new FormControl('+1', [
        Validators.pattern(/^\+1\s?(\(?[0-9]{3}\)?[-.\s]?)([0-9]{3})[-.\s]?([0-9]{4})$/), // Fixed regex
        Validators.maxLength(16)  // Maximum limit to account for spaces, dashes, and parentheses
      ]),
      poc_title: new FormControl(null),
      departments: new FormControl([], [Validators.required]),
      rewards: new FormControl([]),
      coach_id: new FormControl(null),

    })
    this.activeRoute.params.subscribe((res: any) => {
      this.orId = Number(res.id) || null;
      if (this.orId) {
        this.initializeData();
        // this.getSingleorData();
      } else {
        this.onEdit();
      }
    });
  }

  get f() {
    return this.oForm.controls;
  }

  onFileSelected(event: Event, type?: any): void {
    debugger
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file instanceof Blob) {
      const reader = new FileReader();
      if (type) {
        this.csvFileObj = file;
      } else {
        this.imageObj = file;
        reader.onload = (e) => this.imageUrl = e.target?.result;
      }
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.imageUrl = null;
    this.oForm.get('logo')?.reset();
  }

  initializeData() {
    debugger
    this.orData = this.dataService.organizationsList?.organizations?.find((x: any) => x.id == this.orId);
    if (this.orData?.id) {
      if (!this.orData?.employees?.length) {
        this.getSingleorData();
        return
      }
      this.patchData(this.orData);
    } else {
      this.getSingleorData();
    }
  }


  getSingleorData() {
    this.dataService.httpService.getApiData(this.dataService.httpService.getSingleOrganizationsApi + this.orId).then((res: any) => {
      debugger
      this.orData = res.organization;
      this.patchData(res.organization);
      let organizationIndex = this.dataService.organizationsList?.organizations?.findIndex((c: any) => c.id == this.orData.id);
      if (organizationIndex > -1) {
        this.dataService.organizationsList.organizations[organizationIndex] = this.orData;
      }
    }).catch((errors: any) => {
      if (errors.error.message == "Organization Not Found") {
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
    // let users: any = [];
    // Data.users?.forEach((x: any) => {
    //   users.push(x.id)
    // })
    // let organizations: any = [];
    // Data.organizations?.forEach((x: any) => {
    //   organizations.push(x.id)
    // })
    this.oForm.patchValue({
      name: Data.name,
      address: Data.address,
      website: Data.website,
      poc_name: Data.poc_name,
      poc_email: Data.poc_email,
      poc_phone: Data.poc_phone,
      poc_title: Data.poc_title,
      departments: Data.departments,
      rewards: Data.rewards,
      coach_id: Data.coach_id,
    });

    this.imageUrl = Data.logo || '';
  }

  onEdit() {
    debugger
    this.isEdit = !this.isEdit;
    if (!this.dataService.departmentsDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getDepartmentsDropdownApi, 'departments', 'departmentsDropdown')
    }
    if (!this.dataService.rewardsDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getRewardsDropdownApi, 'rewards', 'rewardsDropdown')
    }
    if (!this.dataService.coachesDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getCoachesDropdown, 'coaches', 'coachesDropdown')
    }
    if (this.isEdit) {
      this.patchData(this.orData);
    }
  }

  onSubmitForm() {
    this.isSubmitted = true;
    debugger
    if (this.oForm.valid) {
      this.dataService.isLoading = true;
      this.isSubmitted = false;
      const appendedFormData: FormData = new FormData();
      Object.keys(this.oForm.controls).forEach(key => {
        const value = this.oForm.get(key)?.value;
        if (value !== null && value !== undefined) {
          if (Array.isArray(value)) {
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
        appendedFormData.append('logo', this.imageObj);
      }
      if (this.csvFileObj instanceof File || this.csvFileObj instanceof Blob) {
        appendedFormData.append('file', this.csvFileObj);
      }
      const apiName = this.orId
        ? this.dataService.httpService.updateOrganizationApi + this.orId
        : this.dataService.httpService.addOrganizationApi;
      debugger
      this.dataService.httpService.postApiData(apiName, appendedFormData).then((res: any) => {
        debugger
        this.imageObj = {};
        this.csvFileObj = {};
        debugger
        this.orData = res.organization;
        this.imageUrl = this.orData.logo || null;
        if (this.dataService.organizationsList?.organizations?.length) {
          let organizationIndex = this.dataService.organizationsList?.organizations?.findIndex((c: any) => c.id == this.orData.id);
          if (organizationIndex > -1) {
            this.dataService.organizationsList.organizations[organizationIndex] = this.orData;
          } else {
            this.dataService.organizationsList.organizations.unshift(this.orData)
            this.dataService.router.navigateByUrl('/manage-organizations')
          }
        } else {
          this.dataService.router.navigateByUrl('/organization-detail/' + this.orData.id)
        }
        this.isEdit = false;
        this.dataService.utils.showToast('success', res.message);
        debugger
        if (res.organization.is_user_added > 0) {
          this.dataService.fetchData(1, this.dataService.httpService.getEmployeesApi, 'employees', 'usersList')
        }
      }).catch((errors: any) => {
        debugger
        if (errors?.error?.file) {

          if (!this.orId) {
            if (errors.error.organization.id) {
              this.dataService.router.navigateByUrl('/organization-detail/' + errors.error.organization.id);
            } else {
              this.dataService.router.navigateByUrl('/manage-organizations');
            }
            this.dataService.fetchData(1, this.dataService.httpService.getOrganizationsApi, 'organizations', 'organizationsList')
          }
          this.downloadFile(errors?.error?.file)
          if (errors.error.organization.is_user_added > 0) {
            this.dataService.fetchData(1, this.dataService.httpService.getEmployeesApi, 'employees', 'usersList')
          }
        }
        this.dataService.utils.showToast('danger', errors.error.message);
        this.dataService.onApiError(errors);
      }).finally(() => {
        this.dataService.isLoading = false;
      });
    } else {
      this.dataService.utils.showToast('danger', 'Please Check Required Fields.');
    }
  }

  downloadFile(fileUrl: string): void {
    if (fileUrl) {
      const sanitizedUrl: SafeUrl = this.sanitizer.bypassSecurityTrustUrl(fileUrl);
      if (sanitizedUrl) {
        const link = document.createElement('a');
        link.href = fileUrl;
        link.setAttribute('download', '');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        console.error('Sanitization failed or URL is invalid.');
      }
    } else {
      console.error('Invalid file URL');
    }
  }

  action() {
    debugger
    if (this.orId) {
      this.dataService.isLoading = true;
      let data = { is_active: this.orData.is_active == 0 ? this.orData.is_active = 1 : this.orData.is_active = 0 };
      let path: any = this.dataService.httpService.updateOrganizationApi + this.orId;
      this.dataService.httpService.postApiData(path, data).then((res: any) => {
        debugger
        this.orData = res.organization;
        if (this.dataService.organizationsList?.organizations?.length) {
          let organizationIndex = this.dataService.organizationsList?.organizations?.findIndex((c: any) => c.id == this.orData.id);
          if (organizationIndex > -1) {
            this.dataService.organizationsList.organizations[organizationIndex] = this.orData;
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
    if (this.orId) {
      this.dataService.isLoading = true;
      let path: any = this.dataService.httpService.deleteOrganizationApi + this.orId;
      this.dataService.httpService.deleteApiData(path).then((res: any) => {
        if (this.dataService.organizationsList?.organizations?.length) {
          let organizationIndex = this.dataService.organizationsList?.organizations?.findIndex((c: any) => c.id == this.orData.id);
          if (organizationIndex > -1) {
            this.dataService.organizationsList.organizations.splice(organizationIndex, 1);
          }
        }
        this.orData = {}
        this.orId = null;
        document.getElementById('closedModal')?.click();
        this.dataService.router.navigateByUrl('/manage-organizations');
        this.dataService.utils.showToast('success', res.message);
        this.dataService.isLoading = false;
      }).catch((errors: any) => {
        this.dataService.onApiError(errors);
      }).finally(() => {
        this.dataService.isLoading = false;
      });
    }
  }



}
