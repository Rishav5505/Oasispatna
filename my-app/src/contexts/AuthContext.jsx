import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import config from '../config';

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return undefined;
    let retry;
    const loadUser = () => {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Fetch user info
      axios.get(`${config.API_URL}/auth/me`)
        .then(res => {
          // Ensure we safeguard strictly against missing id by mapping _id
          const userData = { ...res.data, id: res.data._id };
          setUser(userData);
          setMustChangePassword(res.data.mustChangePassword || false);
          setLoading(false);
        })
        .catch(err => {
          console.error('Error fetching user:', err);
          // Server waking up or no internet: keep the login and try again
          if (![401, 403, 404].includes(err.response?.status)) {
            retry = setTimeout(loadUser, 4000);
            return;
          }
          localStorage.removeItem('token');
          delete axios.defaults.headers.common['Authorization'];
          setToken(null);
          setLoading(false);
        });
    };
    loadUser();
    return () => clearTimeout(retry);
  }, []);

  const login = async (email, password, selectedRole) => {
    const res = await axios.post(`${config.API_URL}/auth/login`, { email, password });
    const { token: receivedToken, role, id, mustChangePassword: mcp } = res.data;

    // Validate that the user's role matches the selected portal role
    if (selectedRole && role !== selectedRole) {
      throw { response: { data: { message: `This account is a ${role} account. Please use the correct portal.` } } };
    }

    setToken(receivedToken);
    localStorage.setItem('token', receivedToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${receivedToken}`;

    // Construct user object carefully to match what /me returns
    const userData = { ...res.data, id: id, _id: id };
    setUser(userData);
    setMustChangePassword(mcp || false);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setMustChangePassword(false);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  const updateUser = (data) => {
    setUser(prev => ({ ...prev, ...data }));
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser, mustChangePassword, setMustChangePassword, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
