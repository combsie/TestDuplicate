import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import * as moment from 'moment';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-add-client',
  templateUrl: './add-client.component.html',
  styleUrls: ['./add-client.component.scss']
})
export class AddClientComponent implements OnInit {
  weightUnits = ['LBS', 'KG'];
  weightCurrentUnitIndex = 0;
  lengthUnits = ['CM', 'FT'];
  lengthCurrentUnitIndex = 0;
  public summary: any = {
    weight: 0,
    height: 0,
    protein: 0,
    fat: 0,
    carb: 0,
    calorie: 0,
    uName: '',
    organization: '',
    department: ''
  };
  public isEdit: boolean = false;
  public isSubmitted: boolean = false;
  public userId: any = null;
  public uForm: any = null;
  public userData: any = {}
  public imageUrl: any = null;
  public imageObj: any = {};
  public departmentsDropdown: any = [];
  constructor(public dataService: DataService, public activeRoute: ActivatedRoute) {

  }

  ngOnInit(): void {
    this.uForm = new FormGroup({
      first_name: new FormControl('', [Validators.required]),
      last_name: new FormControl('', [Validators.required]),
      email: new FormControl('', [Validators.required, Validators.email]),
      phone: new FormControl(null, [Validators.required]),
      department: new FormControl(null),
      organization_id: new FormControl(null),
      coach_id: new FormControl(null),
      accountability: new FormControl(null),
      gender: new FormControl(null),
      dob: new FormControl(null),
      weight: new FormControl(null),
      height: new FormControl(null),
      protein: new FormControl(null),
      carb: new FormControl(null),
      calorie: new FormControl(null),
      fat: new FormControl(null),
      activity_level: new FormControl(null),
      goal: new FormControl(null),
      daily_meal: new FormControl(null),
      dietary_restrictions: new FormControl([]),
      equipment_preferences: new FormControl([]),
      training_preferences: new FormControl([]),

    })
    this.activeRoute.params.subscribe((res: any) => {
      this.userId = Number(res.id) || null;
      if (this.userId) {
        this.initializeData();
        // this.getSingleUserData();
      } else {
        this.onEdit();
      }
    });
    this.subscribeToFormChanges();
  }

  get f() {
    return this.uForm.controls;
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
    this.uForm.get('profile_image')?.reset();
  }


  get wightCurrentUnit() {
    return this.weightUnits[this.weightCurrentUnitIndex];
  }

  toggleWeightUnit() {
    this.weightCurrentUnitIndex = (this.weightCurrentUnitIndex + 1) % this.weightUnits.length;
  }

  get lengthCurrentUnit() {
    return this.lengthUnits[this.lengthCurrentUnitIndex];
  }

  toggleLengthUnit() {
    this.lengthCurrentUnitIndex = (this.lengthCurrentUnitIndex + 1) % this.lengthUnits.length;
  }


  subscribeToFormChanges() {
    this.uForm.valueChanges.subscribe((val: any) => {
      debugger
      this.summary.weight = val.weight || 0;
      this.summary.height = val.height || 0;
      this.summary.protein = val.protein || 0;
      this.summary.fat = val.fat || 0;
      this.summary.carb = val.carb || 0;
      this.summary.calorie = val.calorie || 0;
      this.summary.uName = val.first_name + ' ' + val.last_name || '';
      this.summary.organization = val?.organization?.name || '';
      this.summary.department = val.department || '';
    });
  }

  checkField(fieldName: any) {
    debugger
    if (fieldName) {
      this.uForm.get('coach_id')?.setValue(null);
    } else {
      this.uForm.get('organization_id')?.setValue(null);
      this.uForm.get('department')?.setValue(null);
    }
  }

  initializeData() {
    debugger
    this.userData = this.dataService.usersList?.employees?.find((x: any) => x.id == this.userId);
    if (this.userData?.id) {
      // if (!this.userData?.users?.length && !this.userData?.organizations?.length) {
      //   this.getSingleUserData();
      //   return
      // }
      this.patchData(this.userData);
    } else {
      this.getSingleUserData();
    }
  }


