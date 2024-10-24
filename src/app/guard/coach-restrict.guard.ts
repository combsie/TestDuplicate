import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { DataService } from '../service/data.service';

@Injectable({
  providedIn: 'root'
})
export class CoachRestrictGuard implements CanActivate {
  constructor(public dataService: DataService, public router: Router) { }
  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    if (localStorage.getItem('userToken') && this.dataService.currentUserData.role == 'Admin') {
      return true
    }
    this.router.navigateByUrl('/my-profile');
    this.dataService.utils.showToast('danger',"Can't access this page.")
    return false;
  }

}