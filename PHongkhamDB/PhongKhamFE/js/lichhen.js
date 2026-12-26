let dsLichHenCache = [];

async function renderLichHen() {
    const role = currentUser.vai_tro;
    const coTheDatLich = role === "Admin" || role === "BenhNhan";
    const content = document.getElementById("mainContent");

    content.innerHTML = `
        <!-- Thống kê nhanh trạng thái lịch hẹn -->
        <div class="row g-3 mb-3">
            <div class="col-6 col-md-3">
                <div class="card stat-card shadow-sm p-3 border-start border-4 border-warning">
                    <div class="text-muted small">Chờ duyệt</div>
                    <h4 class="fw-bold text-warning mb-0" id="lhChoDuyet">0</h4>
                </div>
            </div>
            <div class="col-6 col-md-3">
                <div class="card stat-card shadow-sm p-3 border-start border-4 border-primary">
                    <div class="text-muted small">Đã xác nhận</div>
                    <h4 class="fw-bold text-primary mb-0" id="lhDaXacNhan">0</h4>
                </div>
            </div>
            <div class="col-6 col-md-3">
                <div class="card stat-card shadow-sm p-3 border-start border-4 border-success">
                    <div class="text-muted small">Đã khám xong</div>
                    <h4 class="fw-bold text-success mb-0" id="lhDaKham">0</h4>
                </div>
            </div>
            <div class="col-6 col-md-3">
                <div class="card stat-card shadow-sm p-3 border-start border-4 border-secondary">
                    <div class="text-muted small">Đã hủy</div>
                    <h4 class="fw-bold text-secondary mb-0" id="lhDaHuy">0</h4>
                </div>
            </div>
        </div>

        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div class="d-flex flex-wrap gap-2">
                        <input type="text" id="lhSearch" class="form-control form-control-sm" style="width:240px"
                               placeholder="Tìm bệnh nhân, bác sĩ, lý do..." oninput="renderTableLichHen()">
                        <select id="lhFilterStatus" class="form-select form-select-sm" style="width:170px" onchange="renderTableLichHen()">
                            <option value="">Tất cả trạng thái</option>
                            <option value="ChoDuyet">Chờ duyệt</option>
                            <option value="DaXacNhan">Đã xác nhận</option>
                            <option value="DaKham">Đã khám</option>
                            <option value="DaHuy">Đã hủy</option>
                        </select>
                        <button class="btn btn-outline-secondary btn-sm" onclick="loadLichHen()">
                            <i class="fa-solid fa-rotate"></i>
                        </button>
                    </div>

                    ${coTheDatLich ? `
                    <button class="btn btn-success btn-sm" onclick="openFormDatLich()">
                        <i class="fa-solid fa-calendar-plus me-1"></i>Đặt lịch khám mới
                    </button>` : ""}
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="table-light">
                            <tr>
                                <th>Mã</th>
                                <th>Thời gian hẹn</th>
                                <th>Bệnh nhân</th>
                                <th>Bác sĩ phụ trách</th>
                                <th>Lý do khám</th>
                                <th>Trạng thái</th>
                                <th>Nhắc lịch</th>
                                <th class="text-end">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody id="tbodyLichHen">
                            <tr><td colspan="8" class="text-center py-4">Đang tải dữ liệu...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    await loadLichHen();
}

async function loadLichHen() {
    try {
        let endpoint = "/LichHen/danh-sach";
        if (currentUser.vai_tro === "BacSi") {
            endpoint += `?maBacSi=${currentUser.ma_nguoi_dung}`;
        } else if (currentUser.vai_tro === "BenhNhan") {
            if (!currentUser.ma_benh_nhan) {
                dsLichHenCache = [];
                document.getElementById("tbodyLichHen").innerHTML =
                    `<tr><td colspan="8" class="text-center text-warning py-4">Tài khoản chưa liên kết hồ sơ bệnh nhân. Vui lòng liên hệ quầy lễ tân.</td></tr>`;
                return;
            }
            endpoint += `?maBenhNhan=${currentUser.ma_benh_nhan}`;
        }

        dsLichHenCache = await apiRequest(endpoint) || [];

        // Cập nhật 4 thẻ thống kê
        document.getElementById("lhChoDuyet").textContent = dsLichHenCache.filter(x => x.trang_thai === "ChoDuyet").length;
        document.getElementById("lhDaXacNhan").textContent = dsLichHenCache.filter(x => x.trang_thai === "DaXacNhan").length;
        document.getElementById("lhDaKham").textContent = dsLichHenCache.filter(x => x.trang_thai === "DaKham").length;
        document.getElementById("lhDaHuy").textContent = dsLichHenCache.filter(x => x.trang_thai === "DaHuy").length;

        renderTableLichHen();
    } catch (err) {
        document.getElementById("tbodyLichHen").innerHTML =
            `<tr><td colspan="8" class="text-center text-danger py-3">${err.message}</td></tr>`;
    }
}

function renderTableLichHen() {
    const keyword = (document.getElementById("lhSearch")?.value || "").toLowerCase().trim();
    const statusFilter = document.getElementById("lhFilterStatus")?.value || "";

    const filtered = dsLichHenCache.filter(lh => {
        const matchStatus = !statusFilter || lh.trang_thai === statusFilter;
        const matchKey = !keyword ||
            (lh.ten_benh_nhan || "").toLowerCase().includes(keyword) ||
            (lh.ten_bac_si || "").toLowerCase().includes(keyword) ||
            (lh.ly_do_kham || "").toLowerCase().includes(keyword) ||
            (lh.sdt_benh_nhan || "").toLowerCase().includes(keyword);
        return matchStatus && matchKey;
    });

    const tbody = document.getElementById("tbodyLichHen");
    if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-4">Không có lịch hẹn nào phù hợp.</td></tr>`;
        return;
    }

    const statusMap = {
        ChoDuyet: '<span class="badge bg-warning text-dark">Chờ duyệt</span>',
        DaXacNhan: '<span class="badge bg-primary">Đã xác nhận</span>',
        DaKham: '<span class="badge bg-success">Đã khám</span>',
        DaHuy: '<span class="badge bg-secondary">Đã hủy</span>'
    };

    const isAdmin = currentUser.vai_tro === "Admin";
    const isBacSi = currentUser.vai_tro === "BacSi";

    tbody.innerHTML = filtered.map(lh => {
        const nhacLichHtml = lh.da_nhac_lich
            ? `<span class="badge bg-info-subtle text-info-emphasis"><i class="fa-solid fa-envelope-circle-check me-1"></i>Đã gửi mail</span>`
            : `<span class="badge bg-light text-muted border">Chưa nhắc</span>`;

        const canApprove = isAdmin && lh.trang_thai === "ChoDuyet";
        const canEdit = (isAdmin || isBacSi) && lh.trang_thai !== "DaKham";
        const canCancel = lh.trang_thai === "ChoDuyet" || lh.trang_thai === "DaXacNhan";
        const canExamNow = (isAdmin || isBacSi) && lh.trang_thai === "DaXacNhan";

        return `
            <tr>
                <td>#${lh.ma_lich_hen}</td>
                <td class="fw-semibold text-nowrap">${formatDateTime(lh.thoi_gian_hen)}</td>
                <td>
                    <div class="fw-semibold">${lh.ten_benh_nhan || ("BN #" + lh.ma_benh_nhan)}</div>
                    <small class="text-muted">${lh.sdt_benh_nhan || ""}</small>
                </td>
                <td>${lh.ten_bac_si || ("BS #" + lh.ma_bac_si)}</td>
                <td class="small" style="max-width:220px">${lh.ly_do_kham || "-"}</td>
                <td>${statusMap[lh.trang_thai] || lh.trang_thai}</td>
                <td>${nhacLichHtml}</td>
                <td class="text-end text-nowrap">
                    ${canApprove ? `
                        <button class="btn btn-success btn-sm" title="Duyệt & Gửi Email nhắc lịch" onclick="duyetVaNhacLich(${lh.ma_lich_hen})">
                            <i class="fa-solid fa-check me-1"></i>Duyệt & Nhắc
                        </button>` : ""}
                    ${canExamNow ? `
                        <button class="btn btn-info btn-sm text-white" title="Mở phiếu khám cho lịch hẹn này" onclick="chuyenSangKhamNgay(${lh.ma_lich_hen})">
                            <i class="fa-solid fa-stethoscope me-1"></i>Khám ngay
                        </button>` : ""}
                    ${canEdit ? `
                        <button class="btn btn-outline-primary btn-sm" title="Sửa lịch hẹn" onclick="openFormSuaLichHen(${lh.ma_lich_hen})">
                            <i class="fa-solid fa-pen"></i>
                        </button>` : ""}
                    ${canCancel ? `
                        <button class="btn btn-outline-danger btn-sm" title="Hủy lịch hẹn" onclick="huyLichHen(${lh.ma_lich_hen})">
                            <i class="fa-solid fa-ban"></i>
                        </button>` : ""}
                </td>
            </tr>
        `;
    }).join("");
}

