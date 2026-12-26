let dsThuocCache = [];

async function renderThuoc() {
    const isAdmin = currentUser.vai_tro === "Admin";
    const content = document.getElementById("mainContent");

    content.innerHTML = `
        <!-- Thẻ tổng quan kho thuốc -->
        <div class="row g-3 mb-3">
            <div class="col-md-4">
                <div class="card stat-card shadow-sm p-3 border-start border-4 border-primary">
                    <div class="text-muted small">Tổng số đầu thuốc</div>
                    <h4 class="fw-bold mb-0" id="tkTongDauThuoc">0</h4>
                </div>
            </div>
            <div class="col-md-4">
                <div class="card stat-card shadow-sm p-3 border-start border-4 border-success">
                    <div class="text-muted small">Tổng số lượng tồn kho</div>
                    <h4 class="fw-bold text-success mb-0" id="tkTongTon">0</h4>
                </div>
            </div>
            <div class="col-md-4">
                <div class="card stat-card shadow-sm p-3 border-start border-4 border-danger">
                    <div class="text-muted small">Thuốc sắp hết / hết hàng (&le; 50)</div>
                    <h4 class="fw-bold text-danger mb-0" id="tkSapHet">0</h4>
                </div>
            </div>
        </div>

        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <form id="thuocSearchForm" class="d-flex flex-wrap gap-2">
                        <input type="text" id="thuocTuKhoa" class="form-control form-control-sm" style="width:240px"
                               placeholder="Tìm theo tên thuốc...">
                        <select id="thuocFilterTon" class="form-select form-select-sm" style="width:170px" onchange="renderTableThuoc()">
                            <option value="">Tất cả tồn kho</option>
                            <option value="low">Sắp hết (&le; 50)</option>
                            <option value="out">Đã hết hàng (= 0)</option>
                        </select>
                        <button type="submit" class="btn btn-primary btn-sm">
                            <i class="fa-solid fa-magnifying-glass me-1"></i>Tìm
                        </button>
                        <button type="button" class="btn btn-outline-secondary btn-sm" onclick="resetTimThuoc()">
                            Làm mới
                        </button>
                    </form>

                    ${isAdmin ? `
                    <div class="d-flex gap-2">
                        <button class="btn btn-warning btn-sm fw-semibold" onclick="openXuatThuocModal()">
                            <i class="fa-solid fa-prescription-bottle-medical me-1"></i>Xuất thuốc theo đơn
                        </button>
                        <button class="btn btn-success btn-sm" onclick="openFormThuoc()">
                            <i class="fa-solid fa-plus me-1"></i>Thêm thuốc mới
                        </button>
                    </div>` : ""}
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="table-light">
                            <tr>
                                <th>Mã</th>
                                <th>Tên thuốc</th>
                                <th>ĐVT</th>
                                <th class="text-end">Đơn giá</th>
                                <th class="text-center">Tồn kho</th>
                                <th>Cách dùng mẫu</th>
                                ${isAdmin ? '<th class="text-end">Thao tác</th>' : ""}
                            </tr>
                        </thead>
                        <tbody id="tbodyThuoc">
                            <tr><td colspan="${isAdmin ? 7 : 6}" class="text-center py-4">Đang tải dữ liệu...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    document.getElementById("thuocSearchForm").addEventListener("submit", (e) => {
        e.preventDefault();
        loadThuoc(document.getElementById("thuocTuKhoa").value.trim());
    });

    await loadThuoc("");
}

function resetTimThuoc() {
    document.getElementById("thuocTuKhoa").value = "";
    document.getElementById("thuocFilterTon").value = "";
    loadThuoc("");
}

async function loadThuoc(tenThuoc = "") {
    const isAdmin = currentUser.vai_tro === "Admin";
    try {
        const query = tenThuoc ? `?tenThuoc=${encodeURIComponent(tenThuoc)}` : "";
        dsThuocCache = await apiRequest(`/Thuoc/danh-sach${query}`) || [];

        // Cập nhật thẻ thống kê
        document.getElementById("tkTongDauThuoc").textContent = dsThuocCache.length;
        document.getElementById("tkTongTon").textContent = dsThuocCache
            .reduce((sum, t) => sum + (t.so_luong_ton || 0), 0)
            .toLocaleString("vi-VN");
        document.getElementById("tkSapHet").textContent = dsThuocCache
            .filter(t => (t.so_luong_ton || 0) <= 50).length;

        renderTableThuoc();
    } catch (err) {
        document.getElementById("tbodyThuoc").innerHTML =
            `<tr><td colspan="${isAdmin ? 7 : 6}" class="text-center text-danger py-3">${err.message}</td></tr>`;
    }
}

function renderTableThuoc() {
    const isAdmin = currentUser.vai_tro === "Admin";
    const filterTon = document.getElementById("thuocFilterTon")?.value || "";

    const filtered = dsThuocCache.filter(t => {
        if (filterTon === "low") return (t.so_luong_ton || 0) <= 50;
        if (filterTon === "out") return (t.so_luong_ton || 0) <= 0;
        return true;
    });

    const tbody = document.getElementById("tbodyThuoc");
    if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="${isAdmin ? 7 : 6}" class="text-center text-muted py-4">Không có thuốc phù hợp.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(t => {
        let stockBadge = `<span class="badge bg-success-subtle text-success fs-6">${t.so_luong_ton}</span>`;
        if (t.so_luong_ton <= 0) {
            stockBadge = `<span class="badge bg-danger fs-6">Hết hàng (0)</span>`;
        } else if (t.so_luong_ton <= 50) {
            stockBadge = `<span class="badge bg-warning text-dark fs-6">${t.so_luong_ton} (Sắp hết)</span>`;
        }

        return `
            <tr>
                <td>#${t.ma_thuoc}</td>
                <td class="fw-semibold">${t.ten_thuoc}</td>
                <td>${t.don_vi_tinh || "-"}</td>
                <td class="text-end fw-semibold text-primary">${formatVND(t.don_gia)}</td>
                <td class="text-center">${stockBadge}</td>
                <td class="small text-muted" style="max-width:260px">${t.cach_dung_mau || "-"}</td>
                ${isAdmin ? `
                <td class="text-end text-nowrap">
                    <button class="btn btn-outline-success btn-sm" title="Nhập thêm tồn kho" onclick="openNhapKhoNhanh(${t.ma_thuoc})">
                        <i class="fa-solid fa-boxes-stacked"></i>
                    </button>
                    <button class="btn btn-outline-primary btn-sm" title="Sửa thông tin thuốc" onclick="openFormThuoc(${t.ma_thuoc})">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                </td>` : ""}
            </tr>
        `;
    }).join("");
}

function openFormThuoc(id = null) {
    const isEdit = id !== null;
    const t = isEdit ? dsThuocCache.find(x => x.ma_thuoc === id) : {};

    const html = `
        <form id="formThuoc">
            <div class="row g-3">
                <div class="col-md-8">
                    <label class="form-label fw-semibold">Tên thuốc <span class="text-danger">*</span></label>
                    <input type="text" id="tTenThuoc" class="form-control" value="${t.ten_thuoc || ""}" placeholder="VD: Paracetamol 500mg" required>
                </div>
                <div class="col-md-4">
                    <label class="form-label fw-semibold">Đơn vị tính <span class="text-danger">*</span></label>
                    <input type="text" id="tDonViTinh" class="form-control" value="${t.don_vi_tinh || "Viên"}" placeholder="Viên, Vỉ, Chai, Gói..." required>
                </div>
                <div class="col-md-6">
                    <label class="form-label fw-semibold">Đơn giá (VNĐ) <span class="text-danger">*</span></label>
                    <input type="number" id="tDonGia" class="form-control" min="0" step="500" value="${t.don_gia ?? 0}" required>
                </div>
                <div class="col-md-6">
                    <label class="form-label fw-semibold">Số lượng tồn kho <span class="text-danger">*</span></label>
                    <input type="number" id="tSoLuongTon" class="form-control" min="0" value="${t.so_luong_ton ?? 0}" required>
                </div>
                <div class="col-12">
                    <label class="form-label fw-semibold">Cách dùng mẫu (Tự động gợi ý khi bác sĩ kê đơn)</label>
                    <textarea id="tCachDungMau" class="form-control" rows="2" placeholder="VD: Ngày uống 2 lần, mỗi lần 1 viên sau ăn">${t.cach_dung_mau || ""}</textarea>
                </div>
            </div>
            <div class="text-end mt-4">
                <button type="button" class="btn btn-secondary me-2" onclick="closeModal()">Hủy</button>
                <button type="submit" class="btn btn-success">
                    <i class="fa-solid fa-floppy-disk me-1"></i>${isEdit ? "Lưu cập nhật" : "Thêm vào kho"}
                </button>
            </div>
        </form>
    `;

    openModal(isEdit ? `Cập nhật thuốc #${id}` : "Thêm thuốc mới vào kho", html);

    document.getElementById("formThuoc").addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
            ma_thuoc: isEdit ? id : 0,
            ten_thuoc: document.getElementById("tTenThuoc").value.trim(),
            don_vi_tinh: document.getElementById("tDonViTinh").value.trim(),
            don_gia: parseFloat(document.getElementById("tDonGia").value) || 0,
            so_luong_ton: parseInt(document.getElementById("tSoLuongTon").value, 10) || 0,
            cach_dung_mau: document.getElementById("tCachDungMau").value.trim()
        };

        try {
            if (isEdit) {
                const res = await apiRequest("/Thuoc/sua", "PUT", payload);
                await ghiNhatKy("SUA", "thuoc", id, `Cập nhật thuốc ${payload.ten_thuoc} (Giá: ${payload.don_gia}, Tồn: ${payload.so_luong_ton})`);
                showAlert(res.message);
            } else {
                const res = await apiRequest("/Thuoc/them", "POST", payload);
                await ghiNhatKy("THEM", "thuoc", 0, `Thêm thuốc mới ${payload.ten_thuoc} (Tồn: ${payload.so_luong_ton})`);
                showAlert(res.message);
            }
            closeModal();
            await loadThuoc(document.getElementById("thuocTuKhoa")?.value.trim() || "");
        } catch (err) {
            showAlert(err.message, "danger");
        }
    });
}

