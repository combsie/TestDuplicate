import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { pageFilter } from 'src/app/models/filter';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-add-plan',
  templateUrl: './add-plan.component.html',
  styleUrls: ['./add-plan.component.scss']
})
export class AddPlanComponent implements OnInit {
  public planSteps: number = 1;
  public pForm: any = {};
  public fieldText: any = null;
  public isSearched: boolean = false;
  public pageFilter: any = new pageFilter;
  public workoutData: any = {};
  public submitWorkoutData: any = {};
  public isEdit: boolean = false;
  public isSubmitted: boolean = false;
  public workoutId: any = null;
  public selectedItem: any = {};
  public selectedIndex: any = {};
  public listStyle: any = { height: '250px', dropZoneHeight: '100px' } // list styles such as height, width.
  public count: any = [1, 2, 3, 4, 5, 6, 7, 8, 9]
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

  get f() {
    return this.pForm.controls;
  }

  goBack() {
    this.planSteps == 1 ? history.back() : this.planSteps = 1;
  }

  initializeData() {
    var wDataIndex = this.dataService.workoutsList?.workouts?.findIndex((x: any) => x.id == this.workoutId);
    if (wDataIndex > -1) {
      this.workoutData = this.dataService.workoutsList?.workouts[wDataIndex];
      this.submitWorkoutData = this.dataService.workoutsList?.workouts[wDataIndex];
    } else {
      this.workoutData = {};
    }
    if (!this.workoutData?.id || !this.workoutData.exercises?.length) {
      this.getSingleWorkout();
    } else {
      this.selectedItem = this.workoutData.exercises[0];
      this.selectedIndex = 0;
    }
  }

