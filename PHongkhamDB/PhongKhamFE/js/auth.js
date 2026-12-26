let currentUser = null;
let appModalInstance = null;

document.addEventListener("DOMContentLoaded", () => {
    currentUser = getUser();
    if (!getToken() || !currentUser) {
        window.location.href = "login.html";
        return;
    }

    appModalInstance = new bootstrap.Modal(document.getElementById("appModal"));

    // Hiển thị thông tin người dùng trên thanh Topbar
    document.getElementById("userFullName").textContent = currentUser.ho_ten;
    const roleMap = {
        Admin: { label: "Quản trị viên", cls: "bg-danger" },
        BacSi: { label: "Bác sĩ", cls: "bg-primary" },
        BenhNhan: { label: "Bệnh nhân", cls: "bg-success" }
    };
    const roleInfo = roleMap[currentUser.vai_tro] || { label: currentUser.vai_tro, cls: "bg-secondary" };
    const badge = document.getElementById("userRoleBadge");
    badge.textContent = roleInfo.label;
    badge.className = `badge ${roleInfo.cls}`;

    // Ẩn các menu không thuộc quyền của vai trò hiện tại
    document.querySelectorAll("#sidebarMenu .nav-link").forEach(link => {
        const allowed = (link.dataset.roles || "").split(",");
        if (!allowed.includes(currentUser.vai_tro)) {
            link.classList.add("d-none");
        }
    });

    navigate("dashboard");
});

// Hàm mở/đóng Modal dùng chung
function openModal(title, htmlBody, size = "modal-lg") {
    const dialog = document.querySelector("#appModal .modal-dialog");
    dialog.className = `modal-dialog ${size} modal-dialog-scrollable`;
    document.getElementById("appModalTitle").textContent = title;
    document.getElementById("appModalBody").innerHTML = htmlBody;
    appModalInstance.show();
}

function closeModal() {
    appModalInstance.hide();
}

// Gọi API ghi Nhật ký hệ thống (Audit Log) vào bảng nhat_ky_he_thong trong SQL
async function ghiNhatKy(hanhDong, tenBang, maBanGhi, noiDung) {
    try {
        await apiRequest("/NguoiDung/ghi-nhat-ky", "POST", {
            ma_nguoi_dung: currentUser.ma_nguoi_dung,
            hanh_dong: hanhDong,
            ten_bang: tenBang,
            ma_ban_ghi: maBanGhi || 0,
            noi_dung: noiDung
        });
    } catch {
        // Không làm gián đoạn thao tác chính nếu ghi log phụ thất bại
    }
}

// Điều hướng giữa các phân hệ
function navigate(page, clickedEl = null) {
    document.querySelectorAll("#sidebarMenu .nav-link").forEach(el => el.classList.remove("active"));
    const targetLink = clickedEl || document.querySelector(`#sidebarMenu .nav-link[data-page="${page}"]`);
    if (targetLink) targetLink.classList.add("active");

    const titles = {
        dashboard: "Tổng quan hệ thống",
        nguoidung: "Quản lý Tài khoản Người dùng",
        benhnhan: currentUser.vai_tro === "BenhNhan" ? "Hồ sơ Bệnh án Cá nhân" : "Quản lý Hồ sơ Bệnh nhân",
        lichhen: "Quản lý Lịch hẹn Khám bệnh",
        phieukham: "Khám bệnh, Cận lâm sàng & Kê đơn thuốc",
        thuoc: "Quản lý Kho thuốc & Danh mục Thuốc",
        hoadon: "Quản lý Hóa đơn & Thu phí",
        baocao: "Báo cáo Doanh thu theo Bác sĩ"
    };
    document.getElementById("pageTitle").textContent = titles[page] || "Phòng khám";

    const handlers = {
        dashboard: renderDashboard,
        nguoidung: typeof renderNguoiDung === "function" ? renderNguoiDung : null,
        benhnhan: typeof renderBenhNhan === "function" ? renderBenhNhan : null,
        thuoc: typeof renderThuoc === "function" ? renderThuoc : null,
        lichhen: typeof renderLichHen === "function" ? renderLichHen : null,
        phieukham: typeof renderPhieuKham === "function" ? renderPhieuKham : null,
        hoadon: typeof renderHoaDon === "function" ? renderHoaDon : null,
        baocao: typeof renderBaoCao === "function" ? renderBaoCao : null
    };

    const fn = handlers[page];
    if (fn) {
        fn();
    } else {
        document.getElementById("mainContent").innerHTML = `
            <div class="alert alert-info">
                <i class="fa-solid fa-wrench me-2"></i>Phân hệ <b>${titles[page]}</b> sẽ được gắn code ở bước kế tiếp.
            </div>`;
    }
}

