using BLL.GiaoDien;
using DAL.GiaoDien;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using Model;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace BLL
{
    public class NguoiDungBusiness : INguoiDungBusiness
    {
        private INguoiDungRepository _res;
        private string secret;

        public NguoiDungBusiness(INguoiDungRepository res, IConfiguration configuration)
        {
            _res = res;
            secret = configuration["AppSettings:Secret"];
        }

        public NguoiDungModel DangNhap(string taiKhoan, string matKhau)
        {
            var user = _res.DangNhap(taiKhoan, matKhau);
            if (user == null)
                return null;

            // Tao chuoi JWT Token chua ID va Vai tro (Admin, BacSi, BenhNhan)
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.ASCII.GetBytes(secret);
            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new Claim[]
                {
                    new Claim(ClaimTypes.NameIdentifier, user.ma_nguoi_dung.ToString()),
                    new Claim(ClaimTypes.Name, user.tai_khoan),
                    new Claim(ClaimTypes.Role, user.vai_tro)
                }),
                Expires = DateTime.UtcNow.AddDays(7),
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };
            var token = tokenHandler.CreateToken(tokenDescriptor);
            user.token = tokenHandler.WriteToken(token);

            return user;
        }

        public List<NguoiDungModel> LayDanhSachBacSi()
        {
            return _res.LayDanhSachBacSi();
        }

        public bool GhiNhatKy(NhatKyModel model)
        {
            return _res.GhiNhatKy(model);
        }
        public List<NguoiDungModel> LayDanhSach() => _res.LayDanhSach();
        public bool Them(NguoiDungModel model) => _res.Them(model);
        public bool Sua(NguoiDungModel model) => _res.Sua(model);
        public bool Xoa(int maNguoiDung) => _res.Xoa(maNguoiDung);
    }
}