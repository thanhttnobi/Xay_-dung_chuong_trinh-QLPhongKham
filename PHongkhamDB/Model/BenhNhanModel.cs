using System;

namespace Model
{
    public class BenhNhanModel
    {
        public int ma_benh_nhan { get; set; }
        public int? ma_nguoi_dung { get; set; }
        public string ho_ten { get; set; }
        public DateTime? ngay_sinh { get; set; }
        public string gioi_tinh { get; set; }
        public string so_dien_thoai { get; set; }
        public string dia_chi { get; set; }
        public string tien_su_benh { get; set; }
        public string di_ung { get; set; }
    }
}