CREATE TABLE nguoi_dung (
    ma_nguoi_dung INT IDENTITY(1,1) PRIMARY KEY,
    tai_khoan VARCHAR(50) NOT NULL UNIQUE,
    mat_khau VARCHAR(100) NOT NULL,
    ho_ten NVARCHAR(100) NOT NULL,
    vai_tro VARCHAR(20) NOT NULL,
    so_dien_thoai VARCHAR(15),
    email VARCHAR(100),
    trang_thai BIT DEFAULT 1 -- 1: Hoat dong, 0: Khoa
);
GO

CREATE TABLE benh_nhan (
    ma_benh_nhan INT IDENTITY(1,1) PRIMARY KEY,
    ma_nguoi_dung INT FOREIGN KEY REFERENCES nguoi_dung(ma_nguoi_dung),
    ho_ten NVARCHAR(100) NOT NULL,
    ngay_sinh DATE,
    gioi_tinh NVARCHAR(10),
    so_dien_thoai VARCHAR(15),
    dia_chi NVARCHAR(250),
    tien_su_benh NVARCHAR(MAX), -- Tien su benh ly
    di_ung NVARCHAR(500)        -- Di ung thuoc
);
GO

CREATE TABLE lich_hen (
    ma_lich_hen INT IDENTITY(1,1) PRIMARY KEY,
    ma_benh_nhan INT FOREIGN KEY REFERENCES benh_nhan(ma_benh_nhan),
    ma_bac_si INT FOREIGN KEY REFERENCES nguoi_dung(ma_nguoi_dung),
    thoi_gian_hen DATETIME NOT NULL,
    ly_do_kham NVARCHAR(500),
    trang_thai NVARCHAR(50) DEFAULT N'ChoDuyet', -- ChoDuyet, DaXacNhan, DaKham, DaHuy
    da_nhac_lich BIT DEFAULT 0,                  -- 0: Chua nhac, 1: Da gui email nhac lich
    ngay_tao DATETIME DEFAULT GETDATE()
);
GO

CREATE TABLE phieu_kham (
    ma_phieu_kham INT IDENTITY(1,1) PRIMARY KEY,
    ma_lich_hen INT FOREIGN KEY REFERENCES lich_hen(ma_lich_hen),
    ma_benh_nhan INT FOREIGN KEY REFERENCES benh_nhan(ma_benh_nhan),
    ma_bac_si INT FOREIGN KEY REFERENCES nguoi_dung(ma_nguoi_dung),
    trieu_chung NVARCHAR(500),
    ket_qua_can_lam_sang NVARCHAR(MAX), -- Ket qua xet nghiem, sieu am, link anh X-Quang
    chan_doan NVARCHAR(500),
    ngay_kham DATETIME DEFAULT GETDATE()
);
GO

CREATE TABLE thuoc (
    ma_thuoc INT IDENTITY(1,1) PRIMARY KEY,
    ten_thuoc NVARCHAR(150) NOT NULL,
    don_vi_tinh NVARCHAR(50),      
    don_gia FLOAT DEFAULT 0,
    so_luong_ton INT DEFAULT 0,     
    cach_dung_mau NVARCHAR(250)
);
GO

CREATE TABLE don_thuoc (
    ma_don_thuoc INT IDENTITY(1,1) PRIMARY KEY,
    ma_phieu_kham INT FOREIGN KEY REFERENCES phieu_kham(ma_phieu_kham),
    ma_bac_si INT FOREIGN KEY REFERENCES nguoi_dung(ma_nguoi_dung),
    trang_thai NVARCHAR(50) DEFAULT N'ChuaCap', -- ChuaCap, DaCapThuoc
    loi_dan NVARCHAR(500),
    ngay_ke DATETIME DEFAULT GETDATE()
);
GO

CREATE TABLE chi_tiet_don_thuoc (
    ma_chi_tiet INT IDENTITY(1,1) PRIMARY KEY,
    ma_don_thuoc INT FOREIGN KEY REFERENCES don_thuoc(ma_don_thuoc),
    ma_thuoc INT FOREIGN KEY REFERENCES thuoc(ma_thuoc),
    so_luong INT NOT NULL,
    lieu_dung NVARCHAR(250) -- VD: Sang 1 vien, Toi 1 vien sau an
);
GO

CREATE TABLE hoa_don (
    ma_hoa_don INT IDENTITY(1,1) PRIMARY KEY,
    ma_phieu_kham INT FOREIGN KEY REFERENCES phieu_kham(ma_phieu_kham),
    ma_benh_nhan INT FOREIGN KEY REFERENCES benh_nhan(ma_benh_nhan),
    ma_admin INT FOREIGN KEY REFERENCES nguoi_dung(ma_nguoi_dung), -- Admin thu tien
    tien_kham FLOAT DEFAULT 0,
    tien_thuoc FLOAT DEFAULT 0,
    tong_tien FLOAT DEFAULT 0,
    trang_thai_thu NVARCHAR(50) DEFAULT N'ChuaThu', -- ChuaThu, DaThu
    ngay_thu DATETIME
);
GO

CREATE TABLE chi_tiet_hoa_don (
    ma_chi_tiet INT IDENTITY(1,1) PRIMARY KEY,
    ma_hoa_don INT FOREIGN KEY REFERENCES hoa_don(ma_hoa_don),
    ten_khoan_thu NVARCHAR(200), -- Tien cong kham hoac Ten thuoc
    so_luong INT DEFAULT 1,
    don_gia FLOAT DEFAULT 0,
    thanh_tien FLOAT DEFAULT 0
);
GO

CREATE TABLE nhat_ky_he_thong (
    ma_nhat_ky INT IDENTITY(1,1) PRIMARY KEY,
    ma_nguoi_dung INT FOREIGN KEY REFERENCES nguoi_dung(ma_nguoi_dung),
    hanh_dong VARCHAR(50),     -- THEM, SUA, XOA, XEM_HO_SO
    ten_bang VARCHAR(50),
    ma_ban_ghi INT,
    noi_dung NVARCHAR(MAX),
    thoi_gian DATETIME DEFAULT GETDATE()
);
GO

INSERT INTO nguoi_dung (tai_khoan, mat_khau, ho_ten, vai_tro, so_dien_thoai, email) VALUES
('admin', '123456', N'Quan Tri Vien', 'Admin', '0901112222', 'admin@phongkham.com'),
('bacsi1', '123456', N'BS. Do Nam A ', 'BacSi', '0903334444', 'bs.an@phongkham.com'),
('bacsi2', '123456', N'BS. Do Thi B', 'BacSi', '0905556666', 'bs.binh@phongkham.com'),
('benhnhan1', '123456', N'Do Nam C', 'BenhNhan', '0987654321', 'namle@gmail.com'),
('benhnhan2', '123456', N'Do Thi D', 'BenhNhan', '0912345678', 'hapham@gmail.com');
GO

INSERT INTO benh_nhan (ma_nguoi_dung, ho_ten, ngay_sinh, gioi_tinh, so_dien_thoai, dia_chi, tien_su_benh, di_ung) VALUES
(4, N'Do Nam C', '2002-05-15', N'Nam', '0987654321', N'Hà Nội', N'Viêm dạ dày nhẹ', N'Không'),
(5, N'DO Thi D', '2004-10-20', N'Nữ', '0912345678', N'Hưng Yên', N'Huyết áp thấp', N'Dị ứng kháng sinh Penicillin');
GO

INSERT INTO thuoc (ten_thuoc, don_vi_tinh, don_gia, so_luong_ton, cach_dung_mau) VALUES
(N'Paracetamol 500mg', N'Viên', 2000, 500, N'Ngày uống 2 lần, mỗi lần 1 viên sau ăn khi sốt'),
(N'Amoxicillin 500mg', N'Viên', 3500, 300, N'Ngày uống 2 lần, sáng 1 viên, tối 1 viên sau ăn'),
(N'Omeprazol 20mg', N'Viên', 4000, 200, N'Uống 1 viên trước bữa ăn sáng 30 phút'),
(N'Vitamin C 500mg', N'Viên', 1500, 400, N'Uống 1 viên vào buổi sáng sau ăn');
GO

-- P1: Thủ tục Người dùng & Nhật ký bảo mật (Audit Log)
-- 1. Dang nhap he thong
CREATE PROCEDURE sp_nguoi_dung_dang_nhap
    @tai_khoan VARCHAR(50),
    @mat_khau VARCHAR(100)
