
import { useState } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import "./App.css";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("studentToken")
  );

  const [showRegister, setShowRegister] = useState(false);

  const handleLogin = (newToken) => {
    localStorage.setItem("studentToken", newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("studentToken");
    setToken(null);
    setShowRegister(false);
  };

  if (token) {
    return <Dashboard onLogout={handleLogout} />;
  }

  if (showRegister) {
    return (
      <Register
        onBackToLogin={() => setShowRegister(false)}
      />
    );
  }

  return (
    <Login
      onLogin={handleLogin}
      onRegisterClick={() => setShowRegister(true)}
    />
  );
}

export default App;
