import { Injectable } from '@angular/core';
declare var bootstrap: any;

@Injectable({
  providedIn: 'root'
})
export class UtilsService {
  toastEl: any;
  toast: any;
  public pageSearch: string = '';

  initializeToast(): void {
    this.toastEl = document.getElementById('liveToast');
    if (this.toastEl) {
      this.toast = new bootstrap.Toast(this.toastEl, {
        autohide: true,
        delay: 2000
      });
    }
  }

  showToast(toastType: string, message: string): void {
    this.initializeToast();
    if (this.toast) {
      this.toast.type = toastType;
      this.toast.message = message;
      this.toast.show();
    }
  }
}
