import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DataService } from 'src/app/service/data.service';
import { UtilsService } from 'src/app/service/utils.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  public loginForm: any = {}
  public errorInvalid: boolean = false;

  constructor(public dataService: DataService) { }

  ngOnInit(): void {
    this.loginForm = new FormGroup({
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required])
    })

  }
  get f() {
    return this.loginForm.controls;
  }

  submitForm() {
    this.errorInvalid = true;
    if (this.loginForm.valid) {
      this.dataService.isLoading = true;
      this.errorInvalid = false;
      var formData: any = this.loginForm.value;
      this.dataService.httpService.postApiData(this.dataService.httpService.loginApi, formData).then(async (res: any) => {
        this.dataService.currentUserData = res.user;
        debugger
        localStorage.setItem('userToken', res.token)
        this.dataService.userFetchedSubject.next(true);
        this.dataService.router.navigateByUrl('/dashboard')
        this.dataService.utils.showToast('success', 'Login Successfully!');
        this.dataService.isLoading = false;
      }).catch((errors: any) => {
        this.dataService.userFetchedSubject.next(false);
        this.dataService.isLoading = false;
        this.dataService.utils.showToast('danger', errors.error.message)
      });
    }
  }
}
