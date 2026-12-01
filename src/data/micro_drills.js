/**
 * ATHENS Studio — Ngân Hàng 14 Bài Tập Nhanh 2 Phút (Micro-Drills theo 7 Chiều Tư Duy)
 * Gắn trực tiếp với lịch ôn tập ngắt quãng (SRS) và gợi ý theo chiều tư duy yếu nhất.
 */
(function (global) {
  'use strict';

  const MICRO_DRILLS = [
    {
      id: 'md_clarity_1',
      dimKey: 'clarity',
      dimLabel: '1. Độ rõ ràng (Clarity)',
      prompt: 'Hãy viết lại câu mơ hồ sau thành 1 luận đề có phạm vi và điều kiện rõ ràng: “Mạng xã hội đang hủy hoại giới trẻ.”',
      hint: 'Thu hẹp đối tượng (nhóm tuổi nào?), hành vi cụ thể (dùng bao lâu/kiểu gì?) và tác động đo được (giấc ngủ, chú ý...).',
      sampleAnswer: 'Trong nhóm học sinh trung học, việc dùng mạng xã hội dạng video ngắn trên 3 giờ/ngày trước khi ngủ làm giảm thời lượng ngủ sâu và khả năng tập trung học tập.'
    },
    {
      id: 'md_clarity_2',
      dimKey: 'clarity',
      dimLabel: '1. Độ rõ ràng (Clarity)',
      prompt: 'Câu “Cấm AI trong giáo dục là cần thiết” đang thiếu phạm vi ở điểm nào? Hãy thêm điều kiện áp dụng cụ thể.',
      hint: 'Phân biệt giữa dùng AI làm hộ bài thi với dùng AI hỗ trợ tra cứu/luyện tập.',
      sampleAnswer: 'Cần cấm học sinh dùng AI tạo sinh để viết thay bài kiểm tra đánh giá năng lực độc lập, nhưng vẫn cho phép dùng AI làm gia sư phản biện trong giờ tự học.'
    },
    {
      id: 'md_logic_1',
      dimKey: 'logicalValidity',
      dimLabel: '2. Hợp lệ logic (Logic)',
      prompt: 'Chỉ ra lỗ hổng logic trong câu: “Ai phản đối quy định kiểm duyệt này chắc chắn là người ủng hộ tin giả.”',
      hint: 'Gọi tên loại ngụy biện và chỉ ra ít nhất 1 phương án trung gian.',
      sampleAnswer: 'Đây là ngụy biện Lưỡng nan giả: một người có thể vừa phản đối tin giả, vừa lo ngại cơ chế kiểm duyệt thiếu minh bạch có thể bị lạm dụng để chặn phản biện hợp lệ.'
    },
    {
      id: 'md_logic_2',
      dimKey: 'logicalValidity',
      dimLabel: '2. Hợp lệ logic (Logic)',
      prompt: 'Tìm lỗi suy luận trong câu: “Từ khi ứng dụng giao đồ ăn phổ biến thì tỷ lệ béo phì tăng, suy ra ứng dụng giao đồ ăn là nguyên nhân chính gây béo phì.”',
      hint: 'Phân biệt tương quan thời gian với quan hệ nhân quả và nêu 1 biến nhiễu.',
      sampleAnswer: 'Đây là lỗi đánh đồng tương quan với nhân quả (Post hoc): cả hai có thể cùng tăng do biến nhiễu như lối sống ít vận động, tăng giờ làm việc văn phòng hoặc thay đổi khẩu phần.'
    },
    {
      id: 'md_evidence_1',
      dimKey: 'evidenceQuality',
      dimLabel: '3. Chất lượng chứng cứ (Evidence)',
      prompt: 'Một bài đăng nói “90% người dùng khen sản phẩm này hiệu quả” kèm 10 bình luận 5 sao. Cần hỏi thêm 2 câu gì để kiểm chứng bằng chứng này?',
      hint: 'Kiểm tra cỡ mẫu, phương pháp chọn mẫu và xung đột lợi ích.',
      sampleAnswer: '1) Cỡ mẫu khảo sát là bao nhiêu người và có nhóm đối chứng không? 2) Dữ liệu do đơn vị độc lập đo hay do chính hãng bán hàng chọn lọc công bố?'
    },
    {
      id: 'md_evidence_2',
      dimKey: 'evidenceQuality',
      dimLabel: '3. Chất lượng chứng cứ (Evidence)',
      prompt: 'Vì sao khi nghiên cứu phiên tòa Socrates (399 TCN), ta không nên chỉ đọc mỗi tác phẩm Apology của Plato như một biên bản tòa án nguyên văn?',
      hint: 'Nhớ khái niệm Vấn đề Socrates và đối chiếu đa nguồn.',
      sampleAnswer: 'Plato là học trò thân cận và viết Apology như một tác phẩm triết học–văn học; cần đối chiếu thêm với Xenophon, Aristophanes và Aristotle để tách sự kiện lịch sử khỏi diễn giải.'
    },
    {
      id: 'md_counter_1',
      dimKey: 'counterargument',
      dimLabel: '4. Phản biện (Counterargument)',
      prompt: 'Viết 1 phản ví dụ cụ thể làm lung lay luận đề: “Mọi đạo luật do đa số thông qua hợp pháp đều công bằng.”',
      hint: 'Nêu một trường hợp lịch sử hoặc tình huống cụ thể mà đa số hợp pháp vẫn tước quyền nhóm thiểu số.',
      sampleAnswer: 'Các đạo luật phân biệt chủng tộc trong lịch sử từng được đa số cử tri hợp pháp thông qua nhưng vẫn tước đoạt quyền cơ bản của nhóm thiểu số, nên hợp pháp theo số đông chưa đồng nghĩa với công bằng.'
    },
    {
      id: 'md_counter_2',
      dimKey: 'counterargument',
      dimLabel: '4. Phản biện (Counterargument)',
      prompt: 'Viết 1 phản ví dụ ngắn cho câu: “Nói dối luôn sai trong mọi hoàn cảnh.”',
      hint: 'Dùng tình huống xung đột nghĩa vụ đạo đức cụ thể.',
      sampleAnswer: 'Nếu một kẻ có vũ khí hỏi nơi ẩn náu của người vô tội để sát hại, việc nói dối để cứu mạng người cho thấy nghĩa vụ bảo vệ sinh mạng có thể vượt lên trên quy tắc nói thật tuyệt đối.'
    },
    {
      id: 'md_precision_1',
      dimKey: 'conceptualPrecision',
      dimLabel: '5. Chính xác khái niệm (Precision)',
      prompt: 'Phân biệt ngắn gọn hai nghĩa khác nhau của từ “công bằng” trong đề thi đại học.',
      hint: 'So sánh công bằng về quy trình/đề thi giống nhau với công bằng về cơ hội xuất phát.',
      sampleAnswer: '“Công bằng thủ tục” nghĩa là mọi thí sinh làm cùng một đề và chấm cùng một thang điểm; “công bằng cơ hội” xét thêm điều kiện tiếp cận tài liệu và môi trường học tập khác nhau giữa các vùng miền.'
    },
    {
      id: 'md_precision_2',
      dimKey: 'conceptualPrecision',
      dimLabel: '5. Chính xác khái niệm (Precision)',
      prompt: 'Trong tranh luận về AI, “độ chính xác thống kê cao” khác gì với “tính giải trình (explainability)”?',
      hint: 'Một bên nói về tỷ lệ đúng trung bình, bên kia nói về lý do cụ thể cho từng cá nhân.',
      sampleAnswer: 'Độ chính xác thống kê đo tỷ lệ dự đoán đúng trên toàn tập dữ liệu, còn tính giải trình đòi hỏi hệ thống phải giải thích được căn cứ cụ thể cho từng quyết định đơn lẻ để cá nhân bị từ chối có thể kiểm tra và khiếu nại.'
    },
    {
      id: 'md_calibration_1',
      dimKey: 'epistemicCalibration',
      dimLabel: '6. Hiệu chỉnh niềm tin (Calibration)',
      prompt: 'Câu “Tôi chắc chắn 100% học trực tuyến kém hiệu quả hơn học trực tiếp” bị lệch hiệu chỉnh ở đâu? Hãy viết lại cho cân bằng hơn.',
      hint: 'Thay khẳng định tuyệt đối bằng mức độ tin cậy đi kèm điều kiện kiểm chứng.',
      sampleAnswer: 'Với nhóm học sinh cần tương tác trực tiếp cao và chưa tự quản lý thời gian tốt, học trực tuyến thường kém hiệu quả hơn; nhưng tôi sẵn sàng điều chỉnh nếu có nghiên cứu đối chứng cho thấy mô hình trực tuyến tương tác cao đạt kết quả tương đương.'
    },
    {
      id: 'md_calibration_2',
      dimKey: 'epistemicCalibration',
      dimLabel: '6. Hiệu chỉnh niềm tin (Calibration)',
      prompt: 'Hãy nêu 1 bằng chứng cụ thể nào (nếu xuất hiện) sẽ khiến bạn phải thay đổi quan điểm hiện tại về việc dùng AI học tập.',
      hint: 'Đặt tiêu chí khả bác (falsifiability) — dấu hiệu của tư duy khoa học.',
      sampleAnswer: 'Nếu các thử nghiệm ngẫu nhiên có đối chứng trong 1 học kỳ cho thấy nhóm dùng AI làm gia sư phản biện đạt điểm tự giải quyết vấn đề mới cao hơn nhóm không dùng, tôi sẽ điều chỉnh lo ngại về việc AI làm thui chột tư duy.'
    },
    {
      id: 'md_revision_1',
      dimKey: 'intellectualRevision',
      dimLabel: '7. Sửa đổi nhận thức (Revision)',
      prompt: 'Khi gặp một phản ví dụ xác đáng, ngoài việc “đổi ý 180 độ”, còn cách sửa đổi lập trường nào trưởng thành hơn?',
      hint: 'Nghĩ về việc thu hẹp phạm vi hoặc thêm điều kiện ngoại lệ có nguyên tắc.',
      sampleAnswer: 'Ta có thể thu hẹp phạm vi áp dụng của luận đề (nêu rõ trường hợp nào vẫn đúng, trường hợp nào cần ngoại lệ theo nguyên tắc chung) thay vì bảo thủ giữ nguyên hoặc bỏ hoàn toàn lập trường cũ.'
    },
    {
      id: 'md_revision_2',
      dimKey: 'intellectualRevision',
      dimLabel: '7. Sửa đổi nhận thức (Revision)',
      prompt: 'Vì sao việc rơi vào trạng thái Aporia (tạm hoãn kết luận vì chưa đủ căn cứ) đôi khi lại tốt hơn việc vội chốt đáp án?',
      hint: 'Liên hệ giữa ảo tưởng tri thức và động lực tìm hiểu sâu hơn.',
      sampleAnswer: 'Aporia giúp ta nhận ra giới hạn của bằng chứng hiện có và tránh kết luận sai tự tin quá mức, mở đường cho việc đặt câu hỏi đúng và thu thập dữ liệu kiểm chứng tiếp theo.'
    }
  ];

  const MicroDrills = {
    getAll() { return MICRO_DRILLS.slice(); },
    getByDimension(dimKey) {
      if (!dimKey || dimKey === 'all') return MICRO_DRILLS.slice();
      return MICRO_DRILLS.filter((d) => d.dimKey === dimKey);
    },
    getById(id) { return MICRO_DRILLS.find((d) => d.id === id) || null; }
  };

  global.ATHENS_MICRO_DRILLS = MicroDrills;
})(typeof window !== 'undefined' ? window : globalThis);
