let dsHoaDonCache = [];
let baoCaoBarChart = null;
let baoCaoDoughnutChart = null;

// =========================================================================
// PHẦN 1: QUẢN LÝ HÓA ĐƠN, THU PHÍ & IN PHIẾU THU
// =========================================================================
async function renderHoaDon() {
    const content = document.getElementById("mainContent");
    content.innerHTML = `
        <!-- 4 thẻ thống kê tài chính -->
        <div class="row g-3 mb-3">
            <div class="col-6 col-md-3">
                <div class="card stat-card shadow-sm p-3 border-start border-4 border-primary">
                    <div class="text-muted small">Tổng số hóa đơn</div>
                    <h4 class="fw-bold mb-0" id="hdTongSo">0</h4>
                </div>
            </div>
            <div class="col-6 col-md-3">
                <div class="card stat-card shadow-sm p-3 border-start border-4 border-warning">
                    <div class="text-muted small">Chưa thu phí</div>
                    <h5 class="fw-bold text-warning mb-0" id="hdChuaThu">0 đ</h5>
                    <small class="text-muted" id="hdDemChuaThu">0 hóa đơn</small>
                </div>
            </div>
            <div class="col-6 col-md-3">
                <div class="card stat-card shadow-sm p-3 border-start border-4 border-success">
                    <div class="text-muted small">Đã thu (Thực nhận)</div>
                    <h5 class="fw-bold text-success mb-0" id="hdDaThu">0 đ</h5>
                    <small class="text-muted" id="hdDemDaThu">0 hóa đơn</small>
                </div>
            </div>
            <div class="col-6 col-md-3">
                <div class="card stat-card shadow-sm p-3 border-start border-4 border-secondary">
                    <div class="text-muted small">Hóa đơn đã hủy</div>
                    <h4 class="fw-bold text-secondary mb-0" id="hdDemDaHuy">0</h4>
                </div>
            </div>
        </div>

        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div class="d-flex flex-wrap gap-2">
                        <input type="text" id="hdSearch" class="form-control form-control-sm" style="width:260px"
                               placeholder="Tìm mã HĐ, bệnh nhân, SĐT, bác sĩ..." oninput="renderTableHoaDon()">
                        <select id="hdFilterStatus" class="form-select form-select-sm" style="width:170px" onchange="renderTableHoaDon()">
                            <option value="">Tất cả trạng thái</option>
                            <option value="ChuaThu">Chưa thu</option>
                            <option value="DaThu">Đã thu</option>
                            <option value="DaHuy">Đã hủy</option>
                        </select>
                        <button class="btn btn-outline-secondary btn-sm" onclick="loadHoaDon()">
                            <i class="fa-solid fa-rotate"></i> Làm mới
                        </button>
                    </div>
                    <button class="btn btn-outline-success btn-sm" onclick="navigate('baocao')">
                        <i class="fa-solid fa-chart-column me-1"></i>Xem Báo cáo Doanh thu
                    </button>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="table-light">
                            <tr>
                                <th>Mã HĐ</th>
                                <th>Phiếu khám</th>
                                <th>Bệnh nhân</th>
                                <th>Bác sĩ khám</th>
                                <th class="text-end">Tiền khám</th>
                                <th class="text-end">Tiền thuốc</th>
                                <th class="text-end">Tổng tiền</th>
                                <th>Trạng thái</th>
                                <th>Ngày thu</th>
                                <th class="text-end">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody id="tbodyHoaDon">
                            <tr><td colspan="10" class="text-center py-4">Đang tải dữ liệu...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    await loadHoaDon();
}

async function loadHoaDon() {
    try {
        dsHoaDonCache = await apiRequest("/HoaDon/danh-sach") || [];

        const chuaThuList = dsHoaDonCache.filter(h => h.trang_thai_thu === "ChuaThu");
        const daThuList = dsHoaDonCache.filter(h => h.trang_thai_thu === "DaThu");
        const daHuyList = dsHoaDonCache.filter(h => h.trang_thai_thu === "DaHuy");

        const tongChuaThu = chuaThuList.reduce((s, h) => s + (h.tong_tien || 0), 0);
        const tongDaThu = daThuList.reduce((s, h) => s + (h.tong_tien || 0), 0);

        document.getElementById("hdTongSo").textContent = dsHoaDonCache.length;
        document.getElementById("hdChuaThu").textContent = formatVND(tongChuaThu);
        document.getElementById("hdDemChuaThu").textContent = `${chuaThuList.length} hóa đơn`;
        document.getElementById("hdDaThu").textContent = formatVND(tongDaThu);
        document.getElementById("hdDemDaThu").textContent = `${daThuList.length} hóa đơn`;
        document.getElementById("hdDemDaHuy").textContent = daHuyList.length;

        renderTableHoaDon();
    } catch (err) {
        document.getElementById("tbodyHoaDon").innerHTML =
            `<tr><td colspan="10" class="text-center text-danger py-3">${err.message}</td></tr>`;
    }
}

function renderTableHoaDon() {
    const keyword = (document.getElementById("hdSearch")?.value || "").toLowerCase().trim();
    const statusFilter = document.getElementById("hdFilterStatus")?.value || "";

    const filtered = dsHoaDonCache.filter(hd => {
        const matchStatus = !statusFilter || hd.trang_thai_thu === statusFilter;
        const matchKey = !keyword ||
            String(hd.ma_hoa_don).includes(keyword) ||
            String(hd.ma_phieu_kham).includes(keyword) ||
            (hd.ten_benh_nhan || "").toLowerCase().includes(keyword) ||
            (hd.so_dien_thoai || "").toLowerCase().includes(keyword) ||
            (hd.ten_bac_si || "").toLowerCase().includes(keyword);
        return matchStatus && matchKey;
    });

    const tbody = document.getElementById("tbodyHoaDon");
    if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="10" class="text-center text-muted py-4">Không có hóa đơn phù hợp.</td></tr>`;
        return;
    }

    const statusBadge = {
        ChuaThu: '<span class="badge bg-warning text-dark">Chưa thu</span>',
        DaThu: '<span class="badge bg-success">Đã thu</span>',
        DaHuy: '<span class="badge bg-secondary">Đã hủy</span>'
    };

    tbody.innerHTML = filtered.map(hd => {
        const isUnpaid = hd.trang_thai_thu === "ChuaThu";
        return `
            <tr>
                <td class="fw-semibold">#${hd.ma_hoa_don}</td>
                <td><span class="badge bg-light text-dark border">PK #${hd.ma_phieu_kham}</span></td>
                <td>
                    <div class="fw-semibold">${hd.ten_benh_nhan || ("BN #" + hd.ma_benh_nhan)}</div>
                    <small class="text-muted">${hd.so_dien_thoai || ""}</small>
                </td>
                <td class="small">${hd.ten_bac_si || "-"}</td>
                <td class="text-end small">${formatVND(hd.tien_kham)}</td>
                <td class="text-end small">${formatVND(hd.tien_thuoc)}</td>
                <td class="text-end fw-bold text-danger">${formatVND(hd.tong_tien)}</td>
                <td>${statusBadge[hd.trang_thai_thu] || hd.trang_thai_thu}</td>
                <td class="small text-nowrap">${hd.ngay_thu ? formatDateTime(hd.ngay_thu) : "-"}</td>
                <td class="text-end text-nowrap">
                    ${isUnpaid ? `
                        <button class="btn btn-success btn-sm" title="Xác nhận thu phí" onclick="thuPhiHoaDon(${hd.ma_hoa_don})">
                            <i class="fa-solid fa-money-bill-wave me-1"></i>Thu phí
                        </button>` : ""}
                    <button class="btn btn-outline-primary btn-sm" title="Xem chi tiết & In hóa đơn" onclick="xemVaInHoaDon(${hd.ma_hoa_don})">
                        <i class="fa-solid fa-print"></i>
                    </button>
                    ${isUnpaid ? `
                        <button class="btn btn-outline-danger btn-sm" title="Hủy hóa đơn" onclick="huyHoaDon(${hd.ma_hoa_don})">
                            <i class="fa-solid fa-ban"></i>
                        </button>` : ""}
                </td>
            </tr>
        `;
    }).join("");
}

