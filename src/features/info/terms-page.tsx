import { InfoPage, InfoSection } from "./info-page";

export const POLICY_UPDATED = "11/12/2026";

export function TermsPage() {
  return (
    <InfoPage
      eyebrow="Điều khoản"
      title="Điều khoản sử dụng"
      description="Khi đăng nhập và dùng LEARNIVERSE, em đồng ý với các điều dưới đây. Nếu em chưa đủ 16 tuổi, hãy đọc cùng bố mẹ hoặc người giám hộ."
      updated={POLICY_UPDATED}
    >
      <InfoSection title="1. Tài khoản">
        <ul>
          <li>
            Em đăng nhập bằng tài khoản Google của chính mình. LEARNIVERSE không tạo và không lưu mật khẩu.
          </li>
          <li>Mỗi người dùng một tài khoản, không cho người khác mượn để học hộ hay làm bài hộ.</li>
          <li>
            Học sinh, giáo viên và quản trị viên có quyền khác nhau. Giáo viên chỉ có những quyền được cấp
            theo từng môn.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="2. Học tập trung thực">
        <ul>
          <li>
            Sao, điểm, chuỗi ngày học và thời gian học do máy chủ tính. Mọi cách can thiệp để tự cộng sao,
            cộng điểm hay xem trước đáp án đều bị cấm.
          </li>
          <li>
            Không cố tình gửi yêu cầu liên tục để làm quá tải website. Hệ thống tự giới hạn số lần gửi trong
            một khoảng thời gian.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="3. Trợ lý AI và Dạy AI">
        <ul>
          <li>
            Sao Nhí và Dạy AI dùng mô hình AI Google Gemini. AI có thể trả lời sai hoặc chấm chưa chính xác.
            Điểm AI chấm ở Dạy AI chỉ để em tham khảo; khi không chắc, hãy hỏi lại thầy cô hoặc xem lại sách.
          </li>
          <li>
            Mỗi tài khoản có số lượt dùng AI mỗi ngày (ví dụ 30 tin nhắn, 5 ảnh, 3 phiên Dạy AI). Quản trị
            viên có thể thay đổi số lượt hoặc tạm tắt AI khi cần.
          </li>
          <li>
            Không dùng AI để hỏi những nội dung không liên quan đến học tập hoặc không phù hợp lứa tuổi.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="4. Cộng đồng học tập">
        <p>Khi đăng bài hoặc bình luận, em đồng ý:</p>
        <ul>
          <li>Dùng lời lẽ lịch sự, tôn trọng bạn bè và thầy cô; không chửi bới, chế giễu, bắt nạt.</li>
          <li>
            Không đăng thông tin riêng tư của người khác (số điện thoại, địa chỉ, ảnh của bạn khi chưa được
            đồng ý...).
          </li>
          <li>Không đăng nội dung bạo lực, phản cảm, quảng cáo, lừa đảo, hoặc nội dung vi phạm pháp luật.</li>
          <li>Không đăng đề thi, đáp án đang dùng để kiểm tra khi thầy cô chưa cho phép.</li>
        </ul>
        <p>
          Bài viết vi phạm có thể bị ẩn và điểm đóng góp của bài đó bị thu lại. Tài khoản vi phạm nhiều lần có
          thể bị khóa.
        </p>
      </InfoSection>

      <InfoSection title="5. Nội dung bài học">
        <p>
          Nội dung bài học được biên soạn để hỗ trợ việc học theo chương trình lớp 9, bám theo bộ sách{" "}
          <em>Kết nối tri thức với cuộc sống</em>. Bản quyền sách giáo khoa thuộc về nhà xuất bản. Em chỉ dùng
          nội dung trên LEARNIVERSE cho việc học của mình, không sao chép để bán hay đăng lại với mục đích
          thương mại.
        </p>
      </InfoSection>

      <InfoSection title="6. Giới hạn trách nhiệm">
        <p>
          LEARNIVERSE là dự án học tập phi lợi nhuận của học sinh, cung cấp miễn phí. Chúng mình cố gắng giữ
          website hoạt động ổn định và nội dung chính xác, nhưng không thể bảo đảm website luôn chạy liên tục
          hay không bao giờ có sai sót. LEARNIVERSE không thay thế việc học trên lớp với thầy cô.
        </p>
      </InfoSection>

      <InfoSection title="7. Thay đổi điều khoản">
        <p>
          Khi điều khoản thay đổi, ngày cập nhật ở đầu trang sẽ đổi theo. Những thay đổi quan trọng sẽ được
          thông báo trên website.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
