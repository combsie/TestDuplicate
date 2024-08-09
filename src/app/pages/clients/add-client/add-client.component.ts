import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-add-client',
  templateUrl: './add-client.component.html',
  styleUrls: ['./add-client.component.scss']
})
export class AddClientComponent implements OnInit {
  weightUnits = ['LBS', 'KG'];
  weightCurrentUnitIndex = 0;
  lengthUnits = ['CM', 'FT'];
  lengthCurrentUnitIndex = 0;
  constructor(public dataService: DataService) { }

  ngOnInit(): void {
  }

  get wightCurrentUnit() {
    return this.weightUnits[this.weightCurrentUnitIndex];
  }

  toggleWeightUnit() {
    this.weightCurrentUnitIndex = (this.weightCurrentUnitIndex + 1) % this.weightUnits.length;
  }

  get lengthCurrentUnit() {
    return this.lengthUnits[this.lengthCurrentUnitIndex];
  }

  toggleLengthUnit() {
    debugger
    this.lengthCurrentUnitIndex = (this.lengthCurrentUnitIndex + 1) % this.lengthUnits.length;
  }

}
