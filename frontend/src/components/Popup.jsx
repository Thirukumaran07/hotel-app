function Popup({ message, onClose }) {
  return (
    <div className="overlay">
      <div className="popup" role="alertdialog">
        <p>{message}</p>
        <button className="btn" onClick={onClose} autoFocus>OK</button>
      </div>
    </div>
  );
}

export default Popup;