async function thuPhiHoaDon(maHoaDon, reloadModal = false) {
    const hd = dsHoaDonCache.find(x => x.ma_hoa_don === maHoaDon);
    const tongStr = hd ? formatVND(hd.tong_tien) : "";
    if (!confirm(`Xác nhận đã THU PHÍ Hóa đơn #${maHoaDon}${tongStr ? ` (${tongStr})` : ""}?`)) return;

    try {
        const res = await apiRequest(`/HoaDon/thu-phi?maHoaDon=${maHoaDon}&maAdmin=${currentUser.ma_nguoi_dung}`, "POST");
        await ghiNhatKy("SUA", "hoa_don", maHoaDon, `Thu phí hóa đơn #${maHoaDon} (${tongStr})`);
        showAlert(res.message);
        await loadHoaDon();
        if (reloadModal) {
            await xemVaInHoaDon(maHoaDon);
        }
    } catch (err) {
        showAlert(err.message, "danger");
    }
}

async function huyHoaDon(maHoaDon) {
    if (!confirm(`Xác nhận HỦY Hóa đơn #${maHoaDon}?\n(Dữ liệu lịch sử tài chính vẫn được bảo lưu theo quy định y tế).`)) return;

    try {
        const res = await apiRequest(`/HoaDon/huy/${maHoaDon}`, "PUT");
        await ghiNhatKy("SUA", "hoa_don", maHoaDon, `Hủy hóa đơn #${maHoaDon}`);
        showAlert(res.message);
        await loadHoaDon();
    } catch (err) {
        showAlert(err.message, "danger");
    }
}

