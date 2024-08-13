import { Injectable } from '@angular/core';
import { UtilsService } from './utils.service';
import { HttpService } from './http.service';
import { Router } from '@angular/router';
import { User } from '../models/user';
import { Organization } from '../models/organization';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  public currentUserData: any = {};
  public organizationsList: any = {};
  public usersList: any = {};
  public items_per_page: any = 3;
  public pageTabView = '';
  public isLoading: boolean = false;
  public rewardsList: any = [
    'Paid Time Off', 'Gift Cards', 'Cash', 'Stock Options', 'Nectar', 'Nothing'
  ]
  public dList: any = [
    'Frontend', 'Larval', 'Ionic', 'Flutter', 'HR', 'Admin', 'Android', 'SQA', 'React'
  ]
  public cList: any = [
    'Ali Ilyas', 'Mian Azhar', 'Ahmed Rafique'
  ]

  constructor(public utils: UtilsService, public httpService: HttpService, public router: Router) {
    this.getLoginData();
  }

  getLoginData() {
    if (localStorage.getItem('userToken') && !this.currentUserData.id) {
      this.getCurrentUserData()
    }
  }

  getCurrentUserData() {
    if (!this.currentUserData.id) {
      this.httpService.getApiData(this.httpService.getProfileApi).then((res: any) => {
        this.currentUserData = res.user;
      }).catch((errors) => {
        console.log(errors)
      })
    }
  }

  getOrganizationsData(page: number) {
    this.isLoading = true;
    const apiUrl = `${this.httpService.getOrganizationsApi}?per_page=${this.items_per_page}&page=${page}`;
    this.httpService.getApiData(apiUrl)
      .then((res: any) => {
        if (this.organizationsList?.organizations?.length) {
          this.organizationsList.organizations = [
            ...this.organizationsList.organizations,
            ...res.organizations
          ];
        } else {
          this.organizationsList = res;
        }
        this.organizationsList = {
          organizations: this.organizationsList.organizations,
          page: res.page,
          per_page: res.per_page,
          total_page: res.total_page,
          total_records: res.total_records
        };
        this.isLoading = false;
        console.log(this.organizationsList)
      })
      .catch((errors) => {
        console.log(errors);
        this.isLoading = false;
      });
  }

  getUsersData(page: number) {
    this.isLoading = true;
    const apiUrl = `${this.httpService.getEmployeesApi}?per_page=${this.items_per_page}&page=${page}`;
    this.httpService.getApiData(apiUrl)
      .then((res: any) => {
        if (this.usersList?.employees?.length) {
          this.usersList.employees = [
            ...this.usersList.employees,
            ...res.employees
          ];
        } else {
          this.usersList = res;
        }
        this.usersList = {
          employees: this.usersList.employees,
          page: res.page,
          per_page: res.per_page,
          total_page: res.total_page,
          total_records: res.total_records
        };
        this.isLoading = false;
        console.log(this.usersList)
      })
      .catch((errors) => {
        console.log(errors);
        this.isLoading = false;
      });
  }



  clearData() {
    localStorage.clear();
    this.currentUserData = {}
    this.organizationsList = {}
  }
}