AS
BEGIN
    SELECT ma_nguoi_dung, tai_khoan, ho_ten, vai_tro, so_dien_thoai, email
    FROM nguoi_dung
    WHERE tai_khoan = @tai_khoan 
      AND mat_khau = @mat_khau 
      AND trang_thai = 1;
END;
GO

-- 2. Lay danh sach Bac si (de hien thi len combobox khi Benh nhan dat lich)
CREATE PROCEDURE sp_nguoi_dung_lay_bac_si
AS
BEGIN
    SELECT ma_nguoi_dung, ho_ten, so_dien_thoai, email
    FROM nguoi_dung
    WHERE vai_tro = 'BacSi' AND trang_thai = 1;
END;
GO

-- 3. Ghi nhat ky he thong (Audit Log)
CREATE PROCEDURE sp_nhat_ky_them
    @ma_nguoi_dung INT,
    @hanh_dong VARCHAR(50),
    @ten_bang VARCHAR(50),
    @ma_ban_ghi INT,
    @noi_dung NVARCHAR(MAX)
AS
BEGIN
    INSERT INTO nhat_ky_he_thong (ma_nguoi_dung, hanh_dong, ten_bang, ma_ban_ghi, noi_dung)
    VALUES (@ma_nguoi_dung, @hanh_dong, @ten_bang, @ma_ban_ghi, @noi_dung);
END;
GO

-- PHẦN 2: Thủ tục Hồ sơ Bệnh nhân & Tiền sử
-- 4. Lay danh sach va tim kiem benh nhan
CREATE PROCEDURE sp_benh_nhan_danh_sach
    @tu_khoa NVARCHAR(100) = NULL
AS
BEGIN
    SELECT * FROM benh_nhan
    WHERE (@tu_khoa IS NULL OR @tu_khoa = '' 
           OR ho_ten LIKE N'%' + @tu_khoa + '%' 
           OR so_dien_thoai LIKE '%' + @tu_khoa + '%')
    ORDER BY ma_benh_nhan DESC;
END;
GO

-- 5. Xem chi tiet 1 ho so benh nhan
CREATE PROCEDURE sp_benh_nhan_lay_theo_id
    @ma_benh_nhan INT
AS
BEGIN
    SELECT * FROM benh_nhan WHERE ma_benh_nhan = @ma_benh_nhan;
END;
GO

-- 6. Them moi ho so benh nhan
CREATE PROCEDURE sp_benh_nhan_them
    @ma_nguoi_dung INT = NULL,
    @ho_ten NVARCHAR(100),
    @ngay_sinh DATE,
    @gioi_tinh NVARCHAR(10),
    @so_dien_thoai VARCHAR(15),
    @dia_chi NVARCHAR(250),
    @tien_su_benh NVARCHAR(MAX),
    @di_ung NVARCHAR(500)
AS
BEGIN
    INSERT INTO benh_nhan (ma_nguoi_dung, ho_ten, ngay_sinh, gioi_tinh, so_dien_thoai, dia_chi, tien_su_benh, di_ung)
    VALUES (@ma_nguoi_dung, @ho_ten, @ngay_sinh, @gioi_tinh, @so_dien_thoai, @dia_chi, @tien_su_benh, @di_ung);
    
    SELECT SCOPE_IDENTITY() AS ma_benh_nhan_moi;
END;
GO

-- 7. Cap nhat ho so, tien su benh va di ung
CREATE PROCEDURE sp_benh_nhan_sua
    @ma_benh_nhan INT,
    @ho_ten NVARCHAR(100),
    @ngay_sinh DATE,
    @gioi_tinh NVARCHAR(10),
    @so_dien_thoai VARCHAR(15),
    @dia_chi NVARCHAR(250),
    @tien_su_benh NVARCHAR(MAX),
    @di_ung NVARCHAR(500)
AS
BEGIN
    UPDATE benh_nhan
    SET ho_ten = @ho_ten,
        ngay_sinh = @ngay_sinh,
        gioi_tinh = @gioi_tinh,
        so_dien_thoai = @so_dien_thoai,
        dia_chi = @dia_chi,
        tien_su_benh = @tien_su_benh,
        di_ung = @di_ung
    WHERE ma_benh_nhan = @ma_benh_nhan;
END;
GO

-- PHẦN 3: Thủ tục Đặt lịch hẹn & Nhắc lịch Email/SMS
-- 8. Benh nhan dat lich hen kham
CREATE PROCEDURE sp_lich_hen_them
    @ma_benh_nhan INT,
    @ma_bac_si INT,
    @thoi_gian_hen DATETIME,
    @ly_do_kham NVARCHAR(500)
AS
BEGIN
    INSERT INTO lich_hen (ma_benh_nhan, ma_bac_si, thoi_gian_hen, ly_do_kham, trang_thai, da_nhac_lich)
    VALUES (@ma_benh_nhan, @ma_bac_si, @thoi_gian_hen, @ly_do_kham, N'ChoDuyet', 0);
END;
GO

-- 9. Lay danh sach lich hen (dung chung cho Admin, BacSi, BenhNhan)
CREATE PROCEDURE sp_lich_hen_danh_sach
    @ma_bac_si INT = NULL,
    @ma_benh_nhan INT = NULL
AS
BEGIN
    SELECT lh.*, 
           bn.ho_ten AS ten_benh_nhan, 
           bn.so_dien_thoai AS sdt_benh_nhan,
           nd.ho_ten AS ten_bac_si
    FROM lich_hen lh
    INNER JOIN benh_nhan bn ON lh.ma_benh_nhan = bn.ma_benh_nhan
    INNER JOIN nguoi_dung nd ON lh.ma_bac_si = nd.ma_nguoi_dung
    WHERE (@ma_bac_si IS NULL OR lh.ma_bac_si = @ma_bac_si)
      AND (@ma_benh_nhan IS NULL OR lh.ma_benh_nhan = @ma_benh_nhan)
    ORDER BY lh.thoi_gian_hen DESC;
END;
GO

-- 10. Admin duyet lich va danh dau da gui Email nhac lich
CREATE PROCEDURE sp_lich_hen_duyet_nhac_lich
    @ma_lich_hen INT
AS
BEGIN
    UPDATE lich_hen
    SET trang_thai = N'DaXacNhan',
        da_nhac_lich = 1
    WHERE ma_lich_hen = @ma_lich_hen;

    -- Tra ve thong tin email benh nhan de C# gui mail nhac lich
    SELECT lh.ma_lich_hen, lh.thoi_gian_hen, bn.ho_ten AS ten_benh_nhan, nd.email, bs.ho_ten AS ten_bac_si
    FROM lich_hen lh
    INNER JOIN benh_nhan bn ON lh.ma_benh_nhan = bn.ma_benh_nhan
    LEFT JOIN nguoi_dung nd ON bn.ma_nguoi_dung = nd.ma_nguoi_dung
    INNER JOIN nguoi_dung bs ON lh.ma_bac_si = bs.ma_nguoi_dung
    WHERE lh.ma_lich_hen = @ma_lich_hen;
END;
GO

-- PHẦN 4: Thủ tục Khám bệnh, Cận lâm sàng & Kê đơn thuốc (Trọng tâm)
-- 11. Bac si luu ket qua kham, ke don thuoc va tu dong tao hoa don
CREATE PROCEDURE sp_phieu_kham_them
    @ma_lich_hen INT,
    @ma_benh_nhan INT,
    @ma_bac_si INT,
    @trieu_chung NVARCHAR(500),
    @ket_qua_can_lam_sang NVARCHAR(MAX),
    @chan_doan NVARCHAR(500),
    @loi_dan NVARCHAR(500),
    @tien_kham FLOAT,
    @list_json_thuoc NVARCHAR(MAX) -- Chuoi JSON danh sach thuoc ke don