async function xemVaInHoaDon(maHoaDon) {
    openModal(`Chi tiết Hóa đơn / Phiếu thu #${maHoaDon}`, `<div class="text-center py-4"><div class="spinner-border text-success"></div></div>`, "modal-lg");

    try {
        const hd = await apiRequest(`/HoaDon/chi-tiet/${maHoaDon}`);
        await ghiNhatKy("XEM_HO_SO", "hoa_don", maHoaDon, `Xem và in chi tiết hóa đơn #${maHoaDon}`);

        const chiTietList = hd.list_json_chi_tiet_hoa_don ? JSON.parse(hd.list_json_chi_tiet_hoa_don) : [];
        const isUnpaid = hd.trang_thai_thu === "ChuaThu";

        const statusLabel = {
            DaThu: '<span class="badge bg-success fs-6">ĐÃ THANH TOÁN</span>',
            ChuaThu: '<span class="badge bg-warning text-dark fs-6">CHƯA THANH TOÁN</span>',
            DaHuy: '<span class="badge bg-secondary fs-6">ĐÃ HỦY</span>'
        }[hd.trang_thai_thu] || hd.trang_thai_thu;

        const html = `
            <div class="p-4 border rounded bg-white" id="invoiceTemplate">
                <div class="d-flex justify-content-between align-items-start border-bottom pb-3 mb-3">
                    <div>
                        <h5 class="fw-bold text-success mb-1">PHÒNG KHÁM ĐA KHOA PRO</h5>
                        <div class="small text-muted">Địa chỉ: Hưng Yên | Hotline: 0901.112.222</div>
                        <div class="small text-muted">Email: admin@phongkham.com</div>
                    </div>
                    <div class="text-end small">
                        <div class="mb-1">${statusLabel}</div>
                        <div><strong>Số hóa đơn:</strong> #HD-${String(hd.ma_hoa_don).padStart(4, "0")}</div>
                        <div><strong>Phiếu khám:</strong> #${hd.ma_phieu_kham}</div>
                        <div>Ngày thu: ${hd.ngay_thu ? formatDateTime(hd.ngay_thu) : "Chưa thu"}</div>
                    </div>
                </div>

                <h5 class="text-center fw-bold text-uppercase mb-3">PHIẾU THU &amp; HÓA ĐƠN VIỆN PHÍ</h5>

                <div class="row g-2 small mb-3 bg-light p-2 rounded">
                    <div class="col-md-6"><strong>Họ tên bệnh nhân:</strong> ${hd.ten_benh_nhan}</div>
                    <div class="col-md-6"><strong>Số điện thoại:</strong> ${hd.so_dien_thoai || "-"}</div>
                    <div class="col-12"><strong>Địa chỉ:</strong> ${hd.dia_chi || "-"}</div>
                </div>

                <table class="table table-sm table-bordered small mb-3">
                    <thead class="table-light">
                        <tr>
                            <th class="text-center" style="width:45px">STT</th>
                            <th>Nội dung / Khoản thu</th>
                            <th class="text-center" style="width:80px">SL</th>
                            <th class="text-end" style="width:130px">Đơn giá</th>
                            <th class="text-end" style="width:140px">Thành tiền</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${chiTietList.length ? chiTietList.map((item, idx) => `
                            <tr>
                                <td class="text-center">${idx + 1}</td>
                                <td class="fw-semibold">${item.ten_khoan_thu}</td>
                                <td class="text-center">${item.so_luong}</td>
                                <td class="text-end">${formatVND(item.don_gia)}</td>
                                <td class="text-end fw-semibold">${formatVND(item.thanh_tien)}</td>
                            </tr>
                        `).join("") : `
                            <tr><td colspan="5" class="text-center text-muted">Không có chi tiết khoản thu.</td></tr>
                        `}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="4" class="text-end">Tiền công khám:</td>
                            <td class="text-end fw-semibold">${formatVND(hd.tien_kham)}</td>
                        </tr>
                        <tr>
                            <td colspan="4" class="text-end">Tiền thuốc:</td>
                            <td class="text-end fw-semibold">${formatVND(hd.tien_thuoc)}</td>
                        </tr>
                        <tr class="table-success">
                            <td colspan="4" class="text-end fw-bold fs-6">TỔNG CỘNG THANH TOÁN:</td>
                            <td class="text-end fw-bold fs-6 text-danger">${formatVND(hd.tong_tien)}</td>
                        </tr>
                    </tfoot>
                </table>

                <div class="row text-center small mt-4 pt-2">
                    <div class="col-6">
                        <div class="fw-semibold">Người nộp tiền</div>
                        <div class="text-muted fst-italic">(Ký, ghi rõ họ tên)</div>
                    </div>
                    <div class="col-6">
                        <div class="fw-semibold">Thu ngân / Quản trị viên</div>
                        <div class="text-muted fst-italic mb-4">(Ký, đóng dấu)</div>
                        <div class="fw-bold mt-4">${currentUser.ho_ten}</div>
                    </div>
                </div>
            </div>

            <div class="d-flex justify-content-between align-items-center mt-3">
                <div>
                    ${isUnpaid ? `
                    <button class="btn btn-success btn-sm" onclick="thuPhiHoaDon(${hd.ma_hoa_don}, true)">
                        <i class="fa-solid fa-money-bill-wave me-1"></i>Xác nhận Thu phí ngay
                    </button>` : ""}
                </div>
                <div class="d-flex gap-2">
                    <button class="btn btn-secondary btn-sm" onclick="closeModal()">Đóng</button>
                    <button class="btn btn-primary btn-sm" onclick="inBieuMauHienTai('invoiceTemplate')">
                        <i class="fa-solid fa-print me-1"></i>In Hóa đơn (PDF)
                    </button>
                </div>
            </div>
        `;

        document.getElementById("appModalBody").innerHTML = html;
    } catch (err) {
        document.getElementById("appModalBody").innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
    }
}

