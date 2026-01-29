import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, interval, BehaviorSubject } from 'rxjs';
import { catchError, switchMap, retry, tap, startWith, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SensorData, HealthResponse, SensorLogsResponse } from '../interfaces/sensor.interface';

@Injectable({
    providedIn: 'root'
})
export class ApiService {
    private readonly apiUrl = environment.apiUrl;
    private readonly apiKey = environment.apiKey;

    // Connection status
    private isOnlineSubject = new BehaviorSubject<boolean>(true);
    public isOnline$ = this.isOnlineSubject.asObservable();

    // Loading state
    private isLoadingSubject = new BehaviorSubject<boolean>(false);
    public isLoading$ = this.isLoadingSubject.asObservable();

    constructor(private http: HttpClient) { }

    /**
     * Get HTTP headers with API Key
     */
    private getHeaders(): HttpHeaders {
        return new HttpHeaders({
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-API-KEY': this.apiKey
        });
    }

    /**
     * Handle HTTP errors
     */
    private handleError(error: HttpErrorResponse): Observable<never> {
        let errorMessage = 'Terjadi kesalahan yang tidak diketahui';

        if (error.status === 0) {
            // Network error or API offline
            errorMessage = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
            this.isOnlineSubject.next(false);
        } else if (error.status === 401) {
            errorMessage = 'API Key tidak valid';
        } else if (error.status === 403) {
            errorMessage = 'Akses ditolak';
        } else if (error.status === 404) {
            errorMessage = 'Endpoint tidak ditemukan';
        } else if (error.status === 500) {
            errorMessage = 'Terjadi kesalahan pada server';
        } else {
            errorMessage = `Error: ${error.message}`;
        }

        console.error('API Error:', errorMessage, error);
        return throwError(() => new Error(errorMessage));
    }

    /**
     * Check API health status
     */
    getHealth(): Observable<HealthResponse> {
        this.isLoadingSubject.next(true);

        return this.http.get<HealthResponse>(
            `${this.apiUrl}/health`,
            { headers: this.getHeaders() }
        ).pipe(
            retry(2),
            tap(() => {
                this.isOnlineSubject.next(true);
                this.isLoadingSubject.next(false);
            }),
            catchError((error) => {
                this.isLoadingSubject.next(false);
                return this.handleError(error);
            })
        );
    }

    /**
     * Get latest sensor data
     */
    getLatestSensor(): Observable<SensorData> {
        this.isLoadingSubject.next(true);

        return this.http.get<any>(
            `${this.apiUrl}/sensor/latest`,
            { headers: this.getHeaders() }
        ).pipe(
            retry(2),
            map((response) => {
                // Handle wrapped response { data: ... }
                if (response && response.data) {
                    return response.data as SensorData;
                }
                return response as SensorData;
            }),
            tap(() => {
                this.isOnlineSubject.next(true);
                this.isLoadingSubject.next(false);
            }),
            catchError((error) => {
                this.isLoadingSubject.next(false);
                return this.handleError(error);
            })
        );
    }

    /**
     * Get sensor logs history
     */
    getSensorLogs(page: number = 1, perPage: number = 20): Observable<SensorLogsResponse> {
        this.isLoadingSubject.next(true);

        return this.http.get<any>(
            `${this.apiUrl}/sensor/logs`,
            {
                headers: this.getHeaders(),
                params: {
                    page: page.toString(),
                    per_page: perPage.toString(),
                    sort: 'desc',
                    order_by: 'waktu'
                }
            }
        ).pipe(
            retry(2),
            map((response) => {
                // Handle various response formats
                if (response && response.data) {
                    // Response wrapped in { success: true, data: [...] } or { data: { data: [...] } }
                    if (Array.isArray(response.data)) {
                        return { data: response.data } as SensorLogsResponse;
                    } else if (response.data.data && Array.isArray(response.data.data)) {
                        // Laravel pagination format: { data: { data: [...], current_page: 1 } }
                        return response.data as SensorLogsResponse;
                    } else {
                        // Single object in data
                        return { data: [response.data] } as SensorLogsResponse;
                    }
                }
                // Direct array response
                if (Array.isArray(response)) {
                    return { data: response } as SensorLogsResponse;
                }
                return response as SensorLogsResponse;
            }),
            tap(() => {
                this.isOnlineSubject.next(true);
                this.isLoadingSubject.next(false);
            }),
            catchError((error) => {
                this.isLoadingSubject.next(false);
                return this.handleError(error);
            })
        );
    }

    /**
     * Start polling for latest sensor data
     */
    startPolling(intervalMs: number = environment.pollingInterval): Observable<SensorData> {
        return interval(intervalMs).pipe(
            startWith(0),
            switchMap(() => this.getLatestSensor())
        );
    }

    /**
     * Set online status manually
     */
    setOnlineStatus(status: boolean): void {
        this.isOnlineSubject.next(status);
    }
}
