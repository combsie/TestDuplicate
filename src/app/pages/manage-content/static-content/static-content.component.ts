import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-static-content',
  templateUrl: './static-content.component.html',
  styleUrls: ['./static-content.component.scss']
})
export class StaticContentComponent implements OnInit {
  public faqForm: any = {};
  public faqOption: string = 'add';
  public selectedFaq: any = '';

  constructor(public dataService: DataService) {
    dataService.pageTabView = 'Terms Privacy';
    if (!this.dataService.allFaqs.faqs?.length) {
      this.dataService.fetchData(1, this.dataService.httpService.getFaqs, 'faqs', 'allFaqs')
    }
  }

  ngOnInit(): void {
  }

  updateFaq(selectedFaq: any) { }
  delFaq(selectedFaq: any) {

  }

}
