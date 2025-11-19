import { apiFetchTongQuat } from "./apiTongQuat"; 

const BASE_URL = "/banner"; // Endpoint API (theo file routes/index.js)

/**
 * ✅ Lấy danh sách Banner (có phân trang, tìm kiếm, lọc)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, search: 'sale', hienThi: true }
 */
export async function getAllBanners(params = {}) {
  // Lọc ra các params rỗng (vd: hienThi: "")
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== "")
  );
  
  const queryString = new URLSearchParams(cleanParams).toString();
  const endpoint = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;
  return await apiFetchTongQuat(endpoint, { method: "GET" });
}

/**
 * ✅ Lấy chi tiết 1 Banner
 * @param {string} id - ID
 */
export async function getBannerById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, { method: "GET" });
}

/**
 * ✅ Tạo Banner mới
 * @param {object} data - Dữ liệu (moTa, image, linkURL, thuTu, hienThi)
 */
export async function createBanner(data) {
  return await apiFetchTongQuat(BASE_URL, {
    method: "POST",
    body: data,
  });
}

/**
 * ✅ Cập nhật Banner
 * @param {string} id - ID
 * @param {object} data - Dữ liệu cập nhật
 */
export async function updateBannerById(id, data) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: data,
  });
}

/**
 * ✅ Xóa Banner
 * @param {string} id - ID
 */
export async function deleteBannerById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}