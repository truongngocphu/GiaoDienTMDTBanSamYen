import { apiFetchTongQuat } from "./apiTongQuat"; 

const BASE_URL = "/loai-san-pham"; // Endpoint API

/**
 * ✅ Lấy danh sách Loại Sản Phẩm (có phân trang, tìm kiếm, lọc)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, search: 'abc' }
 */
export async function getAllLoaiSanPham(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== "")
  );
  
  const queryString = new URLSearchParams(cleanParams).toString();
  const endpoint = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;
  return await apiFetchTongQuat(endpoint, { method: "GET" });
}

/**
 * ✅ Lấy chi tiết 1 Loại Sản Phẩm
 * @param {string} id - ID
 */
export async function getLoaiSanPhamById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, { method: "GET" });
}

/**
 * ✅ Tạo Loại Sản Phẩm mới
 * @param {object} data - Dữ liệu (name, mota, image, loaiCon)
 */
export async function createLoaiSanPham(data) {
  return await apiFetchTongQuat(BASE_URL, {
    method: "POST",
    body: data,
  });
}

/**
 * ✅ Cập nhật Loại Sản Phẩm
 * @param {string} id - ID
 * @param {object} data - Dữ liệu cập nhật
 */
export async function updateLoaiSanPhamById(id, data) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: data,
  });
}

/**
 * ✅ Xóa Loại Sản Phẩm
 * @param {string} id - ID
 */
export async function deleteLoaiSanPhamById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}