AS
BEGIN
    DECLARE @ma_phieu_kham INT;
    DECLARE @ma_don_thuoc INT;
    DECLARE @ma_hoa_don INT;
    DECLARE @tien_thuoc FLOAT = 0;

    -- B1: Luu phieu kham benh & can lam sang
    INSERT INTO phieu_kham (ma_lich_hen, ma_benh_nhan, ma_bac_si, trieu_chung, ket_qua_can_lam_sang, chan_doan)
    VALUES (@ma_lich_hen, @ma_benh_nhan, @ma_bac_si, @trieu_chung, @ket_qua_can_lam_sang, @chan_doan);
    
    SET @ma_phieu_kham = SCOPE_IDENTITY();

    -- Cap nhat trang thai lich hen thanh DaKham
    IF (@ma_lich_hen IS NOT NULL AND @ma_lich_hen > 0)
    BEGIN
        UPDATE lich_hen SET trang_thai = N'DaKham' WHERE ma_lich_hen = @ma_lich_hen;
    END

    -- B2: Luu don thuoc (Master) va chi tiet don thuoc (Detail) tu JSON
    IF (@list_json_thuoc IS NOT NULL AND @list_json_thuoc != '')
    BEGIN
        INSERT INTO don_thuoc (ma_phieu_kham, ma_bac_si, trang_thai, loi_dan)
        VALUES (@ma_phieu_kham, @ma_bac_si, N'ChuaCap', @loi_dan);
        
        SET @ma_don_thuoc = SCOPE_IDENTITY();

        INSERT INTO chi_tiet_don_thuoc (ma_don_thuoc, ma_thuoc, so_luong, lieu_dung)
        SELECT @ma_don_thuoc,
               JSON_VALUE(p.value, '$.ma_thuoc'),
               JSON_VALUE(p.value, '$.so_luong'),
               JSON_VALUE(p.value, '$.lieu_dung')
        FROM OPENJSON(@list_json_thuoc) AS p;

        -- Tinh tong tien thuoc trong don
        SELECT @tien_thuoc = ISNULL(SUM(ct.so_luong * t.don_gia), 0)
        FROM chi_tiet_don_thuoc ct
        INNER JOIN thuoc t ON ct.ma_thuoc = t.ma_thuoc
        WHERE ct.ma_don_thuoc = @ma_don_thuoc;
    END

    -- B3: Tu dong tao Hoa don cho thu phi (Master + Detail)
    INSERT INTO hoa_don (ma_phieu_kham, ma_benh_nhan, tien_kham, tien_thuoc, tong_tien, trang_thai_thu)
    VALUES (@ma_phieu_kham, @ma_benh_nhan, @tien_kham, @tien_thuoc, (@tien_kham + @tien_thuoc), N'ChuaThu');

    SET @ma_hoa_don = SCOPE_IDENTITY();

    -- Them dong tien cong kham vao chi tiet hoa don
    INSERT INTO chi_tiet_hoa_don (ma_hoa_don, ten_khoan_thu, so_luong, don_gia, thanh_tien)
    VALUES (@ma_hoa_don, N'Tiền công khám bệnh', 1, @tien_kham, @tien_kham);

    -- Them cac dong thuoc vao chi tiet hoa don
    IF (@ma_don_thuoc IS NOT NULL)
    BEGIN
        INSERT INTO chi_tiet_hoa_don (ma_hoa_don, ten_khoan_thu, so_luong, don_gia, thanh_tien)
        SELECT @ma_hoa_don, t.ten_thuoc, ct.so_luong, t.don_gia, (ct.so_luong * t.don_gia)
        FROM chi_tiet_don_thuoc ct
        INNER JOIN thuoc t ON ct.ma_thuoc = t.ma_thuoc
        WHERE ct.ma_don_thuoc = @ma_don_thuoc;
    END

    SELECT @ma_phieu_kham AS ma_phieu_kham_moi;
END;
GO

-- 12. Lay thong tin chi tiet Don thuoc de in ra mau (Template thuoc ban giao)
CREATE PROCEDURE sp_phieu_kham_in_don_thuoc
    @ma_phieu_kham INT
AS
BEGIN
    SELECT pk.ma_phieu_kham, pk.trieu_chung, pk.ket_qua_can_lam_sang, pk.chan_doan, pk.ngay_kham,
           bn.ho_ten AS ten_benh_nhan, bn.ngay_sinh, bn.gioi_tinh, bn.dia_chi, bn.di_ung,
           bs.ho_ten AS ten_bac_si,
           dt.ma_don_thuoc, dt.loi_dan, dt.trang_thai AS trang_thai_don,
           (
               SELECT ct.ma_thuoc, t.ten_thuoc, t.don_vi_tinh, ct.so_luong, ct.lieu_dung
               FROM chi_tiet_don_thuoc ct
               INNER JOIN thuoc t ON ct.ma_thuoc = t.ma_thuoc
               WHERE ct.ma_don_thuoc = dt.ma_don_thuoc
               FOR JSON PATH
           ) AS list_json_chi_tiet_thuoc
    FROM phieu_kham pk
    INNER JOIN benh_nhan bn ON pk.ma_benh_nhan = bn.ma_benh_nhan
    INNER JOIN nguoi_dung bs ON pk.ma_bac_si = bs.ma_nguoi_dung
    LEFT JOIN don_thuoc dt ON pk.ma_phieu_kham = dt.ma_phieu_kham
    WHERE pk.ma_phieu_kham = @ma_phieu_kham;
END;
GO

-- PHẦN 5: Thủ tục Quản lý Nhà thuốc & Xuất thuốc trừ tồn kho
-- 13. Lay danh sach thuoc trong kho
CREATE PROCEDURE sp_thuoc_danh_sach
    @ten_thuoc NVARCHAR(150) = NULL
AS
BEGIN
    SELECT * FROM thuoc
    WHERE (@ten_thuoc IS NULL OR @ten_thuoc = '' OR ten_thuoc LIKE N'%' + @ten_thuoc + '%')
    ORDER BY ten_thuoc ASC;
END;
GO

-- 14. Them thuoc moi vao kho
CREATE PROCEDURE sp_thuoc_them
    @ten_thuoc NVARCHAR(150),
    @don_vi_tinh NVARCHAR(50),
    @don_gia FLOAT,
    @so_luong_ton INT,
    @cach_dung_mau NVARCHAR(250)
AS
BEGIN
    INSERT INTO thuoc (ten_thuoc, don_vi_tinh, don_gia, so_luong_ton, cach_dung_mau)
    VALUES (@ten_thuoc, @don_vi_tinh, @don_gia, @so_luong_ton, @cach_dung_mau);
END;
GO

-- 15. Cap nhat gia thuoc va so luong ton kho
CREATE PROCEDURE sp_thuoc_sua
    @ma_thuoc INT,
    @ten_thuoc NVARCHAR(150),
    @don_vi_tinh NVARCHAR(50),
    @don_gia FLOAT,
    @so_luong_ton INT,
    @cach_dung_mau NVARCHAR(250)
AS
BEGIN
    UPDATE thuoc
    SET ten_thuoc = @ten_thuoc,
        don_vi_tinh = @don_vi_tinh,
        don_gia = @don_gia,
        so_luong_ton = @so_luong_ton,
        cach_dung_mau = @cach_dung_mau
    WHERE ma_thuoc = @ma_thuoc;
END;
GO

-- 16. Xuat thuoc theo don va tru ton kho (Kiem tra ton kho truoc khi xuat)
CREATE PROCEDURE sp_thuoc_xuat_theo_don
    @ma_don_thuoc INT
AS
BEGIN
    -- Kiem tra xem co thuoc nao trong don bi thieu ton kho khong
    IF EXISTS (
        SELECT 1 
        FROM chi_tiet_don_thuoc ct
        INNER JOIN thuoc t ON ct.ma_thuoc = t.ma_thuoc
        WHERE ct.ma_don_thuoc = @ma_don_thuoc AND ct.so_luong > t.so_luong_ton
    )
    BEGIN
        RAISERROR(N'Số lượng thuốc trong kho không đủ để cấp phát!', 16, 1);
        RETURN;
    END

    -- Tru so luong ton kho
    UPDATE t
    SET t.so_luong_ton = t.so_luong_ton - ct.so_luong
    FROM thuoc t
    INNER JOIN chi_tiet_don_thuoc ct ON t.ma_thuoc = ct.ma_thuoc
    WHERE ct.ma_don_thuoc = @ma_don_thuoc;

    -- Cap nhat trang thai don thuoc thanh DaCapThuoc
    UPDATE don_thuoc
    SET trang_thai = N'DaCapThuoc'
    WHERE ma_don_thuoc = @ma_don_thuoc;
END;
GO

-- PHẦN 6: Thủ tục Thu phí, Hóa đơn & Báo cáo Doanh thu Bác sĩ
-- 17. Lay danh sach hoa don
CREATE PROCEDURE sp_hoa_don_danh_sach
AS
BEGIN
    SELECT hd.*, bn.ho_ten AS ten_benh_nhan, bn.so_dien_thoai, bs.ho_ten AS ten_bac_si
    FROM hoa_don hd
    INNER JOIN benh_nhan bn ON hd.ma_benh_nhan = bn.ma_benh_nhan
    INNER JOIN phieu_kham pk ON hd.ma_phieu_kham = pk.ma_phieu_kham
    INNER JOIN nguoi_dung bs ON pk.ma_bac_si = bs.ma_nguoi_dung
    ORDER BY hd.ma_hoa_don DESC;
