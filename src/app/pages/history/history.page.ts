import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonIcon,
    IonSpinner,
    IonButton,
    IonRefresher,
    IonRefresherContent,
    IonBadge,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonCard,
    IonCardContent,
    IonNote,
    IonSkeletonText,
    InfiniteScrollCustomEvent
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
    shieldCheckmark,
    warning,
    refresh,
    time,
    location,
    flame,
    cloudOffline,
    listOutline,
    calendarOutline, filterCircleOutline, calendarClearOutline, timeOutline, locationOutline, alertCircleOutline
} from 'ionicons/icons';
import { ApiService } from '../../services/api.service';
import { SensorData } from '../../interfaces/sensor.interface';
import { interval, Subscription } from 'rxjs';

@Component({
    selector: 'app-history',
    templateUrl: './history.page.html',
    styleUrls: ['./history.page.scss'],
    standalone: true,
    imports: [
        CommonModule,
        IonHeader,
        IonToolbar,
        IonTitle,
        IonContent,
        IonList,
        IonItem,
        IonLabel,
        IonIcon,
        IonSpinner,
        IonButton,
        IonRefresher,
        IonRefresherContent,
        IonBadge,
        IonInfiniteScroll,
        IonInfiniteScrollContent,
        IonCard,
        IonCardContent,
        IonNote,
        IonSkeletonText
    ]
})
export class HistoryPage implements OnInit, OnDestroy {
    private apiService = inject(ApiService);

    // Data
    logs: SensorData[] = [];

    // Pagination
    currentPage = 1;
    lastPage = 1;
    perPage = 20;
    totalItems = 0;

    // States
    isLoading = false;
    isLoadingMore = false;
    isOnline = true;
    errorMessage = '';

    // Subscriptions
    private pollingSubscription: Subscription | null = null;

    constructor() {
        addIcons({ filterCircleOutline, calendarClearOutline, shieldCheckmark, flame, timeOutline, locationOutline, alertCircleOutline, warning, refresh, time, location, cloudOffline, listOutline, calendarOutline });
    }

    ngOnInit(): void {
        this.loadLogs();
        this.apiService.isOnline$.subscribe(status => this.isOnline = status);
    }

    ionViewWillEnter() {
        // Initial load if empty
        if (this.logs.length === 0) {
            this.loadLogs(true);
        }
    }

    ionViewDidEnter() {
        this.startPolling();
    }

    ionViewWillLeave() {
        this.stopPolling();
    }

    ngOnDestroy() {
        this.stopPolling();
    }

    startPolling() {
        this.stopPolling();
        // Poll setiap 5 detik
        this.pollingSubscription = interval(5000).subscribe(() => {
            // Hanya refresh page 1 secara silent
            this.apiService.getSensorLogs(1, this.perPage).subscribe({
                next: (response) => {
                    let newLogs: SensorData[] = [];
                    if (response && response.data && Array.isArray(response.data)) {
                        newLogs = response.data;
                    } else if (Array.isArray(response)) {
                        newLogs = response;
                    }

                    // Gabungkan dengan logs yang ada (hindari duplikasi)
                    const existingIds = new Set(this.logs.map(l => l.id));
                    const uniqueNewLogs = newLogs.filter(l => !existingIds.has(l.id));

                    if (uniqueNewLogs.length > 0) {
                        // Ada data baru! Tambahkan di atas dan potong jika perlu
                        this.logs = [...uniqueNewLogs, ...this.logs];
                        this.logs = this.sortLogsByDate(this.logs);
                    }
                },
                error: (err) => console.error('History polling error', err)
            });
        });
    }

    stopPolling() {
        if (this.pollingSubscription) {
            this.pollingSubscription.unsubscribe();
            this.pollingSubscription = null;
        }
    }

    /**
     * Load sensor logs
     */
    loadLogs(refresh = false): void {
        if (refresh) {
            this.currentPage = 1;
            this.logs = [];
        }

        this.isLoading = this.currentPage === 1;

        this.apiService.getSensorLogs(this.currentPage, this.perPage).subscribe({
            next: (response) => {
                let newLogs: SensorData[] = [];

                if (Array.isArray(response)) {
                    // Direct array response
                    newLogs = response;
                } else if (response && response.data) {
                    // Paginated response - check if data is array
                    if (Array.isArray(response.data)) {
                        newLogs = response.data;
                    } else if (typeof response.data === 'object') {
                        // Single object, wrap in array
                        newLogs = [response.data as SensorData];
                    }
                    this.lastPage = response.last_page || 1;
                    this.totalItems = response.total || 0;
                } else if (response && typeof response === 'object' && !Array.isArray(response)) {
                    // Single object response without wrapper
                    newLogs = [response as unknown as SensorData];
                }

                // DEBUG: Log raw data from API before sorting
                console.log('Raw API data (first 3):', newLogs.slice(0, 3).map(l => ({ id: l.id, waktu: l.waktu })));

                // Sort by waktu or created_at descending (newest first)
                const sortedLogs = this.sortLogsByDate(newLogs);

                // Combine with existing logs if not refresh, then re-sort
                if (refresh) {
                    this.logs = sortedLogs;
                } else {
                    const combined = [...this.logs, ...sortedLogs];
                    this.logs = this.sortLogsByDate(combined);
                }

                this.isLoading = false;
                this.isLoadingMore = false;
                this.errorMessage = '';
            },
            error: (error) => {
                this.isLoading = false;
                this.isLoadingMore = false;
                this.errorMessage = error.message;
            }
        });
    }

