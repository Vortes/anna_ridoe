import Event from "./Events";

export interface TelemetryEvent {
  eventType: string;
  timestamp: string;
  userId?: string;
  pairCode?: string;
  data: any;
}

export interface PerformanceMetrics {
  gestureDetectionRate: number;
  uploadSuccessRate: number;
  deliveryTimingAccuracy: number;
  mediaPlaybackLatency: number;
  batteryUsage: number;
}

@component
export class TelemetrySystem extends BaseScriptComponent {
  @input
  apiBaseUrl: string = "https://your-api.com/api";

  @input
  enableTelemetry: boolean = true;

  @input
  batchSize: number = 10;

  @input
  flushInterval: number = 30000; // 30 seconds

  // Events
  public metricsUpdated = new Event<PerformanceMetrics>();
  public errorOccurred = new Event<string>();

  private eventQueue: TelemetryEvent[] = [];
  private metrics: PerformanceMetrics = {
    gestureDetectionRate: 0,
    uploadSuccessRate: 0,
    deliveryTimingAccuracy: 0,
    mediaPlaybackLatency: 0,
    batteryUsage: 0
  };

  private flushTimer: number | null = null;
  private sessionId: string = "";

  onAwake() {
    this.initializeTelemetry();
  }

  private initializeTelemetry() {
    this.sessionId = this.generateSessionId();
    this.startFlushTimer();
    console.log("TelemetrySystem initialized");
  }

  public trackEvent(eventType: string, data: any, userId?: string, pairCode?: string) {
    if (!this.enableTelemetry) return;

    const event: TelemetryEvent = {
      eventType,
      timestamp: new Date().toISOString(),
      userId,
      pairCode,
      data
    };

    this.eventQueue.push(event);
    console.log("Telemetry event tracked:", eventType, data);

    // Auto-flush if queue is full
    if (this.eventQueue.length >= this.batchSize) {
      this.flushEvents();
    }
  }

  public trackGestureDetection(success: boolean, gestureType: string) {
    this.trackEvent("gesture_detection", {
      success,
      gestureType,
      timestamp: getTime()
    });
  }

  public trackUploadAttempt(success: boolean, fileType: string, fileSize: number, duration: number) {
    this.trackEvent("upload_attempt", {
      success,
      fileType,
      fileSize,
      duration
    });
  }

  public trackDeliveryTiming(expectedEta: string, actualArrival: string, accuracy: number) {
    this.trackEvent("delivery_timing", {
      expectedEta,
      actualArrival,
      accuracy
    });
  }

  public trackMediaPlayback(startTime: number, endTime: number, mediaType: string) {
    const latency = endTime - startTime;
    this.trackEvent("media_playback", {
      latency,
      mediaType
    });
  }

  public trackBatteryUsage(level: number) {
    this.trackEvent("battery_usage", {
      level,
      timestamp: getTime()
    });
  }

  public trackError(error: string, context: string) {
    this.trackEvent("error", {
      error,
      context,
      severity: "error"
    });
    this.errorOccurred.invoke(error);
  }

  public trackUserInteraction(interactionType: string, duration: number) {
    this.trackEvent("user_interaction", {
      interactionType,
      duration
    });
  }

  private async flushEvents() {
    if (this.eventQueue.length === 0) return;

    const eventsToSend = [...this.eventQueue];
    this.eventQueue = [];

    try {
      const response = await this.makeRequest('/telemetry', 'POST', {
        sessionId: this.sessionId,
        events: eventsToSend
      });

      if (response.ok) {
        console.log(`Flushed ${eventsToSend.length} telemetry events`);
      } else {
        // Re-queue events if send failed
        this.eventQueue.unshift(...eventsToSend);
        console.error("Failed to send telemetry events");
      }
    } catch (error) {
      // Re-queue events if send failed
      this.eventQueue.unshift(...eventsToSend);
      console.error("Telemetry flush error:", error);
    }
  }

  private startFlushTimer() {
    this.flushTimer = setInterval(() => {
      this.flushEvents();
    }, this.flushInterval);
  }

  private async makeRequest(endpoint: string, method: string, body?: any): Promise<Response> {
    const url = `${this.apiBaseUrl}${endpoint}`;
    
    const options: RequestInit = {
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    return fetch(url, options);
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  public updateMetrics(newMetrics: Partial<PerformanceMetrics>) {
    this.metrics = { ...this.metrics, ...newMetrics };
    this.metricsUpdated.invoke(this.metrics);
  }

  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  public getSessionId(): string {
    return this.sessionId;
  }

  public getQueuedEventsCount(): number {
    return this.eventQueue.length;
  }

  onDestroy() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }
    // Flush remaining events
    this.flushEvents();
  }
}
