import { Injectable } from '@angular/core';
import { UtilsService } from './utils.service';
import { HttpService } from './http.service';
import { Router } from '@angular/router';
import { User } from '../models/user';
import { Organization } from '../models/organization';
import { StatsService } from './stats.service';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  public items_per_page: any = 30;
  public pageTabView = '';
  public isLoading: boolean = false;
  public isFormSubmit: boolean = false;
  public dataNotFound: boolean = false;
  public dataUpdater = new Subject<any>();
  public currentUserData: any = {};
  public organizationsList: any = {};
  public usersList: any = {};
  public trainingPreferences: any = {};
  public equipmentPreferences: any = {};
  public dietaryRestrictions: any = {}
  public departmentsList: any = {}
  public rewardsList: any = {}
  public coachesList: any = {}
  public challengesList: any = {};
  public organizationsDropdown: any = [];
  public usersDropdown: any = [];
  public departmentsDropdown: any = [];
  public rewardsDropdown: any = [];
  public coachesDropdown: any = [];
  public trainingPreferencesDropdown: any = [];
  public equipmentPreferencesDropdown: any = [];
  public dietaryRestrictionsDropdown: any = [];
  public challengeTypeDropdown: any = []

  constructor(public utils: UtilsService, public stats: StatsService, public httpService: HttpService, public router: Router) {
    this.getLoginData();
  }

  // async uploadFileData(file: any, type: string, idx:any) {

  //   const formData: FormData = new FormData();
  //   let fileName = Math.floor(Date.now() / 1000), uploadUrl = '';
  //   if (type == 'image') {
  //     uploadUrl = this.baseUploadURL;
  //     formData.append('file', file, fileName + '.jpg');
  //   } else if (type == 'video') {
  //     uploadUrl = this.uploadVideoURL;
  //     formData.append('video', file, fileName + '.mp4');
  //   }

  //   return new Promise((resolve, reject) => {
  //     this.httpService.request('POST', uploadUrl, {
  //       body: formData,
  //       reportProgress: true, // Enable progress tracking
  //       observe: 'events' // Observe all events including upload progress
  //     }).subscribe((event:any) => {
  //       if (event.type === HttpEventType.UploadProgress) {
  //         if(event.total) {

  //         const progress = Math.round(100 * event.loaded / event.total);
  //         this.totalProgress[idx] = progress || 0;
  //         let sum = 0;
  //         for (const number of this.totalProgress) { sum += number; }
  //         this.progressBar = Math.round(sum / this.totalFiles);
  //         console.log(`Upload file ${idx} progress: ${progress}% progress all bar ${this.progressBar}%`, this.totalProgress,);
  //         // You can emit or update the progress in any way suitable for your app
  //       }
  //       } else if (event.type === HttpEventType.Response) {
  //         // Upload complete, handle response
  //         resolve(event.body);
  //       }
  //     }, error => { console.error(file, error); reject(error); });
  //   });
  // }

  onApiError(errors?: any) {
    console.error(errors);
    if (errors?.error?.message == "Unauthenticated.") {
      this.clearData();
    }
    this.isLoading = false;
  }

  getLoginData() {
    if (localStorage.getItem('userToken') && !this.currentUserData.id) {
      this.getCurrentUserData()
    }
  }

  logout() {
    this.httpService.getApiData(this.httpService.logoutApi).then(async (res: any) => {
      this.clearData();
    }).catch((errors: any) => { this.onApiError(errors) });
  }

  getCurrentUserData() {
    if (!this.currentUserData.id) {
      this.httpService.getApiData(this.httpService.getProfileApi).then((res: any) => {
        this.currentUserData = res.user;
        this.dataUpdater.next('profileFetched')
      }).catch((errors: any) => { this.onApiError(errors) });
    }
  }

  // getOrganizationsData(page: number) {
  //   this.isLoading = true;
  //   const apiUrl = `${this.httpService.getOrganizationsApi}?per_page=${this.items_per_page}&page=${page}`;
  //   this.httpService.getApiData(apiUrl)
  //     .then((res: any) => {
  //       if (this.organizationsList?.organizations?.length) {
  //         this.organizationsList.organizations = [
  //           ...this.organizationsList.organizations,
  //           ...res.organizations
  //         ];
  //       } else {
  //         this.organizationsList = res;
  //       }
  //       this.organizationsList = {
  //         organizations: this.organizationsList.organizations,
  //         page: res.page,
  //         per_page: res.per_page,
  //         total_page: res.total_page,
  //         total_records: res.total_records
  //       };
  //       this.isLoading = false;
  //       console.log(this.organizationsList)
  //     }).catch((errors: any) => { this.onApiError(errors) });
  // }

  // getUsersData(page: number) {
  //   this.isLoading = true;
  //   const apiUrl = `${this.httpService.getEmployeesApi}?per_page=${this.items_per_page}&page=${page}`;
  //   this.httpService.getApiData(apiUrl)
  //     .then((res: any) => {
  //       if (this.usersList?.employees?.length) {
  //         this.usersList.employees = [
  //           ...this.usersList.employees,
  //           ...res.employees
  //         ];
  //       } else {
  //         this.usersList = res;
  //       }
  //       this.usersList = {
  //         employees: this.usersList.employees,
  //         page: res.page,
  //         per_page: res.per_page,
  //         total_page: res.total_page,
  //         total_records: res.total_records
  //       };
  //       this.isLoading = false;
  //       console.log(this.usersList)
  //     }).catch((errors: any) => { this.onApiError(errors) });
  // }

  // getTrainingPreferencesData(page: number) {
  //   this.isLoading = true;
  //   const apiUrl = `${this.httpService.getTrainingApi}?per_page=${this.items_per_page}&page=${page}`;
  //   this.httpService.getApiData(apiUrl)
  //     .then((res: any) => {
  //       if (this.trainingPreferences?.training_preferences?.length) {
  //         this.trainingPreferences.training_preferences = [
  //           ...this.trainingPreferences.training_preferences,
  //           ...res.training_preferences
  //         ];
  //       } else {
  //         this.trainingPreferences = res;
  //       }
  //       this.trainingPreferences = {
  //         training_preferences: this.trainingPreferences.training_preferences,
  //         page: res.page,
  //         per_page: res.per_page,
  //         total_page: res.total_page,
  //         total_records: res.total_records
  //       };
  //       this.isLoading = false;
  //       console.log(this.trainingPreferences)
  //     }).catch((errors: any) => { this.onApiError(errors) });
  // }

  // getEquipmentPreferencesData(page: number) {
  //   this.isLoading = true;
  //   const apiUrl = `${this.httpService.getEquipmentsApi}?per_page=${this.items_per_page}&page=${page}`;
  //   this.httpService.getApiData(apiUrl)
  //     .then((res: any) => {
  //       if (this.equipmentPreferences?.equipment_preferences?.length) {
  //         this.equipmentPreferences.equipment_preferences = [
  //           ...this.equipmentPreferences.equipment_preferences,
  //           ...res.equipment_preferences
  //         ];
  //       } else {
  //         this.equipmentPreferences = res;
  //       }
  //       this.equipmentPreferences = {
  //         equipment_preferences: this.equipmentPreferences.equipment_preferences,
  //         page: res.page,
  //         per_page: res.per_page,
  //         total_page: res.total_page,
  //         total_records: res.total_records
  //       };
  //       this.isLoading = false;
  //       console.log(this.equipmentPreferences)
  //     }).catch((errors: any) => { this.onApiError(errors) });
  // }

  // getDietaryRestrictionsData(page: number) {
  //   this.isLoading = true;
  //   const apiUrl = `${this.httpService.getDietaryRestrictionsApi}?per_page=${this.items_per_page}&page=${page}`;
  //   this.httpService.getApiData(apiUrl)
  //     .then((res: any) => {
  //       if (this.dietaryRestrictions?.dietary_restrictions?.length) {
  //         this.dietaryRestrictions.dietary_restrictions = [
  //           ...this.dietaryRestrictions.dietary_restrictions,
  //           ...res.dietary_restrictions
  //         ];
  //       } else {
  //         this.dietaryRestrictions = res;
  //       }
  //       this.dietaryRestrictions = {
  //         dietary_restrictions: this.dietaryRestrictions.dietary_restrictions,
  //         page: res.page,
  //         per_page: res.per_page,
  //         total_page: res.total_page,
  //         total_records: res.total_records
  //       };
  //       this.isLoading = false;
  //       console.log(this.dietaryRestrictions)
  //     }).catch((errors: any) => { this.onApiError(errors) });
  // }

  fetchData(page: number, apiUrl: string, dataKey: string, storageKey: string, search?: any, filterParams?: string) {
    return new Promise((resolve, reject) => {
      this.isLoading = true;
      this.dataNotFound = false;
      let apiUrlWithParams = `${apiUrl}?per_page=${this.items_per_page}&page=${page}`;
      if (search) {
        apiUrlWithParams += `&search=${search}`;
      }
      if (filterParams) {
        apiUrlWithParams += `${filterParams}`;
      }

      this.httpService.getApiData(apiUrlWithParams)
        .then((res: any) => {
          debugger
          let storage = (this as any)[storageKey] || {};
          if (Array.isArray(storage[dataKey]) && page !== 1) {
            storage[dataKey] = [...storage[dataKey], ...res[dataKey]];
          } else {
            storage[dataKey] = res[dataKey];
          }
          if (search) {
            this.stats[storageKey].isSearched = true;
          } else {
            this.stats[storageKey].isSearched = false;
          }

          (this as any)[storageKey] = {
            ...storage,
            page: res.page,
            per_page: res.per_page,
            total_page: res.total_page,
            total_records: res.total_records
          };
          if (!(this as any)[storageKey][dataKey]?.length) {
            this.dataNotFound = true;
          }
          this.isLoading = false;
          console.log(storageKey, (this as any)[storageKey]);
          resolve((this as any)[storageKey])
        })
        .catch((errors: any) => {
          this.onApiError(errors);
          this.isLoading = false;
          reject(errors)
        });
    })
  }

  fetchDropdownData(limit: number, apiUrl: string, dataKey: string, storageKey: string, search?: any) {
    return new Promise((resolve: any, reject: any) => {
      this.isLoading = true;
      this.dataNotFound = false;
      let apiUrlWithParams = `${apiUrl}?limit=${limit}`;
      if (search) {
        apiUrlWithParams += `&search=${search}`;
      }
      debugger
      this.httpService.getApiData(apiUrlWithParams)
        .then((res: any) => {
          debugger
          let storage = (this as any)[storageKey] || {};
          storage = res[dataKey];
          (this as any)[storageKey] = [...storage];
          if (!(this as any)[storageKey]?.length) {
            this.dataNotFound = true;
          }
          this.isLoading = false;
          console.log(storageKey, (this as any)[storageKey]);
          resolve((this as any)[storageKey])
        })
        .catch((errors: any) => {
          this.onApiError(errors);
          this.isLoading = false;
          reject(errors)
        });
    })
  }


  addCustom(name: string) {
    return name;
  }



  clearData(msg?: string) {
    localStorage.clear();
    this.currentUserData = {}
    this.organizationsList = {}
    this.trainingPreferences = {}
    this.router.navigateByUrl('/login');
    this.utils.showToast('success', msg || 'Logout Successfully!');
  }
}
