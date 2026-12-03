import { Routes, Route, Link } from "react-router-dom";
import HotelList from "./pages/HotelList";
import HotelDetail from "./pages/HotelDetail";
import AddEditHotel from "./pages/AddEditHotel";

function App() {
  return (
    <div>
      <header className="navbar">
        <Link to="/" className="logo">HotelFinder</Link>
        <Link to="/add" className="btn btn-light">+ Add Hotel</Link>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<HotelList />} />
          <Route path="/add" element={<AddEditHotel />} />
          <Route path="/edit/:id" element={<AddEditHotel />} />
          <Route path="/hotel/:id" element={<HotelDetail />} />
          <Route path="*" element={<p>Page not found</p>} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
