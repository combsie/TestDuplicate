import { Component, OnInit } from '@angular/core';
import { pageFilter } from 'src/app/models/filter';
import { DataService } from 'src/app/service/data.service';

@Component({
  selector: 'app-add-workout',
  templateUrl: './add-workout.component.html',
  styleUrls: ['./add-workout.component.scss']
})
export class AddWorkoutComponent implements OnInit {
  public fieldText: any = '';
  public isSearched: boolean = false;
  public pageFilter: any = new pageFilter;
  public selectedVideos: any = [];
  public patchedVideos: any[] = [];
  public selectedExercises: any[] = ['', '', '', '', '', '', '', '']; //array of items that are part of the list.
  public name: string = ''; //name of the list.
  public listStyle: any = { height: '250px', dropZoneHeight: '100px' } // list styles such as height, width.

  constructor(public dataService: DataService) { }

  ngOnInit(): void {
    if (!this.dataService.tagsDropdown?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getTagsApi, 'tags', 'tagsDropdown')
    }
    if (!this.dataService.exercisesList.exercises?.length) {
      this.dataService.fetchDropdownData(50, this.dataService.httpService.getExercisesApi, 'exercises', 'exercisesList')
    }
  }

  listSorted(event: any) {
    debugger
  }

  onSearch() {
    debugger
    let filterQuery = '';
    // this.filterApplied = false;
    ['status', 'uploaded_by', 'coach_id'].forEach((filterKey) => {
      if (this.pageFilter[filterKey]) {
        filterQuery += `&${filterKey}=${this.pageFilter[filterKey]}`;
        // this.filterApplied = true;
      }
    });
    this.dataService.fetchData(
      1,
      this.dataService.httpService.getVideosApi,
      'videos',
      'videosList',
      this.fieldText, filterQuery
    ).then(() => {
      this.selectedVideos = []
      if (this.fieldText) {
        this.isSearched = true;
      }
    })
  }


  clearSearch() {
    // this.getFreshVideos()
    this.fieldText = null;
    this.isSearched = false;
    this.pageFilter = new pageFilter;
    // this.filterApplied = false;
  }

  getVideos() {
    if (!this.dataService.videosList.videos?.length) {
      this.dataService.fetchData(1, this.dataService.httpService.getVideosApi, 'videos', 'videosList')
    }
    this.selectedVideos = JSON.parse(JSON.stringify(this.patchedVideos));
  }

  toggleVideoSelection(video: any): void {
    const index = this.selectedVideos.findIndex((v: any) => v.id === video.id);
    if (index > -1) {
      this.selectedVideos.splice(index, 1);
    } else {
      // this.selectedVideos = [];
      this.selectedVideos.push(video);
    }
  }

  toggleVideo(video: any, videoPlayer: HTMLVideoElement, event: Event): void {
    event.stopPropagation();

    // Pause any currently playing video
    this.dataService.exercisesList.forEach((e: any) => {
      if (e?.videos[0].videoPlaying && e?.videos[0] !== video) {
        e.videos[0].videoPlaying = false;
        const playingVideoElement = document.getElementById(`video-${e?.videos[0].id}`) as HTMLVideoElement;
        if (playingVideoElement) {
          playingVideoElement.pause();
        }
      }
    });

    // If the clicked video is a URL, open it in a new tab
    if (video?.video_url) {
      window.open(video?.video_url, '_blank');
      return;
    }

    // Play or pause the clicked video
    if (video.videoPlaying) {
      videoPlayer.pause();
      video.videoPlaying = false;
    } else {
      videoPlayer.play();
      video.videoPlaying = true;
    }
  }


  onVideoClick(video: any, event: Event): void {
    debugger
    event.stopPropagation();
    this.toggleVideoSelection(video)
  }

  onClickVideo(event: Event) {
    debugger
    event.stopPropagation();
  }

  isSelected(video: any): boolean {
    return this.selectedVideos.some((v: any) => v.id === video.id);
  }

  ngOnDestroy() {
    this.clearSearch();
  }
}