// Tạo giá trị mặc định cho ô datetime-local (giờ hiện tại + 1 giờ, không bị lệch múi giờ)
function getDefaultDateTimeLocal() {
    const d = new Date(Date.now() + 60 * 60 * 1000);
    const pad = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

async function openFormDatLich() {
    if (currentUser.vai_tro === "BenhNhan" && !currentUser.ma_benh_nhan) {
        showAlert("Tài khoản của bạn chưa gắn hồ sơ bệnh nhân nên chưa thể đặt lịch!", "warning");
        return;
    }

    openModal("Đặt lịch hẹn khám bệnh", `<div class="text-center py-4"><div class="spinner-border text-success"></div></div>`);

    try {
        const dsBacSi = await apiRequest("/NguoiDung/danh-sach-bac-si") || [];
        let benhNhanFieldHtml = "";

        if (currentUser.vai_tro === "Admin") {
            const dsBenhNhan = await apiRequest("/BenhNhan/danh-sach") || [];
            benhNhanFieldHtml = `
                <div class="col-12">
                    <label class="form-label fw-semibold">Chọn Bệnh nhân <span class="text-danger">*</span></label>
                    <select id="lhMaBenhNhan" class="form-select" required>
                        <option value="">-- Chọn bệnh nhân --</option>
                        ${dsBenhNhan.map(bn => `<option value="${bn.ma_benh_nhan}">#${bn.ma_benh_nhan} - ${bn.ho_ten} (${bn.so_dien_thoai || "Chưa có SĐT"})</option>`).join("")}
                    </select>
                </div>`;
        } else {
            benhNhanFieldHtml = `
                <input type="hidden" id="lhMaBenhNhan" value="${currentUser.ma_benh_nhan}">
                <div class="col-12">
                    <div class="alert alert-light border py-2 mb-0 small">
                        <i class="fa-solid fa-user-check text-success me-2"></i>
                        Đặt lịch cho bệnh nhân: <strong>${currentUser.ho_ten}</strong> (Mã BN #${currentUser.ma_benh_nhan})
                    </div>
                </div>`;
        }

        document.getElementById("appModalBody").innerHTML = `
            <form id="formDatLich">
                <div class="row g-3">
                    ${benhNhanFieldHtml}
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">Chọn Bác sĩ khám <span class="text-danger">*</span></label>
                        <select id="lhMaBacSi" class="form-select" required>
                            <option value="">-- Chọn bác sĩ --</option>
                            ${dsBacSi.map(bs => `<option value="${bs.ma_nguoi_dung}">${bs.ho_ten} (${bs.so_dien_thoai || ""})</option>`).join("")}
                        </select>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">Thời gian hẹn khám <span class="text-danger">*</span></label>
                        <input type="datetime-local" id="lhThoiGian" class="form-control" value="${getDefaultDateTimeLocal()}" required>
                    </div>
                    <div class="col-12">
                        <label class="form-label fw-semibold">Lý do khám / Triệu chứng ban đầu <span class="text-danger">*</span></label>
                        <textarea id="lhLyDo" class="form-control" rows="3" placeholder="VD: Đau đầu, sốt nhẹ, đau thượng vị..." required></textarea>
                    </div>
                </div>
                <div class="text-end mt-4">
                    <button type="button" class="btn btn-secondary me-2" onclick="closeModal()">Hủy</button>
                    <button type="submit" class="btn btn-success">
                        <i class="fa-solid fa-paper-plane me-1"></i>Gửi yêu cầu đặt lịch
                    </button>
                </div>
            </form>
        `;

        document.getElementById("formDatLich").addEventListener("submit", async (e) => {
            e.preventDefault();
            const payload = {
                ma_lich_hen: 0,
                ma_benh_nhan: parseInt(document.getElementById("lhMaBenhNhan").value, 10),
                ma_bac_si: parseInt(document.getElementById("lhMaBacSi").value, 10),
                thoi_gian_hen: document.getElementById("lhThoiGian").value,
                ly_do_kham: document.getElementById("lhLyDo").value.trim(),
                trang_thai: "ChoDuyet",
                da_nhac_lich: false,
                ngay_tao: new Date().toISOString(),
                ten_benh_nhan: "",
                sdt_benh_nhan: "",
                ten_bac_si: "",
                email: ""
            };

            try {
                const res = await apiRequest("/LichHen/dat-lich", "POST", payload);
                await ghiNhatKy("THEM", "lich_hen", 0, `Đặt lịch khám cho BN #${payload.ma_benh_nhan} với BS #${payload.ma_bac_si}`);
                showAlert(res.message);
                closeModal();
                await loadLichHen();
            } catch (err) {
                showAlert(err.message, "danger");
            }
        });
    } catch (err) {
        document.getElementById("appModalBody").innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
    }
}