// Trang Tổng quan hiển thị nhanh thông số theo vai trò
async function renderDashboard() {
    const content = document.getElementById("mainContent");
    content.innerHTML = `<div class="text-center py-5"><div class="spinner-border text-success"></div></div>`;

    try {
        let cardsHtml = "";
        if (currentUser.vai_tro === "Admin") {
            const [users, patients, appointments, medicines, invoices] = await Promise.all([
                apiRequest("/NguoiDung/danh-sach"),
                apiRequest("/BenhNhan/danh-sach"),
                apiRequest("/LichHen/danh-sach"),
                apiRequest("/Thuoc/danh-sach"),
                apiRequest("/HoaDon/danh-sach")
            ]);
            const tongThu = invoices.filter(h => h.trang_thai_thu === "DaThu").reduce((s, h) => s + (h.tong_tien || 0), 0);
            const choDuyet = appointments.filter(l => l.trang_thai === "ChoDuyet").length;

            cardsHtml = `
                <div class="col-md-3"><div class="card stat-card shadow-sm p-3 border-start border-4 border-primary">
                    <div class="text-muted small">Tổng Bệnh nhân</div><h3 class="fw-bold mb-0">${patients.length}</h3>
                </div></div>
                <div class="col-md-3"><div class="card stat-card shadow-sm p-3 border-start border-4 border-warning">
                    <div class="text-muted small">Lịch hẹn Chờ duyệt</div><h3 class="fw-bold mb-0">${choDuyet}</h3>
                </div></div>
                <div class="col-md-3"><div class="card stat-card shadow-sm p-3 border-start border-4 border-info">
                    <div class="text-muted small">Đầu thuốc trong kho</div><h3 class="fw-bold mb-0">${medicines.length}</h3>
                </div></div>
                <div class="col-md-3"><div class="card stat-card shadow-sm p-3 border-start border-4 border-success">
                    <div class="text-muted small">Doanh thu đã thu</div><h4 class="fw-bold text-success mb-0">${formatVND(tongThu)}</h4>
                </div></div>
                <div class="col-12 mt-3"><div class="card border-0 shadow-sm p-4">
                    <h6 class="fw-bold mb-2">Tài khoản hệ thống: ${users.length} người dùng</h6>
                    <p class="text-muted mb-0">Chọn các mục bên thanh menu trái để duyệt lịch hẹn, quản lý kho thuốc, thu phí hóa đơn và xem báo cáo doanh thu bác sĩ.</p>
                </div></div>`;
        } else if (currentUser.vai_tro === "BacSi") {
            const appointments = await apiRequest(`/LichHen/danh-sach?maBacSi=${currentUser.ma_nguoi_dung}`);
            const daXacNhan = appointments.filter(l => l.trang_thai === "DaXacNhan").length;
            const daKham = appointments.filter(l => l.trang_thai === "DaKham").length;

            cardsHtml = `
                <div class="col-md-4"><div class="card stat-card shadow-sm p-3 border-start border-4 border-primary">
                    <div class="text-muted small">Tổng lịch hẹn của bạn</div><h3 class="fw-bold mb-0">${appointments.length}</h3>
                </div></div>
                <div class="col-md-4"><div class="card stat-card shadow-sm p-3 border-start border-4 border-warning">
                    <div class="text-muted small">Bệnh nhân chờ khám (Đã xác nhận)</div><h3 class="fw-bold mb-0">${daXacNhan}</h3>
                </div></div>
                <div class="col-md-4"><div class="card stat-card shadow-sm p-3 border-start border-4 border-success">
                    <div class="text-muted small">Ca đã khám xong</div><h3 class="fw-bold mb-0">${daKham}</h3>
                </div></div>`;
        } else {
            const maBN = currentUser.ma_benh_nhan;
            const [appointments, exams] = maBN ? await Promise.all([
                apiRequest(`/LichHen/danh-sach?maBenhNhan=${maBN}`),
                apiRequest(`/PhieuKham/danh-sach?maBenhNhan=${maBN}`)
            ]) : [[], []];

            cardsHtml = `
                <div class="col-md-6"><div class="card stat-card shadow-sm p-3 border-start border-4 border-primary">
                    <div class="text-muted small">Lịch hẹn khám của bạn</div><h3 class="fw-bold mb-0">${appointments.length}</h3>
                </div></div>
                <div class="col-md-6"><div class="card stat-card shadow-sm p-3 border-start border-4 border-success">
                    <div class="text-muted small">Số lần đã khám & đơn thuốc</div><h3 class="fw-bold mb-0">${exams.length}</h3>
                </div></div>
                <div class="col-12 mt-3"><div class="card border-0 shadow-sm p-4">
                    <h6 class="fw-bold">Xin chào, ${currentUser.ho_ten}!</h6>
                    <p class="text-muted mb-3">Bạn có thể xem hồ sơ sức khỏe, đặt lịch hẹn với bác sĩ và xem/in lại đơn thuốc cũ bất cứ lúc nào.</p>
                    <button class="btn btn-success" onclick="navigate('lichhen')">
                        <i class="fa-solid fa-calendar-plus me-2"></i>Đặt lịch khám ngay
                    </button>
                </div></div>`;
        }

        content.innerHTML = `<div class="row g-3">${cardsHtml}</div>`;
    } catch (err) {
        content.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
    }
}
