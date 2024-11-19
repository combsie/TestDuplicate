import { Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormGroup, FormControl, Validators, FormArray } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DragulaService } from 'ng2-dragula';
import { pageFilter } from 'src/app/models/filter';
import { DataService } from 'src/app/service/data.service';
import { urlValidator } from 'src/app/validations/urlValidator';
@Component({
  selector: 'app-add-plan',
  templateUrl: './add-plan.component.html',
  styleUrls: ['./add-plan.component.scss']
})
export class AddPlanComponent implements OnInit {
  @ViewChild('scrollContainer') scrollingContainer!: ElementRef;
  @ViewChildren('weekElement') weekElements!: QueryList<ElementRef>;
  public selectedPhase: any = 0;
  public selectedPhaseWeek: any = 0;
  public selectedType: 'phase' | 'week' | null = null;
  public daysLength: any = 1;
  public pForm: any = {};
  public fieldText: any = null;
  public isSearched: boolean = false;
  public pageFilter: any = new pageFilter;
  public planData: any = {};
  public submitPlanData: any = {};
  public isEdit: boolean = false;
  public planId: any = null;
  // public planSteps: number = this.isEdit && !this.planId ? 1 : 2;
  public isSubmitted: boolean = false;
  public selectedItem: any = {};
  public selectedIndex: any = {};
  public listStyle: any = { height: '250px', dropZoneHeight: '100px' } // list styles such as height, width.
  public count: any = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  public minArray: any[] = [0, 1, 5, 10, 15, 20, 25, 30]
  public secArray: any[] = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  public assignedOrgList: any = [];
  public assignedClientList: any = [];
  public showAssignedOrg: boolean = true;
  public showAssignedClients: boolean = true;

  constructor(public dataService: DataService, public dragulaService: DragulaService, public activeRoute: ActivatedRoute, public router: Router) { }

  ngOnInit(): void {
    this.pForm = new FormGroup({
      title: new FormControl('', [Validators.required]),
      type: new FormControl('Program', Validators.required),
      phase: new FormControl(1),
      week: new FormControl(1),
      total_weeks: new FormControl(''),
      visibility_type: new FormControl('Public', [Validators.required])

    })
    this.dragulaService.createGroup('mainGroup', {
      moves: (el, source, handle: any) => {
        return handle.className === 'handle';
      },
      // accepts: (el, target, source, sibling) => {
      //   return true; // Allow elements to be dropped into the main group
      // }
    });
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

  changeRequiredByType(event: any) {
    this.getFormData()
    // const type = event.target.value;
    // const phaseField = this.pForm.get('phase');
    // const weekField = this.pForm.get('week');

    // if (type === 'Program') {
    //   phaseField.setValidators([Validators.required]);
    //   weekField.setValidators([Validators.required]);
    // } else {
    //   phaseField.clearValidators();
    //   weekField.clearValidators();
    // }

    // // Update the validity of the form controls after setting or clearing validators
    // phaseField.updateValueAndValidity();
    // weekField.updateValueAndValidity();
  }


  goBack() {
    debugger
    if (this.planId) {
      this.router.navigateByUrl('/plans')
    } else if (!this.planId) {
      history.back()
    }
    this.countDays()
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
      this.patchData();
    }
  }

  countDays() {
    debugger
    const total_weeks = this.pForm.get('phase').value * this.pForm.get('week').value;
    this.pForm.get('total_weeks').setValue(total_weeks || '');
  }

  getFormData() {
    debugger
    if (this.pForm.value.type == 'Program') {
      // Retrieve phase and week counts from form
      const phaseCount = 1 //this.pForm.value.phase; // Assuming phaseCount field exists
      const weekCount = 1 //this.pForm.value.week;   // Assuming weekCount field exists
      debugger
      // Initialize planData from the form values
      this.planData = { ...this.pForm.value, workouts: [] };

      // Build workouts structure based on phase and week count
      for (let phaseIndex = 0; phaseIndex < phaseCount; phaseIndex++) {
        const phase: any = { weeks: [] }; // Each phase contains weeks

        for (let weekIndex = 0; weekIndex < weekCount; weekIndex++) {
          const week: any = { days: [], isOpen: true }; // Each week contains days (you can define day structure here)
          phase.weeks.push(week); // Add weeks to phase
        }
        this.planData.workouts.push(phase); // Add phase to workouts
      }
      ;
    } else {
      this.pForm.value.phase = null;
      this.pForm.value.week = null;
      this.pForm.value.total_weeks = null;
      this.planData = { ...this.pForm.value, workouts: [] };
    }
    // this.planSteps = 2;
    console.log('Plan Data:', this.planData);
  }

  addPhaseToForm() {
    const currentPhaseCount = this.pForm.value.phase || 0;
    const weekCount = 1;
    // Add new phase to planData
    const newPhase: { weeks: { days: any[], isOpen: boolean }[] } = { weeks: [] };
    for (let i = 0; i < weekCount; i++) {
      let week: any = { days: [], isOpen: true };
      newPhase.weeks.push(week);
    }
    this.planData.workouts.push(newPhase);
    // Increment phase count in form
    let newCount = Number(currentPhaseCount) + 1;
    this.pForm.patchValue({ phase: newCount });
    this.dataService.utils.showToast('success', 'Phase has been added.')
    setTimeout(() => {
      const container = this.scrollingContainer.nativeElement;
      const lastPhase = container.lastElementChild;
      if (lastPhase) {
        container.scrollTo({
          top: lastPhase.offsetTop,
          behavior: 'smooth'
        });
      }
    }, 0);

  }