// Nhập thêm số lượng tồn kho nhanh
function openNhapKhoNhanh(id) {
    const t = dsThuocCache.find(x => x.ma_thuoc === id);
    if (!t) return;

    const html = `
        <form id="formNhapKho">
            <div class="alert alert-light border mb-3">
                <div><strong>Thuốc:</strong> ${t.ten_thuoc}</div>
                <div><strong>Tồn kho hiện tại:</strong> <span class="fw-bold text-primary">${t.so_luong_ton}</span> ${t.don_vi_tinh}</div>
            </div>
            <div class="mb-3">
                <label class="form-label fw-semibold">Số lượng nhập thêm <span class="text-danger">*</span></label>
                <input type="number" id="nkSoLuongThem" class="form-control" min="1" value="100" required>
            </div>
            <div class="text-end">
                <button type="button" class="btn btn-secondary me-2" onclick="closeModal()">Hủy</button>
                <button type="submit" class="btn btn-success">
                    <i class="fa-solid fa-plus me-1"></i>Xác nhận nhập kho
                </button>
            </div>
        </form>
    `;

    openModal(`Nhập thêm tồn kho - ${t.ten_thuoc}`, html, "modal-md");

    document.getElementById("formNhapKho").addEventListener("submit", async (e) => {
        e.preventDefault();
        const them = parseInt(document.getElementById("nkSoLuongThem").value, 10) || 0;
        if (them <= 0) return;

        const tonMoi = (t.so_luong_ton || 0) + them;
        try {
            await apiRequest("/Thuoc/sua", "PUT", {
                ma_thuoc: t.ma_thuoc,
                ten_thuoc: t.ten_thuoc,
                don_vi_tinh: t.don_vi_tinh || "",
                don_gia: t.don_gia,
                so_luong_ton: tonMoi,
                cach_dung_mau: t.cach_dung_mau || ""
            });
            await ghiNhatKy("SUA", "thuoc", t.ma_thuoc, `Nhập thêm ${them} ${t.don_vi_tinh} ${t.ten_thuoc} (Tồn mới: ${tonMoi})`);
            showAlert(`Đã nhập thêm ${them} ${t.don_vi_tinh} ${t.ten_thuoc}!`);
            closeModal();
            await loadThuoc(document.getElementById("thuocTuKhoa")?.value.trim() || "");
        } catch (err) {
            showAlert(err.message, "danger");
        }
    });
}

