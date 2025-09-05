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
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

class StockApiService {
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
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
    try {
      const response = await this.makeRequest<AnalysisResponse>('/api/stock-analysis', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      return response;
    } catch (error) {
      console.error('Analysis request failed:', error);
      // Return mock data for development
      return this.getMockAnalysis();
    }
  }

  async getHistoricalSignals(days: number = 30): Promise<StockSignal[]> {
    try {
      const response = await this.makeRequest<{ data: StockSignal[] }>(
        `/api/historical-signals?days=${days}`
      );
      return response.data;
    } catch (error) {
      console.error('Historical signals request failed:', error);
      return this.getMockSignals();
    }
  }

  async getStockDetails(symbol: string): Promise<any> {
    try {
      const response = await this.makeRequest(`/api/stock/${symbol}`);
      return response;
    } catch (error) {
      console.error(`Stock details request failed for ${symbol}:`, error);
      return null;
    }
  }

  // Mock data for development/demo purposes
  private getMockAnalysis(): AnalysisResponse {
    return {
      success: true,
      data: this.getMockSignals(),
      message: 'Analysis completed successfully (mock data)'
    };
  }

  private getMockSignals(): StockSignal[] {
    return [
      {
        date: '2025-01-02',
        signals: ['ABBV', 'AFL', 'ALLE', 'BRK-B', 'BRO', 'CBOE', 'CMS', 'CTSH', 'D', 'DTE', 'DUK', 'EIX', 'ERIE', 'FRT', 'GNRC', 'HIG', 'HUBB', 'IRM', 'LOW', 'MAS', 'PNW', 'PGR', 'RTX', 'RMD', 'SPGI', 'SHW', 'WRB', 'GWW', 'WDAY']
      },
      {
        date: '2025-01-03',
        signals: ['ABBV', 'ALLE', 'BRK-B', 'BRO', 'CARR', 'CAT', 'CBOE', 'CMS', 'CTSH', 'DVA', 'D', 'DTE', 'EIX', 'ERIE', 'FRT', 'GNRC', 'HIG', 'LOW', 'MAS', 'PNW', 'RTX', 'RMD', 'SHW', 'URI', 'WRB', 'GWW', 'WDAY']
      },
      {
        date: '2025-01-06',
        signals: ['ABBV', 'AFL', 'ALLE', 'LNT', 'ALL', 'BRK-B', 'BRO', 'BXP', 'CAT', 'CBOE', 'CMS', 'DVA', 'DTE', 'EIX', 'ERIE', 'HIG', 'IRM', 'L', 'LOW', 'MAS', 'PNW', 'PGR', 'DGX', 'RTX', 'SHW', 'VTR', 'GWW', 'WDAY']
      },
      {
        date: '2025-01-07',
        signals: ['AFL', 'LNT', 'ALL', 'BRK-B', 'BRO', 'BXP', 'CARR', 'CAT', 'CBOE', 'CMS', 'DVA', 'DE', 'DTE', 'EIX', 'FDS', 'HIG', 'HD', 'J', 'LOW', 'MAS', 'MCD', 'PGR', 'RTX', 'SHW', 'TYL', 'VTR', 'WRB', 'WDAY']
      },
      {
        date: '2025-01-08',
        signals: ['BXP', 'CAT', 'CBOE', 'CMS', 'DVA', 'DE', 'D', 'DTE', 'FDS', 'IT', 'GNRC', 'HIG', 'HD', 'LOW', 'MAS', 'MCD', 'RTX', 'SRE', 'SHW', 'WRB', 'WDAY']
      }
    ];
  }
}

// Export singleton instance
export const stockApiService = new StockApiService();
export default stockApiService;