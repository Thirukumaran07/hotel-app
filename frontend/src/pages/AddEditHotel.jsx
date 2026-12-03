import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import HotelForm from "../components/HotelForm";

function AddEditHotel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    setHotel(null);
    setError("");
    if (!id) return;
    fetch("/api/hotels/" + id)
      .then((res) => {
        if (!res.ok) throw new Error("Hotel not found");
        return res.json();
      })
      .then((data) => setHotel(data))
      .catch((err) => setError(err.message));
  }, [id]);
  const handleSubmit = async (formData) => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(id ? "/api/hotels/" + id : "/api/hotels", {
        method: id ? "PUT" : "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      navigate("/");
    } catch (err) {
      setError(err.message || "Something went wrong");
      setSaving(false);
    }
  };
  const heading = id ? "Edit Hotel" : "Add Hotel";
  const ready = !id || (hotel && String(hotel.id) === id);
  return (
    <div className="form-page">
      <Helmet>
        <title>{`${heading} | HotelFinder`}</title>
        <meta name="description" content={`${heading} details like photo, price and location.`} />
      </Helmet>
      <h2>{heading}</h2>
      {error && <p className="error">{error}</p>}
      {ready ? (
        <HotelForm key={id || "new"} hotel={hotel} onSubmit={handleSubmit} saving={saving} />
      ) : (
        !error && <p>Loading...</p>
      )}
    </div>
  );
}

export default AddEditHotel;
