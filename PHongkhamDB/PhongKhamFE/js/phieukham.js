let dsPhieuKhamCache = [];
let pkThuocListCache = [];
let pkDonThuocTam = [];

async function renderPhieuKham() {
    const role = currentUser.vai_tro;
    const canCreate = role === "Admin" || role === "BacSi";
    const content = document.getElementById("mainContent");

    content.innerHTML = `
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div class="d-flex flex-wrap gap-2">
                        <input type="text" id="pkSearch" class="form-control form-control-sm" style="width:280px"
                               placeholder="Tìm bệnh nhân, bác sĩ, chẩn đoán..." oninput="renderTablePhieuKham()">
                        <button class="btn btn-outline-secondary btn-sm" onclick="loadPhieuKham()">
                            <i class="fa-solid fa-rotate"></i> Làm mới
                        </button>
                    </div>

                    ${canCreate ? `
                    <button class="btn btn-success btn-sm" onclick="openFormKhamBenh()">
                        <i class="fa-solid fa-stethoscope me-1"></i>Lập phiếu khám & Kê đơn
                    </button>` : ""}
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="table-light">
                            <tr>
                                <th>Mã PK</th>
                                <th>Ngày khám</th>
                                <th>Bệnh nhân</th>
                                <th>Bác sĩ khám</th>
                                <th>Triệu chứng & Chẩn đoán</th>
                                <th>Đơn thuốc</th>
                                <th class="text-end">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody id="tbodyPhieuKham">
                            <tr><td colspan="7" class="text-center py-4">Đang tải dữ liệu...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    await loadPhieuKham();

    // Nếu được chuyển sang từ nút "Khám ngay" ở Bước 5 -> tự mở form khám luôn
    if (window.pendingExamAppointment && canCreate) {
        const appt = window.pendingExamAppointment;
        window.pendingExamAppointment = null;
        openFormKhamBenh(appt);
    }
}

async function loadPhieuKham() {
    try {
        let endpoint = "/PhieuKham/danh-sach";
        if (currentUser.vai_tro === "BenhNhan") {
            if (!currentUser.ma_benh_nhan) {
                dsPhieuKhamCache = [];
                document.getElementById("tbodyPhieuKham").innerHTML =
                    `<tr><td colspan="7" class="text-center text-warning py-4">Tài khoản chưa liên kết hồ sơ bệnh nhân.</td></tr>`;
                return;
            }
            endpoint += `?maBenhNhan=${currentUser.ma_benh_nhan}`;
        }

        dsPhieuKhamCache = await apiRequest(endpoint) || [];
        renderTablePhieuKham();
    } catch (err) {
        document.getElementById("tbodyPhieuKham").innerHTML =
            `<tr><td colspan="7" class="text-center text-danger py-3">${err.message}</td></tr>`;
    }
}

function renderTablePhieuKham() {
    const keyword = (document.getElementById("pkSearch")?.value || "").toLowerCase().trim();
    const canEdit = currentUser.vai_tro === "Admin" || currentUser.vai_tro === "BacSi";

    const filtered = dsPhieuKhamCache.filter(pk => {
        if (!keyword) return true;
        return (pk.ten_benh_nhan || "").toLowerCase().includes(keyword) ||
               (pk.ten_bac_si || "").toLowerCase().includes(keyword) ||
               (pk.chan_doan || "").toLowerCase().includes(keyword) ||
               (pk.trieu_chung || "").toLowerCase().includes(keyword) ||
               String(pk.ma_phieu_kham).includes(keyword);
    });

    const tbody = document.getElementById("tbodyPhieuKham");
    if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">Chưa có phiếu khám nào.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(pk => `
        <tr>
            <td class="fw-semibold">#${pk.ma_phieu_kham}</td>
            <td class="text-nowrap small">${formatDateTime(pk.ngay_kham)}</td>
            <td class="fw-semibold">${pk.ten_benh_nhan || ("BN #" + pk.ma_benh_nhan)}</td>
            <td>${pk.ten_bac_si || ("BS #" + pk.ma_bac_si)}</td>
            <td class="small" style="max-width:280px">
                <div><strong>Chẩn đoán:</strong> <span class="text-primary">${pk.chan_doan || "-"}</span></div>
                <div class="text-muted text-truncate"><strong>Triệu chứng:</strong> ${pk.trieu_chung || "-"}</div>
            </td>
            <td>
                ${pk.ma_don_thuoc
                    ? `<span class="badge bg-info-subtle text-info-emphasis">Đơn #${pk.ma_don_thuoc}</span>`
                    : `<span class="badge bg-light text-muted border">Không kê đơn</span>`}
            </td>
            <td class="text-end text-nowrap">
                <button class="btn btn-outline-success btn-sm" title="Xem & In đơn thuốc" onclick="xemVaInDonThuoc(${pk.ma_phieu_kham})">
                    <i class="fa-solid fa-print me-1"></i>Đơn thuốc
                </button>
                ${canEdit ? `
                <button class="btn btn-outline-primary btn-sm" title="Cập nhật kết quả khám" onclick="openFormSuaPhieuKham(${pk.ma_phieu_kham})">
                    <i class="fa-solid fa-pen"></i>
                </button>` : ""}
            </td>
        </tr>
    `).join("");
}

// =========================================================================
// FORM LẬP PHIẾU KHÁM, CẬN LÂM SÀNG & KÊ ĐƠN THUỐC ĐỘNG
// =========================================================================
async function openFormKhamBenh(prefillAppt = null) {
    pkDonThuocTam = [];
    openModal("Lập Phiếu khám bệnh & Kê đơn thuốc", `<div class="text-center py-4"><div class="spinner-border text-success"></div></div>`, "modal-xl");

    try {
        const [dsBenhNhan, dsBacSi, dsThuoc, dsLichHen] = await Promise.all([
            apiRequest("/BenhNhan/danh-sach"),
            apiRequest("/NguoiDung/danh-sach-bac-si"),
            apiRequest("/Thuoc/danh-sach"),
            apiRequest(currentUser.vai_tro === "BacSi"
                ? `/LichHen/danh-sach?maBacSi=${currentUser.ma_nguoi_dung}`
                : "/LichHen/danh-sach")
        ]);

        pkThuocListCache = dsThuoc || [];
        const lichChoKham = (dsLichHen || []).filter(l => l.trang_thai === "DaXacNhan" || (prefillAppt && l.ma_lich_hen === prefillAppt.ma_lich_hen));

        const defaultMaBN = prefillAppt ? prefillAppt.ma_benh_nhan : "";
        const defaultMaBS = prefillAppt
            ? prefillAppt.ma_bac_si
            : (currentUser.vai_tro === "BacSi" ? currentUser.ma_nguoi_dung : "");
        const defaultMaLH = prefillAppt ? prefillAppt.ma_lich_hen : "";
        const defaultTrieuChung = prefillAppt?.ly_do_kham || "";

        document.getElementById("appModalBody").innerHTML = `
            <form id="formKhamBenh">
                <!-- Phần 1: Thông tin hành chính & Cảnh báo dị ứng -->
                <div class="row g-3 mb-3">
                    <div class="col-md-4">
                        <label class="form-label fw-semibold">Lịch hẹn liên kết (nếu có)</label>
                        <select id="pkMaLichHen" class="form-select" onchange="onChonLichHenKham(this)">
                            <option value="">-- Khám trực tiếp (không qua lịch hẹn) --</option>
                            ${lichChoKham.map(l => `
                                <option value="${l.ma_lich_hen}"
                                        data-bn="${l.ma_benh_nhan}"
                                        data-bs="${l.ma_bac_si}"
                                        data-lydo="${(l.ly_do_kham || "").replace(/"/g, "&quot;")}"
                                        ${l.ma_lich_hen == defaultMaLH ? "selected" : ""}>
                                    #${l.ma_lich_hen} - ${l.ten_benh_nhan} (${formatDateTime(l.thoi_gian_hen)})
                                </option>`).join("")}
                        </select>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label fw-semibold">Bệnh nhân <span class="text-danger">*</span></label>
                        <select id="pkMaBenhNhan" class="form-select" required onchange="loadCanhBaoBenhNhan(this.value)">
                            <option value="">-- Chọn bệnh nhân --</option>
                            ${(dsBenhNhan || []).map(bn => `
                                <option value="${bn.ma_benh_nhan}" ${bn.ma_benh_nhan == defaultMaBN ? "selected" : ""}>
                                    #${bn.ma_benh_nhan} - ${bn.ho_ten} (${bn.so_dien_thoai || ""})
                                </option>`).join("")}
                        </select>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label fw-semibold">Bác sĩ khám <span class="text-danger">*</span></label>
                        <select id="pkMaBacSi" class="form-select" required ${currentUser.vai_tro === "BacSi" ? "disabled" : ""}>
                            <option value="">-- Chọn bác sĩ --</option>
                            ${(dsBacSi || []).map(bs => `
                                <option value="${bs.ma_nguoi_dung}" ${bs.ma_nguoi_dung == defaultMaBS ? "selected" : ""}>
                                    ${bs.ho_ten}
                                </option>`).join("")}
                        </select>
                    </div>
                </div>

                <!-- Khung cảnh báo Tiền sử & Dị ứng thuốc của bệnh nhân -->
                <div id="pkCanhBaoBenhNhan" class="mb-3"></div>

                <!-- Phần 2: Thông tin chuyên môn & Cận lâm sàng -->
                <div class="row g-3 mb-3">
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">Triệu chứng lâm sàng <span class="text-danger">*</span></label>
                        <textarea id="pkTrieuChung" class="form-control" rows="2" placeholder="VD: Đau rát thượng vị, sốt 38.5 độ..." required>${defaultTrieuChung}</textarea>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">Kết quả cận lâm sàng (Xét nghiệm / Siêu âm / X-Quang)</label>
                        <textarea id="pkCanLamSang" class="form-control" rows="2" placeholder="VD: Xét nghiệm máu bình thường, siêu âm ổ bụng..."></textarea>
                    </div>
                    <div class="col-md-5">
                        <label class="form-label fw-semibold">Chẩn đoán bệnh <span class="text-danger">*</span></label>
                        <input type="text" id="pkChanDoan" class="form-control" placeholder="VD: Viêm dạ dày cấp / Cảm cúm thông thường" required>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label fw-semibold">Lời dặn bác sĩ</label>
                        <input type="text" id="pkLoiDan" class="form-control" placeholder="VD: Kiêng đồ cay nóng, tái khám sau 7 ngày">
                    </div>
                    <div class="col-md-3">
                        <label class="form-label fw-semibold">Tiền công khám (VNĐ) <span class="text-danger">*</span></label>
                        <input type="number" id="pkTienKham" class="form-control fw-bold text-primary" min="0" step="10000" value="150000" required oninput="capNhatTongTienDuKien()">
                    </div>
                </div>

                <!-- Phần 3: Kê đơn thuốc động -->
                <div class="border rounded p-3 bg-light mb-3">
                    <h6 class="fw-bold text-success mb-3">
                        <i class="fa-solid fa-pills me-2"></i>Kê đơn thuốc (Tự động tính vào Hóa đơn)
                    </h6>
                    <div class="row g-2 align-items-end mb-3">
                        <div class="col-md-4">
                            <label class="form-label small fw-semibold mb-1">Chọn thuốc</label>
                            <select id="pkChonThuoc" class="form-select form-select-sm" onchange="onChonThuocKeDon()">
                                <option value="">-- Chọn thuốc trong kho --</option>
                                ${pkThuocListCache.map(t => `
                                    <option value="${t.ma_thuoc}">
                                        ${t.ten_thuoc} (${formatVND(t.don_gia)}/${t.don_vi_tinh} - Tồn: ${t.so_luong_ton})
                                    </option>`).join("")}
                            </select>
                        </div>
                        <div class="col-md-2">
                            <label class="form-label small fw-semibold mb-1">Số lượng</label>
                            <input type="number" id="pkSoLuongThuoc" class="form-control form-control-sm" min="1" value="10">
                        </div>
                        <div class="col-md-4">
                            <label class="form-label small fw-semibold mb-1">Liều dùng / Cách uống</label>
                            <input type="text" id="pkLieuDung" class="form-control form-control-sm" placeholder="VD: Sáng 1 viên, tối 1 viên sau ăn">
                        </div>
                        <div class="col-md-2">
                            <button type="button" class="btn btn-primary btn-sm w-100" onclick="themThuocVaoDonTam()">
                                <i class="fa-solid fa-plus me-1"></i>Thêm thuốc
                            </button>
                        </div>
                    </div>

                    <div class="table-responsive">
                        <table class="table table-sm table-bordered bg-white align-middle mb-2">
                            <thead class="table-light">
                                <tr>
                                    <th>Tên thuốc</th>
                                    <th class="text-center" style="width:90px">SL</th>
                                    <th>ĐVT</th>
                                    <th class="text-end">Đơn giá</th>
                                    <th class="text-end">Thành tiền</th>
                                    <th>Liều dùng</th>
                                    <th class="text-center" style="width:60px">Xóa</th>
                                </tr>
                            </thead>
                            <tbody id="tbodyDonThuocTam">
                                <tr><td colspan="7" class="text-center text-muted small py-2">Chưa chọn thuốc nào (có thể lưu phiếu khám không kèm thuốc).</td></tr>
                            </tbody>
                        </table>
                    </div>

                    <div class="d-flex justify-content-end gap-4 small pt-1">
                        <div>Tiền khám: <strong id="pkDuKienKham">150.000 đ</strong></div>
                        <div>Tiền thuốc: <strong id="pkDuKienThuoc">0 đ</strong></div>
                        <div class="fs-6">Tổng hóa đơn dự kiến: <strong class="text-danger" id="pkDuKienTong">150.000 đ</strong></div>
                    </div>
                </div>

                <div class="text-end">
                    <button type="button" class="btn btn-secondary me-2" onclick="closeModal()">Hủy</button>
                    <button type="submit" class="btn btn-success px-4">
                        <i class="fa-solid fa-floppy-disk me-1"></i>Lưu Phiếu khám, Đơn thuốc & Tạo Hóa đơn
                    </button>
                </div>
            </form>
        `;

        if (defaultMaBN) {
            loadCanhBaoBenhNhan(defaultMaBN);
        }

        document.getElementById("formKhamBenh").addEventListener("submit", submitPhieuKhamMoi);
    } catch (err) {
        document.getElementById("appModalBody").innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
    }
}

function onChonLichHenKham(selectEl) {
    const opt = selectEl.options[selectEl.selectedIndex];
    if (!opt || !opt.value) return;

    const maBN = opt.dataset.bn;
    const maBS = opt.dataset.bs;
    const lyDo = opt.dataset.lydo || "";

    if (maBN) {
        document.getElementById("pkMaBenhNhan").value = maBN;
        loadCanhBaoBenhNhan(maBN);
    }
    if (maBS && currentUser.vai_tro !== "BacSi") {
        document.getElementById("pkMaBacSi").value = maBS;
    }
    const tcInput = document.getElementById("pkTrieuChung");
    if (lyDo && !tcInput.value.trim()) {
        tcInput.value = lyDo;
    }
}

async function loadCanhBaoBenhNhan(maBenhNhan) {
    const box = document.getElementById("pkCanhBaoBenhNhan");
    if (!maBenhNhan) {
        box.innerHTML = "";
        return;
    }
    try {
        const bn = await apiRequest(`/BenhNhan/lay-theo-id/${maBenhNhan}`);
        if (!bn) return;
        const coDiUng = bn.di_ung && bn.di_ung.trim().toLowerCase() !== "không" && bn.di_ung.trim() !== "-";
        box.innerHTML = `
            <div class="alert ${coDiUng ? "alert-danger" : "alert-info"} py-2 mb-0 small">
                <div class="d-flex flex-wrap gap-3">
                    <div><strong><i class="fa-solid fa-notes-medical me-1"></i>Tiền sử bệnh:</strong> ${bn.tien_su_benh || "Không ghi nhận"}</div>
                    <div><strong><i class="fa-solid fa-triangle-exclamation me-1"></i>Dị ứng thuốc:</strong>
                        <span class="${coDiUng ? "fw-bold text-decoration-underline" : ""}">${bn.di_ung || "Không"}</span>
                    </div>
                </div>
            </div>
        `;
    } catch {
        box.innerHTML = "";
    }
}

function onChonThuocKeDon() {
    const maThuoc = parseInt(document.getElementById("pkChonThuoc").value, 10);
    const thuoc = pkThuocListCache.find(t => t.ma_thuoc === maThuoc);
    if (thuoc) {
        document.getElementById("pkLieuDung").value = thuoc.cach_dung_mau || "";
    }
}

function themThuocVaoDonTam() {
    const maThuoc = parseInt(document.getElementById("pkChonThuoc").value, 10);
    const soLuong = parseInt(document.getElementById("pkSoLuongThuoc").value, 10) || 0;
    const lieuDung = document.getElementById("pkLieuDung").value.trim();

    if (!maThuoc) {
        showAlert("Vui lòng chọn loại thuốc!", "warning");
        return;
    }
    if (soLuong <= 0) {
        showAlert("Số lượng thuốc phải lớn hơn 0!", "warning");
        return;
    }

    const thuoc = pkThuocListCache.find(t => t.ma_thuoc === maThuoc);
    if (!thuoc) return;

    const existing = pkDonThuocTam.find(x => x.ma_thuoc === maThuoc);
    const tongSL = (existing ? existing.so_luong : 0) + soLuong;

    if (tongSL > thuoc.so_luong_ton) {
        showAlert(`Thuốc "${thuoc.ten_thuoc}" chỉ còn tồn ${thuoc.so_luong_ton} ${thuoc.don_vi_tinh} trong kho!`, "danger");
        return;
    }

    if (existing) {
        existing.so_luong = tongSL;
        if (lieuDung) existing.lieu_dung = lieuDung;
    } else {
        pkDonThuocTam.push({
            ma_thuoc: thuoc.ma_thuoc,
            ten_thuoc: thuoc.ten_thuoc,
            don_vi_tinh: thuoc.don_vi_tinh || "Viên",
            don_gia: thuoc.don_gia || 0,
            so_luong: soLuong,
            lieu_dung: lieuDung || thuoc.cach_dung_mau || "Theo chỉ dẫn của bác sĩ"
        });
    }

    document.getElementById("pkChonThuoc").value = "";
    document.getElementById("pkSoLuongThuoc").value = "10";
    document.getElementById("pkLieuDung").value = "";
    renderDonThuocTam();
}

function xoaThuocKhoiDonTam(index) {
    pkDonThuocTam.splice(index, 1);
    renderDonThuocTam();
}

function renderDonThuocTam() {
    const tbody = document.getElementById("tbodyDonThuocTam");
    if (!pkDonThuocTam.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted small py-2">Chưa chọn thuốc nào (có thể lưu phiếu khám không kèm thuốc).</td></tr>`;
    } else {
        tbody.innerHTML = pkDonThuocTam.map((item, idx) => `
            <tr>
                <td class="fw-semibold">${item.ten_thuoc}</td>
                <td class="text-center fw-bold">${item.so_luong}</td>
                <td>${item.don_vi_tinh}</td>
                <td class="text-end">${formatVND(item.don_gia)}</td>
                <td class="text-end fw-semibold text-primary">${formatVND(item.so_luong * item.don_gia)}</td>
                <td class="small">${item.lieu_dung}</td>
                <td class="text-center">
                    <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2" onclick="xoaThuocKhoiDonTam(${idx})">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </td>
            </tr>
        `).join("");
    }
    capNhatTongTienDuKien();
}

