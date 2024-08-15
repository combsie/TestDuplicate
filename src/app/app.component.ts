import { Component } from '@angular/core';
import { UtilsService } from './service/utils.service';
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'BodyF1rst-Web-1.0';

  constructor(public utils: UtilsService) {
  }

  pageActive() {
    this.utils.pageSearch = ''
  }
}


