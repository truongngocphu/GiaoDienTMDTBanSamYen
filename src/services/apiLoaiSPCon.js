import { apiFetchTongQuat } from "./apiTongQuat"; 

const BASE_URL = "/loai-san-pham-con"; // Endpoint API

/**
 * ✅ Lấy danh sách (có phân trang, tìm kiếm, lọc)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, search: 'abc' }
 */
export async function getAllLoaiSPCon(params = {}) {
  // Lọc ra các params rỗng
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== "")
  );
  
  const queryString = new URLSearchParams(cleanParams).toString();
  const endpoint = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;
  return await apiFetchTongQuat(endpoint, { method: "GET" });
}

/**
 * ✅ Lấy chi tiết 1 Loại SP Con
 * @param {string} id - ID
 */
export async function getLoaiSPConById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, { method: "GET" });
}

/**
 * ✅ Tạo Loại SP Con mới
 * @param {object} data - Dữ liệu (name, mota, image)
 */
export async function createLoaiSPCon(data) {
  return await apiFetchTongQuat(BASE_URL, {
    method: "POST",
    body: data,
  });
}

/**
 * ✅ Cập nhật Loại SP Con
 * @param {string} id - ID
 * @param {object} data - Dữ liệu cập nhật
 */
export async function updateLoaiSPConById(id, data) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: data,
  });
}

/**
 * ✅ Xóa Loại SP Con
 * @param {string} id - ID
 */
export async function deleteLoaiSPConById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}