import { useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import {ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from "../constants"

function Form({ route, method }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const name = method === "login" ? "Login" : "Register"; 
    const handleSubmit = async (e) => {
        setLoading(true);
        e.preventDefault();
        try {
            const response = await api.post(route, { username, password });
            if (method === "login") {
                localStorage.setItem(ACCESS_TOKEN_KEY, response.data.access);
                localStorage.setItem(REFRESH_TOKEN_KEY, response.data.refresh);
                navigate("/");
            }   else {
                    navigate("/login");
                }
        }
        catch (error) {
            alert("An error occurred");

        }
        finally {
            setLoading(false);
        }
    }
      
    return <form onSubmit={handleSubmit}
        className="form-container">
            <h1>{name}</h1>
            <input
                className="form-input" 
                type="text" 
                placeholder="Username" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} required />
            <input
                className="form-input" 
                type="password" 
                placeholder="Password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} required />
            <button 
                className="form-button"
                type="submit" 
                disabled={loading}>{name}
                </button>
        
        </form>
      
}

export default Form;
