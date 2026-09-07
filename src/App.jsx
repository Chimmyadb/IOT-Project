import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

import AdminDashboard from "./pages/admin/AdminDashboard";
import ResidentDashboard from "./pages/resident/ResidentDashboard";

import WaterQuality from "./pages/admin/WaterQuality";
import Alerts from "./pages/admin/Alerts";
import Residents from "./pages/admin/Residents";
import Reports from "./pages/admin/Reports";
import MyWaterSourcesPage from "./pages/resident/MyWaterSourcesPage";
import LiveReadings from "./pages/resident/live-readings";
import WaterHistory from "./pages/resident/history";
import ResidentAlerts from "./pages/resident/resident-alerts";
import Profile from "./pages/resident/profile";
import ProfileSetting from "./pages/admin/ProfileSetting";
import Wells from "./pages/admin/Wells";
function App() {  

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="/" element={<Login />}/>

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/admin"
          element={<AdminDashboard />}
        />

        <Route
          path="/resident"
          element={<ResidentDashboard />}
        />

        <Route
          path="/water-quality"
          element={<WaterQuality />}
        />

        <Route
          path="/alerts"
          element={<Alerts />}
        />

        <Route
          path="/residents"
          element={<Residents />}
        />

        <Route
          path="/reports"
          element={<Reports />}
        />

        <Route
          path="/wells"
          element={<Wells />}
        />

        <Route
          path="/water-sources"
          element={<MyWaterSourcesPage />}
        />

        <Route
          path="/live-readings"
          element={<LiveReadings />}
        />

        <Route
          path="/history"
          element={<WaterHistory />}
        />

        <Route
          path="/resident-alerts"
          element={<ResidentAlerts />}
        />

        <Route
          path="/profile"
          element={<Profile />}
        />

        <Route
          path="/profile-setting"
          element={<ProfileSetting />}
        />

      </Routes>

    </BrowserRouter>

  );

}

export default App;