async function openFormSuaLichHen(id) {
    const lh = dsLichHenCache.find(x => x.ma_lich_hen === id);
    if (!lh) return;

    openModal(`Cập nhật Lịch hẹn #${id}`, `<div class="text-center py-4"><div class="spinner-border text-primary"></div></div>`);

    try {
        const dsBacSi = await apiRequest("/NguoiDung/danh-sach-bac-si") || [];
        const timeVal = lh.thoi_gian_hen ? lh.thoi_gian_hen.substring(0, 16) : getDefaultDateTimeLocal();

        document.getElementById("appModalBody").innerHTML = `
            <form id="formSuaLichHen">
                <div class="alert alert-light border py-2 small mb-3">
                    <strong>Bệnh nhân:</strong> ${lh.ten_benh_nhan} | <strong>SĐT:</strong> ${lh.sdt_benh_nhan || "-"}
                </div>
                <div class="row g-3">
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">Bác sĩ phụ trách</label>
                        <select id="suaLhBacSi" class="form-select" required>
                            ${dsBacSi.map(bs => `
                                <option value="${bs.ma_nguoi_dung}" ${bs.ma_nguoi_dung === lh.ma_bac_si ? "selected" : ""}>
                                    ${bs.ho_ten}
                                </option>`).join("")}
                        </select>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">Thời gian hẹn</label>
                        <input type="datetime-local" id="suaLhThoiGian" class="form-control" value="${timeVal}" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">Trạng thái</label>
                        <select id="suaLhTrangThai" class="form-select">
                            <option value="ChoDuyet" ${lh.trang_thai === "ChoDuyet" ? "selected" : ""}>Chờ duyệt</option>
                            <option value="DaXacNhan" ${lh.trang_thai === "DaXacNhan" ? "selected" : ""}>Đã xác nhận</option>
                            <option value="DaKham" ${lh.trang_thai === "DaKham" ? "selected" : ""}>Đã khám</option>
                            <option value="DaHuy" ${lh.trang_thai === "DaHuy" ? "selected" : ""}>Đã hủy</option>
                        </select>
                    </div>
                    <div class="col-12">
                        <label class="form-label fw-semibold">Lý do khám</label>
                        <textarea id="suaLhLyDo" class="form-control" rows="3" required>${lh.ly_do_kham || ""}</textarea>
                    </div>
                </div>
                <div class="text-end mt-4">
                    <button type="button" class="btn btn-secondary me-2" onclick="closeModal()">Hủy</button>
                    <button type="submit" class="btn btn-primary">
                        <i class="fa-solid fa-floppy-disk me-1"></i>Lưu thay đổi
                    </button>
                </div>
            </form>
        `;

        document.getElementById("formSuaLichHen").addEventListener("submit", async (e) => {
            e.preventDefault();
            const payload = {
                ma_lich_hen: lh.ma_lich_hen,
                ma_benh_nhan: lh.ma_benh_nhan,
                ma_bac_si: parseInt(document.getElementById("suaLhBacSi").value, 10),
                thoi_gian_hen: document.getElementById("suaLhThoiGian").value,
                ly_do_kham: document.getElementById("suaLhLyDo").value.trim(),
                trang_thai: document.getElementById("suaLhTrangThai").value,
                da_nhac_lich: lh.da_nhac_lich || false,
                ngay_tao: lh.ngay_tao || new Date().toISOString(),
                ten_benh_nhan: lh.ten_benh_nhan || "",
                sdt_benh_nhan: lh.sdt_benh_nhan || "",
                ten_bac_si: lh.ten_bac_si || "",
                email: lh.email || ""
            };

            try {
                const res = await apiRequest("/LichHen/sua", "PUT", payload);
                await ghiNhatKy("SUA", "lich_hen", lh.ma_lich_hen, `Cập nhật lịch hẹn #${lh.ma_lich_hen} -> ${payload.trang_thai}`);
                showAlert(res.message);
                closeModal();
                await loadLichHen();
            } catch (err) {
                showAlert(err.message, "danger");
            }
        });
    } catch (err) {
        document.getElementById("appModalBody").innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
    }
}

