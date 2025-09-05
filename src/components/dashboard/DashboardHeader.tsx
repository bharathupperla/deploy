import React from 'react';
import spectraforceLogo from '@/assets/spectraforce-logo.png';

const DashboardHeader = () => {
  return (
    <header className="w-full border-b border-border/30 bg-card/30 backdrop-blur-sm">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <img 
              src={spectraforceLogo} 
              alt="Spectraforce" 
              className="h-12 w-auto animate-float"
            />
          </div>
          <div className="hidden md:flex items-center space-x-4 text-sm text-muted-foreground">
            <span className="px-3 py-1 bg-success/20 text-success rounded-full border border-success/30">
              Live Data
            </span>
            <span>Connected to Python Backend</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;