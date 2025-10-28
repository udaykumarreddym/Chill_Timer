import { useState, useEffect, useRef } from "react";
import "./CustomTimePicker.css";

// Helper functions remain the same
const generateNumbers = (max, padStart) => {
  return Array.from({ length: max }, (_, i) =>
    String(i + 1).padStart(padStart, "0")
  );
};
const generateMinutes = () => {
  return Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
};

const CustomTimePicker = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const pickerRef = useRef(null);

  // --- CURRENT TIME CONSTANTS ---
  const now = new Date();
  const currentHour24 = now.getHours();
  const currentHour12 = currentHour24 % 12 || 12;
  const currentMinute = now.getMinutes();
  const currentMeridiem = currentHour24 >= 12 ? "PM" : "AM";

  // Component state for selected time
  const hour = value?.hour || "--";
  const minute = value?.minute || "--";
  const meridiem = value?.meridiem || "--";

  const hours = generateNumbers(12, 2);
  const minutes = generateMinutes();
  const meridiems = ["AM", "PM"];

  // --- NEW: LOGIC TO SET A VALID DEFAULT ON OPEN ---
  useEffect(() => {
    // This effect runs only when the picker is opened
    if (isOpen && !value) {
      // If no time is set, create a default future time
      // Default to 5 minutes from now, rounded up to the nearest 5-minute interval
      const defaultTime = new Date(now.getTime() + 5 * 60000); // Add 5 minutes

      let defaultMinute = Math.ceil(defaultTime.getMinutes() / 5) * 5;
      let defaultHour24 = defaultTime.getHours();

      // Handle minute overflow (e.g., 10:58 becomes 11:00)
      if (defaultMinute >= 60) {
        defaultMinute = 0;
        defaultHour24 += 1;
        if (defaultHour24 >= 24) {
          defaultHour24 = 0; // Handle midnight rollover
        }
      }

      const newMeridiem = defaultHour24 >= 12 ? "PM" : "AM";
      const newHour12 = defaultHour24 % 12 || 12;

      // Call onChange to set this new valid default in the parent state
      onChange({
        hour: String(newHour12).padStart(2, "0"),
        minute: String(defaultMinute).padStart(2, "0"),
        meridiem: newMeridiem,
      });
    }
  }, [isOpen, value, onChange]); // Dependencies ensure this runs correctly
  // --- END NEW LOGIC ---

  // Click outside handler (remains the same)
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (type, selectedValue) => {
    onChange({
      hour: type === "hour" ? selectedValue : value.hour,
      minute: type === "minute" ? selectedValue : value.minute,
      meridiem: type === "meridiem" ? selectedValue : value.meridiem,
    });
  };

  // --- CORRECTED DISABLING LOGIC ---
  const isMeridiemDisabled = (checkMeridiem) => {
    return currentMeridiem === "PM" && checkMeridiem === "AM";
  };

  const isHourDisabled = (checkHourStr) => {
    const checkHour = parseInt(checkHourStr, 10);
    if (!meridiem || meridiem === "--") return true; // Should not happen with new default logic
    if (meridiem !== currentMeridiem) return isMeridiemDisabled(meridiem); // If meridiem is PM and current is AM, it's fine.
    return checkHour < currentHour12;
  };

  const isMinuteDisabled = (checkMinuteStr) => {
    const checkMinute = parseInt(checkMinuteStr, 10);
    if (!hour || hour === "--" || !meridiem || meridiem === "--") return true;
    const isCurrentHourSelected = parseInt(hour, 10) === currentHour12;
    const isCurrentMeridiemSelected = meridiem === currentMeridiem;
    if (isCurrentHourSelected && isCurrentMeridiemSelected) {
      return checkMinute <= currentMinute; // Use <= to disable the current minute too
    }
    return false;
  };

  return (
    <div className="custom-time-picker" ref={pickerRef}>
      <div className="time-display" onClick={() => setIsOpen(!isOpen)}>
        <span>{hour}</span>:<span>{minute}</span>
        <span className="meridiem">{meridiem}</span>
      </div>

      {isOpen && (
        <div className="time-popover">
          <div className="time-column">
            {hours.map((h) => {
              const isDisabled = isHourDisabled(h);
              return (
                <div
                  key={`hour-${h}`}
                  className={`time-option ${h === hour ? "selected" : ""} ${
                    isDisabled ? "disabled" : ""
                  }`}
                  onClick={() => !isDisabled && handleSelect("hour", h)}
                >
                  {h}
                </div>
              );
            })}
          </div>
          <div className="time-column">
            {minutes.map((m) => {
              const isDisabled = isMinuteDisabled(m);
              return (
                <div
                  key={`minute-${m}`}
                  className={`time-option ${m === minute ? "selected" : ""} ${
                    isDisabled ? "disabled" : ""
                  }`}
                  onClick={() => !isDisabled && handleSelect("minute", m)}
                >
                  {m}
                </div>
              );
            })}
          </div>
          <div className="time-column">
            {meridiems.map((m) => {
              const isDisabled = isMeridiemDisabled(m);
              return (
                <div
                  key={`meridiem-${m}`}
                  className={`time-option ${m === meridiem ? "selected" : ""} ${
                    isDisabled ? "disabled" : ""
                  }`}
                  onClick={() => !isDisabled && handleSelect("meridiem", m)}
                >
                  {m}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomTimePicker;
