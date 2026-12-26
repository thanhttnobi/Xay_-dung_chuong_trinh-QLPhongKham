let dsBenhNhanCache = [];

async function renderBenhNhan() {
    const content = document.getElementById("mainContent");

    // Chế độ riêng cho Bệnh nhân: chỉ xem hồ sơ cá nhân của mình
    if (currentUser.vai_tro === "BenhNhan") {
        await renderHoSoCaNhanBenhNhan();
        return;
    }

    // Chế độ quản lý cho Admin & Bác sĩ
    content.innerHTML = `
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <form id="bnSearchForm" class="d-flex gap-2">
                        <input type="text" id="bnTuKhoa" class="form-control form-control-sm" style="width:280px"
                               placeholder="Nhập họ tên hoặc số điện thoại...">
                        <button type="submit" class="btn btn-primary btn-sm">
                            <i class="fa-solid fa-magnifying-glass me-1"></i>Tìm kiếm
                        </button>
                        <button type="button" class="btn btn-outline-secondary btn-sm" onclick="resetTimBenhNhan()">
                            Làm mới
                        </button>
                    </form>
                    <button class="btn btn-success btn-sm" onclick="openFormBenhNhan()">
                        <i class="fa-solid fa-user-plus me-1"></i>Thêm hồ sơ bệnh nhân
                    </button>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="table-light">
                            <tr>
                                <th>Mã BN</th>
                                <th>Họ tên & Giới tính</th>
                                <th>Ngày sinh</th>
                                <th>SĐT & Địa chỉ</th>
                                <th>Tiền sử bệnh</th>
                                <th>Cảnh báo Dị ứng</th>
                                <th class="text-end">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody id="tbodyBenhNhan">
                            <tr><td colspan="7" class="text-center py-4">Đang tải dữ liệu...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    document.getElementById("bnSearchForm").addEventListener("submit", (e) => {
        e.preventDefault();
        loadBenhNhan(document.getElementById("bnTuKhoa").value.trim());
    });

    await loadBenhNhan("");
}

function resetTimBenhNhan() {
    document.getElementById("bnTuKhoa").value = "";
    loadBenhNhan("");
}

async function loadBenhNhan(tuKhoa = "") {
    try {
        const query = tuKhoa ? `?tuKhoa=${encodeURIComponent(tuKhoa)}` : "";
        dsBenhNhanCache = await apiRequest(`/BenhNhan/danh-sach${query}`) || [];

        const tbody = document.getElementById("tbodyBenhNhan");
        if (!dsBenhNhanCache.length) {
            tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">Không tìm thấy hồ sơ bệnh nhân nào.</td></tr>`;
            return;
        }

        tbody.innerHTML = dsBenhNhanCache.map(bn => {
            const coDiUng = bn.di_ung && bn.di_ung.trim().toLowerCase() !== "không" && bn.di_ung.trim() !== "-";
            const diUngHtml = coDiUng
                ? `<span class="allergy-alert"><i class="fa-solid fa-triangle-exclamation me-1"></i>${bn.di_ung}</span>`
                : `<span class="text-muted">${bn.di_ung || "Không"}</span>`;

            return `
                <tr>
                    <td>#${bn.ma_benh_nhan}</td>
                    <td>
                        <div class="fw-semibold">${bn.ho_ten}</div>
                        <small class="text-muted">${bn.gioi_tinh || "-"}</small>
                    </td>
                    <td>${formatDate(bn.ngay_sinh) || "-"}</td>
                    <td class="small">
                        <div><i class="fa-solid fa-phone fa-fw text-muted"></i> ${bn.so_dien_thoai || "-"}</div>
                        <div class="text-muted">${bn.dia_chi || "-"}</div>
                    </td>
                    <td class="small" style="max-width:200px">${bn.tien_su_benh || '<span class="text-muted">Chưa ghi nhận</span>'}</td>
                    <td class="small" style="max-width:200px">${diUngHtml}</td>
                    <td class="text-end text-nowrap">
                        <button class="btn btn-outline-info btn-sm" title="Xem chi tiết" onclick="xemChiTietBenhNhan(${bn.ma_benh_nhan})">
                            <i class="fa-solid fa-eye"></i>
                        </button>
                        <button class="btn btn-outline-primary btn-sm" title="Cập nhật hồ sơ" onclick="openFormBenhNhan(${bn.ma_benh_nhan})">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join("");
    } catch (err) {
        document.getElementById("tbodyBenhNhan").innerHTML =
            `<tr><td colspan="7" class="text-center text-danger py-3">${err.message}</td></tr>`;
    }
}

async function renderHoSoCaNhanBenhNhan() {
    const content = document.getElementById("mainContent");
    if (!currentUser.ma_benh_nhan) {
        content.innerHTML = `
            <div class="alert alert-warning">
                Tài khoản của bạn chưa được liên kết với hồ sơ bệnh nhân. Vui lòng liên hệ quầy lễ tân phòng khám để cập nhật.
            </div>`;
        return;
    }

    content.innerHTML = `<div class="text-center py-5"><div class="spinner-border text-success"></div></div>`;
    try {
        const bn = await apiRequest(`/BenhNhan/lay-theo-id/${currentUser.ma_benh_nhan}`);
        await ghiNhatKy("XEM_HO_SO", "benh_nhan", bn.ma_benh_nhan, "Bệnh nhân xem hồ sơ sức khỏe cá nhân");

        const coDiUng = bn.di_ung && bn.di_ung.trim().toLowerCase() !== "không";
        content.innerHTML = `
            <div class="card border-0 shadow-sm" style="max-width:780px">
                <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                    <h6 class="mb-0 fw-bold text-success"><i class="fa-solid fa-id-card-clip me-2"></i>Hồ sơ sức khỏe Bệnh nhân #${bn.ma_benh_nhan}</h6>
                    <span class="badge bg-success-subtle text-success">Tài khoản: ${currentUser.tai_khoan}</span>
                </div>
                <div class="card-body">
                    <div class="row g-3">
                        <div class="col-md-6"><strong>Họ và tên:</strong> ${bn.ho_ten}</div>
                        <div class="col-md-3"><strong>Giới tính:</strong> ${bn.gioi_tinh || "-"}</div>
                        <div class="col-md-3"><strong>Ngày sinh:</strong> ${formatDate(bn.ngay_sinh) || "-"}</div>
                        <div class="col-md-6"><strong>Số điện thoại:</strong> ${bn.so_dien_thoai || "-"}</div>
                        <div class="col-md-6"><strong>Địa chỉ:</strong> ${bn.dia_chi || "-"}</div>
                        <div class="col-12"><hr class="my-1"></div>
                        <div class="col-12">
                            <strong>Tiền sử bệnh lý:</strong>
                            <div class="p-3 bg-light rounded mt-1">${bn.tien_su_benh || "Chưa có tiền sử bệnh lý."}</div>
                        </div>
                        <div class="col-12">
                            <strong>Thông tin Dị ứng thuốc:</strong>
                            <div class="p-3 rounded mt-1 ${coDiUng ? 'bg-danger-subtle text-danger fw-semibold' : 'bg-light'}">
                                ${coDiUng ? '<i class="fa-solid fa-triangle-exclamation me-2"></i>' : ''}${bn.di_ung || "Không"}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } catch (err) {
        content.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
    }
}

