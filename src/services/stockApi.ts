// Stock API service for Python backend integration

export interface AnalysisRequest {
  month: number;
  year: number;
  bandPercentage: number;
  upPercentage: number;
}

export interface StockSignal {
  date: string;
  signals: string[];
}

export interface AnalysisResponse {
  success: boolean;
  data: StockSignal[];
  message?: string;
}

// Configuration for Python backend
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

class StockApiService {
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async runAnalysis(params: AnalysisRequest): Promise<AnalysisResponse> {
    // Convert month + year to MM/YYYY format for backend
    const monthYear = `${params.month.toString().padStart(2, "0")}/${params.year}`;

    // Build GET request with query parameters
    const endpoint = `/api/analyze?month_year=${monthYear}&band_pct=${params.bandPercentage}&up_pct=${params.upPercentage}`;

    return this.makeRequest<AnalysisResponse>(endpoint);
  }

  async getHistoricalSignals(days: number = 30): Promise<StockSignal[]> {
    const response = await this.makeRequest<{ data: StockSignal[] }>(
      `/api/historical-signals?days=${days}`
    );
    return response.data;
  }

  async getStockDetails(symbol: string): Promise<any> {
    return this.makeRequest(`/api/stock/${symbol}`);
  }
}

// Export singleton instance
export const stockApiService = new StockApiService();
export default stockApiService;
