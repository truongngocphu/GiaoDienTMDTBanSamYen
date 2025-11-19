import { apiFetchTongQuat } from "./apiTongQuat"; 

const BASE_URL = "/thuong-hieu"; // Endpoint API

/**
 * ✅ Lấy danh sách Thương Hiệu (có phân trang, tìm kiếm, lọc)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, search: 'KGC' }
 */
export async function getAllThuongHieu(params = {}) {
  // Lọc ra các params rỗng
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== "")
  );
  
  const queryString = new URLSearchParams(cleanParams).toString();
  const endpoint = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;
  return await apiFetchTongQuat(endpoint, { method: "GET" });
}

/**
 * ✅ Lấy chi tiết 1 Thương Hiệu
 * @param {string} id - ID
 */
export async function getThuongHieuById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, { method: "GET" });
}

/**
 * ✅ Tạo Thương Hiệu mới
 * @param {object} data - Dữ liệu (name, mota, image)
 */
export async function createThuongHieu(data) {
  return await apiFetchTongQuat(BASE_URL, {
    method: "POST",
    body: data,
  });
}

/**
 * ✅ Cập nhật Thương Hiệu
 * @param {string} id - ID
 * @param {object} data - Dữ liệu cập nhật
 */
export async function updateThuongHieuById(id, data) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: data,
  });
}

/**
 * ✅ Xóa Thương Hiệu
 * @param {string} id - ID
 */
export async function deleteThuongHieuById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}