import { apiFetchTongQuat } from "./apiTongQuat"; // <-- Đảm bảo đường dẫn này đúng

const BASE_URL = "/favicon"; // Endpoint API (theo file routes/index.js)

/**
 * ✅ Lấy danh sách Favicon (có phân trang, tìm kiếm, lọc)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, search: 'abc', hienThi: true }
 */
export async function getAllFavicons(params = {}) {
  // Lọc ra các params rỗng (vd: hienThi: "")
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== "")
  );
  
  const queryString = new URLSearchParams(cleanParams).toString();
  const endpoint = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;
  return await apiFetchTongQuat(endpoint, { method: "GET" });
}

/**
 * ✅ Lấy chi tiết 1 Favicon
 * @param {string} id - ID
 */
export async function getFaviconById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, { method: "GET" });
}

/**
 * ✅ Tạo Favicon mới
 * @param {object} data - Dữ liệu (moTa, image, hienThi)
 */
export async function createFavicon(data) {
  return await apiFetchTongQuat(BASE_URL, {
    method: "POST",
    body: data,
  });
}

/**
 * ✅ Cập nhật Favicon
 * @param {string} id - ID
 * @param {object} data - Dữ liệu cập nhật
 */
export async function updateFaviconById(id, data) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: data,
  });
}

/**
 * ✅ Xóa Favicon
 * @param {string} id - ID
 */
export async function deleteFaviconById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}