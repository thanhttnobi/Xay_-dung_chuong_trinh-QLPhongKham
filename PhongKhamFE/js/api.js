const BASE_URL = "https://localhost:44392/api";

// Lưu & lấy thông tin phiên đăng nhập
function saveAuth(userData) {
    localStorage.setItem("pk_token", userData.token);
    localStorage.setItem("pk_user", JSON.stringify(userData));
}

function getToken() {
    return localStorage.getItem("pk_token");
}

function getUser() {
    const raw = localStorage.getItem("pk_user");
    return raw ? JSON.parse(raw) : null;
}

function logout() {
    localStorage.removeItem("pk_token");
    localStorage.removeItem("pk_user");
    window.location.href = "login.html";
}

// Hàm gọi API dùng chung (tự gắn JWT + tự đọc thông báo lỗi tiếng Việt từ BE)
async function apiRequest(endpoint, method = "GET", body = null) {
    const headers = { "Content-Type": "application/json" };
    const token = getToken();

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const options = { method, headers };
    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options);

    if (response.status === 401) {
        alert("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!");
        logout();
        return null;
    }

    if (response.status === 403) {
        throw new Error("Bạn không có quyền thực hiện chức năng này!");
    }

    const text = await response.text();
    let data = null;
    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        data = { message: text };
    }

    if (!response.ok) {
        throw new Error(data?.message || `Lỗi hệ thống (HTTP ${response.status})`);
    }

    return data;
}

// Hàm tiện ích định dạng tiền & ngày giờ
function formatVND(amount) {
    return Number(amount || 0).toLocaleString("vi-VN") + " đ";
}

function formatDateTime(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleString("vi-VN", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit"
    });
}

function formatDate(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString("vi-VN");
}

// Hiển thị thông báo góc màn hình gọn gàng
function showAlert(message, type = "success") {
    const container = document.getElementById("toastContainer");
    if (!container) {
        alert(message);
        return;
    }
    const id = "toast_" + Date.now();
    const bgClass = type === "danger" ? "text-bg-danger" : (type === "warning" ? "text-bg-warning" : "text-bg-success");
    container.insertAdjacentHTML("beforeend", `
        <div id="${id}" class="toast align-items-center ${bgClass} border-0 mb-2 show" role="alert">
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" onclick="document.getElementById('${id}').remove()"></button>
            </div>
        </div>
    `);
    setTimeout(() => document.getElementById(id)?.remove(), 4000);
}
