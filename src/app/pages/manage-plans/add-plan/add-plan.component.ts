import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { pageFilter } from 'src/app/models/filter';
import { DataService } from 'src/app/service/data.service';
import { urlValidator } from 'src/app/validations/urlValidator';

@Component({
  selector: 'app-add-plan',
  templateUrl: './add-plan.component.html',
  styleUrls: ['./add-plan.component.scss']
})
export class AddPlanComponent implements OnInit {
  public planSteps: number = 2;
  public selectedPhase: number = 0;
  public selectedPhaseWeek: any = 0;
  public daysLength: any = 5;
  public pForm: any = {};
  public fieldText: any = null;
  public isSearched: boolean = false;
  public pageFilter: any = new pageFilter;
  public planData: any = {};
  public submitPlanData: any = {};
  public isEdit: boolean = false;
  public isSubmitted: boolean = false;
  public planId: any = null;
  public selectedItem: any = {};
  public selectedIndex: any = {};
  public listStyle: any = { height: '250px', dropZoneHeight: '100px' } // list styles such as height, width.
  public count: any = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  public minArray: any[] = [0, 1, 5, 10, 15, 20, 25, 30]
  public secArray: any[] = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]
  public selectAll: boolean = false;
  constructor(public dataService: DataService, public activeRoute: ActivatedRoute) { }

  ngOnInit(): void {
    this.pForm = new FormGroup({
      title: new FormControl('Test', [Validators.required]),
      type: new FormControl(null),
      phase: new FormControl(2, [Validators.required]),
      week: new FormControl(2, [Validators.required]),
      total_weeks: new FormControl(''),

    })
    this.activeRoute.params.subscribe((res: any) => {
      this.planId = Number(res.id) || null;
      if (this.planId) {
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
    var pDataIndex = this.dataService.plansList?.plans?.findIndex((x: any) => x.id == this.planId);
    if (pDataIndex > -1) {
      this.planData = this.dataService.plansList?.plans[pDataIndex];
      this.submitPlanData = this.dataService.plansList?.plans[pDataIndex];
    } else {
      this.planData = {};
    }
    if (!this.planData?.id || !this.planData.workouts?.length) {
      this.getSingleWorkout();
    } else {
      this.selectedItem = this.planData.workouts[0];
      this.selectedIndex = 0;
    }
  }

  countDays() {
    const total_weeks = this.pForm.get('phase').value * this.pForm.get('week').value;
    this.pForm.get('total_weeks').setValue(total_weeks || '');
  }

  getFormData() {
    this.isSubmitted = true;
    if (this.pForm.valid) {
      this.isSubmitted = false;
      this.planData = this.pForm.value;
      this.planSteps = 2;
      debugger
    }
  }

  createArray(count: number): number[] {
    return Array.from({ length: count }, (_, i) => i);
  }

  getDaysForWeek() {
    return Array.from({ length: this.daysLength }, (_, i) => i + 1);
  }

  toggleTabs(phaseIndex: number, type: any, weekIndex?: number) {
    // if(phaseIndex == this.selectedPhase) {

    // }
    if (type === 'phase') {
      if (this.selectedPhase === phaseIndex) {
        this.selectedPhase = -1; // Deselect the current phase
      } else {
        this.selectedPhase = phaseIndex; // Select the new phase
      }
    } else if (type === 'week') {
      if (this.selectedPhaseWeek === phaseIndex) {
        this.selectedPhaseWeek = -1; // Deselect the current week
      } else {
        this.selectedPhaseWeek = phaseIndex; // Select the new week
      }
    }
  }

  getFilteredWorkouts(phaseIndex: number, weekIndex: number, dayIndex: number) {
    return this.planData?.workouts?.filter((workout:any) =>
      workout.phase === phaseIndex + 1 &&
      workout.week === weekIndex + 1 &&
      workout.day === dayIndex + 1
    );
  }



  getSingleWorkout() {
    this.dataService.httpService.getApiData(this.dataService.httpService.getSinglePlanApi + this.planId).then((res: any) => {
      debugger
      this.planData = res.plan;
      this.submitPlanData = res.plan;
      this.selectedItem = this.planData.workouts[0];
      this.selectedIndex = 0;
      console.log(this.planData)
      let workoutIndex = this.dataService.plansList?.plans?.findIndex((c: any) => c.id == this.planData.id);
      if (workoutIndex > -1) {
        this.dataService.plansList.plans[workoutIndex] = this.planData;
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
    this.planData.workouts = event;
  }

  onClickExercise(workout: any, index: any) {
    if (workout.is_rest > 0) {
      return
    }
    if (workout.id) {
      this.selectedItem = {}
    }
    this.selectedItem = JSON.parse(JSON.stringify(workout));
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
      this.dataService.httpService.getWorkoutsApi,
      'workouts',
      'workoutsList',
      this.fieldText, filterQuery
    ).then(() => {
      if (this.fieldText) {
        this.isSearched = true;
      }
    })
  }


  clearSearch() {
    this.getFreshWorkouts()
    this.fieldText = null;
    this.isSearched = false;
    this.pageFilter = new pageFilter;
    // this.filterApplied = false;
  }

  getFreshWorkouts() {
    this.dataService.fetchData(1, this.dataService.httpService.getWorkoutsApi, 'workouts', 'workoutsList')
  }

  toggleVideoSelection(workout: any): void {
    debugger
    workout.selected = false;
    workout.phase = this.selectedPhase;
    workout.week = this.selectedPhaseWeek;
    workout.is_rest = 0;
    if (!this.planData.workouts?.length) {
      this.planData.workouts = []
    }
    this.planData.workouts.push(JSON.parse(JSON.stringify(workout)));
    this.listSorted(JSON.parse(JSON.stringify(this.planData.workouts)));
    this.selectAll = false;
  }

  toggleVideo(workout: any, videoPlayer: HTMLVideoElement, event: Event): void {
    event.stopPropagation();

    debugger
    this.dataService.workoutsList.workouts?.forEach((e: any) => {
      debugger
      if (e?.videoPlaying && e.exercise.video !== workout.exercise.video) {
        e.videoPlaying = false;
        const playingVideoElement = document.getElementById(`video-${e?.exercise.video.id}`) as HTMLVideoElement;
        if (playingVideoElement) {
          playingVideoElement.pause();
        }
      }
    });

    // If the clicked video is a URL, open it in a new tab
    if (workout.exercise.video?.video_url) {
      window.open(workout.exercise.video?.video_url, '_blank');
      return;
    }

    // Play or pause the clicked video
    if (workout.videoPlaying) {
      videoPlayer.pause();
      workout.videoPlaying = false;
    } else {
      videoPlayer.play();
      workout.videoPlaying = true;
    }
  }


  onVideoClick(workout: any, event: Event): void {
    debugger
    event.stopPropagation();
    // this.toggleVideoSelection(workout)
  }

  onClickVideo(event: Event) {
    debugger
    event.stopPropagation();
  }

  isSelected(workout: any): number {
    return this.planData.workouts?.findIndex((e: any) => e.id === workout.id);
  }

  toggleAllCheckboxes() {
    this.planData.workouts?.forEach((workout: any) => {
      workout.selected = this.selectAll;
    });
  }

  updateSelectAllState() {
    debugger
    this.selectAll = this.planData.workouts.every((workout: any) => workout.selected);
  }

  deleteSelectedWorkouts() {
    this.planData.workouts = this.planData.workouts?.filter((workout: any) => !workout.selected);
    this.listSorted(this.planData.workouts);
    this.selectAll = false;
  }

  isAnyItemSelected() {
    return this.planData.workouts?.some((workout: any) => workout.selected);
  }

  addRest() {
    var rest = {
      min: 0,
      sec: 0,
      is_rest: 1, selected: false,
      type: 'Duration'
    }
    if (this.planData.workouts[this.planData.workouts.length - 1].is_rest) {
      this.dataService.utils.showToast('danger', 'You cant add multiple rests in same time.')
      return
    }
    this.planData.workouts.push(rest)
    this.listSorted(this.planData.workouts)
  }

  onEdit() {
    debugger
    this.isEdit = !this.isEdit;
    if (!this.dataService.workoutsList.workouts?.length) {
      this.dataService.fetchData(1, this.dataService.httpService.getWorkoutsApi, 'workouts', 'workoutsList')
    }
    if (!this.dataService.tagsDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getTagsApi, 'tags', 'tagsDropdown')
    }
    this.planData = JSON.parse(JSON.stringify(this.submitPlanData))
    this.getFormData()
  }

  onSubmitForm() {
    this.isSubmitted = true;
    if (this.planData.workouts?.length) {

      // Check if at least one exercise has an id
      if (!this.planData.workouts.some((ex: any) => ex.id)) {
        this.dataService.utils.showToast('danger', 'Please select at least one Exercise.');
        return;
      }

      // Check if any exercise of type 'Sets' is missing 'min' and 'sec'
      const invalidDuration = this.planData.workouts.some((ex: any, index: number) => {
        const isFirst = index === 0 && ex.is_rest;
        const isLast = index === this.planData.workouts.length - 1 && ex.is_rest;
        return !isFirst && !isLast && ex.type === 'Duration' && (!ex.min && !ex.sec);
      });

      if (invalidDuration) {
        this.dataService.utils.showToast('danger', 'One or more exercises are missing Duration/Rest (min or sec).');
        return;
      }

      // Check if any exercise of type 'Sets' is missing 'rep' and 'set'
      const invalidSets = this.planData.workouts.some(
        (ex: any) => ex.type === 'Sets' && (!ex.rep && !ex.set)
      );
      if (invalidSets) {
        this.dataService.utils.showToast('danger', 'One or more exercises are missing Reps/Sets.');
        return;
      }

      // Check if workout title is provided
      if (!this.planData.title?.length) {
        this.dataService.utils.showToast('danger', 'Please add a workout Title.');
        return;
      }

      // Set loading state and proceed with API call
      this.dataService.isLoading = true;
      this.isSubmitted = false;

      const apiName = this.planId
        ? this.dataService.httpService.updateWorkoutApi + this.planId
        : this.dataService.httpService.addWorkoutApi;

      this.dataService.httpService.postApiDataWithJson(apiName, this.planData)
        .then((res: any) => {
          debugger
          const workout = res.plan;
          this.submitPlanData = JSON.parse(JSON.stringify(res.plan));
          // Update the workout list in the dataService
          if (this.dataService.plansList?.plans?.length) {
            const workoutIndex = this.dataService.plansList.plans.findIndex((c: any) => c.id === workout.id);
            if (workoutIndex > -1) {
              this.dataService.plansList.plans[workoutIndex] = workout;
            } else {
              this.dataService.plansList.plans.unshift(workout);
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
    if (this.planId) {
      this.dataService.isLoading = true;
      let data = { is_active: this.planData.is_active == 0 ? this.planData.is_active = 1 : this.planData.is_active = 0 };
      let path: any = this.dataService.httpService.updateWorkoutApi + this.planId;
      this.dataService.httpService.postApiData(path, data).then((res: any) => {
        debugger
        this.planData.is_active = res.plan.is_active;
        if (this.dataService.plansList?.plans?.length) {
          let workoutIndex = this.dataService.plansList?.plans?.findIndex((c: any) => c.id == this.planData.id);
          if (workoutIndex > -1) {
            this.dataService.plansList.plans[workoutIndex] = this.planData;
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
    if (this.planId) {
      this.dataService.isLoading = true;
      let path: any = this.dataService.httpService.deleteWorkoutApi + this.planId;
      this.dataService.httpService.deleteApiData(path).then((res: any) => {
        if (this.dataService.plansList?.plans?.length) {
          let workoutIndex = this.dataService.plansList?.plans?.findIndex((c: any) => c.id == this.planData.id);
          if (workoutIndex > -1) {
            this.dataService.plansList.plans.splice(workoutIndex, 1);
          }
        }
        this.planData = {}
        this.planId = null;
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
    this.planData = JSON.parse(JSON.stringify(this.submitPlanData));
    this.selectedItem = {}
  }
}
