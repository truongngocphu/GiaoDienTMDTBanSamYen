import { apiFetchTongQuat } from "./apiTongQuat"; 

const BASE_URL = "/hang-thanh-vien"; // Endpoint API

/**
 * ✅ Lấy danh sách Hạng TV (có phân trang, tìm kiếm, sắp xếp)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, search: 'Vàng' }
 */
export async function getAllHangTV(params = {}) {
  // Lọc ra các params rỗng
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== "")
  );
  
  const queryString = new URLSearchParams(cleanParams).toString();
  const endpoint = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;
  return await apiFetchTongQuat(endpoint, { method: "GET" });
}

/**
 * ✅ Lấy chi tiết 1 Hạng TV
 * @param {string} id - ID
 */
export async function getHangTVById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, { method: "GET" });
}

/**
 * ✅ Tạo Hạng TV mới
 * @param {object} data - Dữ liệu (tenHang, moTa, dieuKienTieuThu, uuDaiPhanTram)
 */
export async function createHangTV(data) {
  return await apiFetchTongQuat(BASE_URL, {
    method: "POST",
    body: data,
  });
}

/**
 * ✅ Cập nhật Hạng TV
 * @param {string} id - ID
 * @param {object} data - Dữ liệu cập nhật
 */
export async function updateHangTVById(id, data) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: data,
  });
}

/**
 * ✅ Xóa Hạng TV
 * @param {string} id - ID
 */
export async function deleteHangTVById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}