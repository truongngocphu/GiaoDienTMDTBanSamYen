import React, { createContext, useContext, useEffect, useState } from "react";
import { getUserProfile, loginUser, logoutUser } from "../services/apiAuth";
import { message } from "antd";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ Khi login thành công
  const handleLogin = async (values) => {
    const res = await loginUser(values);
    setToken(res.token);
    setUser(res.user);
    sessionStorage.setItem("token", res.token); // lưu tạm (tự mất khi tắt tab)
    return res;
  };

  // ✅ Bắn sự kiện khi user & token vừa thay đổi
  useEffect(() => {
    if (user && token) {
      window.dispatchEvent(new Event("user_logged_in"));
      window.dispatchEvent(new Event("cart_updated"));
    }
  }, [user, token]);

  // ✅ Kiểm tra token khi reload
  useEffect(() => {
    const tokenInSession = sessionStorage.getItem("token");
    if (!tokenInSession) {
      setLoading(false);
      return;
    }

    const checkUser = async () => {
      try {
        const res = await getUserProfile(tokenInSession);
        setUser(res);
        setToken(tokenInSession);
      } catch (err) {
        console.warn("⛔ Token không hợp lệ hoặc bị xoá:", err.message);
        handleLogout();
      } finally {
        setLoading(false);
      }
    };

    checkUser();
  }, []);

  // ✅ Logout thủ công hoặc khi token invalid
  const handleLogout = async () => {
    try {
      if (token) await logoutUser(token);
    } catch (err) {
      console.warn("⚠️ Lỗi logout:", err.message);
    } finally {
      setUser(null);
      setToken(null);
      sessionStorage.removeItem("token");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isLoggedIn: !!user && !!token,
        handleLogin,
        handleLogout,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