END;
GO

-- 18. Admin xac nhan thu phi hoa don
CREATE PROCEDURE sp_hoa_don_thu_phi
    @ma_hoa_don INT,
    @ma_admin INT
AS
BEGIN
    UPDATE hoa_don
    SET trang_thai_thu = N'DaThu',
        ma_admin = @ma_admin,
        ngay_thu = GETDATE()
    WHERE ma_hoa_don = @ma_hoa_don;
END;
GO

-- 19. Lay chi tiet hoa don de in phieu thu
CREATE PROCEDURE sp_hoa_don_lay_chi_tiet
    @ma_hoa_don INT
AS
BEGIN
    SELECT hd.*, bn.ho_ten AS ten_benh_nhan, bn.so_dien_thoai, bn.dia_chi,
           (
               SELECT ct.ten_khoan_thu, ct.so_luong, ct.don_gia, ct.thanh_tien
               FROM chi_tiet_hoa_don ct
               WHERE ct.ma_hoa_don = hd.ma_hoa_don
               FOR JSON PATH
           ) AS list_json_chi_tiet_hoa_don
    FROM hoa_don hd
    INNER JOIN benh_nhan bn ON hd.ma_benh_nhan = bn.ma_benh_nhan
    WHERE hd.ma_hoa_don = @ma_hoa_don;
END;
GO

-- 20. Bao cao doanh thu theo bac si (Chuc nang bat buoc so 6)
CREATE PROCEDURE sp_bao_cao_doanh_thu_bac_si
    @tu_ngay DATE = NULL,
    @den_ngay DATE = NULL
AS
BEGIN
    SELECT bs.ma_nguoi_dung AS ma_bac_si,
           bs.ho_ten AS ten_bac_si,
           COUNT(hd.ma_hoa_don) AS so_ca_kham,
           ISNULL(SUM(hd.tien_kham), 0) AS doanh_thu_kham,
           ISNULL(SUM(hd.tien_thuoc), 0) AS doanh_thu_thuoc,
           ISNULL(SUM(hd.tong_tien), 0) AS tong_doanh_thu
    FROM nguoi_dung bs
    LEFT JOIN phieu_kham pk ON bs.ma_nguoi_dung = pk.ma_bac_si
    LEFT JOIN hoa_don hd ON pk.ma_phieu_kham = hd.ma_phieu_kham 
                         AND hd.trang_thai_thu = N'DaThu'
                         AND (@tu_ngay IS NULL OR CAST(hd.ngay_thu AS DATE) >= @tu_ngay)
                         AND (@den_ngay IS NULL OR CAST(hd.ngay_thu AS DATE) <= @den_ngay)
    WHERE bs.vai_tro = 'BacSi'
    GROUP BY bs.ma_nguoi_dung, bs.ho_ten
    ORDER BY tong_doanh_thu DESC;
END;
GO

-- PHẦN 7: Chạy thử 1 luồng dữ liệu mẫu để kiểm tra ngay trong SQL
-- 1. Benh nhan (ID=1) dat lich kham voi Bac si An (ID=2)
EXEC sp_lich_hen_them 
    @ma_benh_nhan = 1, 
    @ma_bac_si = 2, 
    @thoi_gian_hen = '2026-10-15 09:00:00', 
    @ly_do_kham = N'Đau thượng vị, ợ chua';

-- 2. Admin duyet lich hen so 1
EXEC sp_lich_hen_duyet_nhac_lich @ma_lich_hen = 1;

-- 3. Bac si kham benh va ke 2 loai thuoc (truyen chuoi JSON)
EXEC sp_phieu_kham_them
    @ma_lich_hen = 1,
    @ma_benh_nhan = 1,
    @ma_bac_si = 2,
    @trieu_chung = N'Đau rát vùng thượng vị, buồn nôn nhẹ',
    @ket_qua_can_lam_sang = N'Nội soi dạ dày: Viêm xung huyết hang vị mức độ nhẹ',
    @chan_doan = N'Viêm dạ dày cấp',
    @loi_dan = N'Kiêng đồ chua cay, thức khuya, tái khám sau 1 tuần',
    @tien_kham = 150000,
    @list_json_thuoc = N'[
        {"ma_thuoc": 3, "so_luong": 14, "lieu_dung": "Uống 1 viên trước ăn sáng 30 phút"},
        {"ma_thuoc": 4, "so_luong": 10, "lieu_dung": "Uống 1 viên sau ăn sáng"}
    ]';

-- 4. Admin thu phi hoa don so 1 va xuat kho don thuoc so 1
EXEC sp_hoa_don_thu_phi @ma_hoa_don = 1, @ma_admin = 1;
EXEC sp_thuoc_xuat_theo_don @ma_don_thuoc = 1;

-- 5. Xem thu ket qua Bao cao doanh thu theo Bac si
EXEC sp_bao_cao_doanh_thu_bac_si;

USE QuanLyPhongKham;
GO
-- Bổ sung 
-- 1. CRUD Nguoi dung (Cho Admin quan ly tai khoan)
CREATE PROCEDURE sp_nguoi_dung_danh_sach
AS
BEGIN
    SELECT ma_nguoi_dung, tai_khoan, ho_ten, vai_tro, so_dien_thoai, email, trang_thai 
    FROM nguoi_dung ORDER BY ma_nguoi_dung DESC;
END;
GO

CREATE PROCEDURE sp_nguoi_dung_them
    @tai_khoan VARCHAR(50), @mat_khau VARCHAR(100), @ho_ten NVARCHAR(100),
    @vai_tro VARCHAR(20), @so_dien_thoai VARCHAR(15), @email VARCHAR(100)
AS
BEGIN
    INSERT INTO nguoi_dung (tai_khoan, mat_khau, ho_ten, vai_tro, so_dien_thoai, email, trang_thai)
    VALUES (@tai_khoan, @mat_khau, @ho_ten, @vai_tro, @so_dien_thoai, @email, 1);
END;
GO

CREATE PROCEDURE sp_nguoi_dung_sua
    @ma_nguoi_dung INT, @ho_ten NVARCHAR(100), @vai_tro VARCHAR(20),
    @so_dien_thoai VARCHAR(15), @email VARCHAR(100), @trang_thai BIT
AS
BEGIN
    UPDATE nguoi_dung
    SET ho_ten = @ho_ten, vai_tro = @vai_tro, so_dien_thoai = @so_dien_thoai, 
        email = @email, trang_thai = @trang_thai
    WHERE ma_nguoi_dung = @ma_nguoi_dung;
END;
GO

CREATE PROCEDURE sp_nguoi_dung_xoa
    @ma_nguoi_dung INT
AS
BEGIN
    DELETE FROM nguoi_dung WHERE ma_nguoi_dung = @ma_nguoi_dung;
END;
GO
/*
-- 2. Xoa ho so benh nhan
CREATE PROCEDURE sp_benh_nhan_xoa
    @ma_benh_nhan INT
AS
BEGIN
    DELETE FROM benh_nhan WHERE ma_benh_nhan = @ma_benh_nhan;
END;
GO

-- 3. Xoa thuoc trong kho
CREATE PROCEDURE sp_thuoc_xoa
    @ma_thuoc INT
AS
BEGIN
    DELETE FROM thuoc WHERE ma_thuoc = @ma_thuoc;
END;
GO
*/
-- 4. Sua, Huy va Xoa Lich hen
CREATE PROCEDURE sp_lich_hen_sua
    @ma_lich_hen INT,
    @ma_bac_si INT,
    @thoi_gian_hen DATETIME,
    @ly_do_kham NVARCHAR(500),
    @trang_thai NVARCHAR(50)
AS
BEGIN
    UPDATE lich_hen
    SET ma_bac_si = @ma_bac_si,
        thoi_gian_hen = @thoi_gian_hen,
        ly_do_kham = @ly_do_kham,
        trang_thai = @trang_thai
    WHERE ma_lich_hen = @ma_lich_hen;
END;
GO

CREATE PROCEDURE sp_lich_hen_xoa
    @ma_lich_hen INT
AS
BEGIN
    DELETE FROM lich_hen WHERE ma_lich_hen = @ma_lich_hen;
END;
GO

-- 5. Danh sach, Sua va Xoa Phieu kham
CREATE PROCEDURE sp_phieu_kham_danh_sach
    @ma_benh_nhan INT = NULL
