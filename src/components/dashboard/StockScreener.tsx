import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Calendar, TrendingUp, Activity, BarChart3, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import stockApiService, { StockSignal } from '@/services/stockApi';

const StockScreener = () => {
  const [month, setMonth] = useState<number>(1);
  const [year, setYear] = useState<number>(2025);
  const [bandPercentage, setBandPercentage] = useState<number[]>([5]);
  const [upPercentage, setUpPercentage] = useState<number[]>([10]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Generate filtered signals based on selected month/year and criteria
  const getFilteredSignals = (): StockSignal[] => {
    const monthStr = month.toString().padStart(2, '0');
    const yearStr = year.toString();
    
    // Mock logic: filter signals that meet the criteria for the selected month
    const allSignals = [
      { date: `${yearStr}-${monthStr}-02`, signals: ['ABBV', 'AFL', 'ALLE', 'BRK-B', 'BRO', 'CBOE', 'CMS', 'CTSH', 'D', 'DTE', 'DUK', 'EIX', 'ERIE', 'FRT', 'GNRC', 'HIG', 'HUBB', 'IRM', 'LOW', 'MAS', 'PNW', 'PGR', 'RTX', 'RMD', 'SPGI', 'SHW', 'WRB', 'GWW', 'WDAY'] },
      { date: `${yearStr}-${monthStr}-03`, signals: ['ABBV', 'ALLE', 'BRK-B', 'BRO', 'CARR', 'CAT', 'CBOE', 'CMS', 'CTSH', 'DVA', 'D', 'DTE', 'EIX', 'ERIE', 'FRT', 'GNRC', 'HIG', 'LOW', 'MAS', 'PNW', 'RTX', 'RMD', 'SHW', 'URI', 'WRB', 'GWW', 'WDAY'] },
      { date: `${yearStr}-${monthStr}-06`, signals: ['ABBV', 'AFL', 'ALLE', 'LNT', 'ALL', 'BRK-B', 'BRO', 'BXP', 'CAT', 'CBOE', 'CMS', 'DVA', 'DTE', 'EIX', 'ERIE', 'HIG', 'IRM', 'L', 'LOW', 'MAS', 'PNW', 'PGR', 'DGX', 'RTX', 'SHW', 'VTR', 'GWW', 'WDAY'] },
      { date: `${yearStr}-${monthStr}-07`, signals: ['AFL', 'LNT', 'ALL', 'BRK-B', 'BRO', 'BXP', 'CARR', 'CAT', 'CBOE', 'CMS', 'DVA', 'DE', 'DTE', 'EIX', 'FDS', 'HIG', 'HD', 'J', 'LOW', 'MAS', 'MCD', 'PGR', 'RTX', 'SHW', 'TYL', 'VTR', 'WRB', 'WDAY'] },
      { date: `${yearStr}-${monthStr}-08`, signals: ['BXP', 'CAT', 'CBOE', 'CMS', 'DVA', 'DE', 'D', 'DTE', 'FDS', 'IT', 'GNRC', 'HIG', 'HD', 'LOW', 'MAS', 'MCD', 'RTX', 'SRE', 'SHW', 'WRB', 'WDAY'] },
      { date: `${yearStr}-${monthStr}-10`, signals: ['AFL', 'ALL', 'BRO', 'CBOE', 'CINF', 'HUBB', 'J', 'MCD', 'PGR', 'RTX', 'REG', 'TRV', 'WRB', 'GWW', 'WDAY'] },
      { date: `${yearStr}-${monthStr}-13`, signals: ['AFL', 'ALL', 'CBOE', 'CINF', 'HUBB', 'MCD', 'PGR', 'RMD', 'TRV'] },
      { date: `${yearStr}-${monthStr}-14`, signals: ['ALL', 'CBOE', 'CMS', 'GE', 'MCD', 'RMD', 'SYK', 'TDG', 'TRV', 'WRB'] },
      { date: `${yearStr}-${monthStr}-15`, signals: ['CBOE', 'SCHW', 'CMS', 'MCD', 'RMD'] },
    ];

    // Filter based on criteria (in real implementation, this would be based on actual analysis)
    return allSignals.filter(signal => {
      // Mock filtering logic: show signals that meet the band/up percentage criteria
      const signalCount = signal.signals.length;
      return signalCount >= Math.max(5, bandPercentage[0]) && signalCount <= (50 - upPercentage[0]);
    });
  };

  const [signals, setSignals] = useState<StockSignal[]>(getFilteredSignals());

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
        setSignals(response.data);
        toast({
          title: "Analysis Complete",
          description: `Found ${response.data.length} qualifying dates in ${month}/${year}`,
        });
      } else {
        toast({
          variant: "destructive",
          title: "Analysis Failed",
          description: response.message || "Failed to run analysis",
        });
      }
    } catch (error) {
      // Update with filtered signals for demo
      const filteredSignals = getFilteredSignals();
      setSignals(filteredSignals);
      toast({
        variant: "destructive",
        title: "Connection Error",
        description: `Using demo data - Found ${filteredSignals.length} qualifying dates in ${month}/${year}`,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Update signals when parameters change
  React.useEffect(() => {
    setSignals(getFilteredSignals());
  }, [month, year, bandPercentage, upPercentage]);

  return (
    <div className="space-y-8">
      {/* Controls Section - Optimized for Desktop */}
      <Card className="bg-gradient-dashboard border-border/50 shadow-card">
        <CardHeader className="pb-8">
          <CardTitle className="flex items-center gap-4 text-3xl font-bold">
            <BarChart3 className="w-10 h-10 text-primary" />
            Stock Screening Dashboard
            <span className="text-primary text-xl font-normal">(Moving Average Strategy)</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-10">
          {/* Desktop-First Controls Layout */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3">
              <Label htmlFor="month" className="text-base font-semibold">Select Month (MM)</Label>
              <Input
                id="month"
                type="number"
                min={1}
                max={12}
                value={month}
                onChange={(e) => setMonth(parseInt(e.target.value))}
                className="bg-input/50 border-border/70 focus:border-primary transition-colors text-lg h-12"
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="year" className="text-base font-semibold">Select Year (YYYY)</Label>
              <Input
                id="year"
                type="number"
                min={2020}
                max={2030}
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                className="bg-input/50 border-border/70 focus:border-primary transition-colors text-lg h-12"
              />
            </div>
            <div className="space-y-3">
              <Label className="text-base font-semibold">Band % (±)</Label>
              <div className="px-4 py-3 bg-input/50 border border-border/70 rounded-md h-12 flex items-center">
                <span className="text-xl font-mono text-primary">{bandPercentage[0]}%</span>
              </div>
            </div>
            <div className="space-y-3">
              <Label className="text-base font-semibold">Up % (+)</Label>
              <div className="px-4 py-3 bg-input/50 border border-border/70 rounded-md h-12 flex items-center">
                <span className="text-xl font-mono text-accent">{upPercentage[0]}%</span>
              </div>
            </div>
          </div>

          {/* Desktop-Optimized Sliders in Two Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Band Percentage Slider */}
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <Label className="text-lg font-semibold text-muted-foreground">Band Percentage Range</Label>
                <span className="text-sm text-muted-foreground bg-muted/30 px-3 py-1 rounded-full">1% - 20%</span>
              </div>
              <div className="px-6">
                <Slider
                  value={bandPercentage}
                  onValueChange={setBandPercentage}
                  max={20}
                  min={1}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground mt-3">
                  <span>1%</span>
                  <span>5%</span>
                  <span>10%</span>
                  <span>15%</span>
                  <span>20%</span>
                </div>
              </div>
            </div>

            {/* Up Percentage Slider */}
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <Label className="text-lg font-semibold text-muted-foreground">Up Percentage Range</Label>
                <span className="text-sm text-muted-foreground bg-muted/30 px-3 py-1 rounded-full">1% - 50%</span>
              </div>
              <div className="px-6">
                <Slider
                  value={upPercentage}
                  onValueChange={setUpPercentage}
                  max={50}
                  min={1}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground mt-3">
                  {[1, 10, 20, 30, 40, 50].map(val => (
                    <span key={val}>{val}%</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Run Analysis Button */}
          <div className="flex justify-center pt-8">
            <Button 
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              variant="default"
              size="lg"
              className="bg-gradient-primary hover:bg-gradient-secondary transition-all duration-300 shadow-glow hover:shadow-lg px-12 py-4 text-lg"
            >
              {isAnalyzing ? (
                <>
                  <Activity className="w-6 h-6 mr-3 animate-spin" />
                  Analyzing {month}/{year}...
                </>
              ) : (
                <>
                  <TrendingUp className="w-6 h-6 mr-3" />
                  Run Analysis for {month}/{year}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Results Section - Desktop Optimized */}
      <Card className="bg-gradient-dashboard border-border/50 shadow-card">
        <CardHeader className="pb-6">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-2xl font-bold">
              <Calendar className="w-8 h-8 text-accent" />
              Monthly Signals for {month}/{year}
            </div>
            <div className="text-lg text-muted-foreground">
              {signals.length} qualifying dates found
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {signals.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-muted-foreground mb-2">No Qualifying Dates</h3>
              <p className="text-muted-foreground">
                No dates in {month}/{year} meet your current entry criteria. Try adjusting the Band % or Up % parameters.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {signals.map((signal, index) => (
                <div 
                  key={signal.date}
                  className="border border-border/50 rounded-lg p-6 hover:border-primary/50 transition-colors bg-card/30 hover:bg-card/50"
                >
                  <div className="flex flex-col xl:flex-row xl:items-center gap-6">
                    <div className="flex-shrink-0">
                      <div className="flex items-center gap-4">
                        <CheckCircle className="w-6 h-6 text-success" />
                        <div>
                          <div className="font-mono text-xl font-bold text-primary">
                            {new Date(signal.date).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric',
                              weekday: 'short'
                            })}
                          </div>
                          <div className="text-sm text-muted-foreground">{signal.date}</div>
                        </div>
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="text-base text-muted-foreground mb-4 flex items-center gap-2">
                        <span className="font-semibold">Entry Signals</span>
                        <span className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-mono">
                          {signal.signals.length} stocks
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
                        {signal.signals.map((stock, stockIndex) => (
                          <span
                            key={stock}
                            className="px-3 py-2 bg-primary/10 text-primary text-sm font-mono rounded-md border border-primary/20 hover:bg-primary/20 transition-colors text-center cursor-pointer"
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
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default StockScreener;