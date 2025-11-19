import { apiFetchTongQuat } from "./apiTongQuat"; 

const BASE_URL = "/the-loai-bai-viet"; // Endpoint API (theo file routes/index.js)

/**
 * ✅ Lấy danh sách Loại Bài Viết (có phân trang, tìm kiếm, lọc)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, search: 'tin tức' }
 */
export async function getAllTheLoaiBaiViet(params = {}) {
  // Lọc ra các params rỗng
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== "")
  );
  
  const queryString = new URLSearchParams(cleanParams).toString();
  const endpoint = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;
  return await apiFetchTongQuat(endpoint, { method: "GET" });
}

/**
 * ✅ Lấy chi tiết 1 Loại Bài Viết
 * @param {string} id - ID
 */
export async function getTheLoaiBaiVietById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, { method: "GET" });
}

/**
 * ✅ Tạo Loại Bài Viết mới
 * @param {object} data - Dữ liệu (ten, Image)
 */
export async function createTheLoaiBaiViet(data) {
  return await apiFetchTongQuat(BASE_URL, {
    method: "POST",
    body: data,
  });
}

/**
 * ✅ Cập nhật Loại Bài Viết
 * @param {string} id - ID
 * @param {object} data - Dữ liệu cập nhật
 */
export async function updateTheLoaiBaiVietById(id, data) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: data,
  });
}

/**
 * ✅ Xóa Loại Bài Viết
 * @param {string} id - ID
 */
export async function deleteTheLoaiBaiVietById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}