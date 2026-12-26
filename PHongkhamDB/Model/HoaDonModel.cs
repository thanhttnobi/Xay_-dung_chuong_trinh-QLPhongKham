using System;
using System.Collections.Generic;

namespace Model
{
    public class HoaDonModel
    {
        public int ma_hoa_don { get; set; }
        public int ma_phieu_kham { get; set; }
        public int ma_benh_nhan { get; set; }
        public int? ma_admin { get; set; }
        public double tien_kham { get; set; }
        public double tien_thuoc { get; set; }
        public double tong_tien { get; set; }
        public string trang_thai_thu { get; set; }
        public DateTime? ngay_thu { get; set; }

        //bo sung khi in hoa don
        public string ten_benh_nhan { get; set; }
        public string so_dien_thoai { get; set; }
        public string dia_chi { get; set; }
        public string ten_bac_si { get; set; }
        public string list_json_chi_tiet_hoa_don { get; set; }
    }

    public class ChiTietHoaDonModel
    {
        public string ten_khoan_thu { get; set; }
        public int so_luong { get; set; }
        public double don_gia { get; set; }
        public double thanh_tien { get; set; }
    }

    public class BaoCaoDoanhThuBacSiModel
    {
        public int ma_bac_si { get; set; }
        public string ten_bac_si { get; set; }
        public int so_ca_kham { get; set; }
        public double doanh_thu_kham { get; set; }
        public double doanh_thu_thuoc { get; set; }
        public double tong_doanh_thu { get; set; }
    }
}