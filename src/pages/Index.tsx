import DashboardLayout from '@/components/dashboard/DashboardLayout';
import StockScreener from '@/components/dashboard/StockScreener';

const Index = () => {
  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <StockScreener />
      </div>
    </DashboardLayout>
  );
};

export default Index;