AS
BEGIN
    SELECT pk.*, bn.ho_ten AS ten_benh_nhan, bs.ho_ten AS ten_bac_si, dt.ma_don_thuoc, dt.loi_dan
    FROM phieu_kham pk
    INNER JOIN benh_nhan bn ON pk.ma_benh_nhan = bn.ma_benh_nhan
    INNER JOIN nguoi_dung bs ON pk.ma_bac_si = bs.ma_nguoi_dung
    LEFT JOIN don_thuoc dt ON pk.ma_phieu_kham = dt.ma_phieu_kham
    WHERE (@ma_benh_nhan IS NULL OR pk.ma_benh_nhan = @ma_benh_nhan)
    ORDER BY pk.ma_phieu_kham DESC;
END;
GO

CREATE PROCEDURE sp_phieu_kham_sua
    @ma_phieu_kham INT,
    @trieu_chung NVARCHAR(500),
    @ket_qua_can_lam_sang NVARCHAR(MAX),
    @chan_doan NVARCHAR(500),
    @loi_dan NVARCHAR(500)
AS
BEGIN
    UPDATE phieu_kham
    SET trieu_chung = @trieu_chung,
        ket_qua_can_lam_sang = @ket_qua_can_lam_sang,
        chan_doan = @chan_doan
    WHERE ma_phieu_kham = @ma_phieu_kham;

    UPDATE don_thuoc
    SET loi_dan = @loi_dan
    WHERE ma_phieu_kham = @ma_phieu_kham;
END;
GO

CREATE PROCEDURE sp_phieu_kham_xoa
    @ma_phieu_kham INT
AS
BEGIN
    -- Xoa chi tiet hoa don & hoa don lien quan
    DELETE FROM chi_tiet_hoa_don WHERE ma_hoa_don IN (SELECT ma_hoa_don FROM hoa_don WHERE ma_phieu_kham = @ma_phieu_kham);
    DELETE FROM hoa_don WHERE ma_phieu_kham = @ma_phieu_kham;
    -- Xoa chi tiet don thuoc & don thuoc lien quan
    DELETE FROM chi_tiet_don_thuoc WHERE ma_don_thuoc IN (SELECT ma_don_thuoc FROM don_thuoc WHERE ma_phieu_kham = @ma_phieu_kham);
    DELETE FROM don_thuoc WHERE ma_phieu_kham = @ma_phieu_kham;
    -- Xoa phieu kham
    DELETE FROM phieu_kham WHERE ma_phieu_kham = @ma_phieu_kham;
END;
GO
/*
-- 6. Xoa Hoa donn 
CREATE PROCEDURE sp_hoa_don_xoa
    @ma_hoa_don INT
AS
BEGIN
    DELETE FROM chi_tiet_hoa_don WHERE ma_hoa_don = @ma_hoa_don;
    DELETE FROM hoa_don WHERE ma_hoa_don = @ma_hoa_don;
END;
GO
*/
CREATE OR ALTER PROCEDURE sp_lich_hen_huy
    @ma_lich_hen INT
AS
BEGIN
    UPDATE lich_hen
    SET trang_thai = N'DaHuy'
    WHERE ma_lich_hen = @ma_lich_hen;
END;
GO


USE QuanLyPhongKham;
GO

-- 1. Khoi phuc thu tuc lay danh sach nguoi dung 
CREATE OR ALTER PROCEDURE sp_nguoi_dung_danh_sach
AS
BEGIN
    SELECT ma_nguoi_dung, tai_khoan, ho_ten, vai_tro, so_dien_thoai, email, trang_thai 
    FROM nguoi_dung 
    ORDER BY ma_nguoi_dung DESC;
END;
GO

-- 2. Sua sp_thuoc_xuat_theo_don: Chan xuat trung don da cap thuoc
CREATE OR ALTER PROCEDURE sp_thuoc_xuat_theo_don
    @ma_don_thuoc INT
AS
BEGIN
    IF NOT EXISTS (SELECT 1 FROM don_thuoc WHERE ma_don_thuoc = @ma_don_thuoc)
    BEGIN
        RAISERROR(N'Đơn thuốc không tồn tại!', 16, 1);
        RETURN;
    END

    IF EXISTS (SELECT 1 FROM don_thuoc WHERE ma_don_thuoc = @ma_don_thuoc AND trang_thai = N'DaCapThuoc')
    BEGIN
        RAISERROR(N'Đơn thuốc này đã được cấp phát trước đó!', 16, 1);
        RETURN;
    END

    IF EXISTS (
        SELECT 1 
        FROM chi_tiet_don_thuoc ct
        INNER JOIN thuoc t ON ct.ma_thuoc = t.ma_thuoc
        WHERE ct.ma_don_thuoc = @ma_don_thuoc AND ct.so_luong > t.so_luong_ton
    )
    BEGIN
        RAISERROR(N'Số lượng thuốc trong kho không đủ để cấp phát!', 16, 1);
        RETURN;
    END

    UPDATE t
    SET t.so_luong_ton = t.so_luong_ton - ct.so_luong
    FROM thuoc t
    INNER JOIN chi_tiet_don_thuoc ct ON t.ma_thuoc = ct.ma_thuoc
    WHERE ct.ma_don_thuoc = @ma_don_thuoc;

    UPDATE don_thuoc
    SET trang_thai = N'DaCapThuoc'
    WHERE ma_don_thuoc = @ma_don_thuoc;
END;
GO

-- 3. Sua sp_hoa_don_thu_phi: Chan thu trung hoa don DaThu hoac DaHuy
CREATE OR ALTER PROCEDURE sp_hoa_don_thu_phi
    @ma_hoa_don INT,
    @ma_admin INT
AS
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM nguoi_dung 
        WHERE ma_nguoi_dung = @ma_admin AND vai_tro = 'Admin' AND trang_thai = 1
    )
    BEGIN
        RAISERROR(N'Người dùng không có quyền thu phí hoặc tài khoản đã bị khóa!', 16, 1);
        RETURN;
    END

    IF NOT EXISTS (SELECT 1 FROM hoa_don WHERE ma_hoa_don = @ma_hoa_don)
    BEGIN
        RAISERROR(N'Hóa đơn không tồn tại!', 16, 1);
        RETURN;
    END

    IF EXISTS (SELECT 1 FROM hoa_don WHERE ma_hoa_don = @ma_hoa_don AND trang_thai_thu = N'DaThu')
    BEGIN
        RAISERROR(N'Hóa đơn này đã được thu phí trước đó!', 16, 1);
        RETURN;
    END

    IF EXISTS (SELECT 1 FROM hoa_don WHERE ma_hoa_don = @ma_hoa_don AND trang_thai_thu = N'DaHuy')
    BEGIN
        RAISERROR(N'Không thể thu phí hóa đơn đã bị hủy!', 16, 1);
        RETURN;
    END

    UPDATE hoa_don
    SET trang_thai_thu = N'DaThu',
        ma_admin = @ma_admin,
        ngay_thu = GETDATE()
    WHERE ma_hoa_don = @ma_hoa_don;
END;
GO

-- 4. Them sp_hoa_don_huy: Cap nhat trang thai huy hoa don that trong DB
CREATE OR ALTER PROCEDURE sp_hoa_don_huy
    @ma_hoa_don INT
AS
BEGIN
    IF NOT EXISTS (SELECT 1 FROM hoa_don WHERE ma_hoa_don = @ma_hoa_don)
    BEGIN
        RAISERROR(N'Hóa đơn không tồn tại!', 16, 1);
        RETURN;
    END

    IF EXISTS (SELECT 1 FROM hoa_don WHERE ma_hoa_don = @ma_hoa_don AND trang_thai_thu = N'DaThu')
    BEGIN
        RAISERROR(N'Không thể hủy hóa đơn đã thu tiền!', 16, 1);
        RETURN;
    END

    UPDATE hoa_don
    SET trang_thai_thu = N'DaHuy'
    WHERE ma_hoa_don = @ma_hoa_don;
END;
GO

-- 5. Hoan thien sp_lich_hen_huy: Chan huy lich da kham xong
CREATE OR ALTER PROCEDURE sp_lich_hen_huy
    @ma_lich_hen INT