async function duyetVaNhacLich(id) {
    if (!confirm(`Xác nhận DUYỆT Lịch hẹn #${id} và gửi Email nhắc lịch cho bệnh nhân?`)) return;

    try {
        const res = await apiRequest(`/LichHen/duyet-nhac-lich/${id}`, "POST");
        await ghiNhatKy("SUA", "lich_hen", id, `Duyệt lịch hẹn #${id} và gửi email nhắc lịch`);
        showAlert(res.message || "Đã duyệt lịch và gửi nhắc lịch!");
        await loadLichHen();
    } catch (err) {
        showAlert(err.message, "danger");
    }
}

async function huyLichHen(id) {
    if (!confirm(`Bạn có chắc muốn HỦY Lịch hẹn #${id}?`)) return;

    try {
        const res = await apiRequest(`/LichHen/huy/${id}`, "PUT");
        await ghiNhatKy("SUA", "lich_hen", id, `Hủy lịch hẹn #${id}`);
        showAlert(res.message);
        await loadLichHen();
    } catch (err) {
        showAlert(err.message, "danger");
    }
}

// Nút "Khám ngay" gắn liền sang Bước 6 (Khám bệnh & Kê đơn)
function chuyenSangKhamNgay(maLichHen) {
    const lh = dsLichHenCache.find(x => x.ma_lich_hen === maLichHen);
    if (!lh) return;
    window.pendingExamAppointment = lh;
    navigate("phieukham");
}
