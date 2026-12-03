import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Helmet } from "react-helmet-async";
import { fetchHotels, deleteHotel, setFilters, setPage, LIMIT } from "../redux/hotelSlice";
import HotelCard from "../components/HotelCard";
import Filters from "../components/Filters";
import Pagination from "../components/Pagination";
import Popup from "../components/Popup";

function HotelList() {
  const dispatch = useDispatch();
  const { list, total, page, filters, loading, error } = useSelector((state) => state.hotels);
  const [message, setMessage] = useState("");
  useEffect(() => {
    dispatch(fetchHotels());
  }, [dispatch, page, filters]);
  const handleDelete = async (hotel) => {
    if (!window.confirm("Delete " + hotel.title + "?")) return;
    const result = await dispatch(deleteHotel(hotel.id));
    if (deleteHotel.fulfilled.match(result)) {
      setMessage("Hotel deleted successfully");
      if (list.length === 1 && page > 1) {
        dispatch(setPage(page - 1));
      } else {
        dispatch(fetchHotels());
      }
    } else {
      setMessage("Could not delete the hotel");
    }
  };
  return (
    <>
      <Helmet>
        <title>{`Hotels - Page ${page} | HotelFinder`}</title>
        <meta name="description" content={`Browse ${total} hotels. Search by name and filter by price.`} />
      </Helmet>
      <div className="list-layout">
        <aside>
          <Filters current={filters} onApply={(values) => dispatch(setFilters(values))} />
        </aside>
        <section>
          <h2>{total} hotels found</h2>
          {loading && <p>Loading...</p>}
          {error && <p className="error">{error}</p>}
          {!loading && !error && list.length === 0 && <p>No hotels found.</p>}
          {list.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} onDelete={handleDelete} />
          ))}
          <Pagination
            page={page}
            totalPages={Math.ceil(total / LIMIT)}
            onChange={(p) => dispatch(setPage(p))}
          />
        </section>
      </div>
      {message && <Popup message={message} onClose={() => setMessage("")} />}
    </>
  );
}
export default HotelList;
