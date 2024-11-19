import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-manage-nutritions',
  templateUrl: './manage-nutritions.component.html',
  styleUrls: ['./manage-nutritions.component.scss']
})
export class ManageNutritionsComponent implements OnInit {

  // Define the form group for each section
  public bmr_form: any = {};
  public tdee_form: any = {};
  public macronutrients_form: any = {};
  public isSubmitted: boolean = false;
  public isTSubmitted: boolean = false;

  constructor(public dataService: DataService, private fb: FormBuilder) { }

  ngOnInit(): void {
    // Initialize the forms with form controls and validations
    this.bmr_form = this.fb.group({
      male_weight: ['', [Validators.required, Validators.min(1)]],  // Use lower case with underscore
      male_height: ['', [Validators.required, Validators.min(1)]],
      male_age: ['', [Validators.required, Validators.min(1)]],
      female_weight: ['', [Validators.required, Validators.min(1)]],
      female_height: ['', [Validators.required, Validators.min(1)]],
      female_age: ['', [Validators.required, Validators.min(1)]]
    });

    this.tdee_form = this.fb.group({
      not_active: ['', [Validators.required, Validators.min(1)]],
      slightly_active: ['', [Validators.required, Validators.min(1)]],
      moderately_active: ['', [Validators.required, Validators.min(1)]],
      very_active: ['', [Validators.required, Validators.min(1)]]
    });

    this.macronutrients_form = this.fb.group({
      tone_carbs: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
      tone_fats: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
      tone_proteins: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
      tone_proteins_per_lb: ['', [Validators.required, Validators.min(0)]],

      build_carbs: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
      build_fats: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
      build_proteins: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
      build_proteins_per_lb: ['', [Validators.required, Validators.min(0)]],

      loss_carbs: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
      loss_fats: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
      loss_proteins: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
      loss_proteins_per_lb: ['', [Validators.required, Validators.min(0)]]
    });

    if (this.dataService.nutritionsCalculations.status == "200") {
      this.patchData(this.dataService.nutritionsCalculations.nutrition_calculations);
    } else {
      this.dataService.getNutritionCalculation();
    }

    this.dataService.dataUpdater.subscribe((res: any) => {
      debugger
      if (res == 'nCalculationsFetched') {
        this.patchData(this.dataService.nutritionsCalculations.nutrition_calculations);
      }
    })

  }



  patchData(nutritionCalculations: any) {
    // Patch TDEE values
    if (nutritionCalculations?.tdee) {
      this.tdee_form.patchValue({
        not_active: nutritionCalculations.tdee.not_active || '',
        slightly_active: nutritionCalculations.tdee.slightly_active || '',
        moderately_active: nutritionCalculations.tdee.moderately_active || '',
        very_active: nutritionCalculations.tdee.very_active || ''
      });
    }

    // Patch Macronutrients values (Weight Loss, Build Muscle, Tone Tightness)
    if (nutritionCalculations?.macronutrients) {
      this.macronutrients_form.patchValue({
        loss_carbs: nutritionCalculations.macronutrients.weight_loss.carbs || '',
        loss_fats: nutritionCalculations.macronutrients.weight_loss.fat || '',
        loss_proteins: nutritionCalculations.macronutrients.weight_loss.protein || '',
        loss_proteins_per_lb: nutritionCalculations.macronutrients.weight_loss.calories || '',

        build_carbs: nutritionCalculations.macronutrients.build_muscle.carbs || '',
        build_fats: nutritionCalculations.macronutrients.build_muscle.fat || '',
        build_proteins: nutritionCalculations.macronutrients.build_muscle.protein || '',
        build_proteins_per_lb: nutritionCalculations.macronutrients.build_muscle.calories || '',

        tone_carbs: nutritionCalculations.macronutrients.tone_tightness.carbs || '',
        tone_fats: nutritionCalculations.macronutrients.tone_tightness.fat || '',
        tone_proteins: nutritionCalculations.macronutrients.tone_tightness.protein || '',
        tone_proteins_per_lb: nutritionCalculations.macronutrients.tone_tightness.calories || ''
      });
    }

    // Patch BMR values (Male and Female)
    if (nutritionCalculations?.bmr) {
      this.bmr_form.patchValue({
        male_weight: nutritionCalculations.bmr.male.weight || '',
        male_height: nutritionCalculations.bmr.male.height || '',
        male_age: nutritionCalculations.bmr.male.age || '',
        female_weight: nutritionCalculations.bmr.female.weight || '',
        female_height: nutritionCalculations.bmr.female.height || '',
        female_age: nutritionCalculations.bmr.female.age || ''
      });
    }
  }



  // Method to apply form values
  on_apply_bmr() {
    this.isSubmitted = true;
    if (this.bmr_form.valid) {
      this.isSubmitted = false;
      console.log('BMR Form Values:', this.bmr_form.value);
    }
  }
  get bf() {
    return this.bmr_form.controls;
  }

  on_apply_tdee() {
    this.isTSubmitted = true;
    if (this.tdee_form.valid) {
      this.isTSubmitted = false;
      console.log('TDEE Form Values:', this.tdee_form.value);
    }
  }
  get tf() {
    return this.tdee_form.controls;
  }

  on_apply_macronutrients() {
    this.isSubmitted = true;
    if (this.macronutrients_form.valid) {
      this.isSubmitted = false;
      console.log('Macronutrients Form Values:', this.macronutrients_form.value);
    }
  }
  get mf() {
    return this.macronutrients_form.controls;
  }

  // Method to restore defaults (clear form values)
  on_restore_defaults(form: FormGroup) {
    form.reset();
  }

}
