import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import About from "./pages/About";
import Quran from "./pages/Quran";
import Juz from "./pages/Juz";
import Rules from "./pages/Rules";

function App() {
    return (
        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/about"
                    element={<About />}
                />

                <Route
                    path="/quran"
                    element={<Quran />}
                />

                <Route
                    path="/juz/:juzNumber"
                    element={<Juz />}
                />

                <Route
                    path="/rules"
                    element={<Rules />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;