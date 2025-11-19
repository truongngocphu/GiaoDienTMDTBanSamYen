// Đường dẫn: services/apiNguoiDung.js

import { apiFetchTongQuat } from "./apiTongQuat";

/**
 * ✅ Lấy danh sách người dùng (có phân trang, tìm kiếm, lọc)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, search: 'abc', vaiTro: 'user' }
 */
export async function getDanhSachNguoiDung(params = {}) {
  // Chuyển object params thành query string (vd: "?page=1&limit=10")
  const queryString = new URLSearchParams(params).toString();
  const endpoint = queryString ? `/nguoi-dung?${queryString}` : "/nguoi-dung";
  return await apiFetchTongQuat(endpoint, { method: "GET" });
}

/**
 * ✅ Bật/tắt trạng thái tài khoản
 * @param {string} id - ID của người dùng
 */
export async function toggleStatus(id) {
  return await apiFetchTongQuat(`/nguoi-dung/${id}/toggle-status`, {
    method: "PUT",
  });
}

/**
 * ✅ Phân quyền cho người dùng
 * @param {string} id - ID của người dùng
 * @param {string} vaiTro - Vai trò mới ('admin', 'cuahang', 'user')
 */
export async function phanQuyen(id, vaiTro) {
  return await apiFetchTongQuat(`/nguoi-dung/${id}/phan-quyen`, {
    method: "PUT",
    body: { vaiTro },
  });
}

/**
 * ✅ Đăng xuất người dùng (ép)
 * @param {string} id - ID của người dùng
 */
export async function logoutNguoiDung(id) {
  return await apiFetchTongQuat(`/nguoi-dung/${id}/logout`, {
    method: "POST",
  });
}

/**
 * ✅ Xóa người dùng
 * @param {string} id - ID của người dùng
 */
export async function xoaNguoiDung(id) {
  return await apiFetchTongQuat(`/nguoi-dung/${id}`, {
    method: "DELETE",
  });
}

// --- Các hàm khác bạn đã định nghĩa (để dùng sau) ---

/**
 * ✅ Lấy chi tiết người dùng theo ID
 * @param {string} id - ID của người dùng
 */
export async function getNguoiDungById(id) {
  return await apiFetchTongQuat(`/nguoi-dung/${id}`, { method: "GET" });
}

export async function updatePermissions(id, permissions) {
  return await apiFetchTongQuat(`/nguoi-dung/${id}/permissions`, {
    method: "PUT",
    body: { permissions },
  });
}
