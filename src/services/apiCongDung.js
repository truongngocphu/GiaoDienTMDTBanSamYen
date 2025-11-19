import { apiFetchTongQuat } from "./apiTongQuat"; 

const BASE_URL = "/cong-dung"; // Endpoint API bạn đã định nghĩa

/**
 * ✅ Lấy danh sách công dụng (có phân trang, tìm kiếm, lọc)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, search: 'tim mạch' }
 */
export async function getAllCongDung(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== "")
  );
  
  const queryString = new URLSearchParams(cleanParams).toString();
  const endpoint = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;
  return await apiFetchTongQuat(endpoint, { method: "GET" });
}

/**
 * ✅ Lấy chi tiết 1 công dụng
 * @param {string} id - ID của công dụng
 */
export async function getCongDungById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, { method: "GET" });
}

/**
 * ✅ Tạo công dụng mới
 * @param {object} data - Dữ liệu (name, mota, image)
 */
export async function createCongDung(data) {
  return await apiFetchTongQuat(BASE_URL, {
    method: "POST",
    body: data,
  });
}

/**
 * ✅ Cập nhật công dụng
 * @param {string} id - ID của công dụng
 * @param {object} data - Dữ liệu cập nhật
 */
export async function updateCongDungById(id, data) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: data,
  });
}

/**
 * ✅ Xóa công dụng
 * @param {string} id - ID của công dụng
 */
export async function deleteCongDungById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}