// Modal Xuất thuốc theo đơn (Gọi POST /api/Thuoc/xuat-thuoc/{maDonThuoc})
async function openXuatThuocModal() {
    openModal("Cấp phát & Xuất thuốc theo đơn", `<div class="text-center py-4"><div class="spinner-border text-success"></div></div>`);

    try {
        const dsPhieu = await apiRequest("/PhieuKham/danh-sach") || [];
        const coDon = dsPhieu.filter(p => p.ma_don_thuoc);

        if (!coDon.length) {
            document.getElementById("appModalBody").innerHTML =
                `<div class="alert alert-info mb-0">Hiện chưa có đơn thuốc nào trong hệ thống.</div>`;
            return;
        }

        document.getElementById("appModalBody").innerHTML = `
            <div class="mb-3">
                <label class="form-label fw-semibold">Chọn Đơn thuốc cần xuất kho</label>
                <select id="selectPhieuXuatThuoc" class="form-select" onchange="previewDonThuocXuat(this.value)">
                    <option value="">-- Chọn đơn thuốc --</option>
                    ${coDon.map(p => `
                        <option value="${p.ma_phieu_kham}">
                            Đơn #${p.ma_don_thuoc} (Phiếu khám #${p.ma_phieu_kham}) - BN: ${p.ten_benh_nhan} - ${formatDateTime(p.ngay_kham)}
                        </option>
                    `).join("")}
                </select>
            </div>
            <div id="previewDonThuocArea" class="border rounded p-3 bg-light text-muted text-center">
                Vui lòng chọn một đơn thuốc ở trên để xem chi tiết số lượng cần xuất.
            </div>
        `;
    } catch (err) {
        document.getElementById("appModalBody").innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
    }
}