function capNhatTongTienDuKien() {
    const tienKham = parseFloat(document.getElementById("pkTienKham")?.value) || 0;
    const tienThuoc = pkDonThuocTam.reduce((sum, x) => sum + (x.so_luong * (x.don_gia || 0)), 0);
    document.getElementById("pkDuKienKham").textContent = formatVND(tienKham);
    document.getElementById("pkDuKienThuoc").textContent = formatVND(tienThuoc);
    document.getElementById("pkDuKienTong").textContent = formatVND(tienKham + tienThuoc);
}

async function submitPhieuKhamMoi(e) {
    e.preventDefault();
    const maLHVal = document.getElementById("pkMaLichHen").value;
    const maBacSiVal = currentUser.vai_tro === "BacSi"
        ? currentUser.ma_nguoi_dung
        : parseInt(document.getElementById("pkMaBacSi").value, 10);

    const payload = {
        ma_phieu_kham: 0,
        ma_lich_hen: maLHVal ? parseInt(maLHVal, 10) : null,
        ma_benh_nhan: parseInt(document.getElementById("pkMaBenhNhan").value, 10),
        ma_bac_si: maBacSiVal,
        trieu_chung: document.getElementById("pkTrieuChung").value.trim(),
        ket_qua_can_lam_sang: document.getElementById("pkCanLamSang").value.trim(),
        chan_doan: document.getElementById("pkChanDoan").value.trim(),
        ngay_kham: new Date().toISOString(),
        loi_dan: document.getElementById("pkLoiDan").value.trim(),
        tien_kham: parseFloat(document.getElementById("pkTienKham").value) || 0,
        list_json_thuoc: pkDonThuocTam.map(x => ({
            ma_thuoc: x.ma_thuoc,
            ten_thuoc: x.ten_thuoc,
            don_vi_tinh: x.don_vi_tinh,
            so_luong: x.so_luong,
            lieu_dung: x.lieu_dung
        })),
        ten_benh_nhan: "",
        ngay_sinh: null,
        gioi_tinh: "",
        dia_chi: "",
        di_ung: "",
        ten_bac_si: "",
        ma_don_thuoc: null,
        trang_thai_don: "",
        list_json_chi_tiet_thuoc: ""
    };

    try {
        const res = await apiRequest("/PhieuKham/them-phieu-kham", "POST", payload);
        await ghiNhatKy("THEM", "phieu_kham", 0, `Khám & kê đơn cho BN #${payload.ma_benh_nhan} - Chẩn đoán: ${payload.chan_doan}`);
        showAlert(res.message);
        closeModal();
        await loadPhieuKham();
    } catch (err) {
        showAlert(err.message, "danger");
    }
}

