import { BrowserRouter, Route, Routes } from "react-router";
import Layout from "./components/Layout";
import Whiteboard from "./pages/Whiteboard";
import Register from "./pages/Register";
import Login from "./pages/Login";
import "../src/App.css";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route>
          <Route element={<Layout />}>
            {/* routes that need Layout, like Home, Whiteboard, etc */}
            <Route path="/whiteboard/:whiteboardId" element={<Whiteboard />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