    /**
     * Handle pull-to-refresh
     */
    async doRefresh(event: any): Promise<void> {
        this.currentPage = 1;

        this.apiService.getSensorLogs(1, this.perPage).subscribe({
            next: (response) => {
                let newLogs: SensorData[] = [];

                if (Array.isArray(response)) {
                    newLogs = response;
                } else if (response && response.data) {
                    if (Array.isArray(response.data)) {
                        newLogs = response.data;
                    } else if (typeof response.data === 'object') {
                        newLogs = [response.data as SensorData];
                    }
                    this.lastPage = response.last_page || 1;
                    this.totalItems = response.total || 0;
                } else if (response && typeof response === 'object' && !Array.isArray(response)) {
                    newLogs = [response as unknown as SensorData];
                }

                // Sort by waktu descending (newest first)
                this.logs = this.sortLogsByDate(newLogs);
                this.errorMessage = '';
                event.target.complete();
            },
            error: (error) => {
                this.errorMessage = error.message;
                event.target.complete();
            }
        });
    }

    /**
     * Load more logs (infinite scroll)
     */
    loadMore(event: InfiniteScrollCustomEvent): void {
        if (this.currentPage >= this.lastPage) {
            event.target.complete();
            event.target.disabled = true;
            return;
        }

        this.currentPage++;
        this.isLoadingMore = true;

        this.apiService.getSensorLogs(this.currentPage, this.perPage).subscribe({
            next: (response) => {
                let newLogs: SensorData[] = [];

                if (Array.isArray(response)) {
                    newLogs = response;
                    if (response.length < this.perPage) {
                        event.target.disabled = true;
                    }
                } else if (response && response.data) {
                    if (Array.isArray(response.data)) {
                        newLogs = response.data;
                    } else if (typeof response.data === 'object') {
                        newLogs = [response.data as SensorData];
                    }
                    this.lastPage = response.last_page || 1;
                } else if (response && typeof response === 'object' && !Array.isArray(response)) {
                    newLogs = [response as unknown as SensorData];
                }

                // Append and re-sort to maintain order
                const combinedLogs = [...this.logs, ...newLogs];
                this.logs = this.sortLogsByDate(combinedLogs);
                this.isLoadingMore = false;
                event.target.complete();
            },
            error: (error) => {
                this.isLoadingMore = false;
                this.currentPage--;
                event.target.complete();
            }
        });
    }

    /**
     * Retry loading
     */
    retry(): void {
        this.apiService.setOnlineStatus(true);
        this.loadLogs(true);
    }

    /**
     * Check if status is safe
     */
    isSafe(status: string): boolean {
        return status === 'AMAN';
    }

    /**
     * Format date
     */
    formatDate(dateString: string): string {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    /**
     * Format relative time
     */
    getRelativeTime(dateString: string): string {
        if (!dateString) return '';

        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Baru saja';
        if (diffMins < 60) return `${diffMins} menit lalu`;
        if (diffHours < 24) return `${diffHours} jam lalu`;
        if (diffDays < 7) return `${diffDays} hari lalu`;

        return this.formatDate(dateString);
    }

    /**
     * Format flame status
     */
    formatFlameStatus(flame: number | null): string {
        if (flame === null || flame === undefined) return '-';
        return flame === 1 ? '🔥 Terdeteksi' : '✓ Tidak Ada';
    }

    /**
     * Sort logs by date (newest first), fallback to ID if dates are equal
     */
    private sortLogsByDate(logs: SensorData[]): SensorData[] {
        // Create a copy to avoid mutating original array
        const logsCopy = [...logs];

        const sorted = logsCopy.sort((a, b) => {
            // First try to sort by date
            const dateStrA = a.waktu || a.created_at || '';
            const dateStrB = b.waktu || b.created_at || '';

            const dateA = new Date(dateStrA).getTime();
            const dateB = new Date(dateStrB).getTime();

            // If both dates are valid and different, sort by date
            if (!isNaN(dateA) && !isNaN(dateB) && dateA !== dateB) {
                return dateB - dateA; // Descending order (newest first)
            }

            // Fallback: Sort by ID (higher ID = newer data)
            const idA = a.id || 0;
            const idB = b.id || 0;
            return idB - idA; // Descending order (highest ID first)
        });

        // Debug: Log first and last item
        if (sorted.length > 0) {
            console.log('Sorted logs - First ID:', sorted[0]?.id, 'Last ID:', sorted[sorted.length - 1]?.id);
        }

        return sorted;
    }

    /**
     * Track by function for ngFor
     */
    trackByFn(index: number, item: SensorData): number {
        return item.id;
    }
}
