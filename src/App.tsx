import { Toaster } from "react-hot-toast";
import "./App.css";
import { AppRouter } from "./routes/AppRouter";
import { AlertPopup } from "./components/ui/shared/AlertPopup";
import { RateLimitPopup } from "./components/ui/shared/RateLimitPopup";

function App() {
  return (
    <>
      <Toaster position="top-center" />
      <AlertPopup />
      <RateLimitPopup />
      <AppRouter />
    </>
  );
}

export default App;
