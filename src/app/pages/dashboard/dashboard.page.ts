import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonIcon,
    IonSpinner,
    IonButton,
    IonRefresher,
    IonRefresherContent,
    IonBadge,
    IonText,
    IonGrid,
    IonRow,
    IonCol
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
    flame,
    shieldCheckmark,
    warning,
    refresh,
    thermometer,
    location,
    time,
    cloudOffline,
    sync, notificationsOutline, timeOutline, analytics, refreshOutline, arrowForwardOutline, cloudOfflineOutline, thermometerOutline, locationOutline, wifiOutline } from 'ionicons/icons';
import { Subscription } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { SensorData } from '../../interfaces/sensor.interface';
import { environment } from '../../../environments/environment';

@Component({
    selector: 'app-dashboard',
    templateUrl: './dashboard.page.html',
    styleUrls: ['./dashboard.page.scss'],
    standalone: true,
    imports: [
        CommonModule,
        IonHeader,
        IonToolbar,
        IonTitle,
        IonContent,
        IonCard,
        IonCardHeader,
        IonCardTitle,
        IonCardContent,
        IonIcon,
        IonSpinner,
        IonButton,
        IonRefresher,
        IonRefresherContent,
        IonBadge,
        IonText,
        IonGrid,
        IonRow,
        IonCol
    ]
})
export class DashboardPage implements OnInit, OnDestroy {
    private apiService = inject(ApiService);

    // Data
    sensorData: SensorData | null = null;
    lastUpdate: Date | null = null;

    // States
    isLoading = false;
    isOnline = true;
    errorMessage = '';

    // Subscriptions
    private pollingSubscription: Subscription | null = null;
    private onlineSubscription: Subscription | null = null;

    constructor() {
        // Register icons
        addIcons({notificationsOutline,thermometerOutline,locationOutline,timeOutline,wifiOutline,shieldCheckmark,flame,location,analytics,refreshOutline,arrowForwardOutline,cloudOfflineOutline,warning,refresh,thermometer,time,cloudOffline,sync});
    }

    ngOnInit(): void {
        // Subscribe to online status
        this.onlineSubscription = this.apiService.isOnline$.subscribe(status => {
            this.isOnline = status;
        });

        // Start polling
        this.startPolling();
    }

    ngOnDestroy(): void {
        this.stopPolling();
        this.onlineSubscription?.unsubscribe();
    }

    /**
     * Start polling for sensor data
     */
    startPolling(): void {
        this.stopPolling();
        
        // Hanya tampilkan loading jika belum ada data data awal
        if (!this.sensorData) {
            this.isLoading = true;
        }

        this.pollingSubscription = this.apiService.startPolling(5000).subscribe({
            next: (data) => {
                this.sensorData = data;
                this.lastUpdate = new Date();
                this.isLoading = false;
                this.isOnline = true;
                this.errorMessage = '';
            },
            error: (error) => {
                // Jangan stop polling jika error, cuma update status
                this.isLoading = false;
                this.isOnline = false;
                console.error('Polling error:', error);
            }
        });
    }

    /**
     * Stop polling
     */
    stopPolling(): void {
        this.pollingSubscription?.unsubscribe();
        this.pollingSubscription = null;
    }

    /**
     * Manual refresh
     */
    async doRefresh(event?: any): Promise<void> {
        this.isLoading = true;
        this.errorMessage = '';

        this.apiService.getLatestSensor().subscribe({
            next: (data) => {
                this.sensorData = data;
                this.lastUpdate = new Date();
                this.isLoading = false;
                event?.target?.complete();
            },
            error: (error) => {
                this.isLoading = false;
                this.errorMessage = error.message;
                event?.target?.complete();
            }
        });
    }

    /**
     * Retry connection
     */
    retry(): void {
        this.apiService.setOnlineStatus(true);
        this.startPolling();
    }

    /**
     * Check if status is safe
     */
    get isSafe(): boolean {
        return this.sensorData?.status === 'AMAN';
    }

    /**
     * Get status class for styling
     */
    get statusClass(): string {
        if (!this.sensorData) return '';
        return this.sensorData.status === 'AMAN' ? 'status-safe' : 'status-danger';
    }

    /**
     * Format date for display
     */
    formatDate(dateString: string | null): string {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }

    /**
     * Format flame status
     */
    formatFlameStatus(flame: number | null): string {
        if (flame === null || flame === undefined) return '-';
        return flame === 1 ? '🔥 Terdeteksi' : '✓ Tidak Ada';
    }
}