async function xemChiTietBenhNhan(id) {
    try {
        const bn = await apiRequest(`/BenhNhan/lay-theo-id/${id}`);
        await ghiNhatKy("XEM_HO_SO", "benh_nhan", id, `Xem chi tiết hồ sơ bệnh nhân ${bn.ho_ten}`);

        const coDiUng = bn.di_ung && bn.di_ung.trim().toLowerCase() !== "không";
        const html = `
            <div class="row g-3">
                <div class="col-md-6"><strong>Mã bệnh nhân:</strong> #${bn.ma_benh_nhan}</div>
                <div class="col-md-6"><strong>Mã tài khoản liên kết:</strong> ${bn.ma_nguoi_dung ? "#" + bn.ma_nguoi_dung : "Khách vãng lai"}</div>
                <div class="col-md-6"><strong>Họ và tên:</strong> ${bn.ho_ten}</div>
                <div class="col-md-3"><strong>Giới tính:</strong> ${bn.gioi_tinh || "-"}</div>
                <div class="col-md-3"><strong>Ngày sinh:</strong> ${formatDate(bn.ngay_sinh) || "-"}</div>
                <div class="col-md-6"><strong>Số điện thoại:</strong> ${bn.so_dien_thoai || "-"}</div>
                <div class="col-md-6"><strong>Địa chỉ:</strong> ${bn.dia_chi || "-"}</div>
                <div class="col-12">
                    <strong>Tiền sử bệnh:</strong>
                    <div class="p-2 bg-light border rounded mt-1">${bn.tien_su_benh || "Không ghi nhận"}</div>
                </div>
                <div class="col-12">
                    <strong>Dị ứng thuốc:</strong>
                    <div class="p-2 border rounded mt-1 ${coDiUng ? 'bg-danger-subtle border-danger text-danger fw-bold' : 'bg-light'}">
                        ${coDiUng ? '<i class="fa-solid fa-triangle-exclamation me-1"></i>' : ''}${bn.di_ung || "Không"}
                    </div>
                </div>
            </div>
        `;
        openModal(`Hồ sơ chi tiết: ${bn.ho_ten}`, html);
    } catch (err) {
        showAlert(err.message, "danger");
    }
}

