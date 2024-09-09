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
  public vId: any = null;
  public vForm: any = null;
  public videoData: any = {}
  public imageUrl: any = null;
  public videoObj: any = {};
  constructor(public dataService: DataService, public activeRoute: ActivatedRoute) {

  }

  ngOnInit(): void {
    // Initialize the form group
    this.vForm = new FormGroup({
      video_title: new FormControl('', [Validators.required]),
      video_format: new FormControl('file', [Validators.required]),
      type: new FormControl('Public', [Validators.required]),
      video_url: new FormControl(null, [urlValidator()]),
      video_file: new FormControl(null),
      tags: new FormControl(''),
    });

    // Subscribe to route params for data initialization
    this.activeRoute.params.subscribe((res: any) => {
      this.vId = Number(res.id) || null;
      if (this.vId) {
        this.initializeData();
      } else {
        this.onEdit();
      }
    });

    // Subscribe to value changes on 'video_format' to update validators
    this.vForm.get('video_format')?.valueChanges.subscribe((value: string) => {
      this.onTypeChange(value);
    });
  }

  get f() {
    return this.vForm.controls;
  }

  // Handle file selection
  async onFileSelected(event: any) {
    var videoData: any = await this.dataService.utils.readVideoUrl(event);
    if (videoData?.videoUrl) {
      this.videoObj = videoData;
      this.imageUrl = videoData.videoThumbnail;
      // Avoid patching video_file form control as it causes the InvalidStateError
      // You can use videoData.videoFileData directly if needed
    }
  }

  // Remove image and reset video_file field
  removeImage(): void {
    this.imageUrl = null;
    this.vForm.get('video_file')?.reset(); // Reset the file input field
  }

  // Initialize form data for editing
  initializeData() {
    this.videoData = this.dataService.videosList?.videos?.find((x: any) => x.id == this.vId);
    if (this.videoData?.id) {
      this.patchData(this.videoData);
    } else {
      this.getSingleVideoData();
    }
  }

  // Fetch single video data from API
  getSingleVideoData() {
    this.dataService.httpService.getApiData(this.dataService.httpService.getSingleVideoApi + this.vId)
      .then((res: any) => {
        this.videoData = res.video;
        this.patchData(res.video);
        let videoIndex = this.dataService.videosList?.videos?.findIndex((c: any) => c.id == this.videoData.id);
        if (videoIndex > -1) {
          this.dataService.videosList.videos[videoIndex] = this.videoData;
        }
      })
      .catch((errors: any) => {
        if (errors.error.message === "Video Not Found") {
          this.dataService.utils.showToast('danger', errors.error.message);
          window.history.back();
          return;
        }
        this.dataService.onApiError(errors);
      })
      .finally(() => {
        this.dataService.isLoading = false;
      });
  }

  // Update form validators based on the video format type
  onTypeChange(type: string) {
    const videoUrlControl = this.vForm.get('video_url');
    const videoFileControl = this.vForm.get('video_file');

    videoUrlControl?.clearValidators();
    videoFileControl?.clearValidators();

    if (type === 'url') {
      videoUrlControl?.setValidators([Validators.required, urlValidator()]);
    } else if (type === 'file') {
      videoFileControl?.setValidators([Validators.required]);
    }

    this.vForm.updateValueAndValidity();
  }

  // Patch the form with data from the video object
  patchData(data: any) {
    this.vForm.patchValue({
      type: data.type,
      video_format: data.video_format,
      video_title: data.video_title,
      video_url: data.video_url || null,
      // Remove video_file as it cannot be set programmatically
      tags: data.tags,
    });
    this.imageUrl = data.video_thumbnail || '';
  }

  // Enable or disable editing
  onEdit() {
    this.isEdit = !this.isEdit;
    if (!this.dataService.tagsList?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getTagsApi, 'tags', 'tagsList').then(() => {
        if (this.isEdit && this.vId) {
          this.patchData(this.videoData);
        }
        return;
      });
    }
    if (this.isEdit && this.vId) {
      this.patchData(this.videoData);
    }
  }


  onSubmitForm() {
    this.isSubmitted = true;
    debugger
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
          } else {
            appendedFormData.append(key, value);
          }
        }
      });
      debugger
      if (this.videoObj?.videoUrl) {
        appendedFormData.delete('video_file');
        appendedFormData.delete('video_duration');
        appendedFormData.append('video_file', this.videoObj.videoFileData);
        appendedFormData.append('video_duration', this.videoObj.videoDuration);
        appendedFormData.append('video_thumbnail', this.imageUrl);
      }
      const apiName = this.vId
        ? this.dataService.httpService.updateVideoApi + this.vId
        : this.dataService.httpService.addVideosApi;
      debugger
      this.dataService.httpService.postApiData(apiName, appendedFormData).then((res: any) => {
        debugger
        this.videoObj = {};
        debugger
        this.videoData = res.video;
        this.imageUrl = this.videoData.video_thumbnail || null;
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
    if (this.vId) {
      this.dataService.isLoading = true;
      let data = { is_active: this.videoData.is_active == 0 ? this.videoData.is_active = 1 : this.videoData.is_active = 0 };
      let path: any = this.dataService.httpService.updateVideoApi + this.vId;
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
    if (this.vId) {
      this.dataService.isLoading = true;
      let path: any = this.dataService.httpService.deleteVideoApi + this.vId;
      this.dataService.httpService.deleteApiData(path).then((res: any) => {
        if (this.dataService.videosList?.videos?.length) {
          let videoIndex = this.dataService.videosList?.videos?.findIndex((c: any) => c.id == this.videoData.id);
          if (videoIndex > -1) {
            this.dataService.videosList.videos.splice(videoIndex, 1);
          }
        }
        this.videoData = {}
        this.vId = null;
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
