import { InfoPage, InfoSection, SCHOOL } from "./info-page";

export function AboutPage() {
  return (
    <InfoPage
      eyebrow="Giới thiệu"
      title="Về LEARNIVERSE"
      description="Vũ trụ học tập cho học sinh lớp 9, nơi AI giúp em hiểu bài thay vì làm bài hộ."
    >
      <InfoSection title="LEARNIVERSE là gì?">
        <p>
          LEARNIVERSE (&quot;vũ trụ học tập&quot;) là website học tập dành cho học sinh lớp 9, theo bộ sách{" "}
          <em>Kết nối tri thức với cuộc sống</em>, gồm ba môn:{" "}
          <strong>Toán 9, Ngữ văn 9 và Tiếng Anh 9</strong>.
        </p>
        <p>
          Website được xây dựng trong khuôn khổ dự án dự thi Cuộc thi nghiên cứu khoa học, kỹ thuật cấp tỉnh
          dành cho học sinh trung học tỉnh Tây Ninh, năm học 2026–2027, của học sinh {SCHOOL}.
        </p>
      </InfoSection>

      <InfoSection title="Vì sao có LEARNIVERSE?">
        <p>
          Gần như mọi học sinh 15 tuổi ở Việt Nam đã từng dùng chatbot AI để học (95,9% theo khảo sát PISA
          2025). Nhưng dùng AI để lấy đáp án nhanh chưa chắc giúp học tốt hơn: có nghiên cứu cho thấy học sinh
          luyện tập với AI trả lời thẳng thì điểm luyện tập tăng, nhưng khi tự làm bài lại thấp hơn bạn chưa
          từng dùng.
        </p>
        <p>
          LEARNIVERSE muốn trả lời câu hỏi:{" "}
          <strong>làm sao để AI giúp em hiểu bài, thay vì làm bài hộ em?</strong>
        </p>
      </InfoSection>

      <InfoSection title="Em học gì trên LEARNIVERSE?">
        <ul>
          <li>
            <strong>Bốn hoạt động cho mỗi bài:</strong> Lý thuyết, Bài tập, Dạy AI và Ôn tập. Mỗi hoạt động
            làm đạt được 1 sao; đủ 4 sao là hoàn thành bài.
          </li>
          <li>
            <strong>Sao Nhí, trợ lý AI có &quot;rào chắn&quot;:</strong> giải thích từng bước theo trình độ
            lớp 9, gợi ý cách làm chứ không chỉ đưa đáp án.
          </li>
          <li>
            <strong>Dạy AI:</strong> em đóng vai thầy cô giảng bài cho AI. AI đóng vai bạn chưa hiểu, hỏi lại
            5 lượt rồi chấm mức hiểu bài của em trên thang 10. Giảng lại cho người khác là một cách học rất
            hiệu quả.
          </li>
          <li>
            <strong>Nghe đọc bài:</strong> bấm nút &quot;Nghe&quot; ở mỗi mục lý thuyết để nghe giọng đọc;
            công thức Toán được đọc thành lời, bài Tiếng Anh được đọc bằng giọng Anh – Mỹ.
          </li>
          <li>
            <strong>Ôn tập và kiểm tra định kỳ</strong> có giới hạn thời gian, theo kế hoạch của nhà trường.
          </li>
          <li>
            <strong>Cộng đồng học tập</strong> chia theo môn để hỏi bài, chia sẻ tài liệu với bạn bè.
          </li>
          <li>
            <strong>Chuỗi ngày học, thời gian học và bảng xếp hạng</strong> giúp em duy trì thói quen học đều.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="Thầy cô vẫn giữ vai trò chính">
        <p>
          Nội dung bài học do thầy cô soạn và được quản trị viên duyệt trước khi học sinh thấy. Bài tự luận do
          thầy cô chấm và nhận xét. Kết quả, sao và điểm đều do máy chủ ghi nhận; đáp án đúng không bao giờ
          gửi về trình duyệt trước khi em nộp bài.
        </p>
      </InfoSection>

      <InfoSection title="Nhóm thực hiện">
        <ul>
          <li>Học sinh thực hiện: Nguyễn Quỳnh Lam, Nguyễn Chung Tiến (lớp 9C1)</li>
          <li>Giáo viên hướng dẫn: Huỳnh Đặng Hải Âu</li>
          <li>{SCHOOL}, xã Vĩnh Hưng, tỉnh Tây Ninh</li>
        </ul>
      </InfoSection>
    </InfoPage>
  );
}