async function previewDonThuocXuat(maPhieuKham) {
    const box = document.getElementById("previewDonThuocArea");
    if (!maPhieuKham) {
        box.innerHTML = `<div class="text-muted text-center">Vui lòng chọn một đơn thuốc ở trên.</div>`;
        return;
    }

    box.innerHTML = `<div class="text-center py-3"><div class="spinner-border spinner-border-sm text-primary"></div> Đang tải đơn thuốc...</div>`;

    try {
        const ct = await apiRequest(`/PhieuKham/in-don-thuoc/${maPhieuKham}`);
        const dsThuocDon = ct.list_json_chi_tiet_thuoc ? JSON.parse(ct.list_json_chi_tiet_thuoc) : [];
        const daCap = ct.trang_thai_don === "DaCapThuoc";

        const badge = daCap
            ? `<span class="badge bg-success">Đã cấp thuốc</span>`
            : `<span class="badge bg-warning text-dark">Chưa cấp phát</span>`;

        box.innerHTML = `
            <div class="text-start">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <h6 class="fw-bold mb-0">Đơn thuốc #${ct.ma_don_thuoc} - BN: ${ct.ten_benh_nhan}</h6>
                    ${badge}
                </div>
                <div class="small text-muted mb-2">
                    Bác sĩ kê: <strong>${ct.ten_bac_si}</strong> | Chẩn đoán: <strong>${ct.chan_doan || "-"}</strong>
                </div>
                <table class="table table-sm table-bordered bg-white mb-3">
                    <thead class="table-light">
                        <tr>
                            <th>Tên thuốc</th>
                            <th class="text-center">SL kê</th>
                            <th>ĐVT</th>
                            <th>Liều dùng</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${dsThuocDon.map(item => `
                            <tr>
                                <td class="fw-semibold">${item.ten_thuoc}</td>
                                <td class="text-center fw-bold text-danger">${item.so_luong}</td>
                                <td>${item.don_vi_tinh}</td>
                                <td class="small">${item.lieu_dung || "-"}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
                <div class="text-end">
                    ${daCap
                        ? `<button class="btn btn-secondary btn-sm" disabled><i class="fa-solid fa-check me-1"></i>Đơn này đã xuất kho</button>`
                        : `<button class="btn btn-success btn-sm" onclick="thucHienXuatThuoc(${ct.ma_don_thuoc}, ${maPhieuKham})">
                               <i class="fa-solid fa-check-double me-1"></i>Xác nhận Xuất thuốc & Trừ tồn kho
                           </button>`}
                </div>
            </div>
        `;
    } catch (err) {
        box.innerHTML = `<div class="alert alert-danger mb-0">${err.message}</div>`;
    }
}

async function thucHienXuatThuoc(maDonThuoc, maPhieuKham) {
    if (!confirm(`Xác nhận cấp phát Đơn thuốc #${maDonThuoc} và tự động trừ số lượng tồn kho?`)) return;

    try {
        const res = await apiRequest(`/Thuoc/xuat-thuoc/${maDonThuoc}`, "POST");
        await ghiNhatKy("SUA", "don_thuoc", maDonThuoc, `Xuất thuốc và trừ tồn kho cho đơn #${maDonThuoc}`);
        showAlert(res.message);
        await previewDonThuocXuat(maPhieuKham);
        await loadThuoc(document.getElementById("thuocTuKhoa")?.value.trim() || "");
    } catch (err) {
        showAlert(err.message, "danger");
    }
}
