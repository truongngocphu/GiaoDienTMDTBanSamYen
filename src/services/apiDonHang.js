// src/services/apiDonHang.js
import { apiFetchTongQuat } from "./apiTongQuat";
const BASE_URL = "/don-hang";

// 🟢 Tạo đơn hàng (POST)
export const taoDonHang = async (data, token) =>
  await apiFetchTongQuat(BASE_URL, {
    method: "POST",
    body: data,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

// 🟢 Lấy tất cả đơn hàng (admin)
export const getTatCaDonHang = async (token, params = {}) => {
  const query = new URLSearchParams(params).toString();
  return await apiFetchTongQuat(`/don-hang?${query}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });
};

// 🟢 Lấy đơn hàng người dùng hiện tại
export const getDonHangCuaToi = async (token) =>
  await apiFetchTongQuat(`${BASE_URL}/me`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });

// 🟢 Lấy chi tiết đơn hàng theo mã
export const getChiTietDonHang = async (maDonHang, token) =>
  await apiFetchTongQuat(`${BASE_URL}/${maDonHang}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });

// 🟢 Cập nhật trạng thái đơn (admin)
export const capNhatTrangThaiDon = async (maDonHang, data, token) =>
  await apiFetchTongQuat(`${BASE_URL}/${maDonHang}`, {
    method: "PUT",
    body: data,
    headers: { Authorization: `Bearer ${token}` },
  });

// 🟢 Xóa đơn (admin)
export const xoaDonHang = async (maDonHang, token) =>
  await apiFetchTongQuat(`${BASE_URL}/${maDonHang}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });


