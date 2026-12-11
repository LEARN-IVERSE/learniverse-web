import Link from "next/link";

import { InfoPage, InfoSection, InfoTable } from "./info-page";
import { POLICY_UPDATED } from "./terms-page";

export function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Chính sách bảo mật"
      title="Chính sách bảo mật"
      description="LEARNIVERSE thu thập dữ liệu gì, dùng để làm gì, và em cùng phụ huynh có những quyền gì."
      updated={POLICY_UPDATED}
    >
      <InfoSection title="1. Chúng mình thu thập gì?">
        <p>
          Phần lớn người dùng là học sinh dưới 16 tuổi, nên chúng mình cố gắng chỉ thu thập những gì thật sự
          cần cho việc học.
        </p>
        <InfoTable
          rows={[
            ["Loại dữ liệu", "Cụ thể", "Dùng để"],
            [
              "Thông tin tài khoản từ Google",
              "Họ tên, địa chỉ email, mã tài khoản Google",
              "Đăng nhập, hiển thị tên của em",
            ],
            [
              "Kết quả học tập",
              "Bài em làm, câu trả lời, sao, điểm, bài tự luận",
              "Chấm bài, theo dõi tiến độ",
            ],
            [
              "Thời gian và chuỗi ngày học",
              "Những ngày em học, thời gian em mở trang học",
              "Chuỗi ngày học, bảng xếp hạng thời gian học",
            ],
            [
              "Nội dung em đăng",
              "Bài đăng, bình luận, ảnh và tệp PDF đính kèm, báo cáo vi phạm",
              "Cộng đồng học tập, kiểm duyệt",
            ],
            [
              "Trò chuyện với AI",
              "Câu hỏi, ảnh bài tập em gửi, câu trả lời của AI, các phiên Dạy AI",
              "Trả lời và chấm Dạy AI; tính số lượt dùng trong ngày",
            ],
            [
              "Dữ liệu kỹ thuật",
              "Mã phiên đăng nhập (cookie), địa chỉ mạng (IP) khi đăng nhập",
              "Giữ em đăng nhập; chống đăng nhập dồn dập",
            ],
          ]}
        />
        <p>
          <strong>Chúng mình không thu thập:</strong> mật khẩu, số điện thoại, địa chỉ nhà, ngày sinh. Website{" "}
          <strong>không có quảng cáo</strong>, không gắn công cụ theo dõi quảng cáo, và{" "}
          <strong>không bán dữ liệu</strong> của em cho bất kỳ ai.
        </p>
      </InfoSection>

      <InfoSection title="2. Ai nhìn thấy dữ liệu của em?">
        <ul>
          <li>
            <strong>Người dùng khác đã đăng nhập:</strong> thấy tên em trên bài đăng, bình luận và bảng xếp
            hạng.
          </li>
          <li>
            <strong>Thầy cô:</strong> thấy bài tự luận em nộp (để chấm) và nội dung cộng đồng bị báo cáo (để
            kiểm duyệt), trong phạm vi môn được giao.
          </li>
          <li>
            <strong>Quản trị viên:</strong> quản lý tài khoản, xem thống kê học tập và lượng dùng AI để vận
            hành website.
          </li>
          <li>
            Kết quả học tập, câu trả lời và cuộc trò chuyện với AI của em{" "}
            <strong>không hiện cho bạn bè</strong>.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="3. Dịch vụ bên ngoài chúng mình dùng">
        <InfoTable
          rows={[
            ["Dịch vụ", "Nhận dữ liệu gì", "Để làm gì"],
            ["Google (Đăng nhập bằng Google)", "Thông tin đăng nhập Google của em", "Xác minh em là ai"],
            [
              "Google Gemini",
              "Câu hỏi, ảnh bài tập và lời giảng em gửi cho AI",
              "Tạo câu trả lời và chấm Dạy AI",
            ],
            [
              "Google Cloud (máy chủ ở Singapore)",
              "Toàn bộ dữ liệu ở mục 1",
              "Lưu trữ cơ sở dữ liệu, ảnh và tệp",
            ],
            ["Vercel", "Các yêu cầu khi em mở trang web", "Chạy giao diện website"],
            [
              "Microsoft Azure AI Speech",
              "Chỉ nội dung chữ của mục lý thuyết, không kèm thông tin của em",
              "Tạo giọng đọc bài",
            ],
          ]}
        />
        <p>
          Vì vậy, <strong>đừng gửi thông tin riêng tư</strong> (số điện thoại, địa chỉ, mật khẩu...) cho trợ
          lý AI hoặc đăng lên cộng đồng.
        </p>
      </InfoSection>

      <InfoSection title="4. Cookie">
        <p>
          LEARNIVERSE chỉ dùng <strong>một cookie đăng nhập</strong> để biết em đã đăng nhập. Phiên đăng nhập
          tự hết hạn sau 7 ngày không dùng, và tối đa sau 30 ngày. Website không dùng cookie quảng cáo hay
          theo dõi.
        </p>
      </InfoSection>

      <InfoSection title="5. Chúng mình giữ dữ liệu bao lâu?">
        <ul>
          <li>
            Dữ liệu tài khoản và kết quả học tập được giữ trong thời gian em còn dùng website, để em không mất
            sao và tiến độ.
          </li>
          <li>Em có thể tự xóa cuộc trò chuyện với AI, kèm ảnh đã gửi trong đó.</li>
          <li>
            Bản ghi địa chỉ mạng dùng để chống đăng nhập dồn dập chỉ được giữ khoảng một phút rồi tự xóa.
          </li>
          <li>
            Website chưa có nút tự xóa tài khoản. Nếu em hoặc phụ huynh muốn xóa tài khoản và dữ liệu, hãy gửi
            yêu cầu qua email; chúng mình sẽ xử lý từng yêu cầu và báo lại kết quả cho em.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="6. Quyền của em và phụ huynh">
        <p>
          Theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 (có hiệu lực từ 01/01/2026), với trẻ em,{" "}
          <strong>
            người đại diện theo pháp luật (bố mẹ hoặc người giám hộ) thay mặt trẻ thực hiện các quyền về dữ
            liệu cá nhân
          </strong>
          . Em hoặc phụ huynh có thể:
        </p>
        <ul>
          <li>Hỏi xem LEARNIVERSE đang lưu những dữ liệu gì về em;</li>
          <li>Yêu cầu sửa thông tin sai;</li>
          <li>Yêu cầu xóa tài khoản và dữ liệu;</li>
          <li>Rút lại sự đồng ý và ngừng sử dụng website.</li>
        </ul>
        <p>
          Gửi yêu cầu tới email ở trang{" "}
          <Link href="/contact" className="font-semibold text-blue-700 hover:underline">
            Liên hệ
          </Link>
          , từ chính địa chỉ Gmail em dùng để đăng nhập (hoặc kèm thông tin để chúng mình xác minh nếu là phụ
          huynh).
        </p>
      </InfoSection>

      <InfoSection title="7. Bảo vệ dữ liệu">
        <ul>
          <li>Website chỉ chạy qua kết nối mã hóa HTTPS.</li>
          <li>
            Khóa bí mật của các dịch vụ (AI, cơ sở dữ liệu...) chỉ nằm trên máy chủ, trình duyệt không bao giờ
            thấy.
          </li>
          <li>
            Mỗi người chỉ mở được những trang và dữ liệu đúng với quyền của mình; máy chủ kiểm tra quyền ở mọi
            yêu cầu.
          </li>
          <li>Ảnh và tệp được tải về qua đường dẫn chỉ có hiệu lực trong thời gian ngắn.</li>
        </ul>
      </InfoSection>

      <InfoSection title="8. Thay đổi chính sách">
        <p>
          Khi chính sách thay đổi, ngày cập nhật ở đầu trang sẽ đổi theo. Những thay đổi quan trọng sẽ được
          thông báo trên website.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
