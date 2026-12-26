using BLL.GiaoDien;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Model;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class NguoiDungController : ControllerBase
    {
        private INguoiDungBusiness _bus;
        public NguoiDungController(INguoiDungBusiness bus)
        {
            _bus = bus;
        }

        [AllowAnonymous]
        [HttpPost("dang-nhap")]
        public IActionResult DangNhap([FromBody] DangNhapModel model)
        {
            if (string.IsNullOrWhiteSpace(model.tai_khoan) || string.IsNullOrWhiteSpace(model.mat_khau))
                return BadRequest(new { thanh_cong = false, message = "Vui lòng nhập đầy đủ tài khoản và mật khẩu!" });

            var user = _bus.DangNhap(model.tai_khoan, model.mat_khau);
            if (user == null)
                return BadRequest(new { thanh_cong = false, message = "Tài khoản, mật khẩu không đúng hoặc tài khoản đã bị khóa!" });

            return Ok(user);
        }

        [HttpGet("danh-sach-bac-si")]
        public IActionResult LayDanhSachBacSi()
        {
            return Ok(_bus.LayDanhSachBacSi());
        }

        [HttpPost("ghi-nhat-ky")]
        public IActionResult GhiNhatKy([FromBody] NhatKyModel model)
        {
            return Ok(_bus.GhiNhatKy(model));
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("danh-sach")]
        public IActionResult LayDanhSach() => Ok(_bus.LayDanhSach());

        [Authorize(Roles = "Admin")]
        [HttpPost("them")]
        public IActionResult Them([FromBody] NguoiDungModel model)
        {
            if (string.IsNullOrWhiteSpace(model.tai_khoan) || string.IsNullOrWhiteSpace(model.mat_khau))
                return BadRequest(new { thanh_cong = false, message = "Tài khoản và mật khẩu không được để trống!" });

            bool kq = _bus.Them(model);
            if (!kq)
                return BadRequest(new { thanh_cong = false, message = "Thêm người dùng thất bại!" });

            return Ok(new { thanh_cong = true, message = "Thêm người dùng thành công!" });
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("sua")]
        public IActionResult Sua([FromBody] NguoiDungModel model)
        {
            if (model.ma_nguoi_dung <= 0)
                return BadRequest(new { thanh_cong = false, message = "Mã người dùng không hợp lệ!" });

            bool kq = _bus.Sua(model);
            if (!kq)
                return BadRequest(new { thanh_cong = false, message = "Cập nhật người dùng thất bại!" });

            return Ok(new { thanh_cong = true, message = "Cập nhật người dùng thành công!" });
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("xoa/{id}")]
        public IActionResult Xoa(int id)
        {
            if (id <= 0)
                return BadRequest(new { thanh_cong = false, message = "Mã người dùng không hợp lệ!" });

            bool kq = _bus.Xoa(id);
            if (!kq)
                return BadRequest(new { thanh_cong = false, message = "Xóa người dùng thất bại!" });

            return Ok(new { thanh_cong = true, message = "Xóa người dùng thành công!" });
        }
    }
}