AS
BEGIN
    IF NOT EXISTS (SELECT 1 FROM lich_hen WHERE ma_lich_hen = @ma_lich_hen)
    BEGIN
        RAISERROR(N'Lịch hẹn không tồn tại!', 16, 1);
        RETURN;
    END

    IF EXISTS (SELECT 1 FROM lich_hen WHERE ma_lich_hen = @ma_lich_hen AND trang_thai = N'DaKham')
    BEGIN
        RAISERROR(N'Không thể hủy lịch hẹn đã hoàn thành khám!', 16, 1);
        RETURN;
    END

    UPDATE lich_hen
    SET trang_thai = N'DaHuy'
    WHERE ma_lich_hen = @ma_lich_hen;
END;
GO


USE QuanLyPhongKham;
GO

CREATE OR ALTER PROCEDURE sp_nguoi_dung_dang_nhap
    @tai_khoan VARCHAR(50),
    @mat_khau VARCHAR(100)
AS
BEGIN
    SELECT nd.ma_nguoi_dung, nd.tai_khoan, nd.ho_ten, nd.vai_tro, nd.so_dien_thoai, nd.email,
           bn.ma_benh_nhan
    FROM nguoi_dung nd
    LEFT JOIN benh_nhan bn ON nd.ma_nguoi_dung = bn.ma_nguoi_dung
    WHERE nd.tai_khoan = @tai_khoan 
      AND nd.mat_khau = @mat_khau 
      AND nd.trang_thai = 1;
END;
GO

USE QuanLyPhongKham;
GO

CREATE OR ALTER PROCEDURE dbo.sp_phieu_kham_sua
    @ma_phieu_kham INT,
    @trieu_chung NVARCHAR(MAX) = NULL,
    @ket_qua_can_lam_sang NVARCHAR(MAX) = NULL,
    @chan_doan NVARCHAR(MAX) = NULL,
    @loi_dan NVARCHAR(MAX) = NULL,
    @tien_kham DECIMAL(18, 2) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.phieu_kham WHERE ma_phieu_kham = @ma_phieu_kham)
    BEGIN
        RAISERROR (N'Không tìm thấy phiếu khám cần sửa!', 16, 1);
        RETURN;
    END

    UPDATE dbo.phieu_kham
    SET trieu_chung = ISNULL(@trieu_chung, trieu_chung),
        ket_qua_can_lam_sang = ISNULL(@ket_qua_can_lam_sang, ket_qua_can_lam_sang),
        chan_doan = ISNULL(@chan_doan, chan_doan),
        loi_dan = ISNULL(@loi_dan, loi_dan),
        tien_kham = ISNULL(@tien_kham, tien_kham)
    WHERE ma_phieu_kham = @ma_phieu_kham;
END
GO

SELECT COLUMN_NAME, DATA_TYPE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'phieu_kham';
USE QuanLyPhongKham;
GO

CREATE OR ALTER PROCEDURE dbo.sp_phieu_kham_sua
    @ma_phieu_kham INT,
    @trieu_chung NVARCHAR(MAX) = NULL,
    @ket_qua_can_lam_sang NVARCHAR(MAX) = NULL,
    @chan_doan NVARCHAR(MAX) = NULL,
    @loi_dan NVARCHAR(MAX) = NULL,
    @tien_kham DECIMAL(18, 2) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.phieu_kham WHERE ma_phieu_kham = @ma_phieu_kham)
    BEGIN
        RAISERROR (N'Không tìm thấy phiếu khám cần sửa!', 16, 1);
        RETURN;
    END

    UPDATE dbo.phieu_kham
    SET trieu_chung = ISNULL(@trieu_chung, trieu_chung),
        ket_qua_can_lam_sang = ISNULL(@ket_qua_can_lam_sang, ket_qua_can_lam_sang),
        chan_doan = ISNULL(@chan_doan, chan_doan)
    WHERE ma_phieu_kham = @ma_phieu_kham;
END
GO
SELECT ma_don_thuoc, ma_phieu_kham, trang_thai_don FROM dbo.don_thuoc;

USE QuanLyPhongKham;
GO

-- 1. Them nguoi dung: Chan trung tai khoan, sai vai tro
CREATE OR ALTER PROCEDURE sp_nguoi_dung_them
    @tai_khoan VARCHAR(50),
    @mat_khau VARCHAR(100),
    @ho_ten NVARCHAR(100),
    @vai_tro VARCHAR(20),
    @so_dien_thoai VARCHAR(15),
    @email VARCHAR(100)
AS
BEGIN
    IF EXISTS (SELECT 1 FROM nguoi_dung WHERE tai_khoan = @tai_khoan)
    BEGIN
        RAISERROR(N'Tên tài khoản này đã tồn tại trong hệ thống!', 16, 1);
        RETURN;
    END

    IF @vai_tro NOT IN ('Admin', 'BacSi', 'BenhNhan')
    BEGIN
        RAISERROR(N'Vai trò không hợp lệ! Chỉ chấp nhận Admin, BacSi hoặc BenhNhan.', 16, 1);
        RETURN;
    END

    INSERT INTO nguoi_dung (tai_khoan, mat_khau, ho_ten, vai_tro, so_dien_thoai, email, trang_thai)
    VALUES (@tai_khoan, @mat_khau, @ho_ten, @vai_tro, @so_dien_thoai, @email, 1);
END;
GO

-- 2. Sua nguoi dung: Kiem tra ton tai
CREATE OR ALTER PROCEDURE sp_nguoi_dung_sua
    @ma_nguoi_dung INT,
    @ho_ten NVARCHAR(100),
    @vai_tro VARCHAR(20),
    @so_dien_thoai VARCHAR(15),
    @email VARCHAR(100),
    @trang_thai BIT
AS
BEGIN
    IF NOT EXISTS (SELECT 1 FROM nguoi_dung WHERE ma_nguoi_dung = @ma_nguoi_dung)
    BEGIN
        RAISERROR(N'Không tìm thấy tài khoản người dùng cần cập nhật!', 16, 1);
        RETURN;
    END

    IF @vai_tro NOT IN ('Admin', 'BacSi', 'BenhNhan')
    BEGIN
        RAISERROR(N'Vai trò không hợp lệ! Chỉ chấp nhận Admin, BacSi hoặc BenhNhan.', 16, 1);
        RETURN;
    END

    UPDATE nguoi_dung
    SET ho_ten = @ho_ten, vai_tro = @vai_tro, so_dien_thoai = @so_dien_thoai,
        email = @email, trang_thai = @trang_thai
    WHERE ma_nguoi_dung = @ma_nguoi_dung;
END;
GO

-- 3. Xoa nguoi dung: Chan xoa neu khong ton tai hoac da co du lieu lien quan
CREATE OR ALTER PROCEDURE sp_nguoi_dung_xoa
    @ma_nguoi_dung INT
AS
BEGIN
    IF NOT EXISTS (SELECT 1 FROM nguoi_dung WHERE ma_nguoi_dung = @ma_nguoi_dung)
    BEGIN
        RAISERROR(N'Không tìm thấy tài khoản người dùng cần xóa!', 16, 1);
        RETURN;
    END

    IF EXISTS (SELECT 1 FROM benh_nhan WHERE ma_nguoi_dung = @ma_nguoi_dung)
       OR EXISTS (SELECT 1 FROM lich_hen WHERE ma_bac_si = @ma_nguoi_dung)
       OR EXISTS (SELECT 1 FROM phieu_kham WHERE ma_bac_si = @ma_nguoi_dung)
       OR EXISTS (SELECT 1 FROM don_thuoc WHERE ma_bac_si = @ma_nguoi_dung)
       OR EXISTS (SELECT 1 FROM hoa_don WHERE ma_admin = @ma_nguoi_dung)
       OR EXISTS (SELECT 1 FROM nhat_ky_he_thong WHERE ma_nguoi_dung = @ma_nguoi_dung)
    BEGIN
        RAISERROR(N'Không thể xóa tài khoản đã phát sinh dữ liệu! Vui lòng khóa tài khoản thay vì xóa.', 16, 1);
        RETURN;
    END

    DELETE FROM nguoi_dung WHERE ma_nguoi_dung = @ma_nguoi_dung;
END;
GO

-- 4. Them benh nhan: Kiem tra khoa ngoai ma_nguoi_dung neu co truyen
CREATE OR ALTER PROCEDURE sp_benh_nhan_them
    @ma_nguoi_dung INT = NULL,
    @ho_ten NVARCHAR(100),
    @ngay_sinh DATE,
    @gioi_tinh NVARCHAR(10),
    @so_dien_thoai VARCHAR(15),
    @dia_chi NVARCHAR(250),
    @tien_su_benh NVARCHAR(MAX),
    @di_ung NVARCHAR(500)
