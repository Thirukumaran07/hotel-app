// dummy hotels don't have images, so show a placeholder for them
function HotelImage({ src, alt, className }) {
  return <img src={src || "/no-image.svg"} alt={alt} className={className} />;
}

export default HotelImage;
