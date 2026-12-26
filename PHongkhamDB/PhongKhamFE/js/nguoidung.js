let dsNguoiDungCache = [];

async function renderNguoiDung() {
    const content = document.getElementById("mainContent");
    content.innerHTML = `
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div class="d-flex flex-wrap gap-2">
                        <input type="text" id="ndSearch" class="form-control form-control-sm" style="width:240px"
                               placeholder="Tìm tài khoản, họ tên, SĐT..." oninput="renderTableNguoiDung()">
                        <select id="ndFilterRole" class="form-select form-select-sm" style="width:160px" onchange="renderTableNguoiDung()">
                            <option value="">Tất cả vai trò</option>
                            <option value="Admin">Quản trị viên (Admin)</option>
                            <option value="BacSi">Bác sĩ (BacSi)</option>
                            <option value="BenhNhan">Bệnh nhân (BenhNhan)</option>
                        </select>
                    </div>
                    <button class="btn btn-success btn-sm" onclick="openFormNguoiDung()">
                        <i class="fa-solid fa-user-plus me-1"></i>Thêm tài khoản
                    </button>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="table-light">
                            <tr>
                                <th>ID</th>
                                <th>Tài khoản</th>
                                <th>Họ tên</th>
                                <th>Vai trò</th>
                                <th>Liên hệ</th>
                                <th>Trạng thái</th>
                                <th class="text-end">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody id="tbodyNguoiDung">
                            <tr><td colspan="7" class="text-center py-4">Đang tải dữ liệu...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
    await loadNguoiDung();
}

async function loadNguoiDung() {
    try {
        dsNguoiDungCache = await apiRequest("/NguoiDung/danh-sach") || [];
        renderTableNguoiDung();
    } catch (err) {
        document.getElementById("tbodyNguoiDung").innerHTML =
            `<tr><td colspan="7" class="text-center text-danger py-3">${err.message}</td></tr>`;
    }
}

function renderTableNguoiDung() {
    const keyword = (document.getElementById("ndSearch")?.value || "").toLowerCase().trim();
    const roleFilter = document.getElementById("ndFilterRole")?.value || "";

    const filtered = dsNguoiDungCache.filter(u => {
        const matchRole = !roleFilter || u.vai_tro === roleFilter;
        const matchKey = !keyword ||
            (u.tai_khoan || "").toLowerCase().includes(keyword) ||
            (u.ho_ten || "").toLowerCase().includes(keyword) ||
            (u.so_dien_thoai || "").toLowerCase().includes(keyword);
        return matchRole && matchKey;
    });

    const tbody = document.getElementById("tbodyNguoiDung");
    if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">Không có tài khoản phù hợp.</td></tr>`;
        return;
    }

    const roleBadge = {
        Admin: '<span class="badge bg-danger">Admin</span>',
        BacSi: '<span class="badge bg-primary">Bác sĩ</span>',
        BenhNhan: '<span class="badge bg-success">Bệnh nhân</span>'
    };

    tbody.innerHTML = filtered.map(u => {
        const isSelf = u.ma_nguoi_dung === currentUser.ma_nguoi_dung;
        const statusBadge = u.trang_thai
            ? '<span class="badge bg-success-subtle text-success">Hoạt động</span>'
            : '<span class="badge bg-secondary-subtle text-secondary">Đã khóa</span>';

        return `
            <tr>
                <td>#${u.ma_nguoi_dung}</td>
                <td class="fw-semibold">${u.tai_khoan}</td>
                <td>${u.ho_ten}</td>
                <td>${roleBadge[u.vai_tro] || u.vai_tro}</td>
                <td class="small">
                    <div><i class="fa-solid fa-phone fa-fw text-muted"></i> ${u.so_dien_thoai || "-"}</div>
                    <div><i class="fa-solid fa-envelope fa-fw text-muted"></i> ${u.email || "-"}</div>
                </td>
                <td>${statusBadge}</td>
                <td class="text-end text-nowrap">
                    <button class="btn btn-outline-primary btn-sm" title="Sửa" onclick="openFormNguoiDung(${u.ma_nguoi_dung})">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button class="btn btn-outline-warning btn-sm" title="${u.trang_thai ? "Khóa tài khoản" : "Mở khóa"}"
                            ${isSelf ? "disabled" : ""} onclick="toggleTrangThaiNguoiDung(${u.ma_nguoi_dung})">
                        <i class="fa-solid ${u.trang_thai ? "fa-lock" : "fa-lock-open"}"></i>
                    </button>
                    <button class="btn btn-outline-danger btn-sm" title="Xóa"
                            ${isSelf ? "disabled" : ""} onclick="xoaNguoiDung(${u.ma_nguoi_dung})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

function openFormNguoiDung(id = null) {
    const isEdit = id !== null;
    const u = isEdit ? dsNguoiDungCache.find(x => x.ma_nguoi_dung === id) : {};

    const html = `
        <form id="formNguoiDung">
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label fw-semibold">Tài khoản <span class="text-danger">*</span></label>
                    <input type="text" id="ndTaiKhoan" class="form-control" value="${u.tai_khoan || ""}" ${isEdit ? "disabled" : "required"}>
                </div>
                ${!isEdit ? `
                <div class="col-md-6">
                    <label class="form-label fw-semibold">Mật khẩu <span class="text-danger">*</span></label>
                    <input type="password" id="ndMatKhau" class="form-control" value="123456" required>
                </div>` : `
                <div class="col-md-6">
                    <label class="form-label fw-semibold">Trạng thái tài khoản</label>
                    <select id="ndTrangThai" class="form-select">
                        <option value="true" ${u.trang_thai ? "selected" : ""}>Hoạt động</option>
                        <option value="false" ${!u.trang_thai ? "selected" : ""}>Đã khóa</option>
                    </select>
                </div>`}
                <div class="col-md-6">
                    <label class="form-label fw-semibold">Họ và tên <span class="text-danger">*</span></label>
                    <input type="text" id="ndHoTen" class="form-control" value="${u.ho_ten || ""}" required>
                </div>
                <div class="col-md-6">
                    <label class="form-label fw-semibold">Vai trò <span class="text-danger">*</span></label>
                    <select id="ndVaiTro" class="form-select" required>
                        <option value="Admin" ${u.vai_tro === "Admin" ? "selected" : ""}>Admin (Quản trị viên)</option>
                        <option value="BacSi" ${u.vai_tro === "BacSi" ? "selected" : ""}>BacSi (Bác sĩ)</option>
                        <option value="BenhNhan" ${u.vai_tro === "BenhNhan" ? "selected" : ""}>BenhNhan (Bệnh nhân)</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label class="form-label fw-semibold">Số điện thoại</label>
                    <input type="text" id="ndSdt" class="form-control" value="${u.so_dien_thoai || ""}">
                </div>
                <div class="col-md-6">
                    <label class="form-label fw-semibold">Email</label>
                    <input type="email" id="ndEmail" class="form-control" value="${u.email || ""}">
                </div>
            </div>
            <div class="text-end mt-4">
                <button type="button" class="btn btn-secondary me-2" onclick="closeModal()">Hủy</button>
                <button type="submit" class="btn btn-success">
                    <i class="fa-solid fa-floppy-disk me-1"></i>${isEdit ? "Lưu thay đổi" : "Tạo tài khoản"}
                </button>
            </div>
        </form>
    `;

    openModal(isEdit ? `Cập nhật tài khoản #${id}` : "Thêm tài khoản mới", html);

    document.getElementById("formNguoiDung").addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
            if (isEdit) {
                const payload = {
                    ma_nguoi_dung: id,
                    tai_khoan: u.tai_khoan || "",
                    mat_khau: "",
                    ho_ten: document.getElementById("ndHoTen").value.trim(),
                    vai_tro: document.getElementById("ndVaiTro").value,
                    so_dien_thoai: document.getElementById("ndSdt").value.trim(),
                    email: document.getElementById("ndEmail").value.trim(),
                    trang_thai: document.getElementById("ndTrangThai").value === "true",
                    token: ""
                };
                const res = await apiRequest("/NguoiDung/sua", "PUT", payload);
                await ghiNhatKy("SUA", "nguoi_dung", id, `Cập nhật tài khoản ${u.tai_khoan}`);
                showAlert(res.message);
            } else {
                const payload = {
                    ma_nguoi_dung: 0,
                    tai_khoan: document.getElementById("ndTaiKhoan").value.trim(),
                    mat_khau: document.getElementById("ndMatKhau").value.trim(),
                    ho_ten: document.getElementById("ndHoTen").value.trim(),
                    vai_tro: document.getElementById("ndVaiTro").value,
                    so_dien_thoai: document.getElementById("ndSdt").value.trim(),
                    email: document.getElementById("ndEmail").value.trim(),
                    trang_thai: true,
                    token: ""
                };
                const res = await apiRequest("/NguoiDung/them", "POST", payload);
                await ghiNhatKy("THEM", "nguoi_dung", 0, `Tạo mới tài khoản ${payload.tai_khoan} (${payload.vai_tro})`);
                showAlert(res.message);
            }
            closeModal();
            await loadNguoiDung();
        } catch (err) {
            showAlert(err.message, "danger");
        }
    });
}