AS
BEGIN
    IF @ma_nguoi_dung <= 0 SET @ma_nguoi_dung = NULL;

    IF @ma_nguoi_dung IS NOT NULL AND NOT EXISTS (SELECT 1 FROM nguoi_dung WHERE ma_nguoi_dung = @ma_nguoi_dung)
    BEGIN
        RAISERROR(N'Tài khoản người dùng liên kết không tồn tại!', 16, 1);
        RETURN;
    END

    INSERT INTO benh_nhan (ma_nguoi_dung, ho_ten, ngay_sinh, gioi_tinh, so_dien_thoai, dia_chi, tien_su_benh, di_ung)
    VALUES (@ma_nguoi_dung, @ho_ten, @ngay_sinh, @gioi_tinh, @so_dien_thoai, @dia_chi, @tien_su_benh, @di_ung);

    SELECT SCOPE_IDENTITY() AS ma_benh_nhan_moi;
END;
GO

-- 5. Sua benh nhan: Kiem tra ton tai
CREATE OR ALTER PROCEDURE sp_benh_nhan_sua
    @ma_benh_nhan INT,
    @ho_ten NVARCHAR(100),
    @ngay_sinh DATE,
    @gioi_tinh NVARCHAR(10),
    @so_dien_thoai VARCHAR(15),
    @dia_chi NVARCHAR(250),
    @tien_su_benh NVARCHAR(MAX),
    @di_ung NVARCHAR(500)
AS
BEGIN
    IF NOT EXISTS (SELECT 1 FROM benh_nhan WHERE ma_benh_nhan = @ma_benh_nhan)
    BEGIN
        RAISERROR(N'Không tìm thấy hồ sơ bệnh nhân cần cập nhật!', 16, 1);
        RETURN;
    END

    UPDATE benh_nhan
    SET ho_ten = @ho_ten,
        ngay_sinh = @ngay_sinh,
        gioi_tinh = @gioi_tinh,
        so_dien_thoai = @so_dien_thoai,
        dia_chi = @dia_chi,
        tien_su_benh = @tien_su_benh,
        di_ung = @di_ung
    WHERE ma_benh_nhan = @ma_benh_nhan;
END;
GO

-- 6. Dat lich hen: Kiem tra benh nhan, bac si va trung lich bac si
CREATE OR ALTER PROCEDURE sp_lich_hen_them
    @ma_benh_nhan INT,
    @ma_bac_si INT,
    @thoi_gian_hen DATETIME,
    @ly_do_kham NVARCHAR(500)
AS
BEGIN
    IF NOT EXISTS (SELECT 1 FROM benh_nhan WHERE ma_benh_nhan = @ma_benh_nhan)
    BEGIN
        RAISERROR(N'Hồ sơ bệnh nhân không tồn tại!', 16, 1);
        RETURN;
    END

    IF NOT EXISTS (SELECT 1 FROM nguoi_dung WHERE ma_nguoi_dung = @ma_bac_si AND vai_tro = 'BacSi' AND trang_thai = 1)
    BEGIN
        RAISERROR(N'Bác sĩ được chọn không tồn tại hoặc đang ngừng hoạt động!', 16, 1);
        RETURN;
    END

    IF EXISTS (
        SELECT 1 FROM lich_hen
        WHERE ma_bac_si = @ma_bac_si
          AND thoi_gian_hen = @thoi_gian_hen
          AND trang_thai <> N'DaHuy'
    )
    BEGIN
        RAISERROR(N'Bác sĩ đã có lịch hẹn khác vào khung giờ này! Vui lòng chọn giờ khác.', 16, 1);
        RETURN;
    END

    INSERT INTO lich_hen (ma_benh_nhan, ma_bac_si, thoi_gian_hen, ly_do_kham, trang_thai, da_nhac_lich)
    VALUES (@ma_benh_nhan, @ma_bac_si, @thoi_gian_hen, @ly_do_kham, N'ChoDuyet', 0);
END;
GO

-- 7. Duyet & nhac lich: Chan duyet lich khong ton tai, da huy hoac da kham
CREATE OR ALTER PROCEDURE sp_lich_hen_duyet_nhac_lich
    @ma_lich_hen INT
AS
BEGIN
    IF NOT EXISTS (SELECT 1 FROM lich_hen WHERE ma_lich_hen = @ma_lich_hen)
    BEGIN
        RAISERROR(N'Không tìm thấy lịch hẹn cần duyệt!', 16, 1);
        RETURN;
    END

    IF EXISTS (SELECT 1 FROM lich_hen WHERE ma_lich_hen = @ma_lich_hen AND trang_thai IN (N'DaHuy', N'DaKham'))
    BEGIN
        RAISERROR(N'Không thể duyệt lịch hẹn đã hủy hoặc đã hoàn thành khám!', 16, 1);
        RETURN;
    END

    UPDATE lich_hen
    SET trang_thai = N'DaXacNhan',
        da_nhac_lich = 1
    WHERE ma_lich_hen = @ma_lich_hen;

    SELECT lh.ma_lich_hen, lh.thoi_gian_hen, bn.ho_ten AS ten_benh_nhan, nd.email, bs.ho_ten AS ten_bac_si
    FROM lich_hen lh
    INNER JOIN benh_nhan bn ON lh.ma_benh_nhan = bn.ma_benh_nhan
    LEFT JOIN nguoi_dung nd ON bn.ma_nguoi_dung = nd.ma_nguoi_dung
    INNER JOIN nguoi_dung bs ON lh.ma_bac_si = bs.ma_nguoi_dung
    WHERE lh.ma_lich_hen = @ma_lich_hen;
END;
GO

-- 8. Sua lich hen: Chan sua lich khong ton tai hoac da kham xong
CREATE OR ALTER PROCEDURE sp_lich_hen_sua
    @ma_lich_hen INT,
    @ma_bac_si INT,
    @thoi_gian_hen DATETIME,
    @ly_do_kham NVARCHAR(500),
    @trang_thai NVARCHAR(50)
AS
BEGIN
    IF NOT EXISTS (SELECT 1 FROM lich_hen WHERE ma_lich_hen = @ma_lich_hen)
    BEGIN
        RAISERROR(N'Không tìm thấy lịch hẹn cần cập nhật!', 16, 1);
        RETURN;
    END

    IF EXISTS (SELECT 1 FROM lich_hen WHERE ma_lich_hen = @ma_lich_hen AND trang_thai = N'DaKham')
    BEGIN
        RAISERROR(N'Không thể chỉnh sửa lịch hẹn đã hoàn thành khám!', 16, 1);
        RETURN;
    END

    IF NOT EXISTS (SELECT 1 FROM nguoi_dung WHERE ma_nguoi_dung = @ma_bac_si AND vai_tro = 'BacSi' AND trang_thai = 1)
    BEGIN
        RAISERROR(N'Bác sĩ được chọn không tồn tại hoặc đang ngừng hoạt động!', 16, 1);
        RETURN;
    END

    UPDATE lich_hen
    SET ma_bac_si = @ma_bac_si,
        thoi_gian_hen = @thoi_gian_hen,
        ly_do_kham = @ly_do_kham,
        trang_thai = CASE WHEN ISNULL(@trang_thai, '') = '' THEN trang_thai ELSE @trang_thai END
    WHERE ma_lich_hen = @ma_lich_hen;
END;
GO

-- 9. Them phieu kham: Kiem tra benh nhan, bac si, lich hen va ma thuoc trong JSON
CREATE OR ALTER PROCEDURE sp_phieu_kham_them
    @ma_lich_hen INT = NULL,
    @ma_benh_nhan INT,
    @ma_bac_si INT,
    @trieu_chung NVARCHAR(500),
    @ket_qua_can_lam_sang NVARCHAR(MAX),
    @chan_doan NVARCHAR(500),
    @loi_dan NVARCHAR(500),
    @tien_kham FLOAT,
    @list_json_thuoc NVARCHAR(MAX)