// =========================================================================
// SỬA THÔNG TIN PHIẾU KHÁM (PUT /api/PhieuKham/sua)
// =========================================================================
function openFormSuaPhieuKham(id) {
    const pk = dsPhieuKhamCache.find(x => x.ma_phieu_kham === id);
    if (!pk) return;

    const html = `
        <form id="formSuaPhieuKham">
            <div class="alert alert-light border py-2 small mb-3">
                <strong>Phiếu khám #${pk.ma_phieu_kham}</strong> | Bệnh nhân: <strong>${pk.ten_benh_nhan}</strong> | Bác sĩ: <strong>${pk.ten_bac_si}</strong>
            </div>
            <div class="row g-3">
                <div class="col-12">
                    <label class="form-label fw-semibold">Triệu chứng lâm sàng <span class="text-danger">*</span></label>
                    <textarea id="suaPkTrieuChung" class="form-control" rows="2" required>${pk.trieu_chung || ""}</textarea>
                </div>
                <div class="col-12">
                    <label class="form-label fw-semibold">Kết quả cận lâm sàng</label>
                    <textarea id="suaPkCanLamSang" class="form-control" rows="2">${pk.ket_qua_can_lam_sang || ""}</textarea>
                </div>
                <div class="col-12">
                    <label class="form-label fw-semibold">Chẩn đoán bệnh <span class="text-danger">*</span></label>
                    <input type="text" id="suaPkChanDoan" class="form-control" value="${(pk.chan_doan || "").replace(/"/g, "&quot;")}" required>
                </div>
                <div class="col-12">
                    <label class="form-label fw-semibold">Lời dặn bác sĩ</label>
                    <textarea id="suaPkLoiDan" class="form-control" rows="2">${pk.loi_dan || ""}</textarea>
                </div>
            </div>
            <div class="text-end mt-4">
                <button type="button" class="btn btn-secondary me-2" onclick="closeModal()">Hủy</button>
                <button type="submit" class="btn btn-primary">
                    <i class="fa-solid fa-floppy-disk me-1"></i>Lưu cập nhật
                </button>
            </div>
        </form>
    `;

    openModal(`Cập nhật Phiếu khám #${id}`, html);

    document.getElementById("formSuaPhieuKham").addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
            ma_phieu_kham: pk.ma_phieu_kham,
            ma_lich_hen: pk.ma_lich_hen || null,
            ma_benh_nhan: pk.ma_benh_nhan,
            ma_bac_si: pk.ma_bac_si,
            trieu_chung: document.getElementById("suaPkTrieuChung").value.trim(),
            ket_qua_can_lam_sang: document.getElementById("suaPkCanLamSang").value.trim(),
            chan_doan: document.getElementById("suaPkChanDoan").value.trim(),
            ngay_kham: pk.ngay_kham || new Date().toISOString(),
            loi_dan: document.getElementById("suaPkLoiDan").value.trim(),
            tien_kham: 0,
            list_json_thuoc: [],
            ten_benh_nhan: pk.ten_benh_nhan || "",
            ngay_sinh: null,
            gioi_tinh: "",
            dia_chi: "",
            di_ung: "",
            ten_bac_si: pk.ten_bac_si || "",
            ma_don_thuoc: pk.ma_don_thuoc || null,
            trang_thai_don: "",
            list_json_chi_tiet_thuoc: ""
        };

        try {
            const res = await apiRequest("/PhieuKham/sua", "PUT", payload);
            await ghiNhatKy("SUA", "phieu_kham", pk.ma_phieu_kham, `Cập nhật chẩn đoán phiếu khám #${pk.ma_phieu_kham}`);
            showAlert(res.message);
            closeModal();
            await loadPhieuKham();
        } catch (err) {
            showAlert(err.message, "danger");
        }
    });
}

