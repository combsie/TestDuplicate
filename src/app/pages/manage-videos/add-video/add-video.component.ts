import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DataService } from 'src/app/service/data.service';
import { urlValidator } from 'src/app/validations/urlValidator';

@Component({
  selector: 'app-add-video',
  templateUrl: './add-video.component.html',
  styleUrls: ['./add-video.component.scss']
})
export class AddVideoComponent implements OnInit {
  public isEdit: boolean = false;
  public isSubmitted: boolean = false;
  public orId: any = null;
  public vForm: any = null;
  public videoData: any = {}
  public imageUrl: any = null;
  public imageObj: any = {};
  constructor(public dataService: DataService, public activeRoute: ActivatedRoute) {

  }

  ngOnInit(): void {
    this.vForm = new FormGroup({
      video_title: new FormControl('', [Validators.required]),
      type: new FormControl('', [Validators.required]),
      video_url: new FormControl(''),
      tags: new FormControl(''),

    })
    this.activeRoute.params.subscribe((res: any) => {
      this.orId = Number(res.id) || null;
      if (this.orId) {
        this.initializeData();
        // this.getSingleVideoData();
      } else {
        this.onEdit();
      }
    });
  }

  get f() {
    return this.vForm.controls;
  }

  onFileSelected(event: Event, type?: any): void {
    debugger
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file instanceof Blob) {
      const reader = new FileReader();
      this.imageObj = file;
      reader.onload = (e) => this.imageUrl = e.target?.result;
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.imageUrl = null;
    this.vForm.get('logo')?.reset();
  }

  initializeData() {
    debugger
    this.videoData = this.dataService.videosList?.videos?.find((x: any) => x.id == this.orId);
    if (this.videoData?.id) {
      this.patchData(this.videoData);
    } else {
      this.getSingleVideoData();
    }
  }


  getSingleVideoData() {
    this.dataService.httpService.getApiData(this.dataService.httpService.getSingleVideoApi + this.orId).then((res: any) => {
      debugger
      this.videoData = res.video;
      this.patchData(res.video);
      let videoIndex = this.dataService.videosList?.videos?.findIndex((c: any) => c.id == this.videoData.id);
      if (videoIndex > -1) {
        this.dataService.videosList.videos[videoIndex] = this.videoData;
      }
    }).catch((errors: any) => {
      if (errors.error.message == "Video Not Found") {
        this.dataService.utils.showToast('danger', errors.error.message);
        window.history.back();
        return
      }
      this.dataService.onApiError(errors);
    }).finally(() => {
      this.dataService.isLoading = false;
    });
  }

  patchData(Data: any) {
    debugger;
    // let users: any = [];
    // Data.users?.forEach((x: any) => {
    //   users.push(x.id)
    // })
    // let videos: any = [];
    // Data.videos?.forEach((x: any) => {
    //   videos.push(x.id)
    // })
    this.vForm.patchValue({
      type: Data.video_url ? 'url' : 'file',
      video_title: Data.video_title,
      video_url: Data.video_url,
      tags: Data.tags,

    });

    this.imageUrl = Data.video_thumbnail || '';
  }

  onEdit() {
    debugger
    this.isEdit = !this.isEdit;
    // if (!this.dataService.departmentsDropdown?.length) {
    //   this.dataService.fetchDropdownData(50, this.dataService.httpService.getDepartmentsDropdownApi, 'departments', 'departmentsDropdown')
    // }
    if (this.isEdit) {
      this.patchData(this.videoData);
    }
  }

  onSubmitForm() {
    this.isSubmitted = true;
    if (this.vForm.valid) {
      this.dataService.isLoading = true;
      this.isSubmitted = false;
      const appendedFormData: FormData = new FormData();
      Object.keys(this.vForm.controls).forEach(key => {
        const value = this.vForm.get(key)?.value;
        if (value !== null && value !== undefined) {
          if (Array.isArray(value)) {
            value.forEach((item, idx) => {
              appendedFormData.append(`${key}[${idx}]`, item);
            })
            // appendedFormData.append(key, value); // Convert arrays to JSON string
          } else {
            appendedFormData.append(key, value);
          }
        }
      });
      debugger
      if (this.imageObj instanceof File || this.imageObj instanceof Blob) {
        appendedFormData.append('video_thumbnail', this.imageObj);
      }
      const apiName = this.orId
        ? this.dataService.httpService.updateVideoApi + this.orId
        : this.dataService.httpService.addVideosApi;
      debugger
      this.dataService.httpService.postApiData(apiName, appendedFormData).then((res: any) => {
        debugger
        this.imageObj = {};
        debugger
        this.videoData = res.video;
        this.imageUrl = this.videoData.logo || null;
        if (this.dataService.videosList?.videos?.length) {
          let videoIndex = this.dataService.videosList?.videos?.findIndex((c: any) => c.id == this.videoData.id);
          if (videoIndex > -1) {
            this.dataService.videosList.videos[videoIndex] = this.videoData;
          } else {
            this.dataService.videosList.videos.unshift(this.videoData)
            this.dataService.router.navigateByUrl('/manage-videos')
          }
        } else {
          this.dataService.router.navigateByUrl('/video-detail/' + this.videoData.id)
        }
        this.isEdit = false;
        this.dataService.utils.showToast('success', res.message);
      }).catch((errors: any) => {
        this.dataService.utils.showToast('danger', errors.error.message);
        this.dataService.onApiError(errors);
      }).finally(() => {
        this.dataService.isLoading = false;
      });
    } else {
      this.dataService.utils.showToast('danger', 'Please Check Required Fields.');
    }
  }


  action() {
    debugger
    if (this.orId) {
      this.dataService.isLoading = true;
      let data = { is_active: this.videoData.is_active == 0 ? this.videoData.is_active = 1 : this.videoData.is_active = 0 };
      let path: any = this.dataService.httpService.updateVideoApi + this.orId;
      this.dataService.httpService.postApiData(path, data).then((res: any) => {
        debugger
        this.videoData = res.video;
        if (this.dataService.videosList?.videos?.length) {
          let videoIndex = this.dataService.videosList?.videos?.findIndex((c: any) => c.id == this.videoData.id);
          if (videoIndex > -1) {
            this.dataService.videosList.videos[videoIndex] = this.videoData;
          }
        }
        document.getElementById('closeActionModal')?.click();
        this.dataService.utils.showToast('success', res.message);
        this.dataService.isLoading = false;
      }).catch((errors: any) => {
        this.dataService.onApiError(errors);
      }).finally(() => {
        this.dataService.isLoading = false;
      });
    }
  }

  delete() {
    if (this.orId) {
      this.dataService.isLoading = true;
      let path: any = this.dataService.httpService.deleteVideoApi + this.orId;
      this.dataService.httpService.deleteApiData(path).then((res: any) => {
        if (this.dataService.videosList?.videos?.length) {
          let videoIndex = this.dataService.videosList?.videos?.findIndex((c: any) => c.id == this.videoData.id);
          if (videoIndex > -1) {
            this.dataService.videosList.videos.splice(videoIndex, 1);
          }
        }
        this.videoData = {}
        this.orId = null;
        document.getElementById('closedModal')?.click();
        this.dataService.router.navigateByUrl('/manage-videos');
        this.dataService.utils.showToast('success', res.message);
        this.dataService.isLoading = false;
      }).catch((errors: any) => {
        this.dataService.onApiError(errors);
      }).finally(() => {
        this.dataService.isLoading = false;
      });
    }
  }

}
