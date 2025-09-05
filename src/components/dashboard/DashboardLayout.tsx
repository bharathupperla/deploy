import React from 'react';
import DashboardHeader from './DashboardHeader';
import spectraforceBg from '@/assets/spectraforce-bg.jpg';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  return (
    <div className="min-h-screen bg-dashboard relative">
      {/* Background Image */}
      <div 
        className="fixed inset-0 bg-cover bg-center bg-no-repeat opacity-30"
        style={{ backgroundImage: `url(${spectraforceBg})` }}
      />
      
      {/* Content */}
      <div className="relative z-10">
        <DashboardHeader />
        <main className="container mx-auto px-6 py-8">
          {children}
        </main>
      </div>
      
      {/* Glow Effects */}
      <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-gradient-glow rounded-full blur-3xl opacity-20 pointer-events-none animate-glow" />
      <div className="fixed bottom-1/4 right-1/4 w-96 h-96 bg-gradient-glow rounded-full blur-3xl opacity-20 pointer-events-none animate-glow" style={{ animationDelay: '1s' }} />
    </div>
  );
};

export default DashboardLayout;