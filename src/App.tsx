import { Toaster } from "react-hot-toast";
import "./App.css";
import { AppRouter } from "./routes/AppRouter";
import { RateLimitPopup } from "./components/ui/shared/RateLimitPopup";

function App() {
  return (
    <>
      <Toaster position="top-center" />
      <RateLimitPopup />
      <AppRouter />
    </>
  );
}

export default App;