// =========================================================================
// XEM, IN ĐƠN THUỐC CHUẨN & XUẤT THUỐC TRỪ KHO
// =========================================================================
async function xemVaInDonThuoc(maPhieuKham) {
    openModal(`Chi tiết Phiếu khám & Đơn thuốc #${maPhieuKham}`, `<div class="text-center py-4"><div class="spinner-border text-success"></div></div>`, "modal-lg");

    try {
        const dt = await apiRequest(`/PhieuKham/in-don-thuoc/${maPhieuKham}`);
        await ghiNhatKy("XEM_HO_SO", "phieu_kham", maPhieuKham, `Xem và in đơn thuốc phiếu khám #${maPhieuKham}`);

        const dsThuoc = dt.list_json_chi_tiet_thuoc ? JSON.parse(dt.list_json_chi_tiet_thuoc) : [];
        const isAdmin = currentUser.vai_tro === "Admin";
        const daCap = dt.trang_thai_don === "DaCapThuoc";
        const coTheXuatKho = isAdmin && dt.ma_don_thuoc && dsThuoc.length > 0 && !daCap;

        const templateHtml = `
            <div class="p-3 border rounded bg-white" id="prescriptionTemplate">
                <div class="d-flex justify-content-between align-items-start border-bottom pb-3 mb-3">
                    <div>
                        <h5 class="fw-bold text-success mb-1">PHÒNG KHÁM ĐA KHOA PRO</h5>
                        <div class="small text-muted">Địa chỉ: Hưng Yên | Hotline: 0901.112.222</div>
                    </div>
                    <div class="text-end small">
                        <div><strong>Mã phiếu khám:</strong> #${dt.ma_phieu_kham}</div>
                        ${dt.ma_don_thuoc ? `<div><strong>Mã đơn thuốc:</strong> #${dt.ma_don_thuoc}</div>` : ""}
                        <div>Ngày khám: ${formatDateTime(dt.ngay_kham)}</div>
                    </div>
                </div>

                <h5 class="text-center fw-bold text-uppercase mb-3">PHIẾU KHÁM BỆNH &amp; ĐƠN THUỐC</h5>

                <div class="row g-2 small mb-3">
                    <div class="col-md-6"><strong>Họ tên bệnh nhân:</strong> ${dt.ten_benh_nhan}</div>
                    <div class="col-md-3"><strong>Giới tính:</strong> ${dt.gioi_tinh || "-"}</div>
                    <div class="col-md-3"><strong>Ngày sinh:</strong> ${formatDate(dt.ngay_sinh) || "-"}</div>
                    <div class="col-md-6"><strong>Địa chỉ:</strong> ${dt.dia_chi || "-"}</div>
                    <div class="col-md-6"><strong>Dị ứng thuốc:</strong> <span class="text-danger fw-semibold">${dt.di_ung || "Không"}</span></div>
                </div>

                <div class="bg-light p-2 rounded small mb-3">
                    <div><strong>Triệu chứng:</strong> ${dt.trieu_chung || "-"}</div>
                    <div><strong>Kết quả cận lâm sàng:</strong> ${dt.ket_qua_can_lam_sang || "Không có"}</div>
                    <div><strong>Chẩn đoán:</strong> <span class="fw-bold text-primary">${dt.chan_doan || "-"}</span></div>
                </div>

                <div class="d-flex justify-content-between align-items-center mb-2">
                    <strong class="small text-uppercase">Chỉ định dùng thuốc:</strong>
                    ${dt.ma_don_thuoc
                        ? (daCap
                            ? '<span class="badge bg-success">Đã cấp thuốc</span>'
                            : '<span class="badge bg-warning text-dark">Chưa cấp phát</span>')
                        : ""}
                </div>

                ${dsThuoc.length ? `
                <table class="table table-sm table-bordered small mb-3">
                    <thead class="table-light">
                        <tr>
                            <th class="text-center" style="width:45px">STT</th>
                            <th>Tên thuốc</th>
                            <th class="text-center" style="width:90px">Số lượng</th>
                            <th style="width:80px">ĐVT</th>
                            <th>Cách dùng / Liều dùng</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${dsThuoc.map((t, i) => `
                            <tr>
                                <td class="text-center">${i + 1}</td>
                                <td class="fw-semibold">${t.ten_thuoc}</td>
                                <td class="text-center fw-bold">${t.so_luong}</td>
                                <td>${t.don_vi_tinh}</td>
                                <td>${t.lieu_dung || "-"}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>` : `<p class="text-muted small fst-italic mb-3">Bác sĩ không kê đơn thuốc cho lượt khám này.</p>`}

                <div class="small mb-4">
                    <strong>Lời dặn của bác sĩ:</strong> ${dt.loi_dan || "Uống thuốc đúng liều, tái khám nếu triệu chứng không thuyên giảm."}
                </div>

                <div class="row text-center small mt-4 pt-2">
                    <div class="col-6">
                        <div class="fw-semibold">Người nhận thuốc / Bệnh nhân</div>
                        <div class="text-muted fst-italic">(Ký, ghi rõ họ tên)</div>
                    </div>
                    <div class="col-6">
                        <div class="fw-semibold">Bác sĩ khám bệnh</div>
                        <div class="text-muted fst-italic mb-4">(Ký, đóng dấu)</div>
                        <div class="fw-bold mt-4">${dt.ten_bac_si}</div>
                    </div>
                </div>
            </div>

            <div class="d-flex justify-content-between align-items-center mt-3">
                <div>
                    ${coTheXuatKho ? `
                    <button class="btn btn-warning btn-sm fw-semibold" onclick="xuatThuocTuPhieuKham(${dt.ma_don_thuoc}, ${maPhieuKham})">
                        <i class="fa-solid fa-boxes-packing me-1"></i>Xuất thuốc & Trừ tồn kho
                    </button>` : ""}
                </div>
                <div class="d-flex gap-2">
                    <button class="btn btn-secondary btn-sm" onclick="closeModal()">Đóng</button>
                    <button class="btn btn-success btn-sm" onclick="inBieuMauHienTai('prescriptionTemplate')">
                        <i class="fa-solid fa-print me-1"></i>In Đơn thuốc (PDF)
                    </button>
                </div>
            </div>
        `;

        document.getElementById("appModalBody").innerHTML = templateHtml;
    } catch (err) {
        document.getElementById("appModalBody").innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
    }
}

async function xuatThuocTuPhieuKham(maDonThuoc, maPhieuKham) {
    if (!confirm(`Xác nhận xuất thuốc cho Đơn #${maDonThuoc} và trừ số lượng tồn kho?`)) return;
    try {
        const res = await apiRequest(`/Thuoc/xuat-thuoc/${maDonThuoc}`, "POST");
        await ghiNhatKy("SUA", "don_thuoc", maDonThuoc, `Xuất thuốc và trừ tồn kho đơn #${maDonThuoc}`);
        showAlert(res.message);
        await xemVaInDonThuoc(maPhieuKham);
    } catch (err) {
        showAlert(err.message, "danger");
    }
}

// Hàm in dùng chung cho cả Đơn thuốc (Bước 6) và Hóa đơn (Bước 7)
function inBieuMauHienTai(elementId) {
    const source = document.getElementById(elementId);
    const printArea = document.getElementById("printArea");
    if (!source || !printArea) return;

    const clone = source.cloneNode(true);

    // Xóa khung biểu đồ So sánh Doanh thu theo Bác sĩ và Cơ cấu Doanh thu khi in PDF
    clone.querySelectorAll("#chartDoanhThuBacSi, #chartCoCauDoanhThu").forEach((canvas) => {
        const chartRow = canvas.closest(".row");
        if (chartRow) {
            chartRow.remove();
        } else {
            canvas.closest(".card")?.remove();
        }
    });

    printArea.innerHTML = "";
    printArea.appendChild(clone);

    setTimeout(() => {
        window.print();
    }, 150);
}