  getSingleWorkout() {
    this.dataService.httpService.getApiData(this.dataService.httpService.getSingleWorkoutApi + this.workoutId).then((res: any) => {
      debugger
      this.workoutData = res.workout;
      this.submitWorkoutData = res.workout;
      this.selectedItem = this.workoutData.exercises[0];
      this.selectedIndex = 0;
      console.log(this.workoutData)
      let workoutIndex = this.dataService.workoutsList?.workouts?.findIndex((c: any) => c.id == this.workoutData.id);
      if (workoutIndex > -1) {
        this.dataService.workoutsList.workouts[workoutIndex] = this.workoutData;
      }
    }).catch((errors: any) => {
      if (errors.error.message == "Workout Not Found!") {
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
    event?.forEach((item: any, index: any) => {
      if (index == 0 || index == event.length - 1) {
        if (item.is_rest) {
          item.disabled = true
        }
      } else {
        item.disabled = false
      }
    });
    this.workoutData.exercises = event;
  }

  onClickExercise(exercise: any, index: any) {
    if (exercise.is_rest > 0) {
      return
    }
    if (exercise.id) {
      this.selectedItem = {}
    }
    this.selectedItem = JSON.parse(JSON.stringify(exercise));
    this.selectedIndex = index;
    console.log(this.selectedItem)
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
      'exercisesList',
      this.fieldText, filterQuery
    ).then(() => {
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
    this.dataService.fetchData(1, this.dataService.httpService.getExercisesApi, 'exercises', 'exercisesList')
  }

  toggleVideoSelection(exercise: any): void {
    debugger
    this.selectedItem = exercise;
    const index = this.workoutData.exercises?.findIndex((e: any) => e.id === exercise.id);
    exercise.selected = false;
    exercise.type = 'Duration';
    exercise.min = 0;
    exercise.sec = 0;
    exercise.rep = 0;
    exercise.set = 0;
    exercise.is_rest = 0;
    if (!this.workoutData.exercises?.length) {
      this.workoutData.exercises = []
    }
    this.workoutData.exercises.push(JSON.parse(JSON.stringify(exercise)));
    // }
    this.listSorted(JSON.parse(JSON.stringify(this.workoutData.exercises)));
    this.selectAll = false;
  }

  toggleVideo(exercise: any, videoPlayer: HTMLVideoElement, event: Event): void {
    event.stopPropagation();

    debugger
    this.dataService.exercisesList.exercises?.forEach((e: any) => {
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
    // this.toggleVideoSelection(exercise)
  }

  onClickVideo(event: Event) {
    debugger
    event.stopPropagation();
  }

  isSelected(exercise: any): number {
    return this.workoutData.exercises?.findIndex((e: any) => e.id === exercise.id);
  }

  toggleAllCheckboxes() {
    this.workoutData.exercises.forEach((exercise: any) => {
      exercise.selected = this.selectAll;
    });
  }

  updateSelectAllState() {
    this.selectAll = this.workoutData.exercises.every((exercise: any) => exercise.selected);
  }

  deleteSelectedExercises() {
    this.workoutData.exercises = this.workoutData.exercises?.filter((exercise: any) => !exercise.selected);
    this.listSorted(this.workoutData.exercises);
    this.selectAll = false;
  }

  isAnyItemSelected() {
    return this.workoutData.exercises?.some((exercise: any) => exercise.selected);
  }

  addRest() {
    var rest = {
      min: 0,
      sec: 0,
      is_rest: 1, selected: false,
      type: 'Duration'
    }
    if (this.workoutData.exercises[this.workoutData.exercises.length - 1].is_rest) {
      this.dataService.utils.showToast('danger', 'You cant add multiple rests in same time.')
      return
    }
    this.workoutData.exercises.push(rest)
    this.listSorted(this.workoutData.exercises)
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
    this.workoutData = JSON.parse(JSON.stringify(this.submitWorkoutData))
  }

  onSubmitForm() {
    this.isSubmitted = true;
    if (this.workoutData.exercises?.length) {

      // Check if at least one exercise has an id
      if (!this.workoutData.exercises.some((ex: any) => ex.id)) {
        this.dataService.utils.showToast('danger', 'Please select at least one Exercise.');
        return;
      }

      // Check if any exercise of type 'Sets' is missing 'min' and 'sec'
      const invalidDuration = this.workoutData.exercises.some((ex: any, index: number) => {
        const isFirst = index === 0 && ex.is_rest;
        const isLast = index === this.workoutData.exercises.length - 1 && ex.is_rest;
        return !isFirst && !isLast && ex.type === 'Duration' && (!ex.min && !ex.sec);
      });

      if (invalidDuration) {
        this.dataService.utils.showToast('danger', 'One or more exercises are missing Duration/Rest (min or sec).');
        return;
      }

      // Check if any exercise of type 'Sets' is missing 'rep' and 'set'
      const invalidSets = this.workoutData.exercises.some(
        (ex: any) => ex.type === 'Sets' && (!ex.rep && !ex.set)
      );
      if (invalidSets) {
        this.dataService.utils.showToast('danger', 'One or more exercises are missing Reps/Sets.');
        return;
      }

      // Check if workout title is provided
      if (!this.workoutData.title?.length) {
        this.dataService.utils.showToast('danger', 'Please add a workout Title.');
        return;
      }

      // Set loading state and proceed with API call
      this.dataService.isLoading = true;
      this.isSubmitted = false;

      const apiName = this.workoutId
        ? this.dataService.httpService.updateWorkoutApi + this.workoutId
        : this.dataService.httpService.addWorkoutApi;

      this.dataService.httpService.postApiDataWithJson(apiName, this.workoutData)
        .then((res: any) => {
          debugger
          const workout = res.workout;
          this.submitWorkoutData = JSON.parse(JSON.stringify(res.workout));
          // Update the workout list in the dataService
          if (this.dataService.workoutsList?.workouts?.length) {
            const workoutIndex = this.dataService.workoutsList.workouts.findIndex((c: any) => c.id === workout.id);
            if (workoutIndex > -1) {
              this.dataService.workoutsList.workouts[workoutIndex] = workout;
            } else {
              this.dataService.workoutsList.workouts.unshift(workout);
            }
          }

          // Navigate to the manage workouts page
          this.dataService.router.navigateByUrl('/manage-workouts');
          this.isEdit = false;
          this.dataService.utils.showToast('success', res.message);
        })
        .catch((errors: any) => {
          this.dataService.utils.showToast('danger', errors.error.message);
          this.dataService.onApiError(errors);
        })
        .finally(() => {
          this.dataService.isLoading = false;
        });

    } else {
      this.dataService.utils.showToast('danger', 'No exercises available.');
    }
  }

  action() {
    debugger
    if (this.workoutId) {
      this.dataService.isLoading = true;
      let data = { is_active: this.workoutData.is_active == 0 ? this.workoutData.is_active = 1 : this.workoutData.is_active = 0 };
      let path: any = this.dataService.httpService.updateWorkoutApi + this.workoutId;
      this.dataService.httpService.postApiData(path, data).then((res: any) => {
        debugger
        this.workoutData.is_active = res.workout.is_active;
        if (this.dataService.workoutsList?.workouts?.length) {
          let workoutIndex = this.dataService.workoutsList?.workouts?.findIndex((c: any) => c.id == this.workoutData.id);
          if (workoutIndex > -1) {
            this.dataService.workoutsList.workouts[workoutIndex] = this.workoutData;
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
    if (this.workoutId) {
      this.dataService.isLoading = true;
      let path: any = this.dataService.httpService.deleteWorkoutApi + this.workoutId;
      this.dataService.httpService.deleteApiData(path).then((res: any) => {
        if (this.dataService.workoutsList?.workouts?.length) {
          let workoutIndex = this.dataService.workoutsList?.workouts?.findIndex((c: any) => c.id == this.workoutData.id);
          if (workoutIndex > -1) {
            this.dataService.workoutsList.workouts.splice(workoutIndex, 1);
          }
        }
        this.workoutData = {}
        this.workoutId = null;
        document.getElementById('closedModal')?.click();
        this.dataService.router.navigateByUrl('/manage-workouts');
        this.dataService.utils.showToast('success', res.message);
        this.dataService.isLoading = false;
      }).catch((errors: any) => {
        this.dataService.onApiError(errors);
      }).finally(() => {
        this.dataService.isLoading = false;
      });
    }
  }


  ngOnDestroy() {
    this.clearSearch();
    this.workoutData = JSON.parse(JSON.stringify(this.submitWorkoutData));
    this.selectedItem = {}
  }
}
