import { apiFetchTongQuat } from "./apiTongQuat"; 

const BASE_URL = "/ma-khuyen-mai";

/**
 * ✅ Lấy danh sách mã khuyến mãi (có phân trang, tìm kiếm, lọc)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, search: 'SALE', loaiGiam: 'phanTram', kichHoat: true }
 */
export async function getAllMaKhuyenMai(params = {}) {
  // Lọc ra các params rỗng (vd: kichHoat: "")
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== "")
  );
  
  const queryString = new URLSearchParams(cleanParams).toString();
  const endpoint = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;
  return await apiFetchTongQuat(endpoint, { method: "GET" });
}

/**
 * ✅ Lấy chi tiết 1 mã khuyến mãi
 * @param {string} id - ID của mã
 */
export async function getMaKhuyenMaiById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, { method: "GET" });
}

/**
 * ✅ Tạo mã khuyến mãi mới
 * @param {object} data - Dữ liệu mã khuyến mãi
 */
export async function createMaKhuyenMai(data) {
  return await apiFetchTongQuat(BASE_URL, {
    method: "POST",
    body: data,
  });
}

/**
 * ✅ Cập nhật mã khuyến mãi
 * @param {string} id - ID của mã
 * @param {object} data - Dữ liệu cập nhật
 */
export async function updateMaKhuyenMaiById(id, data) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: data,
  });
}

/**
 * ✅ Xóa mã khuyến mãi
 * @param {string} id - ID của mã
 */
export async function deleteMaKhuyenMaiById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}