async function openFormBenhNhan(id = null) {
    const isEdit = id !== null;
    const bn = isEdit ? dsBenhNhanCache.find(x => x.ma_benh_nhan === id) : {};

    // Nếu là Admin thêm mới, tải danh sách tài khoản BenhNhan để cho phép chọn liên kết
    let accountSelectHtml = "";
    if (!isEdit && currentUser.vai_tro === "Admin") {
        try {
            const users = await apiRequest("/NguoiDung/danh-sach") || [];
            const bnUsers = users.filter(u => u.vai_tro === "BenhNhan");
            accountSelectHtml = `
                <div class="col-md-6">
                    <label class="form-label fw-semibold">Liên kết tài khoản đăng nhập (nếu có)</label>
                    <select id="bnMaNguoiDung" class="form-select">
                        <option value="">-- Không liên kết (Khách vãng lai) --</option>
                        ${bnUsers.map(u => `<option value="${u.ma_nguoi_dung}">#${u.ma_nguoi_dung} - ${u.tai_khoan} (${u.ho_ten})</option>`).join("")}
                    </select>
                </div>`;
        } catch {
            accountSelectHtml = "";
        }
    }

    const ngaySinhVal = bn.ngay_sinh ? bn.ngay_sinh.substring(0, 10) : "";

    const html = `
        <form id="formBenhNhan">
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label fw-semibold">Họ và tên <span class="text-danger">*</span></label>
                    <input type="text" id="bnHoTen" class="form-control" value="${bn.ho_ten || ""}" required>
                </div>
                ${accountSelectHtml}
                <div class="col-md-4">
                    <label class="form-label fw-semibold">Ngày sinh</label>
                    <input type="date" id="bnNgaySinh" class="form-control" value="${ngaySinhVal}">
                </div>
                <div class="col-md-4">
                    <label class="form-label fw-semibold">Giới tính</label>
                    <select id="bnGioiTinh" class="form-select">
                        <option value="Nam" ${bn.gioi_tinh === "Nam" ? "selected" : ""}>Nam</option>
                        <option value="Nữ" ${bn.gioi_tinh === "Nữ" ? "selected" : ""}>Nữ</option>
                        <option value="Khác" ${bn.gioi_tinh === "Khác" ? "selected" : ""}>Khác</option>
                    </select>
                </div>
                <div class="col-md-4">
                    <label class="form-label fw-semibold">Số điện thoại</label>
                    <input type="text" id="bnSdt" class="form-control" value="${bn.so_dien_thoai || ""}">
                </div>
                <div class="col-12">
                    <label class="form-label fw-semibold">Địa chỉ</label>
                    <input type="text" id="bnDiaChi" class="form-control" value="${bn.dia_chi || ""}">
                </div>
                <div class="col-12">
                    <label class="form-label fw-semibold">Tiền sử bệnh lý</label>
                    <textarea id="bnTienSu" class="form-control" rows="2" placeholder="VD: Viêm dạ dày, huyết áp cao...">${bn.tien_su_benh || ""}</textarea>
                </div>
                <div class="col-12">
                    <label class="form-label fw-semibold text-danger">Dị ứng thuốc (Ghi rõ để cảnh báo bác sĩ)</label>
                    <textarea id="bnDiUng" class="form-control border-danger-subtle" rows="2" placeholder="VD: Không / Dị ứng Penicillin...">${bn.di_ung || "Không"}</textarea>
                </div>
            </div>
            <div class="text-end mt-4">
                <button type="button" class="btn btn-secondary me-2" onclick="closeModal()">Hủy</button>
                <button type="submit" class="btn btn-success">
                    <i class="fa-solid fa-floppy-disk me-1"></i>${isEdit ? "Lưu thay đổi" : "Lưu hồ sơ"}
                </button>
            </div>
        </form>
    `;

    openModal(isEdit ? `Cập nhật hồ sơ Bệnh nhân #${id}` : "Thêm mới hồ sơ Bệnh nhân", html);

    document.getElementById("formBenhNhan").addEventListener("submit", async (e) => {
        e.preventDefault();
        const maNdEl = document.getElementById("bnMaNguoiDung");
        const ngaySinhStr = document.getElementById("bnNgaySinh").value;

        const payload = {
            ma_benh_nhan: isEdit ? id : 0,
            ma_nguoi_dung: maNdEl && maNdEl.value ? parseInt(maNdEl.value, 10) : (bn.ma_nguoi_dung || null),
            ho_ten: document.getElementById("bnHoTen").value.trim(),
            ngay_sinh: ngaySinhStr ? ngaySinhStr : null,
            gioi_tinh: document.getElementById("bnGioiTinh").value,
            so_dien_thoai: document.getElementById("bnSdt").value.trim(),
            dia_chi: document.getElementById("bnDiaChi").value.trim(),
            tien_su_benh: document.getElementById("bnTienSu").value.trim(),
            di_ung: document.getElementById("bnDiUng").value.trim()
        };

        try {
            if (isEdit) {
                const res = await apiRequest("/BenhNhan/sua", "PUT", payload);
                await ghiNhatKy("SUA", "benh_nhan", id, `Cập nhật hồ sơ bệnh nhân ${payload.ho_ten}`);
                showAlert(res.message);
            } else {
                const res = await apiRequest("/BenhNhan/them", "POST", payload);
                await ghiNhatKy("THEM", "benh_nhan", 0, `Thêm hồ sơ bệnh nhân ${payload.ho_ten}`);
                showAlert(res.message);
            }
            closeModal();
            await loadBenhNhan(document.getElementById("bnTuKhoa")?.value.trim() || "");
        } catch (err) {
            showAlert(err.message, "danger");
        }
    });
}
