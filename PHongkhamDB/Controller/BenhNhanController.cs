using BLL.GiaoDien;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Model;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class BenhNhanController : ControllerBase
    {
        private IBenhNhanBusiness _bus;
        public BenhNhanController(IBenhNhanBusiness bus)
        {
            _bus = bus;
        }

        [Authorize(Roles = "Admin,BacSi")]
        [HttpGet("danh-sach")]
        public IActionResult LayDanhSach(string? tuKhoa = "")
        {
            return Ok(_bus.LayDanhSach(tuKhoa));
        }

        [HttpGet("lay-theo-id/{id}")]
        public IActionResult LayTheoId(int id)
        {
            var data = _bus.LayTheoId(id);
            if (data == null)
                return NotFound(new { thanh_cong = false, message = $"Không tìm thấy hồ sơ bệnh nhân có mã {id}!" });
            return Ok(data);
        }

        [Authorize(Roles = "Admin,BacSi")]
        [HttpPost("them")]
        public IActionResult Them([FromBody] BenhNhanModel model)
        {
            if (string.IsNullOrWhiteSpace(model.ho_ten))
                return BadRequest(new { thanh_cong = false, message = "Họ tên bệnh nhân không được để trống!" });

            bool kq = _bus.Them(model);
            if (!kq)
                return BadRequest(new { thanh_cong = false, message = "Thêm hồ sơ bệnh nhân thất bại!" });

            return Ok(new { thanh_cong = true, message = "Thêm hồ sơ bệnh nhân thành công!" });
        }

        [Authorize(Roles = "Admin,BacSi")]
        [HttpPut("sua")]
        public IActionResult Sua([FromBody] BenhNhanModel model)
        {
            if (model.ma_benh_nhan <= 0)
                return BadRequest(new { thanh_cong = false, message = "Mã bệnh nhân không hợp lệ!" });

            bool kq = _bus.Sua(model);
            if (!kq)
                return BadRequest(new { thanh_cong = false, message = "Cập nhật hồ sơ bệnh nhân thất bại!" });

            return Ok(new { thanh_cong = true, message = "Cập nhật hồ sơ bệnh nhân thành công!" });
        }
    }
}
