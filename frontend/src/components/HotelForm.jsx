import { useState, useEffect } from "react";

function HotelForm({ hotel, onSubmit, saving }) {
  const [form, setForm] = useState({
    title: hotel?.title || "",
    description: hotel?.description || "",
    latitude: hotel?.latitude || "",
    longitude: hotel?.longitude || "",
    price: hotel?.price || "",
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(hotel?.image || "");
  const [errors, setErrors] = useState({});
  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrors({ ...errors, image: "Only jpg, png and webp images are allowed" });
      e.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors({ ...errors, image: "Image should be less than 2 MB" });
      e.target.value = "";
      return;
    }
    setErrors({ ...errors, image: "" });
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };
  const validate = () => {
    const err = {};
    const { title, description, latitude, longitude, price } = form;
    if (!title.trim()) err.title = "Title is required";
    if (!description.trim()) err.description = "Description is required";
    if (latitude === "" || latitude < -90 || latitude > 90)
      err.latitude = "Enter a latitude between -90 and 90";
    if (longitude === "" || longitude < -180 || longitude > 180)
      err.longitude = "Enter a longitude between -180 and 180";
    if (price === "" || price <= 0 || price > 1000000)
      err.price = "Enter a price between 1 and 1000000";
    if (!hotel && !image) err.image = "Image is required";
    setErrors(err);
    return Object.keys(err).length === 0;
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const data = new FormData();
    Object.keys(form).forEach((key) => data.append(key, form[key]));
    if (image) data.append("image", image);
    onSubmit(data);
  };
  return (
    <form className="hotel-form" onSubmit={handleSubmit} noValidate>
      <label>
        Image
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImage} />
      </label>
      {errors.image && <p className="error">{errors.image}</p>}
      {preview && <img src={preview} alt="Selected hotel preview" className="preview" />}
      <label>
        Title
        <input name="title" maxLength="100" value={form.title} onChange={handleChange} />
      </label>
      {errors.title && <p className="error">{errors.title}</p>}
      <label>
        Description
        <textarea name="description" rows="4" value={form.description} onChange={handleChange} />
      </label>
      {errors.description && <p className="error">{errors.description}</p>}
      <label>
        Latitude
        <input type="number" step="any" name="latitude" value={form.latitude} onChange={handleChange} />
      </label>
      {errors.latitude && <p className="error">{errors.latitude}</p>}
      <label>
        Longitude
        <input type="number" step="any" name="longitude" value={form.longitude} onChange={handleChange} />
      </label>
      {errors.longitude && <p className="error">{errors.longitude}</p>}
      <label>
        Price (₹)
        <input type="number" step="any" name="price" value={form.price} onChange={handleChange} />
      </label>
      {errors.price && <p className="error">{errors.price}</p>}
      <button type="submit" className="btn" disabled={saving}>
        {saving ? "Saving..." : hotel ? "Update Hotel" : "Add Hotel"}
      </button>
    </form>
  );
}

export default HotelForm;
