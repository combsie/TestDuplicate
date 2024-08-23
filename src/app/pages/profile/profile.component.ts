import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  public pForm: any = {}
  public isSubmitted: boolean = false;
  constructor(public dataService: DataService) { }

  ngOnInit(): void {
  }

  get f() {
    return this.pForm.controls;
  }

  onSubmitForm() { }
}
