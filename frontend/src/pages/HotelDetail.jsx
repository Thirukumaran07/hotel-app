import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import HotelImage from "../components/HotelImage";

function getDistance(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}
function HotelDetail() {
  const { id } = useParams();
  const [hotel, setHotel] = useState(null);
  const [error, setError] = useState("");
  const [distance, setDistance] = useState(null);
  useEffect(() => {
    fetch("/api/hotels/" + id)
      .then((res) => {
        if (!res.ok) throw new Error("Hotel not found");
        return res.json();
      })
      .then((data) => setHotel(data))
      .catch((err) => setError(err.message));
  }, [id]);
  useEffect(() => {
    if (!hotel || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const km = getDistance(
          pos.coords.latitude,
          pos.coords.longitude,
          Number(hotel.latitude),
          Number(hotel.longitude)
        );
        setDistance(km.toFixed(1));
      },
      () => console.log("Location permission not given")
    );
  }, [hotel]);
  if (error) return <p className="error">{error}</p>;
  if (!hotel) return <p>Loading...</p>;
  const lat = Number(hotel.latitude);
  const lon = Number(hotel.longitude);
  const mapUrl =
    "https://www.openstreetmap.org/export/embed.html?layer=mapnik" +
    `&bbox=${lon - 0.01},${lat - 0.01},${lon + 0.01},${lat + 0.01}&marker=${lat},${lon}`;
  return (
    <div className="detail">
      <Helmet>
        <title>{`${hotel.title} | HotelFinder`}</title>
        <meta name="description" content={hotel.description.slice(0, 150)} />
        <meta property="og:title" content={hotel.title} />
      </Helmet>
      <Link to="/">← Back to list</Link>
      <h2>{hotel.title}</h2>
      <HotelImage src={hotel.image} alt={hotel.title} className="detail-img" />
      <p className="price">₹{Number(hotel.price)}</p>
      <p>{hotel.description}</p>
      <p>Latitude: {lat}, Longitude: {lon}</p>
      {distance && <p>You are about {distance} km away from this hotel.</p>}
      <iframe title={"Map of " + hotel.title} src={mapUrl} className="map" />
      <p>
        <Link to={"/edit/" + hotel.id} className="btn">Edit</Link>
      </p>
    </div>
  );
}

export default HotelDetail;
