export class Organization {
  id: string = '';
  name: string = '';
  logo: string = '';
  address: string = '';
  website: string = '';
  poc_name: string = '';       // Point of Contact Name
  poc_phone?: string = '';     // Point of Contact Phone (Optional)
  poc_email: string = '';      // Point of Contact Email
  poc_title?: string = '';     // Point of Contact Title (Optional)
  rewards?: string[] = [];     // List of Rewards (Optional)
  departments: string[] = [];  // List of Departments
  is_active: number = 0;
}

export class Department {
  id: string = '';
  name: string = '';
  is_active: number = 0
}

export class Rewards {
  id: string = '';
  name: string = '';
  is_active: number = 0
}
