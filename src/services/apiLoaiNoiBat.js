import { apiFetchTongQuat } from "./apiTongQuat"; 

const BASE_URL = "/loai-noi-bat"; // Endpoint API (theo file routes/index.js)

/**
 * ✅ Lấy danh sách Loại Nổi Bật (có phân trang, tìm kiếm, sắp xếp)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, search: 'abc' }
 */
export async function getAllLoaiNoiBat(params = {}) {
  // Lọc ra các params rỗng
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== "")
  );
  
  const queryString = new URLSearchParams(cleanParams).toString();
  const endpoint = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;
  return await apiFetchTongQuat(endpoint, { method: "GET" });
}

/**
 * ✅ Lấy chi tiết 1 Loại Nổi Bật
 * @param {string} id - ID
 */
export async function getLoaiNoiBatById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, { method: "GET" });
}

/**
 * ✅ Tạo Loại Nổi Bật mới
 * @param {object} data - Dữ liệu (name, mota, image)
 */
export async function createLoaiNoiBat(data) {
  return await apiFetchTongQuat(BASE_URL, {
    method: "POST",
    body: data,
  });
}

/**
 * ✅ Cập nhật Loại Nổi Bật
 * @param {string} id - ID
 * @param {object} data - Dữ liệu cập nhật
 */
export async function updateLoaiNoiBatById(id, data) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: data,
  });
}

/**
 * ✅ Xóa Loại Nổi Bật
 * @param {string} id - ID
 */
export async function deleteLoaiNoiBatById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}