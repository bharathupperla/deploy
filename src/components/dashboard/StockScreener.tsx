import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Calendar, TrendingUp, Activity, BarChart3, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import stockApiService, { StockSignal } from '@/services/stockApi';

// Interface moved to stockApi service

const StockScreener = () => {
  const [month, setMonth] = useState<number>(1);
  const [year, setYear] = useState<number>(2025);
  const [bandPercentage, setBandPercentage] = useState<number[]>([5]);
  const [upPercentage, setUpPercentage] = useState<number[]>([10]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Mock data for demonstration
  const [signals] = useState<StockSignal[]>([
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
    }
  ]);

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    
    try {
      const response = await stockApiService.runAnalysis({
        month,
        year,
        bandPercentage: bandPercentage[0],
        upPercentage: upPercentage[0]
      });

      if (response.success) {
        toast({
          title: "Analysis Complete",
          description: `Found ${response.data.length} days of signals`,
        });
      } else {
        toast({
          variant: "destructive",
          title: "Analysis Failed",
          description: response.message || "Failed to run analysis",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Connection Error",
        description: "Unable to connect to Python backend. Using demo data.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls Section */}
      <Card className="bg-gradient-dashboard border-border/50 shadow-card">
        <CardHeader className="pb-6">
          <CardTitle className="flex items-center gap-3 text-2xl font-bold">
            <BarChart3 className="w-8 h-8 text-primary" />
            Stock Screening Dashboard
            <span className="text-primary text-lg font-normal">(Moving Average Strategy)</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Date and Band Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="month" className="text-sm font-medium">Select Month (MM)</Label>
              <Input
                id="month"
                type="number"
                min={1}
                max={12}
                value={month}
                onChange={(e) => setMonth(parseInt(e.target.value))}
                className="bg-input/50 border-border/70 focus:border-primary transition-colors"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="year" className="text-sm font-medium">Select Year (YYYY)</Label>
              <Input
                id="year"
                type="number"
                min={2020}
                max={2030}
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                className="bg-input/50 border-border/70 focus:border-primary transition-colors"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Band % (±)</Label>
              <div className="px-3 py-2 bg-input/50 border border-border/70 rounded-md">
                <span className="text-lg font-mono text-primary">{bandPercentage[0]}%</span>
              </div>
            </div>
          </div>

          {/* Band Percentage Slider */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label className="text-sm font-medium text-muted-foreground">Band Percentage Range</Label>
              <span className="text-xs text-muted-foreground">1% - 20%</span>
            </div>
            <div className="px-4">
              <Slider
                value={bandPercentage}
                onValueChange={setBandPercentage}
                max={20}
                min={1}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-2">
                <span>1%</span>
                <span>5%</span>
                <span>10%</span>
                <span>15%</span>
                <span>20%</span>
              </div>
            </div>
          </div>

          {/* Up Percentage Slider */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label className="text-sm font-medium text-muted-foreground">Up % (+): {upPercentage[0]}%</Label>
              <span className="text-xs text-muted-foreground">1% - 50%</span>
            </div>
            <div className="px-4">
              <Slider
                value={upPercentage}
                onValueChange={setUpPercentage}
                max={50}
                min={1}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-2">
                {[1, 10, 20, 30, 40, 50].map(val => (
                  <span key={val}>{val}%</span>
                ))}
              </div>
            </div>
          </div>

          {/* Run Analysis Button */}
          <div className="flex justify-center pt-4">
            <Button 
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              variant="default"
              size="lg"
              className="bg-gradient-primary hover:bg-gradient-secondary transition-all duration-300 shadow-glow hover:shadow-lg px-8 py-3"
            >
              {isAnalyzing ? (
                <>
                  <Activity className="w-5 h-5 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Run Analysis
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Section */}
      <Card className="bg-gradient-dashboard border-border/50 shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-xl font-bold">
            <Calendar className="w-6 h-6 text-accent" />
            Daily Signals
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {signals.map((signal, index) => (
              <div 
                key={signal.date}
                className="border border-border/50 rounded-lg p-4 hover:border-primary/50 transition-colors bg-card/30"
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex-shrink-0">
                    <div className="font-mono text-lg font-bold text-primary">
                      {signal.date}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-muted-foreground mb-2">
                      Signals ({signal.signals.length} stocks):
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {signal.signals.map((stock, stockIndex) => (
                        <span
                          key={stock}
                          className="px-2 py-1 bg-primary/10 text-primary text-sm font-mono rounded border border-primary/20 hover:bg-primary/20 transition-colors"
                        >
                          {stock}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StockScreener;