import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function urlValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    // Updated regex pattern to allow optional protocol (http:// or https://) and handle domains like www.google.com
    const urlPattern = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;

    // Check if it starts with a protocol or if it only contains a domain like www.google.com
    const shorthandUrlPattern = /^(www\.[^\s]+\.[a-z]{2,})$/i;

    const isValid = urlPattern.test(control.value) || shorthandUrlPattern.test(control.value);
    return isValid || !control.value ? null : { invalidUrl: true };
  };
}