  getSingleUserData() {
    this.dataService.httpService.getApiData(this.dataService.httpService.getSingleEmployeeApi + this.userId).then((res: any) => {
      debugger
      this.userData = res.employee;
      this.patchData(res.employee);
      let coachIndex = this.dataService.usersList?.employees?.findIndex((c: any) => c.id == this.userData.id);
      if (coachIndex > -1) {
        this.dataService.usersList.employees[coachIndex] = this.userData;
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
    // let users: any = [];
    // Data.users?.forEach((x: any) => {
    //   users.push(x.id)
    // })
    // let organizations: any = [];
    // Data.organizations?.forEach((x: any) => {
    //   organizations.push(x.id)
    // })
    this.uForm.patchValue({
      first_name: Data.first_name,
      last_name: Data.last_name,
      email: Data.email,
      phone: Data.phone,
      coach_id: Data.coach_id,
      organization_id: Data.organization_id,
      department: Data.department || null,
      accountability: Data.accountability || null,
      gender: Data.gender || null,
      dob: Data.dob || null,
      age: Data.age || null,
      weight: Data.weight || null,
      height: Data.height || null,
      protein: Data.protein || null,
      carb: Data.carb || null,
      calorie: Data.calorie || null,
      fat: Data.fat || null,
      activity_level: Data.activity_level || null,
      goal: Data.goal || null,
      daily_meal: Data.daily_meal || null,
      dietary_restrictions: Data.dietary_restrictions || null,
      equipment_preferences: Data.equipment_preferences || null,
      training_preferences: Data.training_preferences || null
    });

    this.imageUrl = Data.profile_image || '';
    this.summary = {
      weight: Data.weight || 0,
      height: Data.height || 0,
      protein: Data.protein || 0,
      fat: Data.fat || 0,
      carb: Data.carb || 0,
      calorie: Data.calorie || 0,
      uName: Data.first_name + ' ' + Data.last_name || '',
      organization: Data?.organization?.name || '',
      department: Data.department || ''
    }
  }

  onEdit() {
    debugger
    this.isEdit = !this.isEdit;
    if (!this.dataService.organizationsDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getOrganizationDropdown, 'organizations', 'organizationsDropdown').then(() => {
        if (this.userData?.organization_id) {
          this.onOrganizationSelect(this.userData?.organization_id)
        }
      })
    }
    if (!this.dataService.coachesDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getCoachesDropdown, 'coaches', 'coachesDropdown')
    }
    if (!this.dataService.dietaryRestrictionsDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getDietaryRestrictionsDropdownApi, 'dietary_restrictions', 'dietaryRestrictionsDropdown')
    }
    if (!this.dataService.trainingPreferencesDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getTrainingDropdown, 'training_preferences', 'trainingPreferencesDropdown')
    }
    if (!this.dataService.equipmentPreferencesDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getEquipmentDropdown, 'equipment_preferences', 'equipmentPreferencesDropdown')
    }

    if (this.userData?.organization_id) {
      this.onOrganizationSelect(this.userData?.organization_id)
    }
    if (this.isEdit) {
      this.patchData(this.userData);
    }
  }

  onOrganizationSelect(organizationId: string) {
    debugger
    if (organizationId) {
      let selectedOrganization: any = this.dataService?.organizationsDropdown.find((or: any) => or.id == organizationId);
      this.departmentsDropdown = [...selectedOrganization?.departments]
    } else {
      this.departmentsDropdown = [];
    }
  }

  onSubmitForm() {
    debugger
    this.isSubmitted = true;
    if (this.uForm.valid) {
      this.dataService.isLoading = true;
      this.isSubmitted = false;
      const appendedFormData: FormData = new FormData();
      Object.keys(this.uForm.controls).forEach(key => {
        const value = this.uForm.get(key)?.value;
        // if (key == 'dob') {
        //   debugger
        //   moment(value).format('YYYY-MM-DD')
        // }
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
      if (this.imageObj instanceof File || this.imageObj instanceof Blob) {
        appendedFormData.append('profile_image', this.imageObj);
      }
      const apiName = this.userId
        ? this.dataService.httpService.updateEmployeeApi + this.userId
        : this.dataService.httpService.addEmployeeApi;
      debugger
      this.dataService.httpService.postApiData(apiName, appendedFormData).then((res: any) => {
        debugger
        this.imageObj = {};
        debugger
        this.userData = res.employee;
        this.imageUrl = this.userData.profile_image || null;
        if (this.dataService.usersList?.employees?.length) {
          let coachIndex = this.dataService.usersList?.employees?.findIndex((c: any) => c.id == this.userData.id);
          if (coachIndex > -1) {
            this.dataService.usersList.employees[coachIndex] = this.userData;
          } else {
            this.dataService.usersList.employees.unshift(this.userData)
            this.dataService.router.navigateByUrl('/users')
          }
        } else {
          this.dataService.router.navigateByUrl('/user-detail/' + this.userData.id)
        }
        this.isEdit = false;
        this.dataService.utils.showToast('success', res.message);
      }).catch((errors: any) => {
        this.dataService.utils.showToast('danger', errors.error.message);
        this.dataService.onApiError(errors);
      }).finally(() => {
        this.dataService.isLoading = false;
      });
    } else {
      this.dataService.utils.showToast('danger', 'Please Check Required Fields.');
    }
  }


  action() {
    debugger
    if (this.userId) {
      this.dataService.isLoading = true;
      let data = { is_active: this.userData.is_active == 0 ? this.userData.is_active = 1 : this.userData.is_active = 0 };
      let path: any = this.dataService.httpService.updateEmployeeApi + this.userId;
      this.dataService.httpService.postApiData(path, data).then((res: any) => {
        debugger
        this.userData = res.employee;
        if (this.dataService.usersList?.employees?.length) {
          let coachIndex = this.dataService.usersList?.employees?.findIndex((c: any) => c.id == this.userData.id);
          if (coachIndex > -1) {
            this.dataService.usersList.employees[coachIndex] = this.userData;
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
    if (this.userId) {
      this.dataService.isLoading = true;
      let path: any = this.dataService.httpService.deleteEmployeeApi + this.userId;
      this.dataService.httpService.deleteApiData(path).then((res: any) => {
        if (this.dataService.usersList?.employees?.length) {
          let coachIndex = this.dataService.usersList?.employees?.findIndex((c: any) => c.id == this.userData.id);
          if (coachIndex > -1) {
            this.dataService.usersList.employees.splice(coachIndex, 1);
          }
        }
        this.userData = {}
        this.userId = null;
        document.getElementById('closedModal')?.click();
        this.dataService.router.navigateByUrl('/users');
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