  addWeekToForm() {
    const currentWeekCount = this.pForm.value.week || 0;
    // Ensure a valid selected phase exists
    if (typeof this.selectedPhase === 'number' && this.selectedPhase >= 0) {
      const selectedPhaseData = this.planData.workouts[this.selectedPhase];

      // Add a new week to the selected phase in planData
      const newWeek = { days: [], isOpen: true };
      selectedPhaseData.weeks.push(newWeek);
      // Increment week count in form only for the selected phase
      let totalWeeks = Number(this.pForm.value.week) + 1;
      debugger
      this.pForm.patchValue({ total_weeks: totalWeeks });
      // Scroll to the new week
      setTimeout(() => {
        debugger
        const container = this.scrollingContainer.nativeElement;
        const weekElementsArray = this.weekElements.toArray();
        const lastWeekElement = weekElementsArray[weekElementsArray.length - 1];
        if (lastWeekElement) {
          container.scrollTo({
            top: lastWeekElement.nativeElement.offsetTop,
            behavior: 'smooth'
          });
        }
      }, 0);
      this.dataService.utils.showToast('success', 'Week has been added to the selected phase.');
    } else {
      console.error('No valid phase is selected.');
      this.dataService.utils.showToast('error', 'Please select a valid phase to add a week.');
    }
  }

  // Add phase with weeks
  // addPhaseToForm() {
  //   const currentPhaseCount = this.pForm.value.phase || 0;
  //   const weekCount = this.pForm.value.week || 0;
  //   // Add new phase to planData
  //   const newPhase: { weeks: { days: any[], isOpen: boolean }[] } = { weeks: [] };
  //   for (let i = 0; i < weekCount; i++) {
  //     let week: any = { days: [], isOpen: true };
  //     newPhase.weeks.push(week);
  //   }
  //   this.planData.workouts.push(newPhase);
  //   // Increment phase count in form
  //   this.pForm.patchValue({ phase: currentPhaseCount + 1 });
  //   this.dataService.utils.showToast('success', 'Phase has been added.')
  // }
  // add week in all phases
  // addWeekToForm() {
  //   const currentWeekCount = this.pForm.value.week || 0;
  //   // Add a new week to each phase in planData and form
  //   this.planData.workouts.forEach((phase: any, phaseIndex: any) => {
  //     const newWeek = { days: [], isOpen: true };
  //     phase.weeks.push(newWeek); // Add new week to planData
  //   });
  //   // Increment week count in form
  //   this.pForm.patchValue({ week: currentWeekCount + 1 });
  //   this.dataService.utils.showToast('success', 'Week has been added in all phases.')
  // }

  // deletePhase(phaseIndex: number) {
  //   // Ensure there's at least one phase to delete
  //   const currentPhaseCount = this.pForm.value.phase;
  //   if (currentPhaseCount > 0 && this.planData.workouts.length > 0) {
  //     // Remove the phase from planData
  //     this.planData.workouts.splice(phaseIndex, 1);

  //     // Decrease the phase count in pForm
  //     this.pForm.patchValue({ phase: currentPhaseCount - 1 });
  //   } else {
  //     console.error('No phases to delete.');
  //   }
  // }

  // deleteWeek(weekIndex: number) {
  //   // Ensure there's at least one week to delete
  //   const currentWeekCount = this.pForm.value.week;
  //   if (currentWeekCount > 0) {
  //     // Loop through all phases and remove the week at the specified index
  //     this.planData.workouts.forEach((phase: any) => {
  //       if (phase.weeks.length > weekIndex) {
  //         phase.weeks.splice(weekIndex, 1);
  //       }
  //     });

  //     // Decrease the week count in pForm
  //     this.pForm.patchValue({ week: currentWeekCount - 1 });
  //   } else {
  //     console.error('No weeks to delete.');
  //   }
  // }




  toggleTabs(phaseIndex: number, type: string, weekIndex?: number): void {
    debugger;
    if (type === 'phase') {
      // Check if the current phase is complete before allowing selection of the next phase
      if (this.selectedPhase !== -1 && this.selectedPhase < phaseIndex) {
        const currentPhase = this.planData.workouts[this.selectedPhase];
        const allWeeksComplete = currentPhase.weeks?.every((week: any) => week.days.length >= this.daysLength);

        if (!allWeeksComplete) {
          this.dataService.utils.showToast('danger', 'Please complete all weeks of the current phase before proceeding.');
          return;
        }
        this.selectedPhase = 0;
      }

      // If all weeks are complete or it's the first phase selection, allow phase change
      if (this.selectedPhase === phaseIndex) {
        this.selectedPhase = -1;
        this.selectedPhaseWeek = -1;
      } else {
        const currentPhase = this.planData.workouts[phaseIndex > 0 ? phaseIndex - 1 : 0];
        const allWeeksComplete = currentPhase?.weeks?.every((week: any) => week.days.length >= this.daysLength);

        if (!allWeeksComplete) {
          this.dataService.utils.showToast('danger', 'Please complete all weeks of the current phase before proceeding.');
          this.selectedPhase = 0;
          return;
        }
        this.selectedPhase = phaseIndex;
        this.selectedPhaseWeek = 0;
      }
    } else if (type === 'week') {
      debugger
      // this.planData.workouts[phaseIndex].weeks[weekIndex || 0].isOpen = !this.planData.workouts[phaseIndex].weeks[weekIndex || 0].isOpen;
      const preWeek = weekIndex ? weekIndex - 1 : 0;
      if (this.planData.workouts[phaseIndex]?.weeks[preWeek]?.days?.length < this.daysLength) {
        if (weekIndex && weekIndex > 0) {
          this.dataService.utils.showToast('danger', 'Please complete the previous week first.');
        }
        this.selectedPhaseWeek = 0;
        return;
      }

      // Handle week selection logic
      if (this.selectedPhaseWeek === weekIndex) {
        this.selectedPhaseWeek = -1;
      } else {
        this.selectedPhaseWeek = weekIndex;
        this.planData.workouts[phaseIndex].weeks[weekIndex || 0].isOpen = true;
      }
    }
    this.deselectAll();
  }

