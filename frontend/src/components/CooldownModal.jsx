import { useEffect } from "react";
import "./CooldownModal.css"; // We'll create this CSS next

const CooldownModal = ({ isOpen, onFeedback, onDismiss }) => {
  // Prevent scrolling when the modal is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "auto";
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={onDismiss}>
      <div className="modal-content card" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">Task Complete!</h2>
        <p className="modal-text">
          Great work! Now it's time for a well-deserved break to prevent
          burnout. A short rest can boost your focus for the next session.
        </p>

        <div className="feedback-section">
          <p className="feedback-question">Was this reminder helpful?</p>
          <div className="feedback-buttons">
            <button
              className="btn btn--primary"
              onClick={() => onFeedback("helpful")}
            >
              👍 Yes, thanks!
            </button>
            <button
              className="btn btn--cancel"
              onClick={() => onFeedback("unhelpful")}
            >
              👎 Not right now
            </button>
          </div>
        </div>

        <button className="btn btn--secondary dismiss-btn" onClick={onDismiss}>
          Got It
        </button>
      </div>
    </div>
  );
};

export default CooldownModal;
