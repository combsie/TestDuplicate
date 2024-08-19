import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-add-coach',
  templateUrl: './add-coach.component.html',
  styleUrls: ['./add-coach.component.scss']
})
export class AddCoachComponent implements OnInit {
  public isEdit: boolean = false;
  public coachId: any = 0;
  public cForm: any = null;
  public productForm: any = null;
  public coachData: any = {}
  public imageUrl: any = null;
  constructor(public dataService: DataService, public activeRoute: ActivatedRoute) {

  }

  ngOnInit(): void {
    debugger
    this.cForm = new FormGroup({
      profile_image: new FormControl(null),
      name: new FormControl('', [Validators.required]),
      email: new FormControl('', [Validators.required]),
      gender: new FormControl(null),
      organizations: new FormControl(''),
      users: new FormControl(''),
    })
    this.activeRoute.params.subscribe((res: any) => {
      this.coachId = Number(res.id);
      if (this.coachId) {
        // this.initializeData();
        this.getSingleCoachData();
      }
    });
  }

  onImageSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => this.imageUrl = e.target?.result;
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.imageUrl = null;
    this.cForm.get('profile_image')?.reset();
  }

  // initializeData() {
  //   this.coachData = this.dataService.coachesList?.coaches?.find((x: any) => x.id == this.coachId);
  //   if (this.coachData?.id) {
  //     this.patchData(this.coachData);
  //   } else {
  //     this.getSingleCoachData();
  //   }
  // }


  getSingleCoachData() {
    this.dataService.httpService.getApiData(this.dataService.httpService.getSingleCoachApi + this.coachId).then((res: any) => {
      debugger
      this.coachData = res.coach;
      this.patchData(res.coach)
    })
  }

  patchData(Data: any) {
    this.cForm.patchValue({
      name: Data.name,
      email: Data.email,
      gender: Data.gender || null,
    });

    this.imageUrl = Data.profile_image || '';
  }

  onEdit() {
    this.isEdit = !this.isEdit;
  }
}