  // toggleTabs(phaseIndex: number, type: 'phase' | 'week', weekIndex?: number) {
  //   if (type === 'phase') {
  //     this.selectedPhase = this.selectedPhase === phaseIndex ? null : phaseIndex;
  //     this.selectedPhaseWeek = null; // Reset week when phase changes
  //     this.selectedType = this.selectedPhase !== null ? 'phase' : null;
  //   } else if (type === 'week' && weekIndex !== undefined) {
  //     this.selectedPhaseWeek = this.selectedPhaseWeek === weekIndex ? null : weekIndex;
  //     this.selectedType = this.selectedPhaseWeek !== null ? 'week' : null;
  //   }
  // }

  // Check if any phase or week is selected for repeating
  isAnySelected(): boolean {
    // Check if any phase is selected
    return this.planData?.workouts?.some((phase: any) =>
      phase.selected || phase.weeks?.some((week: any) =>
        week.selected
      )
    );
  }



  // Function to duplicate a phase or a week
  repeatSelected() {
    // Debugger for development purposes
    debugger;
    // Early return if no phase is selected
    if (this.selectedPhase === null) {
      this.dataService.utils.showToast('danger', 'No phase selected to duplicate.');
      return;
    }

    // Handle phase duplication
    if (this.selectedType === 'phase') {
      // Check if the selected phase is the last phase
      if (this.selectedPhase >= this.planData.workouts.length - 1) {
        this.dataService.utils.showToast('danger', 'Cannot duplicate. No more phases available.');
        return;
      }

      // Ensure that the number of days is correct according to the daysCount
      const isValidDaysCount = this.planData.workouts[this.selectedPhase].weeks.every((week: any) =>
        week.days.length >= this.daysLength // Check if the number of days matches the daysCount
      );

      if (!isValidDaysCount) {
        this.dataService.utils.showToast('danger', `Cannot repeat please complete all weeks first.`);
        return;
      }

      // Clone and insert the duplicated phase at the next index
      const duplicatedPhase = JSON.parse(JSON.stringify(this.planData.workouts[this.selectedPhase]));
      this.planData.workouts.splice(this.selectedPhase + 1, 1, duplicatedPhase); // Insert at next index
      this.resetSelection();

      // Scroll to the duplicated phase
      setTimeout(() => {
        debugger
        const container = this.scrollingContainer.nativeElement;
        const duplicatedPhaseElement = container.children[this.selectedPhase + 1];
        if (duplicatedPhaseElement) {
          container.scrollTo({
            top: duplicatedPhaseElement.offsetTop - 10,
            behavior: 'smooth'
          });
        }
      }, 0);
    }

    // Handle week duplication
    if (this.selectedType === 'week') {
      debugger
      // Check if multiple weeks are selected in the current phase
      const selectedWeeks = this.planData.workouts[this.selectedPhase].weeks.filter((week: any) => week.selected);
      if (selectedWeeks.length > 1) {
        this.dataService.utils.showToast('danger', 'You cannot duplicate multiple weeks at a time.');
        return;
      }

      const isValidDaysCount =
        this.planData.workouts[this.selectedPhase].weeks[this.selectedPhaseWeek].days.length >= this.daysLength;

      if (!isValidDaysCount) {
        this.dataService.utils.showToast('danger', `Cannot repeat please complete this week first.`);
        return;
      }

      // Check if the selected week is the last week in the current phase
      if (this.selectedPhaseWeek !== null) {
        if (this.selectedPhaseWeek >= this.planData.workouts[this.selectedPhase].weeks.length - 1) {
          // Check if the current phase is the last phase
          if (this.selectedPhase >= this.planData.workouts.length - 1) {
            this.dataService.utils.showToast('danger', 'Cannot duplicate. No more weeks or phases available.');
            return;
          }

          // Clone and insert the duplicated week at the beginning of the next phase
          const duplicatedWeek = JSON.parse(JSON.stringify(this.planData.workouts[this.selectedPhase].weeks[this.selectedPhaseWeek]));
          this.planData.workouts[this.selectedPhase + 1].weeks.splice(0, 0, duplicatedWeek); // Insert at the beginning of the next phase
          this.resetSelection();

          // Scroll to the duplicated week
          setTimeout(() => {
            debugger
            const container = this.scrollingContainer.nativeElement;
            const nextPhaseElement = container.children[this.selectedPhase + 1];
            const duplicatedWeekElement = nextPhaseElement.children[0];
            if (duplicatedWeekElement) {
              container.scrollTo({
                top: duplicatedWeekElement.offsetTop - 20,
                behavior: 'smooth'
              });
            }
          }, 0);
        } else {
          // Clone and insert the duplicated week at the next index in the same phase
          const duplicatedWeek = JSON.parse(JSON.stringify(this.planData.workouts[this.selectedPhase].weeks[this.selectedPhaseWeek]));
          this.planData.workouts[this.selectedPhase].weeks.splice(this.selectedPhaseWeek + 1, 1, duplicatedWeek); // Insert at the next index
          this.resetSelection();

          // Scroll to the duplicated week
          setTimeout(() => {
            debugger
            const container = this.scrollingContainer.nativeElement;
            const duplicatedWeekElement = container.children[2].children[this.selectedPhase].children[1].children[this.selectedPhaseWeek];
            if (duplicatedWeekElement) {
              container.scrollTo({
                top: duplicatedWeekElement.offsetTop - 20,
                behavior: 'smooth'
              });
            }
          }, 0);
        }
      }
    }
  }


