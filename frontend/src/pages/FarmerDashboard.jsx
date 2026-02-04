import Navbar from "../components/Navbar";
import WeatherCard from "../components/WeatherCard";
import CropAverageCard from "../components/CropAverageCard";
import CropHistoryTable from "../components/CropHistoryTable";
import MarketRatesTable from "../components/MarketRatesTable";
import NewsList from "../components/NewsList";
import "../styles/Dashboard.css";

export default function FarmerDashboard() {
  return (
    <div className="farmer-wrapper">
      <Navbar />

      <div className="farmer-dashboard">
        <div className="container">
          <h2>Farmer Dashboard</h2>
          <p className="subtitle">Live weather, crop prices & agricultural insights</p>

          <div className="dashboard-grid">
          <div className="left">
            <WeatherCard />
            <CropAverageCard />
            <CropHistoryTable />
          </div>

          <div className="right">
            <MarketRatesTable />
            <NewsList />
          </div>
        </div>        </div>      </div>
    </div>
  );
}
