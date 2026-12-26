using System;

namespace Model
{
    public class NguoiDungModel
    {
        public int ma_nguoi_dung { get; set; }
        public int? ma_benh_nhan { get; set; }
        public string tai_khoan { get; set; }
        public string mat_khau { get; set; }
        public string ho_ten { get; set; }
        public string vai_tro { get; set; } 
        public string so_dien_thoai { get; set; }
        public string email { get; set; }
        public bool trang_thai { get; set; }
        public string token { get; set; } // Chuoi JWT tra ve khi dang nhap
    }

    public class DangNhapModel
    {
        public string tai_khoan { get; set; }
        public string mat_khau { get; set; }
    }

    public class NhatKyModel
    {
        public int ma_nguoi_dung { get; set; }
        public string hanh_dong { get; set; }
        public string ten_bang { get; set; }
        public int ma_ban_ghi { get; set; }
        public string noi_dung { get; set; }
    }


}