  // Reset selection after repeating
  resetSelection() {
    debugger
    if (this.selectedType == 'phase') {
      this.selectedPhase = this.selectedPhase + 1;
      this.selectedPhaseWeek = 0;
    } else if (this.selectedType == 'week') {
      if (this.selectedPhaseWeek == this.planData.workouts[this.selectedPhase]?.weeks?.length - 1) {
        this.selectedPhase = this.selectedPhase + 1;
        this.selectedPhaseWeek = 0;
      } else {
        this.selectedPhaseWeek = this.selectedPhaseWeek + 1;
      }
    }
    this.selectedType = null;
    this.deselectAll();
  }

  deselectAll() {
    if (this.planData.type == 'Program') {
      this.planData.workouts.forEach((phase: any) => {
        phase.selected = false;
        phase.weeks.forEach((week: any) => {
          week.selected = false; // Deselect the week

          // Uncheck all days inside the week
          week.days.forEach((day: any) => {
            day.selected = false; // Uncheck the day
          });
        });
      });
    } else {
      debugger
      this.planData.workouts.forEach((workout: any) => {
        workout.selected = false;
      })
    }
  }

  isAnyItemSelected(): boolean {
    if (this.planData.type == 'Program') {
      return this.planData?.workouts?.some((phase: any) =>
        phase?.selected || // Check if the phase itself is selected
        phase?.weeks?.some((week: any) =>
          week?.selected || // Check if the week itself is selected
          week?.days?.some((day: any) => day?.selected) // Check if any day is selected
        )
      );
    } else {
      return this.planData.workouts?.some((workout: any) => workout.selected);
    }
  }

  onPhaseCheckChange(phaseIndex: number): void {
    this.selectedPhase = phaseIndex;
    const phase = this.planData.workouts[phaseIndex];
    // If phase is selected, select all weeks and days within that phase
    if (phase.selected) {
      this.selectedType = 'phase';
      this.selectAllWeeksAndDays(phaseIndex, true);
    } else {
      this.selectedType = null;
      this.selectAllWeeksAndDays(phaseIndex, false);
    }
  }
  // Select or deselect all weeks and days in a phase
  selectAllWeeksAndDays(phaseIndex: number, isSelected: boolean): void {
    const phase = this.planData.workouts[phaseIndex];
    phase.weeks.forEach((week: any) => {
      week.selected = isSelected;
      week.days.forEach((day: any) => {
        day.selected = isSelected;
      });
    });
  }

  // Track week checkbox change
  onWeekCheckChange(phaseIndex: number, weekIndex: number): void {
    this.selectedPhaseWeek = phaseIndex;
    this.selectedPhaseWeek = weekIndex;
    // this.deselectAll();
    const week = this.planData.workouts[phaseIndex]?.weeks[weekIndex];
    // If week is selected, select/deselect all days within that week
    if (week.selected) {
      this.selectedType = 'week';
      this.selectAllDays(phaseIndex, weekIndex, true);
    } else {
      this.selectedType = null;
      this.selectAllDays(phaseIndex, weekIndex, false);
    }
  }

  selectAllDays(phaseIndex: number, weekIndex: number, isSelected: boolean): void {
    const week = this.planData.workouts[phaseIndex]?.weeks[weekIndex];
    week.days.forEach((day: any) => {
      day.selected = isSelected;
    });
  }