AS
BEGIN
    IF @ma_lich_hen <= 0 SET @ma_lich_hen = NULL;

    IF NOT EXISTS (SELECT 1 FROM benh_nhan WHERE ma_benh_nhan = @ma_benh_nhan)
    BEGIN
        RAISERROR(N'Hồ sơ bệnh nhân không tồn tại!', 16, 1);
        RETURN;
    END

    IF NOT EXISTS (SELECT 1 FROM nguoi_dung WHERE ma_nguoi_dung = @ma_bac_si AND vai_tro = 'BacSi' AND trang_thai = 1)
    BEGIN
        RAISERROR(N'Bác sĩ khám không tồn tại hoặc tài khoản đã bị khóa!', 16, 1);
        RETURN;
    END

    IF @ma_lich_hen IS NOT NULL AND NOT EXISTS (SELECT 1 FROM lich_hen WHERE ma_lich_hen = @ma_lich_hen)
    BEGIN
        RAISERROR(N'Mã lịch hẹn không tồn tại trong hệ thống!', 16, 1);
        RETURN;
    END

    IF @tien_kham < 0
    BEGIN
        RAISERROR(N'Tiền khám bệnh không được là số âm!', 16, 1);
        RETURN;
    END

    -- Kiem tra danh sach thuoc ke don (neu co)
    IF (@list_json_thuoc IS NOT NULL AND @list_json_thuoc != '' AND @list_json_thuoc != '[]')
    BEGIN
        IF EXISTS (
            SELECT 1 FROM OPENJSON(@list_json_thuoc) AS p
            WHERE CAST(JSON_VALUE(p.value, '$.so_luong') AS INT) <= 0
        )
        BEGIN
            RAISERROR(N'Số lượng thuốc kê trong đơn phải lớn hơn 0!', 16, 1);
            RETURN;
        END

        IF EXISTS (
            SELECT 1 FROM OPENJSON(@list_json_thuoc) AS p
            WHERE NOT EXISTS (SELECT 1 FROM thuoc t WHERE t.ma_thuoc = CAST(JSON_VALUE(p.value, '$.ma_thuoc') AS INT))
        )
        BEGIN
            RAISERROR(N'Có mã thuốc trong đơn không tồn tại trong kho!', 16, 1);
            RETURN;
        END
    END

    DECLARE @ma_phieu_kham INT;
    DECLARE @ma_don_thuoc INT;
    DECLARE @ma_hoa_don INT;
    DECLARE @tien_thuoc FLOAT = 0;

    INSERT INTO phieu_kham (ma_lich_hen, ma_benh_nhan, ma_bac_si, trieu_chung, ket_qua_can_lam_sang, chan_doan)
    VALUES (@ma_lich_hen, @ma_benh_nhan, @ma_bac_si, @trieu_chung, @ket_qua_can_lam_sang, @chan_doan);

    SET @ma_phieu_kham = SCOPE_IDENTITY();

    IF (@ma_lich_hen IS NOT NULL)
    BEGIN
        UPDATE lich_hen SET trang_thai = N'DaKham' WHERE ma_lich_hen = @ma_lich_hen;
    END

    IF (@list_json_thuoc IS NOT NULL AND @list_json_thuoc != '' AND @list_json_thuoc != '[]')
    BEGIN
        INSERT INTO don_thuoc (ma_phieu_kham, ma_bac_si, trang_thai, loi_dan)
        VALUES (@ma_phieu_kham, @ma_bac_si, N'ChuaCap', @loi_dan);

        SET @ma_don_thuoc = SCOPE_IDENTITY();

        INSERT INTO chi_tiet_don_thuoc (ma_don_thuoc, ma_thuoc, so_luong, lieu_dung)
        SELECT @ma_don_thuoc,
               JSON_VALUE(p.value, '$.ma_thuoc'),
               JSON_VALUE(p.value, '$.so_luong'),
               JSON_VALUE(p.value, '$.lieu_dung')
        FROM OPENJSON(@list_json_thuoc) AS p;

        SELECT @tien_thuoc = ISNULL(SUM(ct.so_luong * t.don_gia), 0)
        FROM chi_tiet_don_thuoc ct
        INNER JOIN thuoc t ON ct.ma_thuoc = t.ma_thuoc
        WHERE ct.ma_don_thuoc = @ma_don_thuoc;
    END

    INSERT INTO hoa_don (ma_phieu_kham, ma_benh_nhan, tien_kham, tien_thuoc, tong_tien, trang_thai_thu)
    VALUES (@ma_phieu_kham, @ma_benh_nhan, @tien_kham, @tien_thuoc, (@tien_kham + @tien_thuoc), N'ChuaThu');

    SET @ma_hoa_don = SCOPE_IDENTITY();

    INSERT INTO chi_tiet_hoa_don (ma_hoa_don, ten_khoan_thu, so_luong, don_gia, thanh_tien)
    VALUES (@ma_hoa_don, N'Tiền công khám bệnh', 1, @tien_kham, @tien_kham);

    IF (@ma_don_thuoc IS NOT NULL)
    BEGIN
        INSERT INTO chi_tiet_hoa_don (ma_hoa_don, ten_khoan_thu, so_luong, don_gia, thanh_tien)
        SELECT @ma_hoa_don, t.ten_thuoc, ct.so_luong, t.don_gia, (ct.so_luong * t.don_gia)
        FROM chi_tiet_don_thuoc ct
        INNER JOIN thuoc t ON ct.ma_thuoc = t.ma_thuoc
        WHERE ct.ma_don_thuoc = @ma_don_thuoc;
    END

    SELECT @ma_phieu_kham AS ma_phieu_kham_moi;
END;
GO

-- 10. Sua phieu kham: Kiem tra ton tai & cap nhat loi dan o bang don_thuoc
CREATE OR ALTER PROCEDURE sp_phieu_kham_sua
    @ma_phieu_kham INT,
    @trieu_chung NVARCHAR(500),
    @ket_qua_can_lam_sang NVARCHAR(MAX),
    @chan_doan NVARCHAR(500),
    @loi_dan NVARCHAR(500)
AS
BEGIN
    IF NOT EXISTS (SELECT 1 FROM phieu_kham WHERE ma_phieu_kham = @ma_phieu_kham)
    BEGIN
        RAISERROR(N'Không tìm thấy phiếu khám cần sửa!', 16, 1);
        RETURN;
    END

    UPDATE phieu_kham
    SET trieu_chung = @trieu_chung,
        ket_qua_can_lam_sang = @ket_qua_can_lam_sang,
        chan_doan = @chan_doan
    WHERE ma_phieu_kham = @ma_phieu_kham;

    UPDATE don_thuoc
    SET loi_dan = @loi_dan
    WHERE ma_phieu_kham = @ma_phieu_kham;
END;
GO

-- 11. Them thuoc: Chan trung ten thuoc va so am
CREATE OR ALTER PROCEDURE sp_thuoc_them
    @ten_thuoc NVARCHAR(150),
    @don_vi_tinh NVARCHAR(50),
    @don_gia FLOAT,
    @so_luong_ton INT,
    @cach_dung_mau NVARCHAR(250)
AS
BEGIN
    IF EXISTS (SELECT 1 FROM thuoc WHERE ten_thuoc = @ten_thuoc)
    BEGIN
        RAISERROR(N'Tên thuốc này đã có trong kho!', 16, 1);
        RETURN;
    END

    IF @don_gia < 0 OR @so_luong_ton < 0
    BEGIN
        RAISERROR(N'Đơn giá và số lượng tồn kho không được nhỏ hơn 0!', 16, 1);
        RETURN;
    END

    INSERT INTO thuoc (ten_thuoc, don_vi_tinh, don_gia, so_luong_ton, cach_dung_mau)
    VALUES (@ten_thuoc, @don_vi_tinh, @don_gia, @so_luong_ton, @cach_dung_mau);
END;
GO

-- 12. Sua thuoc: Kiem tra ton tai va so am
CREATE OR ALTER PROCEDURE sp_thuoc_sua
    @ma_thuoc INT,
    @ten_thuoc NVARCHAR(150),
    @don_vi_tinh NVARCHAR(50),
    @don_gia FLOAT,
    @so_luong_ton INT,
    @cach_dung_mau NVARCHAR(250)
AS
BEGIN
    IF NOT EXISTS (SELECT 1 FROM thuoc WHERE ma_thuoc = @ma_thuoc)
    BEGIN
        RAISERROR(N'Không tìm thấy thuốc cần cập nhật!', 16, 1);
        RETURN;
    END

    IF @don_gia < 0 OR @so_luong_ton < 0
    BEGIN
        RAISERROR(N'Đơn giá và số lượng tồn kho không được nhỏ hơn 0!', 16, 1);
        RETURN;
    END

    UPDATE thuoc
    SET ten_thuoc = @ten_thuoc,
        don_vi_tinh = @don_vi_tinh,
        don_gia = @don_gia,
        so_luong_ton = @so_luong_ton,
        cach_dung_mau = @cach_dung_mau
    WHERE ma_thuoc = @ma_thuoc;
END;
GO


