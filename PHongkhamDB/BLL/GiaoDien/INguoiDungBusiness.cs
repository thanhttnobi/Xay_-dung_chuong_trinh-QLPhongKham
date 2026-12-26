using Model;
using System.Collections.Generic;
using Microsoft.AspNetCore.Diagnostics;


namespace BLL.GiaoDien
{
    public interface INguoiDungBusiness
    {
        NguoiDungModel DangNhap(string taiKhoan, string matKhau);
        List<NguoiDungModel> LayDanhSachBacSi();
        bool GhiNhatKy(NhatKyModel model);
        List<NguoiDungModel> LayDanhSach();
        bool Them(NguoiDungModel model);
        bool Sua(NguoiDungModel model);
        bool Xoa(int maNguoiDung);

    }
}