// =========================================================================
// PHẦN 2: BÁO CÁO DOANH THU THEO BÁC SĨ (KÈM BIỂU ĐỒ CHART.JS)
// =========================================================================
async function renderBaoCao() {
    const content = document.getElementById("mainContent");
    content.innerHTML = `
        <!-- Thanh lọc theo khoảng thời gian -->
        <div class="card border-0 shadow-sm mb-3">
            <div class="card-body">
                <form id="formLocBaoCao" class="row g-2 align-items-end">
                    <div class="col-md-3">
                        <label class="form-label small fw-semibold mb-1">Từ ngày</label>
                        <input type="date" id="bcTuNgay" class="form-control form-control-sm">
                    </div>
                    <div class="col-md-3">
                        <label class="form-label small fw-semibold mb-1">Đến ngày</label>
                        <input type="date" id="bcDenNgay" class="form-control form-control-sm">
                    </div>
                    <div class="col-md-6 d-flex flex-wrap gap-2">
                        <button type="submit" class="btn btn-primary btn-sm">
                            <i class="fa-solid fa-filter me-1"></i>Lọc doanh thu
                        </button>
                        <button type="button" class="btn btn-outline-secondary btn-sm" onclick="resetBaoCao()">
                            Tất cả thời gian
                        </button>
                        <button type="button" class="btn btn-success btn-sm ms-md-auto" onclick="inBieuMauHienTai('baoCaoPrintWrap')">
                            <i class="fa-solid fa-print me-1"></i>In Báo cáo (PDF)
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <div id="baoCaoPrintWrap">
            <!-- 4 thẻ KPI doanh thu -->
            <div class="row g-3 mb-3">
                <div class="col-6 col-md-3">
                    <div class="card stat-card shadow-sm p-3 border-start border-4 border-primary">
                        <div class="text-muted small">Tổng ca khám đã thu</div>
                        <h4 class="fw-bold mb-0" id="bcTongCa">0</h4>
                    </div>
                </div>
                <div class="col-6 col-md-3">
                    <div class="card stat-card shadow-sm p-3 border-start border-4 border-info">
                        <div class="text-muted small">Doanh thu tiền khám</div>
                        <h5 class="fw-bold text-info mb-0" id="bcTongKham">0 đ</h5>
                    </div>
                </div>
                <div class="col-6 col-md-3">
                    <div class="card stat-card shadow-sm p-3 border-start border-4 border-warning">
                        <div class="text-muted small">Doanh thu tiền thuốc</div>
                        <h5 class="fw-bold text-warning mb-0" id="bcTongThuoc">0 đ</h5>
                    </div>
                </div>
                <div class="col-6 col-md-3">
                    <div class="card stat-card shadow-sm p-3 border-start border-4 border-success">
                        <div class="text-muted small">Tổng doanh thu thực thu</div>
                        <h5 class="fw-bold text-success mb-0" id="bcTongTatCa">0 đ</h5>
                    </div>
                </div>
            </div>

            <!-- Biểu đồ trực quan -->
            <div class="row g-3 mb-3">
                <div class="col-lg-8">
                    <div class="card border-0 shadow-sm h-100">
                        <div class="card-header bg-white fw-bold py-2">
                            <i class="fa-solid fa-chart-column text-success me-2"></i>So sánh Doanh thu theo Bác sĩ
                        </div>
                        <div class="card-body">
                            <canvas id="chartDoanhThuBacSi" height="120"></canvas>
                        </div>
                    </div>
                </div>
                <div class="col-lg-4">
                    <div class="card border-0 shadow-sm h-100">
                        <div class="card-header bg-white fw-bold py-2">
                            <i class="fa-solid fa-chart-pie text-primary me-2"></i>Cơ cấu Doanh thu
                        </div>
                        <div class="card-body d-flex align-items-center justify-content-center">
                            <canvas id="chartCoCauDoanhThu" height="200"></canvas>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Bảng thống kê chi tiết từng bác sĩ -->
            <div class="card border-0 shadow-sm">
                <div class="card-header bg-white fw-bold py-2 d-flex justify-content-between align-items-center">
                    <span><i class="fa-solid fa-table me-2 text-secondary"></i>Bảng Chi tiết Doanh thu theo Bác sĩ</span>
                    <small class="text-muted" id="bcKhoangThoiGianLabel">Tất cả thời gian</small>
                </div>
                <div class="card-body p-0">
                    <div class="table-responsive">
                        <table class="table table-hover align-middle mb-0">
                            <thead class="table-light">
                                <tr>
                                    <th class="text-center">STT</th>
                                    <th>Mã BS</th>
                                    <th>Họ tên Bác sĩ</th>
                                    <th class="text-center">Số ca đã thu</th>
                                    <th class="text-end">Doanh thu khám</th>
                                    <th class="text-end">Doanh thu thuốc</th>
                                    <th class="text-end">Tổng doanh thu</th>
                                    <th class="text-end">Tỷ trọng</th>
                                </tr>
                            </thead>
                            <tbody id="tbodyBaoCao">
                                <tr><td colspan="8" class="text-center py-4">Đang tải dữ liệu...</td></tr>
                            </tbody>
                            <tfoot id="tfootBaoCao" class="table-light fw-bold"></tfoot>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById("formLocBaoCao").addEventListener("submit", (e) => {
        e.preventDefault();
        loadBaoCao();
    });

    await loadBaoCao();
}

function resetBaoCao() {
    document.getElementById("bcTuNgay").value = "";
    document.getElementById("bcDenNgay").value = "";
    loadBaoCao();
}

async function loadBaoCao() {
    const tuNgay = document.getElementById("bcTuNgay")?.value || "";
    const denNgay = document.getElementById("bcDenNgay")?.value || "";

    const params = new URLSearchParams();
    if (tuNgay) params.append("tuNgay", tuNgay);
    if (denNgay) params.append("denNgay", denNgay);
    const query = params.toString() ? `?${params.toString()}` : "";

    const labelEl = document.getElementById("bcKhoangThoiGianLabel");
    if (tuNgay && denNgay) labelEl.textContent = `Từ ${formatDate(tuNgay)} đến ${formatDate(denNgay)}`;
    else if (tuNgay) labelEl.textContent = `Từ ngày ${formatDate(tuNgay)}`;
    else if (denNgay) labelEl.textContent = `Đến ngày ${formatDate(denNgay)}`;
    else labelEl.textContent = "Tất cả thời gian (chỉ tính hóa đơn Đã thu)";

    try {
        const data = await apiRequest(`/HoaDon/bao-cao-doanh-thu-bac-si${query}`) || [];

        const tongCa = data.reduce((s, r) => s + (r.so_ca_kham || 0), 0);
        const tongKham = data.reduce((s, r) => s + (r.doanh_thu_kham || 0), 0);
        const tongThuoc = data.reduce((s, r) => s + (r.doanh_thu_thuoc || 0), 0);
        const tongTatCa = data.reduce((s, r) => s + (r.tong_doanh_thu || 0), 0);

        document.getElementById("bcTongCa").textContent = tongCa;
        document.getElementById("bcTongKham").textContent = formatVND(tongKham);
        document.getElementById("bcTongThuoc").textContent = formatVND(tongThuoc);
        document.getElementById("bcTongTatCa").textContent = formatVND(tongTatCa);

        // Render bảng chi tiết
        const tbody = document.getElementById("tbodyBaoCao");
        const tfoot = document.getElementById("tfootBaoCao");

        if (!data.length) {
            tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-4">Không có dữ liệu doanh thu trong khoảng thời gian này.</td></tr>`;
            tfoot.innerHTML = "";
        } else {
            tbody.innerHTML = data.map((r, idx) => {
                const tyTrong = tongTatCa > 0 ? ((r.tong_doanh_thu / tongTatCa) * 100).toFixed(1) : "0.0";
                return `
                    <tr>
                        <td class="text-center">${idx + 1}</td>
                        <td>#BS-${r.ma_bac_si}</td>
                        <td class="fw-semibold">${r.ten_bac_si}</td>
                        <td class="text-center"><span class="badge bg-primary-subtle text-primary">${r.so_ca_kham}</span></td>
                        <td class="text-end">${formatVND(r.doanh_thu_kham)}</td>
                        <td class="text-end">${formatVND(r.doanh_thu_thuoc)}</td>
                        <td class="text-end fw-bold text-success">${formatVND(r.tong_doanh_thu)}</td>
                        <td class="text-end small">${tyTrong}%</td>
                    </tr>
                `;
            }).join("");

            tfoot.innerHTML = `
                <tr>
                    <td colspan="3" class="text-end">TỔNG CỘNG TOÀN PHÒNG KHÁM:</td>
                    <td class="text-center">${tongCa}</td>
                    <td class="text-end">${formatVND(tongKham)}</td>
                    <td class="text-end">${formatVND(tongThuoc)}</td>
                    <td class="text-end text-danger">${formatVND(tongTatCa)}</td>
                    <td class="text-end">100%</td>
                </tr>
            `;
        }

        // Vẽ biểu đồ cột so sánh doanh thu từng bác sĩ
        const barCtx = document.getElementById("chartDoanhThuBacSi").getContext("2d");
        if (baoCaoBarChart) baoCaoBarChart.destroy();
        baoCaoBarChart = new Chart(barCtx, {
            type: "bar",
            data: {
                labels: data.map(r => r.ten_bac_si),
                datasets: [
                    {
                        label: "Doanh thu khám (VNĐ)",
                        data: data.map(r => r.doanh_thu_kham || 0),
                        backgroundColor: "rgba(14, 165, 233, 0.8)",
                        borderRadius: 6
                    },
                    {
                        label: "Doanh thu thuốc (VNĐ)",
                        data: data.map(r => r.doanh_thu_thuoc || 0),
                        backgroundColor: "rgba(245, 158, 11, 0.85)",
                        borderRadius: 6
                    },
                    {
                        label: "Tổng doanh thu (VNĐ)",
                        data: data.map(r => r.tong_doanh_thu || 0),
                        backgroundColor: "rgba(15, 118, 110, 0.9)",
                        borderRadius: 6
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: ctx => `${ctx.dataset.label}: ${formatVND(ctx.parsed.y)}`
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: val => Number(val).toLocaleString("vi-VN") + " đ"
                        }
                    }
                }
            }
        });

        // Vẽ biểu đồ tròn cơ cấu Tiền khám / Tiền thuốc
        const pieCtx = document.getElementById("chartCoCauDoanhThu").getContext("2d");
        if (baoCaoDoughnutChart) baoCaoDoughnutChart.destroy();
        baoCaoDoughnutChart = new Chart(pieCtx, {
            type: "doughnut",
            data: {
                labels: ["Tiền công khám", "Tiền thuốc"],
                datasets: [{
                    data: [tongKham, tongThuoc],
                    backgroundColor: ["#0ea5e9", "#f59e0b"],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: "bottom" },
                    tooltip: {
                        callbacks: {
                            label: ctx => `${ctx.label}: ${formatVND(ctx.parsed)}`
                        }
                    }
                }
            }
        });
    } catch (err) {
        document.getElementById("tbodyBaoCao").innerHTML =
            `<tr><td colspan="8" class="text-center text-danger py-3">${err.message}</td></tr>`;
    }
}
