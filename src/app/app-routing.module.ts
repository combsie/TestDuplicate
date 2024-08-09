import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password.component';
import { ManageOrganizationsComponent } from './pages/manage-organizations/manage-organizations.component';
import { AddOrganizationComponent } from './pages/manage-organizations/add-organization/add-organization.component';
import { ManageDepartmentsComponent } from './pages/manage-departments/manage-departments.component';
import { ClientsComponent } from './pages/clients/clients.component';
import { AddClientComponent } from './pages/clients/add-client/add-client.component';
import { ManagePreferencesComponent } from './pages/manage-preferences/manage-preferences.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'manage-organizations', component: ManageOrganizationsComponent },
  { path: 'add-organization', component: AddOrganizationComponent },
  { path: 'edit-organization', component: AddOrganizationComponent },
  { path: 'organization-detail', component: AddOrganizationComponent },
  { path: 'manage-departments-and-rewards', component: ManageDepartmentsComponent },
  { path: 'users', component: ClientsComponent },
  { path: 'add-user', component: AddClientComponent },
  { path: 'user-detail', component: AddClientComponent },
  { path: 'preferences', component: ManagePreferencesComponent },
  { path: '', component: LoginComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
