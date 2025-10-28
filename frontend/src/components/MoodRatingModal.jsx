import { useState } from "react";
import "./Modals.css"; // Ensure this is imported

const MoodRatingModal = ({ session, onClose, onSubmit }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const handleSubmit = () => {
    if (rating > 0) {
      onSubmit(session.id, rating);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="card modal-content">
        <h3>How do you feel after "{session.task_name}"?</h3>
        <div className="star-rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              className={
                star <= (hoverRating || rating) ? "star-filled" : "star-empty"
              }
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
            >
              &#9733;
            </span>
          ))}
        </div>
        <div className="modal-buttons">
          <button onClick={onClose} className="btn btn--cancel">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="btn btn--primary"
            disabled={!rating}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default MoodRatingModal;