  addWorkout(workout: any): void {
    debugger
    if (this.planData.type == 'Program') {
      workout.selected = false;
      workout.phase = this.selectedPhase;
      workout.week = this.selectedPhaseWeek;
      workout.is_rest = workout.is_rest || 0;

      if (!this.planData.workouts?.length) {
        this.planData.workouts = [];
      }

      const currentPhase = this.planData.workouts[this.selectedPhase];
      const currentWeek = currentPhase?.weeks[this.selectedPhaseWeek];

      const addWorkoutToWeek = (week: any) => {
        if (week?.days?.length < 7) {
          week.days.push(JSON.parse(JSON.stringify(workout)));
          this.scrollToWorkout(this.selectedPhase, this.selectedPhaseWeek, week.days.length - 1); // Scroll to the newly added workout
          return true;
        }
        return false;
      };

      if (currentWeek && addWorkoutToWeek(currentWeek)) {
        // Workout added to the current week
      } else if (this.selectedPhaseWeek < currentPhase?.weeks?.length - 1) {
        this.selectedPhaseWeek++;
        const nextWeek = currentPhase.weeks[this.selectedPhaseWeek];
        if (addWorkoutToWeek(nextWeek)) {
          // Workout added to the next week
          this.scrollToWorkout(this.selectedPhase, this.selectedPhaseWeek, nextWeek.days.length - 1); // Scroll to the newly added workout
        }
      } else if (this.selectedPhase < this.planData.workouts?.length - 1) {
        this.selectedPhase++;
        this.selectedPhaseWeek = 0;
        const nextPhaseWeek = this.planData.workouts[this.selectedPhase].weeks[this.selectedPhaseWeek];
        if (addWorkoutToWeek(nextPhaseWeek)) {
          // Workout added to the next phase's first week
          this.scrollToWorkout(this.selectedPhase, this.selectedPhaseWeek, nextPhaseWeek.days.length - 1); // Scroll to the newly added workout
        }
      } else {
        this.dataService.utils.showToast('danger', 'All phases and weeks are full. Cannot add more workouts.');
        return;
      }

      this.listSorted(JSON.parse(JSON.stringify(this.planData.workouts[this.selectedPhase].weeks[this.selectedPhaseWeek].days)), this.selectedPhase, this.selectedPhaseWeek);
      this.updatePhaseAndWeekCounts();
    } else {
      if (!this.planData?.workouts?.length) {
        this.planData.workouts = [];
      }
      this.planData.workouts.push(JSON.parse(JSON.stringify(workout)))
    }
    this.deselectAll();
  }

  scrollToWorkout(phaseIndex: number, weekIndex: number, dayIndex: number): void {
    setTimeout(() => {
      debugger
      const container = this.scrollingContainer.nativeElement;
      const element = document.querySelector(`#dayCheck${phaseIndex}${weekIndex}${dayIndex}`) as HTMLElement;;
      if (element) {
        container.scrollTo({
          top: element.offsetTop,
          behavior: 'smooth'
        });
      }
    }, 100);
  }

  listSorted(event: any, phaseIndex: number, weekIndex: number) {
    debugger
    // event?.forEach((item: any, index: any) => {
    //   if (index == 0 || index == event.length - 1) {
    //     if (item.is_rest) {
    //       item.disabled = true
    //     }
    //   } else {
    //     item.disabled = false
    //   }
    // });
    this.planData.workouts[phaseIndex].weeks[weekIndex].days = event;
  }

  addRest() {
    var rest = {
      is_rest: 1,
      selected: false
    }
    // if (this.planData.workouts[this.planData.workouts.length - 1].is_rest) {
    //   this.dataService.utils.showToast('danger', 'You cant add multiple rests in same time.')
    //   return
    // }
    // this.planData.workouts[this.selectedPhase].weeks[this.selectedPhaseWeek].days.push(rest)
    // this.listSorted(this.planData.workouts[this.selectedPhase].weeks[this.selectedPhaseWeek].days, this.selectedPhase, this.selectedPhaseWeek)
    this.addWorkout(rest)
  }

  getSingleWorkout() {
    this.dataService.httpService.getApiData(this.dataService.httpService.getSinglePlanApi + this.planId).then((res: any) => {
      debugger;
      this.planData = this.formatPlanData(res.plan); // Direct assignment since formatPlanData isn't async
      this.submitPlanData = this.planData;
      this.patchData();
      console.log('Plan Data', this.planData);
      let planIndex = this.dataService.plansList?.plans?.findIndex((c: any) => c.id == this.planData.id);
      if (planIndex > -1) {
        this.dataService.plansList.plans[planIndex] = this.planData;
      }
    }).catch((errors: any) => {
      if (errors.error.message === "Workout Not Found!") {
        this.dataService.utils.showToast('danger', errors.error.message);
        window.history.back();
        return;
      }
      this.dataService.onApiError(errors);
    }).finally(() => {
      this.dataService.isLoading = false;
    });
  }


