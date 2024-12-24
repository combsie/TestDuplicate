import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-client-tab',
  templateUrl: './client-tab.component.html',
  styleUrls: ['./client-tab.component.scss']
})
export class ClientTabComponent implements OnInit {
  @Input() item: any = {}
  @Input() showAssign: boolean = false;
  @Input() isRank: boolean = false;
  @Input() rLink: string = '';

  constructor() { }

  ngOnInit(): void {
  }

}
