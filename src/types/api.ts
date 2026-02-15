export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export interface UploadResponse {
  id: string;
  filename: string;
  originalName: string;
  totalPages: number;
}

export interface ScanResponse {
  message: string;
  documentId: string;
}
