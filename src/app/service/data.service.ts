import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  public currentUserData: any = {};
  public pageTabView = '';
  public rewardsList: any = [
    'Paid Time Off', 'Gift Cards', 'Cash', 'Stock Options', 'Nectar', 'Nothing'
  ]
  public dList: any = [
    'Frontend', 'Larval', 'Ionic', 'Flutter', 'HR', 'Admin', 'Android', 'SQA', 'React'
  ]
  public cList: any = [
    'Ali Ilyas', 'Mian Azhar', 'Ahmed Rafique'
  ]
  public uList: any = [
    { name: 'Asim Ilyas', email: 'asimilyas@gmail.com', contact: '03001234567' },
    { name: 'Asim Abbas', email: 'asimabbas@gmail.com', contact: '03001234567' },
    { name: 'Adeel Ahmed', email: 'adeelahmed@gmail.com', contact: '03001234567' },
    { name: 'Ahmed Ali', email: 'ahmedali@gmail.com', contact: '03001234567' },
    { name: 'Faisal', email: 'faisal@gmail.com', contact: '03001234567' },
    { name: 'Haider Ali', email: 'haiderali@gmail.com', contact: '03001234567' }
  ]
  constructor() { }

}
