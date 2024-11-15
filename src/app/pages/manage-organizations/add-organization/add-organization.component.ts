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
  public editEmployees: boolean = false;
  public isSubmitted: boolean = false;
  public orId: any = null;
  public oForm: any = null;
  public orData: any = {}
  public imageUrl: any = null;
  public imageObj: any = {};
  public csvFileObj: any = {}
  public newDepartments: any = [];
  public selectAllEmployees: boolean = false;

  constructor(public dataService: DataService, public activeRoute: ActivatedRoute, private sanitizer: DomSanitizer) {

  }

  ngOnInit(): void {
    this.oForm = new FormGroup({
      name: new FormControl('', [Validators.required]),
      address: new FormControl(''),
      website: new FormControl(null, [urlValidator()]),
      poc_name: new FormControl(null, [Validators.required]),
      poc_email: new FormControl('', [Validators.required, Validators.email]),
      // poc_phone: new FormControl('+1', [
      //   Validators.pattern(/^\+1\s?(\(?[0-9]{3}\)?[-.\s]?)([0-9]{3})[-.\s]?([0-9]{4})$/), // Fixed regex
      //   Validators.maxLength(16)  // Maximum limit to account for spaces, dashes, and parentheses
      // ]),
      poc_phone: new FormControl('+1', [
        Validators.pattern(/^\+1(\s?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})?$/),  // Updated regex to allow just +1 or full number
        Validators.maxLength(16)  // Maximum limit to account for spaces, dashes, and parentheses
      ]),
      poc_title: new FormControl(null),
      departments: new FormControl([], [Validators.required]),
      rewards: new FormControl([]),
      coaches: new FormControl(null),
      contract_start_date: new FormControl(null, [Validators.required]),
      contract_end_date: new FormControl(null, [Validators.required])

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

  async patchData(Data: any) {
    debugger
    Data = JSON.parse(JSON.stringify(Data));
    if (Data.coaches?.length) {
      var coachesIds: any = [];
      Data.coaches.forEach((x: any) => {
        coachesIds.push(x.id)
      });
      Data.coaches = coachesIds;
    }
    console.log("selecteCoaches", coachesIds);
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
      coaches: Data.coaches,
      contract_start_date: Data.contract_start_date,
      contract_end_date: Data.contract_end_date
    });
    console.log('formValue:', this.oForm.value)
    this.imageUrl = Data.logo || '';
  }

  onEdit() {
    debugger
    this.isEdit = !this.isEdit;
    if (!this.dataService.departmentsDropdown?.length) {
      this.dataService.fetchDropdownData(5, this.dataService.httpService.getDepartmentsDropdownApi, 'departments', 'departmentsDropdown')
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
      this.oForm.get('poc_phone').value = this.oForm.get('poc_phone').value?.length > 2 ? this.oForm.get('poc_phone').value : '';
      debugger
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
      } else if (this.orData?.submission?.status == 'Not Uploaded' && this.orData.submission.file) {
        appendedFormData.append('file', this.orData.submission.file);
      }
      const apiName = this.orId
        ? this.dataService.httpService.updateOrganizationApi + this.orId
        : this.dataService.httpService.addOrganizationApi;
      debugger
      this.dataService.httpService.postApiData(apiName, appendedFormData).then((res: any) => {
        debugger
        this.imageObj = {};
        this.csvFileObj = {};
        // if (this.orData.submission.status == 'Not Uploaded') {
        //   this.dataService.fetchDropdownData(50, this.dataService.httpService.getDepartmentsDropdownApi, 'departments', 'departmentsDropdown')
        // }
        debugger
        this.orData = res.organization;
        this.patchData(res.organization);
        this.imageUrl = this.orData.logo || null;
        if (this.dataService.organizationsList?.organizations?.length) {
          debugger
          let organizationIndex = this.dataService.organizationsList?.organizations?.findIndex((c: any) => c.id == this.orData.id);
          if (organizationIndex > -1) {
            this.dataService.organizationsList.organizations[organizationIndex] = this.orData;
          } else {
            this.dataService.organizationsList.organizations.unshift(this.orData);
          }
          if (res.departments?.length > 0) {
            this.showDepartmentsPopup(res.departments);
          } else {
            this.redirectOnPage();
          }
        } else {
          if (res.departments?.length > 0) {
            this.showDepartmentsPopup(res.departments);
          } else {
            this.redirectOnPage();
          }
        }
        // this.isEdit = false;
        this.dataService.utils.showToast('success', res.message);
        this.dataService.getDashboardData();
        if (res.message == 'Employees Imported Successfully.') {
          this.dataService.dataUpdater.next('employeesUpdated')
        }
        debugger
        if (res.organization.is_user_added > 0) {
          this.dataService.fetchData(1, this.dataService.httpService.getEmployeesApi, 'employees', 'usersList')
        }
      }).catch(async (errors: any) => {
        debugger
        if (errors?.error?.file) {
          if (!this.orId) {
            this.orId = errors.error.organization.id;
          }
          this.downloadFile(errors?.error?.file);
          if (errors?.error.departments?.length == 0) {
            this.redirectOnPage();
          }
          if (errors.error.organization.is_user_added > 0) {
            this.dataService.fetchData(1, this.dataService.httpService.getEmployeesApi, 'employees', 'usersList')
          }
          if (errors.error.organization.id) {
            this.dataService.fetchData(1, this.dataService.httpService.getOrganizationsApi, 'organizations', 'organizationsList')
          }
          this.dataService.getDashboardData();
        }
        debugger
        if (errors?.error.departments?.length > 0) {
          debugger
          this.showDepartmentsPopup(errors?.error.departments);
        }
        debugger
        this.dataService.utils.showToast('danger', errors.error.message, errors?.error?.file ? false : true, errors?.error?.file ? 1200000 : 5000);
        this.dataService.onApiError(errors);
        // if (!errors?.error?.file && this.orId) {
        //   this.redirectOnPage();
        // }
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
        this.dataService.getDashboardData();
        this.dataService.isLoading = false;
      }).catch((errors: any) => {
        this.dataService.onApiError(errors);
      }).finally(() => {
        this.dataService.isLoading = false;
      });
    }
  }

  showDepartmentsPopup(departmentsList: any) {
    debugger
    this.newDepartments = departmentsList;
    if (this.newDepartments?.length > 0) {
      var modal = document.getElementById('openerDepartmentModal')
      modal?.click();
    }
  }
  addDepartments() {
    debugger
    this.isEdit = !this.isEdit;
    var departments = {
      departments: this.newDepartments
    }
    this.dataService.httpService.postApiData(this.dataService.httpService.addBulkDepartmentApi, departments).then((res: any) => {
      debugger
      this.dataService.departmentsDropdown.push(...res.departments);
      this.redirectOnPage();
      this.dataService.fetchData(1, this.dataService.httpService.getOrganizationsApi, 'organizations', 'organizationsList')
    }).catch((errors: any) => {
      this.dataService.utils.showToast('danger', errors.error.message);
      this.dataService.onApiError(errors);
    })
  }

  redirectOnPage(onclick?: boolean) {
    debugger
    if (onclick || true) {
      document.getElementById('closedDepartmentModal')?.click();
    }
    if (this.orId) {
      this.isEdit = false;
      this.dataService.router.navigateByUrl('/organization-detail/' + this.orId);
    } else {
      this.dataService.router.navigateByUrl('/manage-organizations');
    }
  }

  toggleAllCheckboxes() {
    this.orData.employees.forEach((e: any) => {
      e.selected = this.selectAllEmployees;
    });
  }

  resetAllCheckbox() {
    this.orData.employees.forEach((e: any) => {
      e.selected = false;
    });
    this.selectAllEmployees = false;
  }

  updateSelectAllState() {
    this.selectAllEmployees = this.orData.employees.every((e: any) => e.selected);
  }

  deleteSelectedUsers() {
    this.dataService.isLoading = true;
    let tempIds: any = [];
    this.orData.employees.forEach((ei: any) => {
      ei.selected ? tempIds.push(ei.id) : null;
    })
    let deleteUsersIds = {
      organization_id: this.orData.id,
      deleted_ids: tempIds
    }
    debugger
    this.dataService.httpService.postApiData(this.dataService.httpService.deleteBulkEmployeesApi, deleteUsersIds).then((res: any) => {
      debugger
      this.orData.employees = this.orData.employees?.filter((e: any) => !e.selected);
      this.selectAllEmployees = false;
      document.getElementById('closedBulkDeleteModal')?.click();
      this.dataService.utils.showToast('success', res.message);
      this.dataService.isLoading = false;
      this.dataService.fetchData(1, this.dataService.httpService.getEmployeesApi, 'employees', 'usersList')
    }).catch((errors) => {
      this.dataService.onApiError(errors);
    });
  }

  isAnyItemSelected() {
    return this.orData?.employees?.some((exercise: any) => exercise.selected);
  }
}
