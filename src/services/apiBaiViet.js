import { apiFetchTongQuat } from "./apiTongQuat"; // Đảm bảo đường dẫn này đúng

const BASE_URL = "/bai-viet"; // API path từ router của bạn

/**
 * Lấy danh sách bài viết (hỗ trợ phân trang và filter)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, title: 'abc', status: true }
 * @param {string} token - Token xác thực
 */
export const getAllBaiViet = async (params = {}, token) => {
    // Xây dựng query string từ params
    const query = new URLSearchParams(params).toString();
    
    return await apiFetchTongQuat(`${BASE_URL}?${query}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

/**
 * Lấy chi tiết một bài viết
 * @param {string} id - ID của bài viết
 * @param {string} token - Token xác thực
 */
export const getMotBaiViet = async (id, token) =>
    await apiFetchTongQuat(`${BASE_URL}/${id}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

/**
 * Tạo bài viết mới
 * @param {object} data - Dữ liệu bài viết
 * @param {string} token - Token xác thực
 */
export const themMoiBaiViet = async (data, token) =>
    await apiFetchTongQuat(BASE_URL, {
        method: "POST",
        body: data, // data đã được JSON.stringify bởi apiFetchTongQuat (giả định)
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

/**
 * Cập nhật bài viết
 * @param {string} id - ID bài viết
 * @param {object} data - Dữ liệu cập nhật
 * @param {string} token - Token xác thực
 */
export const capNhatBaiViet = async (id, data, token) =>
    await apiFetchTongQuat(`${BASE_URL}/${id}`, {
        method: "PUT",
        body: data,
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

/**
 * Xóa bài viết
 * @param {string} id - ID bài viết
 * @param {string} token - Token xác thực
 */
export const xoaBaiViet = async (id, token) =>
    await apiFetchTongQuat(`${BASE_URL}/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

/**
 * Bật/tắt trạng thái duyệt bài
 * @param {string} id - ID bài viết
 * @param {string} token - Token xác Hực
 */
export const toggleTrangThaiBaiViet = async (id, token) =>
    await apiFetchTongQuat(`${BASE_URL}/${id}/toggle-status`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });