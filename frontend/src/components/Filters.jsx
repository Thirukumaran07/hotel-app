import { useState } from "react";

const empty = { title: "", minPrice: "", maxPrice: "" };
function Filters({ current, onApply }) {
  const [values, setValues] = useState(current);
  const [error, setError] = useState("");
  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (values.minPrice && values.maxPrice && Number(values.minPrice) > Number(values.maxPrice)) {
      setError("Min price cannot be more than max price");
      return;
    }
    setError("");
    onApply(values);
  };
  const handleClear = () => {
    setValues(empty);
    setError("");
    onApply(empty);
  };
  return (
    <form className="filters" onSubmit={handleSubmit}>
      <label>
        Search by title
        <input name="title" value={values.title} onChange={handleChange} placeholder="Hotel name" />
      </label>
      <label>
        Min price
        <input type="number" min="0" name="minPrice" value={values.minPrice} onChange={handleChange} />
      </label>
      <label>
        Max price
        <input type="number" min="0" name="maxPrice" value={values.maxPrice} onChange={handleChange} />
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit" className="btn">Apply</button>
      <button type="button" className="btn btn-light" onClick={handleClear}>Clear</button>
    </form>
  );
}
export default Filters;
