using BLL.GiaoDien;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Model;
using Serilog;
using System;
using System.Net;
using System.Net.Mail;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class LichHenController : ControllerBase
    {
        private ILichHenBusiness _bus;
        private IConfiguration _config;

        public LichHenController(ILichHenBusiness bus, IConfiguration config)
        {
            _bus = bus;
            _config = config;
        }

        

        [HttpGet("danh-sach")]
        public IActionResult LayDanhSach(int? maBacSi = null, int? maBenhNhan = null)
        {
            return Ok(_bus.LayDanhSach(maBacSi, maBenhNhan));
        }

       

        

        [HttpPut("huy/{id}")]
        public IActionResult Huy(int id)
        {
            _bus.Huy(id);
            Log.Information("AUDIT LOG - Huy lich hen ID={MaLichHen}", id);
            return Ok(new { message = "Hủy lịch hẹn thành công!" });
        }
        [HttpPost("dat-lich")]
        public IActionResult DatLich([FromBody] LichHenModel model)
        {
            if (model.ma_benh_nhan <= 0 || model.ma_bac_si <= 0)
                return BadRequest(new { thanh_cong = false, message = "Vui lòng chọn đầy đủ bệnh nhân và bác sĩ!" });

            bool kq = _bus.DatLich(model);
            if (!kq)
                return BadRequest(new { thanh_cong = false, message = "Đặt lịch khám thất bại!" });

            Log.Information("AUDIT LOG - Benh nhan ID={MaBN} dat lich hen voi Bac si ID={MaBS}", model.ma_benh_nhan, model.ma_bac_si);
            return Ok(new { thanh_cong = true, message = "Đặt lịch khám thành công!" });
        }

        [HttpPost("duyet-nhac-lich/{id}")]
        public IActionResult DuyetVaNhacLich(int id)
        {
            var data = _bus.DuyetVaNhacLich(id);
            if (data == null)
                return NotFound(new { thanh_cong = false, message = $"Không tìm thấy lịch hẹn có mã {id} để duyệt!" });

            string trangThaiMail = "Đã cập nhật trạng thái nhắc lịch.";
            // ... giữ nguyên đoạn gửi mail của bạn bên dưới ...
            return Ok(new { thanh_cong = true, message = trangThaiMail, chiTiet = data });
        }

        [HttpPut("sua")]
        public IActionResult Sua([FromBody] LichHenModel model)
        {
            if (model.ma_lich_hen <= 0)
                return BadRequest(new { thanh_cong = false, message = "Mã lịch hẹn không hợp lệ!" });

            bool kq = _bus.Sua(model);
            if (!kq)
                return BadRequest(new { thanh_cong = false, message = "Cập nhật lịch hẹn thất bại!" });

            return Ok(new { thanh_cong = true, message = "Cập nhật lịch hẹn thành công!" });
        }

    }
}
