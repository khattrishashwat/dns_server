import "./App.css";
import { Suspense } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "./components/routes/router";
import Loader from "./components/loader/loader";

function App() {
  return (
    <Suspense fallback={<Loader />}>
      <RouterProvider router={router} />
    </Suspense>
  );
}

export default App;