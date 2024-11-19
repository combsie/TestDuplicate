import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { pageFilter } from 'src/app/models/filter';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-add-exercise',
  templateUrl: './add-exercise.component.html',
  styleUrls: ['./add-exercise.component.scss']
})
export class AddExerciseComponent implements OnInit, OnDestroy {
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
  public selectedVideos: any[] = [];
  public patchedVideos: any[] = [];
  public fieldText: any = '';
  public isSearched: boolean = false;
  public pageFilter: any = new pageFilter;

  constructor(public dataService: DataService, public activeRoute: ActivatedRoute, public router: Router) {

  }

  ngOnInit(): void {
    this.exForm = new FormGroup({
      title: new FormControl('', [Validators.required]),
      // calories_burn: new FormControl(null, [Validators.required]),
      // duration: new FormControl(null, [Validators.required]),
      description: new FormControl(null, [Validators.required]),
      tags: new FormControl([]),
      visibility_type: new FormControl('Public', [Validators.required])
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

  onSearch() {
    debugger
    let filterQuery = '';
    // this.filterApplied = false;
    ['status', 'uploaded_by', 'coach_id'].forEach((filterKey) => {
      if (this.pageFilter[filterKey]) {
        filterQuery += `&${filterKey}=${this.pageFilter[filterKey]}`;
        // this.filterApplied = true;
      }
    });
    this.dataService.fetchData(
      1,
      this.dataService.httpService.getVideosApi,
      'videos',
      'videosList',
      this.fieldText, filterQuery
    ).then(() => {
      this.selectedVideos = []
      if (this.fieldText) {
        this.isSearched = true;
      }
    })
  }


  clearSearch() {
    this.getFreshVideos()
    this.fieldText = null;
    this.isSearched = false;
    this.pageFilter = new pageFilter;
    // this.filterApplied = false;
  }

  getFreshVideos() {
    this.dataService.fetchData(1, this.dataService.httpService.getVideosApi, 'videos', 'videosList')
  }

  getVideos() {
    if (!this.dataService.videosList.videos?.length) {
      this.dataService.fetchData(1, this.dataService.httpService.getVideosApi, 'videos', 'videosList')
    }
    this.selectedVideos = JSON.parse(JSON.stringify(this.patchedVideos));
  }

  toggleVideoSelection(video: any): void {
    const index = this.selectedVideos.findIndex(v => v.id === video.id);
    if (index > -1) {
      this.selectedVideos.splice(index, 1);
    } else {
      this.selectedVideos = [];
      this.selectedVideos.push(video);
    }
  }

  toggleVideo(video: any, videoPlayer: HTMLVideoElement, event: Event): void {
    event.stopPropagation();

    // Pause any currently playing video
    this.dataService.videosList.videos.forEach((v: any) => {
      if (v.videoPlaying && v !== video) {
        v.videoPlaying = false;
        const playingVideoElement = document.getElementById(`video-${v.id}`) as HTMLVideoElement;
        if (playingVideoElement) {
          playingVideoElement.pause();
        }
      }
    });

    // If the clicked video is a URL, open it in a new tab
    if (video?.video_url) {
      window.open(video?.video_url, '_blank');
      return;
    }

    // Play or pause the clicked video
    if (video.videoPlaying) {
      videoPlayer.pause();
      video.videoPlaying = false;
    } else {
      videoPlayer.play();
      video.videoPlaying = true;
    }
  }


  onVideoClick(video: any, event: Event): void {
    debugger
    event.stopPropagation();
    this.toggleVideoSelection(video)
  }

  onClickVideo(event: Event) {
    debugger
    event.stopPropagation();
  }

  isSelected(video: any): boolean {
    return this.selectedVideos.some(v => v.id === video.id);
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

  removeVideo() {
    this.selectedVideos = [];
    this.patchedVideos = [];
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
      // calories_burn: Data.calories_burn,
      // duration: Data.duration,
      description: Data.description,
      tags: Data.tags,
      visibility_type: Data.visibility_type,
    });
    this.patchedVideos = Data.videos;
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
    if (!this.patchedVideos.length || this.patchedVideos != this.exData.videos) {
      this.patchedVideos = this.exData.videos;
    }
  }

  onSubmitForm() {
    this.isSubmitted = true;
    if (this.exForm.valid) {
      debugger
      const appendedFormData: FormData = new FormData();
      if (!this.patchedVideos?.length) {
        this.dataService.utils.showToast('danger', 'Please Attach Video!')
        return
      } else {
        this.patchedVideos.forEach((v, i) => {
          appendedFormData.delete(`videos[${i}]`);
          appendedFormData.append(`videos[${i}]`, v.id)
        })
      }
      this.dataService.isLoading = true;
      this.isSubmitted = false;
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

      const apiName = this.exId
        ? this.dataService.httpService.updateExerciseApi + this.exId
        : this.dataService.httpService.addExercisesApi;
      debugger
      this.dataService.httpService.postApiData(apiName, appendedFormData).then((res: any) => {
        debugger
        this.imageObj = {};
        debugger
        this.exData = res.exercise;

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
        this.dataService.getDashboardData();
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
        this.dataService.getDashboardData();
        this.dataService.isLoading = false;
      }).catch((errors: any) => {
        this.dataService.onApiError(errors);
      }).finally(() => {
        this.dataService.isLoading = false;
      });
    }
  }

  cloneItem(itemId: any, type: any) {
    this.dataService.cloneItem(itemId, type).then(() => {
      this.onEdit();
    })
  }

  ngOnDestroy() {
    this.clearSearch();
  }
}
