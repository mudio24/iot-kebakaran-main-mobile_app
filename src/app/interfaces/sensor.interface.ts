/**
 * Interface untuk data sensor dari API
 */
export interface SensorData {
    id: number;
    status: 'AMAN' | 'BAHAYA';
    api: boolean;
    suhu: number | null;
    lokasi: string | null;
    waktu: string;
    created_at: string;
}

/**
 * Interface untuk response API
 */
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
}

/**
 * Interface untuk health check response
 */
export interface HealthResponse {
    status: string;
    message: string;
    timestamp?: string;
}

/**
 * Interface untuk sensor logs response
 */
export interface SensorLogsResponse {
    data: SensorData[];
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
}
