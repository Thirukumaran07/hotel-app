import { Link } from "react-router-dom";
import HotelImage from "./HotelImage";

function HotelCard({ hotel, onDelete }) {
  const shortText =
    hotel.description.length > 90
      ? hotel.description.slice(0, 90) + "..."
      : hotel.description;
  return (
    <div className="card">
      <Link to={"/hotel/" + hotel.id} className="card-link">
        <HotelImage src={hotel.image} alt={hotel.title} className="card-img" />
        <div className="card-body">
          <h3>{hotel.title}</h3>
          <p>{shortText}</p>
        </div>
      </Link>
      <div className="card-side">
        <p className="price">₹{Number(hotel.price)}</p>
        <Link to={"/edit/" + hotel.id} className="btn">Edit</Link>
        <button className="btn btn-red" onClick={() => onDelete(hotel)}>Delete</button>
      </div>
    </div>
  );
}
export default HotelCard;