  formatPlanData(plan: any) {
    const planData = JSON.parse(JSON.stringify(plan));
    planData.workouts = []; // Initialize workouts array
    if (planData.type == 'Program') {
      // Initialize phases in planData
      plan.workouts.forEach((workout: any) => {
        const phaseIndex = workout.phase - 1; // Convert phase to zero-based index
        const weekIndex = workout.week - 1; // Convert week to zero-based index
        const dayIndex = workout.day - 1; // Convert day to zero-based index

        // Ensure the phase array exists
        if (!planData.workouts[phaseIndex]) {
          planData.workouts[phaseIndex] = { weeks: [] };
        }

        // Ensure the week array exists
        if (!planData.workouts[phaseIndex].weeks[weekIndex]) {
          planData.workouts[phaseIndex].weeks[weekIndex] = { days: [], isOpen: true };
        }

        // Ensure the days array exists
        if (!planData.workouts[phaseIndex].weeks[weekIndex].days[dayIndex]) {
          planData.workouts[phaseIndex].weeks[weekIndex].days[dayIndex] = []; // Initialize as an array
        }

        // Push the workout into the correct phase/week/day structure
        planData.workouts[phaseIndex].weeks[weekIndex].days[dayIndex].push(workout.workout || workout || {});
      });
      debugger
      // Transform days to either an array or a single object
      planData.workouts.forEach((phase: any) => {
        phase.weeks.forEach((week: any) => {
          week.days.forEach((day: any, index: any) => {
            if (day.length > 1) {
              // If there are multiple workouts, keep as an array
              week.days[index] = day;
            } else if (day.length === 1) {
              // If there's only one workout, replace with the object
              week.days[index] = day[0];
            } else {
              // If no workouts, set to null (optional)
              week.days[index] = null;
            }
          });
        });
      });
    } else {
      plan.workouts.forEach((workout: any) => {
        planData.workouts.push(workout.workout || workout || {});
      })
    }
    return planData;
  }





