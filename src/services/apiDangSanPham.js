import { apiFetchTongQuat } from "./apiTongQuat"; 

const BASE_URL = "/dang-san-pham"; // Endpoint API

/**
 * ✅ Lấy danh sách Dạng Sản Phẩm (có phân trang, tìm kiếm, lọc)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, search: 'dạng viên' }
 */
export async function getAllDangSanPham(params = {}) {
  // Lọc ra các params rỗng
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== "")
  );
  
  const queryString = new URLSearchParams(cleanParams).toString();
  const endpoint = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;
  return await apiFetchTongQuat(endpoint, { method: "GET" });
}

/**
 * ✅ Lấy chi tiết 1 Dạng Sản Phẩm
 * @param {string} id - ID
 */
export async function getDangSanPhamById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, { method: "GET" });
}

/**
 * ✅ Tạo Dạng Sản Phẩm mới
 * @param {object} data - Dữ liệu (name, mota)
 */
export async function createDangSanPham(data) {
  return await apiFetchTongQuat(BASE_URL, {
    method: "POST",
    body: data,
  });
}

/**
 * ✅ Cập nhật Dạng Sản Phẩm
 * @param {string} id - ID
 * @param {object} data - Dữ liệu cập nhật
 */
export async function updateDangSanPhamById(id, data) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: data,
  });
}

/**
 * ✅ Xóa Dạng Sản Phẩm
 * @param {string} id - ID
 */
export async function deleteDangSanPhamById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}