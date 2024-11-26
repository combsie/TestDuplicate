import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-manage-body-points',
  templateUrl: './manage-body-points.component.html',
  styleUrls: ['./manage-body-points.component.scss']
})
export class ManageBodyPointsComponent implements OnInit {
  public isSubmitted: boolean = false;
  public bpForm: any = {}

  constructor(public dataService: DataService) { }

  ngOnInit(): void {
  }

  get f() {
    return this.bpForm.controls;
  }

}
