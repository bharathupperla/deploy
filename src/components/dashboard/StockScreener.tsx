import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Calendar,
  TrendingUp,
  Activity,
  BarChart3,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import stockApiService from "@/services/stockApi";

const StockScreener = () => {
  // ✅ month & year now allow null for clearing/typing
  const [month, setMonth] = useState<number | null>(1);
  const [year, setYear] = useState<number | null>(2025);
  const [bandPercentage, setBandPercentage] = useState<number[]>([5]);
  const [upPercentage, setUpPercentage] = useState<number[]>([10]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [monthlyTickers, setMonthlyTickers] = useState<
    { ticker: string; count: number }[]
  >([]);

  const handleRunAnalysis = async () => {
    const finalMonth = month ?? 1;
    const finalYear = year ?? 2025;

    // ✅ Validate input before running
    if (finalYear < 1900 || finalYear > 2100 || isNaN(finalYear)) {
      setError("Please enter a valid 4-digit year.");
      toast({
        variant: "destructive",
        title: "Invalid Year",
        description: "Year must be a 4-digit number between 1900 and 2100.",
      });
      return;
    }
    if (finalMonth < 1 || finalMonth > 12 || isNaN(finalMonth)) {
      setError("Please enter a valid month (1-12).");
      toast({
        variant: "destructive",
        title: "Invalid Month",
        description: "Month must be between 1 and 12.",
      });
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    try {
      const response: any = await stockApiService.runAnalysis({
        month: finalMonth,
        year: finalYear,
        bandPercentage: bandPercentage[0],
        upPercentage: upPercentage[0],
      });

      const monthlyData = response.summary || [];

      setMonthlyTickers(
        monthlyData.sort((a: any, b: any) => b.count - a.count)
      );

      toast({
        title: "Analysis Complete",
        description: `Found ${monthlyData.length} unique tickers for ${finalMonth}/${finalYear}`,
      });
    } catch (err: any) {
      setMonthlyTickers([]);
      setError("Could not connect to backend. Make sure it's running.");
      toast({
        variant: "destructive",
        title: "Connection Error",
        description: "Could not connect to backend server",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Controls Section */}
      <Card className="bg-gradient-dashboard border-border/50 shadow-card">
        <CardHeader className="pb-8">
          <CardTitle className="flex items-center gap-4 text-3xl font-bold">
            <BarChart3 className="w-10 h-10 text-primary" />
            Stock Screening Dashboard
            <span className="text-primary text-xl font-normal">
              (Moving Average Strategy)
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-10">
          {/* Input Controls */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Month Input */}
            <div className="space-y-3">
              <Label htmlFor="month" className="text-base font-semibold">
                Select Month (MM)
              </Label>
              <Input
                id="month"
                type="number"
                min={1}
                max={12}
                value={month ?? ""} // ✅ allow empty display
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "") {
                    setMonth(null);
                  } else {
                    const n = parseInt(val, 10);
                    if (!Number.isNaN(n)) {
                      setMonth(Math.min(Math.max(n, 1), 12));
                    }
                  }
                }}
                onBlur={() => {
                  if (month === null) setMonth(1); // default to 1 on blur
                }}
                className="bg-input/50 border-border/70 focus:border-primary transition-colors text-lg h-12"
              />
            </div>

            {/* Year Input */}
            <div className="space-y-3">
              <Label htmlFor="year" className="text-base font-semibold">
                Select Year (YYYY)
              </Label>
              <Input
                id="year"
                type="number"
                min={2020}
                max={2030}
                value={year ?? ""}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "") {
                    setYear(null); // allow clearing
                  } else {
                    const n = parseInt(val, 10);
                    if (!Number.isNaN(n)) {
                      setYear(n); // don't clamp yet — just store what user typed
                    }
                  }
                }}
                onBlur={() => {
                  if (year === null) {
                    setYear(2025); // default on blur
                  } else if (year < 2020) {
                    setYear(2020);
                  } else if (year > 2030) {
                    setYear(2030);
                  }
                }}
                className="bg-input/50 border-border/70 focus:border-primary transition-colors text-lg h-12"
              />
            </div>

            {/* Band % */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Band % (±)</Label>
              <div className="px-4 py-3 bg-input/50 border border-border/70 rounded-md h-12 flex items-center">
                <span className="text-xl font-mono text-primary">
                  {bandPercentage[0]}%
                </span>
              </div>
            </div>

            {/* Up % */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Up % (+)</Label>
              <div className="px-4 py-3 bg-input/50 border border-border/70 rounded-md h-12 flex items-center">
                <span className="text-xl font-mono text-accent">
                  {upPercentage[0]}%
                </span>
              </div>
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <Label className="text-lg font-semibold text-muted-foreground">
                  Band Percentage Range
                </Label>
                <span className="text-sm text-muted-foreground bg-muted/30 px-3 py-1 rounded-full">
                  1% - 20%
                </span>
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
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <Label className="text-lg font-semibold text-muted-foreground">
                  Up Percentage Range
                </Label>
                <span className="text-sm text-muted-foreground bg-muted/30 px-3 py-1 rounded-full">
                  1% - 50%
                </span>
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
              </div>
            </div>
          </div>

          {/* Run Analysis Button */}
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
                  Analyzing {month ?? 1}/{year ?? 2025}...
                </>
              ) : (
                <>
                  <TrendingUp className="w-6 h-6 mr-3" />
                  Run Analysis for {month ?? 1}/{year ?? 2025}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Section */}
      <Card className="bg-gradient-dashboard border-border/50 shadow-card">
        <CardHeader className="pb-6">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-2xl font-bold">
              <Calendar className="w-8 h-8 text-accent" />
              Monthly Signals for {month ?? 1}/{year ?? 2025}
            </div>
            <div className="text-lg text-muted-foreground">
              {monthlyTickers.length} unique tickers found
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isAnalyzing ? (
            <div className="text-center py-12">
              <Activity className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
              <p className="text-lg text-muted-foreground">
                Running analysis... please wait.
              </p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-destructive mb-2">
                Error
              </h3>
              <p className="text-muted-foreground">{error}</p>
            </div>
          ) : monthlyTickers.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-muted-foreground mb-2">
                No Qualifying Tickers
              </h3>
              <p className="text-muted-foreground">
                No tickers meet your current entry criteria. Try adjusting the
                Band % or Up % parameters.
              </p>
            </div>
          ) : (
            <div className="border border-border/50 rounded-lg p-8 bg-card/30">
              <div className="flex items-center gap-4 mb-8">
                <CheckCircle className="w-8 h-8 text-success" />
                <div>
                  <div className="text-2xl font-bold text-primary">
                    Monthly Ticker Summary
                  </div>
                  <div className="text-base text-muted-foreground">
                    All qualifying tickers with occurrence frequency
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {monthlyTickers.map(({ ticker, count }) => (
                  <div
                    key={ticker}
                    className="relative group bg-primary/10 hover:bg-primary/20 border border-primary/20 hover:border-primary/40 rounded-lg p-4 transition-all duration-200 cursor-pointer"
                  >
                    <div className="text-center">
                      <div className="text-lg font-mono font-bold text-primary mb-2">
                        {ticker}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {count} occurrence{count > 1 ? "s" : ""}
                      </div>
                    </div>
                    <div className="absolute top-2 right-2">
                      <span className="bg-accent/20 text-accent text-xs font-bold px-2 py-1 rounded-full">
                        {count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default StockScreener;
