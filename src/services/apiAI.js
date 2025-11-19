import { apiFetchTongQuat } from "./apiTongQuat"; // Đảm bảo đường dẫn này đúng

const BASE_URL = "/ai"; // API path từ router của bạn


export const generateContent = async (data) =>
    await apiFetchTongQuat(`${BASE_URL}/generate`, {
        method: "POST",
        body: data, 
    });

