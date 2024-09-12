import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-add-exercise',
  templateUrl: './add-exercise.component.html',
  styleUrls: ['./add-exercise.component.scss']
})
export class AddExerciseComponent implements OnInit {
  public videoPlaying: boolean = false;
  public isEdit: boolean = false;
  public isSubmitted: boolean = false;
  public exId: any = null;
  public exForm: any = null;
  public exData: any = {}
  public imageUrl: any = null;
  public imageObj: any = {};
  public videoPlayer: any;
  public showIcon: any = true;

  constructor(public dataService: DataService, public activeRoute: ActivatedRoute) {

  }

  ngOnInit(): void {
    this.exForm = new FormGroup({
      title: new FormControl('', [Validators.required]),
      calories_burn: new FormControl(null, [Validators.required]),
      duration: new FormControl(null, [Validators.required]),
      description: new FormControl(null, [Validators.required]),
      tags: new FormControl([]),
      videos: new FormControl([]),
    });

    this.activeRoute.params.subscribe((res: any) => {
      this.exId = Number(res.id) || null;
      if (this.exId) {
        this.initializeData();
      } else {
        this.onEdit();
      }
    });
  }

  get f() {
    return this.exForm.controls;
  }

  getVideos() {
    if (!this.dataService.videosList.videos?.length) {
      this.dataService.fetchData(1, this.dataService.httpService.getVideosApi, 'videos', 'videosList')
    }
  }

  toggleVideo() {
    try {
      if (!this.videoPlaying) {
        this.videoPlayer?.play();
        this.videoPlaying = true;
      } else {
        this.videoPlayer?.pause();
        this.videoPlaying = false;
      }
      this.showIcon = true;
      setTimeout(() => {
        this.showIcon = false;
      }, 1000)
    } catch (error) {
      console.error(error);
    }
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
    this.exForm.get('profile_image')?.reset();
  }

  initializeData() {
    debugger
    this.exData = this.dataService.exercisesList?.exercises?.find((x: any) => x.id == this.exId);
    if (this.exData?.id) {
      this.patchData(this.exData);
    } else {
      this.getSingleExercise();
    }
  }


  getSingleExercise() {
    this.dataService.httpService.getApiData(this.dataService.httpService.getSingleExerciseApi + this.exId).then((res: any) => {
      debugger
      this.exData = res.exercise;
      this.patchData(res.exercise);
      let exerciseIndex = this.dataService.exercisesList?.exercises?.findIndex((c: any) => c.id == this.exData.id);
      if (exerciseIndex > -1) {
        this.dataService.exercisesList.exercises[exerciseIndex] = this.exData;
      }
    }).catch((errors: any) => {
      if (errors.error.message == "Exercise Not Found!") {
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
    this.exForm.patchValue({
      title: Data.title,
      calories_burn: Data.calories_burn,
      duration: Data.duration,
      description: Data.description,
      tags: Data.tags,
      videos: Data.videos[0],
    });
  }

  onEdit() {
    debugger
    this.isEdit = !this.isEdit;
    if (!this.dataService.tagsDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getTagsApi, 'tags', 'tagsDropdown').then(() => {
        if (this.isEdit && this.exId) {
          this.patchData(this.exData);
        }
        return;
      });
    }
  }

  onSubmitForm() {
    this.isSubmitted = true;
    if (this.exForm.valid) {
      this.dataService.isLoading = true;
      this.isSubmitted = false;
      const appendedFormData: FormData = new FormData();
      Object.keys(this.exForm.controls).forEach(key => {
        const value = this.exForm.get(key)?.value;
        if (value !== null && value !== undefined) {
          debugger
          if (Array.isArray(value)) {
            debugger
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
        appendedFormData.append('profile_image', this.imageObj);
      }
      const apiName = this.exId
        ? this.dataService.httpService.updateExerciseApi + this.exId
        : this.dataService.httpService.addExercisesApi;
      debugger
      this.dataService.httpService.postApiData(apiName, appendedFormData).then((res: any) => {
        debugger
        this.imageObj = {};
        debugger
        this.exData = res.exercise;
        this.imageUrl = this.exData.profile_image || null;
        if (this.dataService.exercisesList?.exercises?.length) {
          let exerciseIndex = this.dataService.exercisesList?.exercises?.findIndex((c: any) => c.id == this.exData.id);
          if (exerciseIndex > -1) {
            this.dataService.exercisesList.exercises[exerciseIndex] = this.exData;
          } else {
            this.dataService.exercisesList.exercises.unshift(this.exData)
            this.dataService.router.navigateByUrl('/manage-exercises')
          }
        } else {
          this.dataService.router.navigateByUrl('/exercise-detail/' + this.exData.id)
        }
        this.isEdit = false;
        this.dataService.utils.showToast('success', res.message);
      }).catch((errors: any) => {
        this.dataService.utils.showToast('danger', errors.error.message);
        this.dataService.onApiError(errors);
      }).finally(() => {
        this.dataService.isLoading = false;
      });
    }
  }


  action() {
    debugger
    if (this.exId) {
      this.dataService.isLoading = true;
      let data = { is_active: this.exData.is_active == 0 ? this.exData.is_active = 1 : this.exData.is_active = 0 };
      let path: any = this.dataService.httpService.updateExerciseApi + this.exId;
      this.dataService.httpService.postApiData(path, data).then((res: any) => {
        debugger
        this.exData = res.exercise;
        if (this.dataService.exercisesList?.exercises?.length) {
          let exerciseIndex = this.dataService.exercisesList?.exercises?.findIndex((c: any) => c.id == this.exData.id);
          if (exerciseIndex > -1) {
            this.dataService.exercisesList.exercises[exerciseIndex] = this.exData;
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
    if (this.exId) {
      this.dataService.isLoading = true;
      let path: any = this.dataService.httpService.deleteExerciseApi + this.exId;
      this.dataService.httpService.deleteApiData(path).then((res: any) => {
        if (this.dataService.exercisesList?.exercises?.length) {
          let exerciseIndex = this.dataService.exercisesList?.exercises?.findIndex((c: any) => c.id == this.exData.id);
          if (exerciseIndex > -1) {
            this.dataService.exercisesList.exercises.splice(exerciseIndex, 1);
          }
        }
        this.exData = {}
        this.exId = null;
        document.getElementById('closedModal')?.click();
        this.dataService.router.navigateByUrl('/manage-exercises');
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
