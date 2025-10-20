import { MicrophoneRecorder } from "./MicrophoneRecorder";
import Event from "./Events";

export interface MediaCaptureResult {
  voiceUrl?: string;
  photoUrl?: string;
  success: boolean;
  error?: string;
}

@component
export class MediaRecorder extends BaseScriptComponent {
  @input
  microphoneRecorder: MicrophoneRecorder;

  @input
  maxRecordingDuration: number = 60; // seconds

  @input
  maxPhotoSize: number = 400; // KB

  // Events
  public recordingStarted = new Event<void>();
  public recordingStopped = new Event<MediaCaptureResult>();
  public photoCaptured = new Event<MediaCaptureResult>();
  public uploadProgress = new Event<number>();

  private isRecording = false;
  private recordingStartTime = 0;

  onAwake() {
    this.initializeMediaRecorder();
  }

  private initializeMediaRecorder() {
    console.log("MediaRecorder initialized");
  }

  public startRecording(): boolean {
    if (this.isRecording) {
      return false;
    }

    if (this.microphoneRecorder) {
      this.microphoneRecorder.recordMicrophoneAudio(true);
      this.isRecording = true;
      this.recordingStartTime = getTime();
      this.recordingStarted.invoke();
      console.log("Recording started");
      return true;
    }

    return false;
  }

  public stopRecording(): MediaCaptureResult {
    if (!this.isRecording) {
      return { success: false, error: "Not currently recording" };
    }

    if (this.microphoneRecorder) {
      this.microphoneRecorder.recordMicrophoneAudio(false);
      this.isRecording = false;
      
      const recordingDuration = getTime() - this.recordingStartTime;
      
      // Check duration limit
      if (recordingDuration > this.maxRecordingDuration * 1000) {
        return { 
          success: false, 
          error: `Recording too long (${recordingDuration/1000}s > ${this.maxRecordingDuration}s)` 
        };
      }

      // In a real implementation, this would:
      // 1. Get the recorded audio data
      // 2. Upload to UploadThing
      // 3. Return the URL
      
      const result: MediaCaptureResult = {
        voiceUrl: `mock_voice_${Date.now()}.mp3`,
        success: true
      };

      this.recordingStopped.invoke(result);
      console.log("Recording stopped, duration:", recordingDuration/1000, "s");
      return result;
    }

    return { success: false, error: "Microphone recorder not available" };
  }

  public capturePhoto(): MediaCaptureResult {
    // In a real implementation, this would:
    // 1. Capture photo using device camera
    // 2. Compress to meet size requirements
    // 3. Upload to UploadThing
    // 4. Return the URL
    
    const result: MediaCaptureResult = {
      photoUrl: `mock_photo_${Date.now()}.jpg`,
      success: true
    };

    this.photoCaptured.invoke(result);
    console.log("Photo captured");
    return result;
  }

  public isCurrentlyRecording(): boolean {
    return this.isRecording;
  }

  public getRecordingDuration(): number {
    if (!this.isRecording) {
      return 0;
    }
    return (getTime() - this.recordingStartTime) / 1000;
  }

  public getRemainingRecordingTime(): number {
    const elapsed = this.getRecordingDuration();
    return Math.max(0, this.maxRecordingDuration - elapsed);
  }

  // Simulate upload progress for testing
  public simulateUploadProgress(): void {
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      this.uploadProgress.invoke(progress);
      
      if (progress >= 100) {
        clearInterval(interval);
      }
    }, 100);
  }
}
