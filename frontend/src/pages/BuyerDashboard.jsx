import Navbar from "../components/Navbar";
import WeatherCard from "../components/WeatherCard";
import MarketRatesTable from "../components/MarketRatesTable";
import NewsList from "../components/NewsList";
import AddMarketRateCard from "../components/AddMarketRateCard";

export default function BuyerDashboard() {
  return (
    <div className="farmer-wrapper">
      <Navbar />

      <div className="farmer-dashboard">
        <div className="container">
          <h2>Buyer Dashboard</h2>
          <p className="subtitle">Add market rates, track prices & stay updated</p>

          <div className="dashboard-grid">
          <div className="left">
            <AddMarketRateCard />
            <WeatherCard />
          </div>

          <div className="right">
            <MarketRatesTable />
            <NewsList />
          </div>
        </div>        </div>      </div>
    </div>
  );
}
