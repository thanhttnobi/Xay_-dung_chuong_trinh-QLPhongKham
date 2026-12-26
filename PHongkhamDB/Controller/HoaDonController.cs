using BLL.GiaoDien;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Serilog;
using System;
using System.Security.Claims;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class HoaDonController : ControllerBase
    {
        private IHoaDonBusiness _bus;
        public HoaDonController(IHoaDonBusiness bus)
        {
            _bus = bus;
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("danh-sach")]
        public IActionResult LayDanhSach()
        {
            return Ok(_bus.LayDanhSach());
        }

        [HttpGet("chi-tiet/{id}")]
        public IActionResult LayChiTietHoaDon(int id)
        {
            var data = _bus.LayChiTietHoaDon(id);
            if (data == null)
                return NotFound(new { thanh_cong = false, message = $"Không tìm thấy hóa đơn có mã {id}!" });
            return Ok(data);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("thu-phi")]
        public IActionResult ThuPhiHoaDon(int maHoaDon, int? maAdmin = null)
        {
            if (maHoaDon <= 0)
                return BadRequest(new { thanh_cong = false, message = "Mã hóa đơn không hợp lệ!" });

            int adminId = maAdmin ?? int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            if (adminId <= 0)
                return BadRequest(new { thanh_cong = false, message = "Mã quản trị viên không hợp lệ!" });

            bool kq = _bus.ThuPhiHoaDon(maHoaDon, adminId);
            if (!kq)
                return BadRequest(new { thanh_cong = false, message = "Thu phí hóa đơn thất bại!" });

            Log.Information("AUDIT LOG - Admin ID={MaAdmin} thu phi Hoa don ID={MaHoaDon}", adminId, maHoaDon);
            return Ok(new { thanh_cong = true, message = "Thu phí hóa đơn thành công!" });
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("bao-cao-doanh-thu-bac-si")]
        public IActionResult BaoCaoDoanhThuBacSi(DateTime? tuNgay = null, DateTime? denNgay = null)
        {
            return Ok(_bus.BaoCaoDoanhThuBacSi(tuNgay, denNgay));
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("huy/{id}")]
        public IActionResult HuyHoaDon(int id)
        {
            if (id <= 0)
                return BadRequest(new { thanh_cong = false, message = "Mã hóa đơn không hợp lệ!" });

            _bus.HuyHoaDon(id);
            Log.Information("AUDIT LOG - Huy Hoa don ID={MaHoaDon}", id);
            return Ok(new { thanh_cong = true, message = "Hủy hóa đơn thành công! (Dữ liệu lịch sử tài chính vẫn được bảo lưu theo quy định y tế)." });
        }
    }
}
