using System;
using System.Collections.Generic;

namespace Model
{
    public class PhieuKhamModel
    {
        public int ma_phieu_kham { get; set; }
        public int? ma_lich_hen { get; set; }
        public int ma_benh_nhan { get; set; }
        public int ma_bac_si { get; set; }
        public string trieu_chung { get; set; }
        public string ket_qua_can_lam_sang { get; set; }
        public string chan_doan { get; set; }
        public DateTime ngay_kham { get; set; }

        // Thong tin kem theo de ke don thuoc va tao hoa don
        public string loi_dan { get; set; }
        public double tien_kham { get; set; }
        public List<ChiTietDonThuocModel> list_json_thuoc { get; set; }

        // In don thuoc
        public string ten_benh_nhan { get; set; }
        public DateTime? ngay_sinh { get; set; }
        public string gioi_tinh { get; set; }
        public string dia_chi { get; set; }
        public string di_ung { get; set; }
        public string ten_bac_si { get; set; }
        public int? ma_don_thuoc { get; set; }
        public string trang_thai_don { get; set; }
        public string list_json_chi_tiet_thuoc { get; set; }
    }

    public class ChiTietDonThuocModel
    {
        public int ma_thuoc { get; set; }
        public string ten_thuoc { get; set; }
        public string don_vi_tinh { get; set; }
        public int so_luong { get; set; }
        public string lieu_dung { get; set; }
    }
}