async function toggleTrangThaiNguoiDung(id) {
    const u = dsNguoiDungCache.find(x => x.ma_nguoi_dung === id);
    if (!u) return;
    const nextState = !u.trang_thai;
    if (!confirm(`Bạn có chắc muốn ${nextState ? "MỞ KHÓA" : "KHÓA"} tài khoản "${u.tai_khoan}"?`)) return;

    try {
        await apiRequest("/NguoiDung/sua", "PUT", {
            ma_nguoi_dung: u.ma_nguoi_dung,
            tai_khoan: u.tai_khoan || "",
            mat_khau: "",
            ho_ten: u.ho_ten || "",
            vai_tro: u.vai_tro || "",
            so_dien_thoai: u.so_dien_thoai || "",
            email: u.email || "",
            trang_thai: nextState,
            token: ""
        });
        await ghiNhatKy("SUA", "nguoi_dung", id, `${nextState ? "Mở khóa" : "Khóa"} tài khoản ${u.tai_khoan}`);
        showAlert(`${nextState ? "Đã mở khóa" : "Đã khóa"} tài khoản ${u.tai_khoan}!`);
        await loadNguoiDung();
    } catch (err) {
        showAlert(err.message, "danger");
    }
}

async function xoaNguoiDung(id) {
    const u = dsNguoiDungCache.find(x => x.ma_nguoi_dung === id);
    if (!confirm(`Xác nhận XÓA vĩnh viễn tài khoản "${u?.tai_khoan}"?\n(Nếu tài khoản đã có dữ liệu khám bệnh, hệ thống sẽ giữ lại — khi đó hãy dùng nút Khóa).`)) return;

    try {
        const res = await apiRequest(`/NguoiDung/xoa/${id}`, "DELETE");
        await ghiNhatKy("XOA", "nguoi_dung", id, `Xóa tài khoản ${u?.tai_khoan || id}`);
        showAlert(res.message);
        await loadNguoiDung();
    } catch (err) {
        showAlert("Không thể xóa tài khoản đang gắn với dữ liệu khám bệnh. Hãy dùng nút Khóa! (" + err.message + ")", "danger");
    }
}
