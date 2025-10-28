import { useNavigate } from "react-router-dom";
import LogForm from "./LogForm";

const LogPage = () => {
  const navigate = useNavigate();

  // When the form is on its own page, "Cancel" should go back to the home page.
  const handleCancel = () => {
    navigate("/");
  };

  return (
    // This section provides the centered layout and gradient background.
    <section className="app-section">
      <LogForm onCancel={handleCancel} />
    </section>
  );
};

export default LogPage;