  patchData() {
    debugger;
    if (this.planData.type == 'Program') {
      // Assuming the first workout is to be patched, you may change this logic
      const firstWorkout = this.planData.workouts?.[0]?.weeks?.[0]?.days?.[0];

      if (firstWorkout) {
        this.pForm.patchValue({
          title: this.planData.title, // Assuming title is at the root of planData
          type: this.planData.type,
          phase: this.planData.phase,
          week: this.planData.week,
          total_weeks: this.planData.total_weeks || this.planData.phase * this.planData.week || '',
          visibility_type: this.planData.visibility_type
        });
      } else {
        console.warn('No workout data found to patch the form.');
      }
    } else {
      this.pForm.patchValue({
        title: this.planData.title, // Assuming title is at the root of planData
        type: this.planData.type,
        phase: null,
        week: null,
        total_weeks: null,
        visibility_type: this.planData.visibility_type
      });
    }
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


  toggleVideo(workout: any, videoPlayer: HTMLVideoElement, event: Event): void {
    event.stopPropagation();


    this.dataService.workoutsList.workouts?.forEach((e: any) => {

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

    event.stopPropagation();
    // this.toggleVideoSelection(workout)
  }

  onClickVideo(event: Event) {

    event.stopPropagation();
  }

  isSelected(workout: any): number {
    return this.planData.workouts?.findIndex((e: any) => e.id === workout.id);
  }

  deleteSelectedWorkouts(): void {
    debugger
    if (this.planData.type == 'Program') {
      // Check if all phases are selected
      const selectedPhasesCount = this.planData.workouts.filter((phase: any) => phase.selected).length;
      const totalPhasesCount = this.planData.workouts.length;

      // Prevent deleting all phases by ensuring at least one phase remains
      if (selectedPhasesCount >= totalPhasesCount) {
        this.dataService.utils.showToast('danger', 'At least one phase must remain.');
        return; // Exit if all phases are selected
      }

      let canDelete = true; // Flag to determine if we can proceed with deletions

      // Filter out selected phases, ensuring at least one phase remains
      this.planData.workouts = this.planData.workouts.filter((phase: any) => {
        if (phase.selected) {
          // Phase is selected, so it should be deleted
          return false; // Delete the selected phase
        } else {
          // Check if all weeks in this phase are selected
          const selectedWeeksCount = phase.weeks.filter((week: any) => week.selected).length;
          const totalWeeksCount = phase.weeks.length;

          // Prevent deleting all weeks in a phase by ensuring at least one week remains
          if (selectedWeeksCount >= totalWeeksCount) {
            this.dataService.utils.showToast('danger', 'At least one week must remain in each phase.');
            canDelete = false; // Set flag to false
            return true; // Keep the phase
          }

          // Filter out selected weeks and days
          phase.weeks = phase.weeks.filter((week: any) => {
            if (week.selected) {
              // Prevent deleting all weeks in a phase
              return false; // Delete the selected week
            } else {
              // Filter out selected days within the week
              week.days = week.days.filter((day: any) => !day.selected);
              return true; // Keep the week if it has unselected days
            }
          });

          return true; // Keep the phase if it has unselected weeks
        }
      });
      this.updatePhaseAndWeekCounts();
      // Show success message only if deletion can proceed
      if (canDelete) {
        this.deselectAll(); // Deselect all items after deletion
        this.dataService.utils.showToast('success', 'Selected workouts have been deleted.');
      }
    } else {
      this.planData.workouts = this.planData.workouts.filter((workout: any) => !workout.selected)
    }
    console.log('Updated planData:', this.planData);
  }

  // Function to update the phase and total week counts in planData
  updatePhaseAndWeekCounts(): void {
    const phaseCount = this.planData.workouts.length;

    // Update phase count in pForm
    this.pForm.patchValue({ phase: phaseCount });

    // Calculate total weeks across all phases
    let totalWeeksCount = 0;
    this.planData.workouts.forEach((phase: any) => {
      totalWeeksCount += phase.weeks.length; // Add up the weeks in each phase
    });

    // Update the total weeks count in pForm
    this.pForm.patchValue({ total_weeks: totalWeeksCount });
    this.planData.phase = phaseCount;
    this.planData.total_weeks = totalWeeksCount;
  }






  // Delete only days
  // deleteSelectedWorkouts(): void {
  //   this.planData.workouts.forEach((phase: any) => {
  //     phase.weeks?.forEach((week: any) => {
  //       week.days = week.days.filter((day: any) => !day.selected);
  //     });
  //   });
  //   this.deselectAll();
  // }

  onEdit() {
    debugger
    this.isEdit = !this.isEdit;
    if (!this.dataService.workoutsList.workouts?.length) {
      this.dataService.fetchData(1, this.dataService.httpService.getWorkoutsApi, 'workouts', 'workoutsList')
    }
    if (!this.dataService.tagsDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getTagsApi, 'tags', 'tagsDropdown')
    }
    debugger
    if (!this.planId) {
      this.getFormData()
    } else {
      this.planData = JSON.parse(JSON.stringify(this.submitPlanData))
      // this.planSteps = this.isEdit && !this.planId ? 1 : 2;
      if (this.planData.id) {
        this.patchData();
        this.countDays()
      }
    }
  }

  onSubmitForm() {
    this.isSubmitted = true;
    debugger;
    if (!this.pForm.valid) {
      this.dataService.utils.showToast('danger', 'Please check required Fields')
    } else {
      this.planData.title = this.pForm.get('title').value;
      this.planData.visibility_type = this.pForm.get('visibility_type').value;
      // Check if there are any workouts
      if (this.planData.workouts?.length) {
        let structuredWorkouts: any = [];
        if (this.planData.type == 'Program') {
          // Ensure that the number of days is correct according to the daysCount
          const isValidDaysCount = this.planData.workouts?.every((phase: any) =>
            phase.weeks.every((week: any) =>
              week.days.length >= this.daysLength // Check if the number of days matches the daysCount
            )
          );

          if (!isValidDaysCount) {
            this.dataService.utils.showToast('danger', `Every Week should have a minimum of ${this.daysLength} Days. You are missing in some weeks.`);
            return;
          }
          debugger
          // Prepare the structured workout data for the API
          structuredWorkouts = this.planData.workouts.flatMap((phase: any, phaseIndex: number) =>
            phase.weeks.flatMap((week: any, weekIndex: number) =>
              week.days.flatMap((day: any, dayIndex: number) =>
                Array.isArray(day)
                  ? day.map((set: any) => ({
                    workout_id: set.workout_id || set.id, // Assuming workout_id or id are the same
                    phase: phaseIndex + 1,
                    week: weekIndex + 1,
                    day: dayIndex + 1, // Add day index
                    is_rest: set.is_rest || 0
                  }))
                  : {
                    workout_id: day.workout_id || day.id, // Handle single workout scenario
                    phase: phaseIndex + 1,
                    week: weekIndex + 1,
                    day: dayIndex + 1, // Add day index
                    is_rest: day.is_rest || 0
                  }
              )
            )
          );
        } else {
          structuredWorkouts = this.planData.workouts.map((day: any) => ({
            workout_id: day.workout_id || day.id, // Handle single workout scenario
            is_rest: day.is_rest || 0,
          }));

        }
        debugger
        // Final payload to be sent to the API (multiple entries)
        const apiPayload = {
          title: this.planData.title,
          type: this.planData.type,
          phase: this.planData.phase,  // Assuming selected phase
          week: this.planData.week,  // Assuming selected week
          visibility_type: this.planData.visibility_type,
          workouts: structuredWorkouts
        };

        // Set loading state and proceed with API call
        this.dataService.isLoading = true;
        this.isSubmitted = false;

        const apiName = this.planId
          ? `${this.dataService.httpService.updatePlanApi}${this.planId}`
          : this.dataService.httpService.addPlanApi;

        debugger;
        this.dataService.httpService.postApiDataWithJson(apiName, apiPayload)
          .then((res: any) => {
            debugger;
            const plan = res.plan;
            this.submitPlanData = JSON.parse(JSON.stringify(res.plan));

            // Update the plan list in the dataService
            if (this.dataService.plansList?.plans?.length) {
              const planIndex = this.dataService.plansList.plans.findIndex((c: any) => c.id === plan.id);
              if (planIndex > -1) {
                this.dataService.plansList.plans[planIndex] = plan;
              } else {
                this.dataService.plansList.plans.unshift(plan);
              }
            }

            // Navigate to the manage plans page
            this.dataService.router.navigateByUrl('/plan-detail/' + res.plan.id);
            this.isEdit = false;
            this.selectedPhase = 0;
            this.selectedPhaseWeek = 0;
            this.initializeData();
            this.dataService.utils.showToast('success', res.message);
            this.dataService.getDashboardData();
          })
          .catch((errors: any) => {
            this.dataService.utils.showToast('danger', errors.error.message);
            this.dataService.onApiError(errors);
          })
          .finally(() => {
            this.dataService.isLoading = false;
          });

      } else {
        this.dataService.utils.showToast('danger', 'Workouts not available.');
      }
    }
  }




  action() {

    if (this.planId) {
      this.dataService.isLoading = true;
      let data = { is_active: this.planData.is_active == 0 ? 1 : 0 };
      let path: any = this.dataService.httpService.updatePlanApi + this.planId;
      debugger
      this.dataService.httpService.postApiData(path, data).then((res: any) => {
        debugger
        this.planData.is_active = res.plan.is_active;
        if (this.dataService.plansList?.plans?.length) {
          let planIndex = this.dataService.plansList?.plans?.findIndex((c: any) => c.id == this.planData.id);
          if (planIndex > -1) {
            this.dataService.plansList.plans[planIndex] = this.planData;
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
      let path: any = this.dataService.httpService.deletePlanApi + this.planId;
      this.dataService.httpService.deleteApiData(path).then((res: any) => {
        if (this.dataService.plansList?.plans?.length) {
          let planIndex = this.dataService.plansList?.plans?.findIndex((c: any) => c.id == this.planData.id);
          if (planIndex > -1) {
            this.dataService.plansList.plans.splice(planIndex, 1);
          }
        }
        this.planData = {}
        this.planId = null;
        document.getElementById('closedModal')?.click();
        this.dataService.router.navigateByUrl('/plans');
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

  getOrgDropdown() {
    if (!this.dataService.organizationsDropdown?.length) {
      this.dataService.fetchDropdownData(100, this.dataService.httpService.getOrganizationDropdown, 'organizations', 'organizationsDropdown').then(() => {
        this.patchOrgClients();
      })
    }
    this.showAssignedOrg = !this.showAssignedOrg;
    this.patchOrgClients();
  }
  getClientsDropdown() {
    if (!this.dataService.usersDropdown?.length) {
      this.dataService.fetchDropdownData(100, this.dataService.httpService.getUsersDropdownApi, 'users', 'usersDropdown').then(() => {
        this.patchOrgClients()
      })
    }
    this.showAssignedClients = !this.showAssignedClients;
    this.patchOrgClients()
  }

  patchOrgClients() {
    this.assignedOrgList = this.planData.organizations.map((org: any) => (org.id));
    this.assignedClientList = this.planData.users.map((client: any) => (client.id));
  }

  assignOrgClients() {
    let data: any = {
      plan_id: this.planId,
      users: this.assignedClientList,
      organizations: this.assignedOrgList,
    }
    let apiName = this.dataService.httpService.assignPlan;
    this.dataService.httpService.postApiData(apiName, data).then((res: any) => {
      this.getSingleWorkout();
      this.showAssignedClients = true;
      this.showAssignedOrg = true;
      this.dataService.utils.showToast('success', res.message)
    }).catch((errors: any) => {
      this.dataService.onApiError(errors);
    })


  }

  makeSet() {
    debugger
    const days = this.planData.workouts[this.selectedPhase].weeks[this.selectedPhaseWeek].days;
    const hasInvalidSelection = days.some((day: any) => day.selected && day.length && day.length > 0) ||
      this.planData.workouts[this.selectedPhase].weeks.some((week: any) => week.selected) ||
      this.planData.workouts.some((phase: any, index: number) => phase.selected && index === this.selectedPhase);

    if (hasInvalidSelection) {
      this.dataService.utils.showToast('danger', 'Invalid Selection.');
      return;
    }


    const newSet = this.planData.workouts[this.selectedPhase].weeks[this.selectedPhaseWeek].days.filter((day: any) => day.selected);

    if (newSet.length === 0) {
      this.dataService.utils.showToast('danger', 'No workouts selected to merge!');
      return;
    } else if (newSet.length <= 1) {
      this.dataService.utils.showToast('danger', 'Set Required multiple items.');
      return
    } else if (newSet.length > 3) {
      this.dataService.utils.showToast('danger', 'Set can maximum three workouts.');
      return
    }

    // Assuming targetDay is the day you want to merge into (e.g., day 1)
    const firstSelectedIndex = this.planData.workouts[this.selectedPhase].weeks[this.selectedPhaseWeek].days.findIndex((day: any) => day.selected);
    // Filter Non Selected Days
    this.planData.workouts[this.selectedPhase].weeks[this.selectedPhaseWeek].days = this.planData.workouts[this.selectedPhase].weeks[this.selectedPhaseWeek].days.filter((day: any) => !day.selected)

    // Add new set in array
    this.planData.workouts[this.selectedPhase].weeks[this.selectedPhaseWeek].days.splice(firstSelectedIndex, 0, newSet);
    debugger
    setTimeout(() => {
      const container = this.scrollingContainer.nativeElement;

      // Find the target week and phase
      const targetPhase = this.planData.workouts[this.selectedPhase];

      // Get the corresponding element for the selected week
      const phaseElements = container.querySelectorAll('.phase-tab-area-bottom');
      const weekElements = phaseElements[this.selectedPhase].querySelectorAll('.plan-phases.week');

      if (weekElements[this.selectedPhaseWeek]) {
        const targetElement = weekElements[this.selectedPhaseWeek];

        container.scrollTo({
          top: targetElement.offsetTop - 70, // Adjust for any offsets
          behavior: 'smooth'
        });
      }
    }, 0);

  }

  cloneItem(itemId: any, type: any) {
    this.dataService.cloneItem(itemId, type).then(() => {
      this.isEdit = true;
      this.getSingleWorkout();
    })
  }

  ngOnDestroy() {
    this.dragulaService.destroy('mainGroup')
    this.clearSearch();
    this.planData = JSON.parse(JSON.stringify(this.submitPlanData || {}));
    this.selectedItem = {}
  }
}
