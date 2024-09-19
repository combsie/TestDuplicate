import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { pageFilter } from 'src/app/models/filter';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-add-workout',
  templateUrl: './add-workout.component.html',
  styleUrls: ['./add-workout.component.scss']
})
export class AddWorkoutComponent implements OnInit {
  public fieldText: any = null;
  public isSearched: boolean = false;
  public pageFilter: any = new pageFilter;
  public selectedExercises: any[] = [];
  public workoutData: any = {};
  public workoutTitle: string = ''
  public isEdit: boolean = false;
  public isSubmitted: boolean = false;
  public workoutId: any = null;
  public listStyle: any = { height: '250px', dropZoneHeight: '100px' } // list styles such as height, width.
  public minArray: any[] = [0, 1, 5, 10, 15, 20, 25, 30]
  public secArray: any[] = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]
  public selectAll: boolean = false;
  constructor(public dataService: DataService, public activeRoute: ActivatedRoute) { }

  ngOnInit(): void {
    this.activeRoute.params.subscribe((res: any) => {
      this.workoutId = Number(res.id) || null;
      if (this.workoutId) {
        this.initializeData();
      } else {
        this.onEdit();
      }
    });
  }
  initializeData() {
    debugger
    this.workoutData = this.dataService.workoutsList?.workouts?.find((x: any) => x.id == this.workoutId);
    if (!this.workoutData?.id) {
      this.getSingleWorkout();
    }
  }

  getSingleWorkout() {
    this.dataService.httpService.getApiData(this.dataService.httpService.getSingleWorkoutApi + this.workoutId).then((res: any) => {
      debugger
      this.workoutData = res.workout;
      let workoutIndex = this.dataService.workoutsList?.workouts?.findIndex((c: any) => c.id == this.workoutData.id);
      if (workoutIndex > -1) {
        this.dataService.workoutsList.workouts[workoutIndex] = this.workoutData;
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

  listSorted(event: any) {
    debugger
    this.selectedExercises = event;
  }

  onSearch() {
    debugger
    let filterQuery = '';
    // this.filterApplied = false;
    ['tag'].forEach((filterKey) => {
      if (this.pageFilter[filterKey]) {
        filterQuery += `&${filterKey}=${this.pageFilter[filterKey]}`;
        // this.filterApplied = true;
      }
    });
    this.dataService.fetchData(
      1,
      this.dataService.httpService.getExercisesApi,
      'exercises',
      'workoutsList',
      this.fieldText, filterQuery
    ).then(() => {
      this.selectedExercises = []
      if (this.fieldText) {
        this.isSearched = true;
      }
    })
  }


  clearSearch() {
    this.getFreshExercises()
    this.fieldText = null;
    this.isSearched = false;
    this.pageFilter = new pageFilter;
    // this.filterApplied = false;
  }

  getFreshExercises() {
    this.dataService.fetchData(1, this.dataService.httpService.getExercisesApi, 'exercises', 'workoutsList')
  }

  // getVideos() {
  //   if (!this.dataService.videosList.videos?.length) {
  //     this.dataService.fetchData(1, this.dataService.httpService.getVideosApi, 'videos', 'videosList')
  //   }
  //    this.selectedExercises = JSON.parse(JSON.stringify(this.patchedVideos));
  // }

  toggleVideoSelection(exercise: any): void {
    debugger
    const index = this.selectedExercises.findIndex((e: any) => e.id === exercise.id);
    if (index > -1) {
      this.selectedExercises.splice(index, 1);
    } else {
      // this.selectedExercises = [];
      exercise.selected = false;
      exercise.type = 'Duration';
      exercise.min = 0;
      exercise.sec = 0;
      exercise.rep = 0;
      exercise.set = 0;
      exercise.is_rest = 0;
      this.selectedExercises.push(exercise);
    }
    this.selectAll = false;
  }

  toggleVideo(exercise: any, videoPlayer: HTMLVideoElement, event: Event): void {
    event.stopPropagation();

    debugger
    this.dataService.workoutsList.workouts.forEach((e: any) => {
      debugger
      if (e?.videoPlaying && e.videos[0] !== exercise.videos[0]) {
        e.videoPlaying = false;
        const playingVideoElement = document.getElementById(`video-${e?.videos[0].id}`) as HTMLVideoElement;
        if (playingVideoElement) {
          playingVideoElement.pause();
        }
      }
    });

    // If the clicked video is a URL, open it in a new tab
    if (exercise.videos[0]?.video_url) {
      window.open(exercise.videos[0]?.video_url, '_blank');
      return;
    }

    // Play or pause the clicked video
    if (exercise.videoPlaying) {
      videoPlayer.pause();
      exercise.videoPlaying = false;
    } else {
      videoPlayer.play();
      exercise.videoPlaying = true;
    }
  }


  onVideoClick(exercise: any, event: Event): void {
    debugger
    event.stopPropagation();
    this.toggleVideoSelection(exercise)
  }

  onClickVideo(event: Event) {
    debugger
    event.stopPropagation();
  }

  isSelected(exercise: any): boolean {
    return this.selectedExercises.some((e: any) => e.id === exercise.id);
  }

  toggleAllCheckboxes() {
    this.selectedExercises.forEach(exercise => {
      exercise.selected = this.selectAll;
    });
  }

  updateSelectAllState() {
    this.selectAll = this.selectedExercises.every(exercise => exercise.selected);
  }

  deleteSelectedExercises() {
    this.selectedExercises = this.selectedExercises.filter(exercise => !exercise.selected);
    this.selectAll = false;
  }

  isAnyItemSelected() {
    return this.selectedExercises.some(exercise => exercise.selected);
  }

  addRest() {
    var rest = {
      min: 0,
      sec: 0,
      is_rest: 1, selected: false,
      type: 'Duration'
    }
    this.selectedExercises.push(rest)
  }

  onEdit() {
    debugger
    this.isEdit = !this.isEdit;
    if (!this.dataService.exercisesList.exercises?.length) {
      this.dataService.fetchData(1, this.dataService.httpService.getExercisesApi, 'exercises', 'exercisesList')
    }
    if (!this.dataService.tagsDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getTagsApi, 'tags', 'tagsDropdown')
    }
  }

  onSubmitForm() {
    this.isSubmitted = true;
    if (this.selectedExercises.length) {
      // const appendedFormData: FormData = new FormData();
      let finalWorkout: any = {
        exercises: this.selectedExercises,
        title: this.workoutTitle
      }
      this.dataService.isLoading = true;
      this.isSubmitted = false;
      debugger

      const apiName = this.workoutId
        ? this.dataService.httpService.updateWorkoutApi + this.workoutId
        : this.dataService.httpService.addWorkoutApi;
      debugger
      this.dataService.httpService.postApiDataWithJson(apiName, finalWorkout).then((res: any) => {
        debugger
        var workout = res.workout;
        if (this.dataService.workoutsList?.workouts?.length) {
          let workoutIndex = this.dataService.workoutsList?.workouts?.findIndex((c: any) => c.id == workout.id);
          if (workoutIndex > -1) {
            this.dataService.workoutsList.workouts[workoutIndex] = workout;
          } else {
            this.dataService.workoutsList.workouts.unshift(workout)
            this.dataService.router.navigateByUrl('/manage-workouts')
          }
        } else {
          this.dataService.router.navigateByUrl('/workout-detail/' + workout.id)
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

  ngOnDestroy() {
    this.clearSearch();
  }
}
