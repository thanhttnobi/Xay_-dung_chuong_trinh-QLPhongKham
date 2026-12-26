using System;

namespace Model
{
    public class LichHenModel
    {
        public int ma_lich_hen { get; set; }
        public int ma_benh_nhan { get; set; }
        public int ma_bac_si { get; set; }
        public DateTime thoi_gian_hen { get; set; }
        public string ly_do_kham { get; set; }
        public string trang_thai { get; set; }
        public bool da_nhac_lich { get; set; }
        public DateTime ngay_tao { get; set; }

        // Cac cot lay them khi JOIN bang de hien thi len giao dien va gui Email
        public string ten_benh_nhan { get; set; }
        public string sdt_benh_nhan { get; set; }
        public string ten_bac_si { get; set; }
        public string email { get; set; }
    }
}