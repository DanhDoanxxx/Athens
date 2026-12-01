/**
 * ATHENS Studio — Kho Tình Huống Tư Duy (Thinking Scenarios Library)
 * Giai đoạn 4: 10 tình huống đa lĩnh vực nạp trực tiếp vào Phòng Elenchus 7 bước.
 */
(function (global) {
  'use strict';

  const SCENARIOS = [
    {
      id: 'sc_majority_justice',
      category: 'phap_luat',
      categoryLabel: 'Pháp luật & Dân chủ',
      difficulty: 'Cơ bản',
      title: 'Quyết định của số đông có tự động là công bằng?',
      claimPrompt: 'Trong một xã hội dân chủ, mọi đạo luật được đa số công dân biểu quyết thông qua đều công bằng và mọi người bắt buộc phải tuân theo.',
      starterCounterexample: 'Các đạo luật phân biệt đối xử trong lịch sử từng được đa số hợp pháp thông qua nhưng tước đoạt quyền cơ bản của nhóm thiểu số.',
      focusDimension: 'Độ rõ ràng & Chính xác khái niệm (Clarity & Precision)',
      targetConcept: 'Chuyên chế số đông vs. Quyền thiểu số',
      relatedSourceId: 'plato_apol_36a'
    },
    {
      id: 'sc_free_speech_harm',
      category: 'phap_luat',
      categoryLabel: 'Pháp luật & Dân chủ',
      difficulty: 'Trung bình',
      title: 'Ranh giới giữa tự do chất vấn và gây hại công cộng',
      claimPrompt: 'Nhà nước nên cấm mọi phát ngôn công khai làm lung lay niềm tin của giới trẻ vào các giá trị truyền thống để bảo vệ sự ổn định xã hội.',
      starterCounterexample: 'Nếu áp dụng nguyên tắc này, mọi cải cách khoa học và đạo đức lớn (như xóa bỏ chế độ nô lệ) đều từng bị xem là phá vỡ giá trị truyền thống.',
      focusDimension: 'Phản biện & Hợp lệ logic (Counterargument & Logic)',
      targetConcept: 'Nguyên tắc gây hại (Harm Principle) & Tự do thảo luận',
      relatedSourceId: 'modern_mill_1859'
    },
    {
      id: 'sc_correlation_science',
      category: 'khoa_hoc',
      categoryLabel: 'Khoa học & Bằng chứng',
      difficulty: 'Cơ bản',
      title: 'Tương quan thống kê vs. quan hệ nhân quả',
      claimPrompt: 'Những khu vực có mật độ sử dụng mạng xã hội cao hơn cũng có tỷ lệ mất ngủ cao hơn, nên mạng xã hội chắc chắn là nguyên nhân chính gây mất ngủ.',
      starterCounterexample: 'Biến thứ ba như áp lực công việc đô thị hoặc thói quen thức khuya có thể đồng thời làm tăng cả việc dùng mạng xã hội lẫn tình trạng mất ngủ.',
      focusDimension: 'Chất lượng bằng chứng (Evidence Quality)',
      targetConcept: 'Biến nhiễu (Confounding) & Ngụy biện Post hoc',
      relatedSourceId: 'galileo_sep_scholar'
    },
    {
      id: 'sc_authority_vs_evidence',
      category: 'khoa_hoc',
      categoryLabel: 'Khoa học & Bằng chứng',
      difficulty: 'Trung bình',
      title: 'Đồng thuận chuyên gia vs. bằng chứng phản chứng mới',
      claimPrompt: 'Người không phải chuyên gia không bao giờ nên nghi ngờ kết luận đã được đa số học giả trong ngành đồng thuận.',
      starterCounterexample: 'Cần phân biệt giữa bác bỏ tùy tiện không bằng chứng với việc đặt câu hỏi dựa trên dữ liệu thực nghiệm mới có thể kiểm chứng độc lập.',
      focusDimension: 'Hiệu chỉnh nhận thức (Epistemic Calibration)',
      targetConcept: 'Thẩm quyền nhận thức vs. Kiểm chứng thực nghiệm',
      relatedSourceId: 'galileo_christina_1615'
    },
    {
      id: 'sc_ai_blackbox',
      category: 'cong_nghe_ai',
      categoryLabel: 'Công nghệ & AI',
      difficulty: 'Nâng cao',
      title: 'AI hộp đen chính xác hơn con người có nên tự ra quyết định?',
      claimPrompt: 'Nếu một hệ thống AI chẩn đoán y khoa có độ chính xác trung bình cao hơn bác sĩ, bệnh viện nên để AI tự quyết định phác đồ mà không cần giải thích chi tiết.',
      starterCounterexample: 'Khi AI sai lệch có hệ thống trên một nhóm bệnh nhân hiếm gặp, việc không giải trình được khiến bác sĩ không thể phát hiện và ngăn chặn sai sót kịp thời.',
      focusDimension: 'Hợp lệ logic & Phản biện (Logic & Counterargument)',
      targetConcept: 'Hộp đen thuật toán (Opacity) & Tính giải trình',
      relatedSourceId: 'ai_sep_ethics'
    },
    {
      id: 'sc_ai_authorship',
      category: 'cong_nghe_ai',
      categoryLabel: 'Công nghệ & AI',
      difficulty: 'Trung bình',
      title: 'Dùng AI viết bài luận có làm mất năng lực tư duy?',
      claimPrompt: 'Sinh viên sử dụng AI hỗ trợ viết bài luận học thuật đều đang gian lận và không học được tư duy phản biện.',
      starterCounterexample: 'Có sự khác biệt lớn giữa việc để AI viết thay toàn bộ với việc dùng AI làm đối tác phản biện giả định trong khi người học tự kiểm chứng nguồn độc lập.',
      focusDimension: 'Độ chính xác khái niệm (Conceptual Precision)',
      targetConcept: 'Học tập kiến tạo vs. Thay thế nhận thức',
      relatedSourceId: 'ai_unesco_2021'
    },
    {
      id: 'sc_viral_consensus',
      category: 'xa_hoi_truyen_thong',
      categoryLabel: 'Truyền thông & Xã hội',
      difficulty: 'Cơ bản',
      title: 'Độ lan truyền trên mạng có phản ánh độ tin cậy?',
      claimPrompt: 'Một thông tin được hàng trăm nghìn người chia sẻ và nhiều nhân vật nổi tiếng xác nhận thì gần như chắc chắn là sự thật.',
      starterCounterexample: 'Thuật toán mạng xã hội tối ưu hóa cho cảm xúc phẫn nộ và tốc độ lan truyền, không tối ưu hóa cho quy trình kiểm chứng nguồn sơ cấp.',
      focusDimension: 'Bằng chứng & Hiệu chỉnh nhận thức (Evidence & Calibration)',
      targetConcept: 'Ngụy biện số đông (Ad Populum) & Thiên kiến lan truyền',
      relatedSourceId: 'plato_apol_18d'
    },
    {
      id: 'sc_meritocracy_fairness',
      category: 'xa_hoi_truyen_thong',
      categoryLabel: 'Truyền thông & Xã hội',
      difficulty: 'Nâng cao',
      title: 'Thi cử cùng một đề thi có luôn đảm bảo công bằng?',
      claimPrompt: 'Chỉ cần tất cả thí sinh làm chung một bộ đề thi và chấm điểm ẩn danh thì kết quả tuyển sinh chắc chắn công bằng tuyệt đối.',
      starterCounterexample: 'Công bằng về quy trình chấm thi (procedural fairness) khác với công bằng về cơ hội tiếp cận nguồn lực học tập trước kỳ thi.',
      focusDimension: 'Chính xác khái niệm & Sửa đổi lập trường (Precision & Revision)',
      targetConcept: 'Công bằng quy trình vs. Công bằng cơ hội',
      relatedSourceId: 'antigone_sep_civil_disobedience'
    },
    {
      id: 'sc_vn_social_expose',
      category: 'xa_hoi_truyen_thong',
      categoryLabel: 'Truyền thông & Xã hội',
      difficulty: 'Cơ bản',
      title: 'Bóc phốt trên mạng xã hội: bảo vệ người tiêu dùng hay quy chụp?',
      claimPrompt: 'Khi cảm thấy bị một quán ăn hoặc cá nhân đối xử tệ, đăng bài “bóc phốt” công khai danh tính lên mạng xã hội là cách công bằng và hiệu quả nhất để bảo vệ cộng đồng.',
      starterCounterexample: 'Nhiều bài “bóc phốt” một chiều thiếu bằng chứng kiểm chứng đã khiến người vô tội mất việc hoặc đóng cửa kinh doanh trước khi sự thật được làm rõ.',
      focusDimension: 'Chất lượng bằng chứng & Hiệu chỉnh nhận thức (Evidence & Calibration)',
      targetConcept: 'Phản ánh minh bạch có chứng cứ vs. Xét xử đám đông (Trial by Social Media)',
      relatedSourceId: 'modern_mill_1859'
    },
    {
      id: 'sc_east_family_law',
      category: 'phap_luat',
      categoryLabel: 'Pháp luật & Dân chủ',
      difficulty: 'Nâng cao',
      title: 'Nghĩa vụ gia đình vs. Liêm chính công vụ (Khổng Tử vs. Hàn Phi Tử)',
      claimPrompt: 'Khi người thân phạm sai lầm nhỏ liên quan đến pháp luật, bảo vệ tình thân trong gia đình luôn quan trọng hơn việc trình báo cho cơ quan chức năng.',
      starterCounterexample: 'Nếu người thân đang giữ chức vụ công và sai phạm gây thiệt hại trực tiếp cho cộng đồng, sự bao che sẽ trở thành đồng lõa làm xói mòn công lý.',
      focusDimension: 'Độ rõ ràng phạm vi & Sửa đổi nhận thức (Clarity & Revision)',
      targetConcept: 'Đạo đức quan hệ (Luận Ngữ XIII.18) vs. Nguyên tắc pháp trị (Hàn Phi Tử)',
      relatedSourceId: 'east_analects_13_18'
    }
  ];

  const CATEGORIES = [
    { id: 'all', label: `Tất cả (${SCENARIOS.length})` },
    { id: 'phap_luat', label: 'Pháp luật & Dân chủ' },
    { id: 'khoa_hoc', label: 'Khoa học & Bằng chứng' },
    { id: 'cong_nghe_ai', label: 'Công nghệ & AI' },
    { id: 'xa_hoi_truyen_thong', label: 'Truyền thông & Xã hội' }
  ];

  const ScenarioCatalog = {
    getAll() {
      return SCENARIOS.slice();
    },
    getCategories() {
      return CATEGORIES.slice();
    },
    filterByCategory(catId) {
      if (!catId || catId === 'all') return SCENARIOS.slice();
      return SCENARIOS.filter((s) => s.category === catId);
    },
    getById(id) {
      return SCENARIOS.find((s) => s.id === id) || null;
    }
  };

  global.ATHENS_SCENARIOS_LIBRARY = SCENARIOS;
  global.ATHENS_SCENARIO_CATALOG = ScenarioCatalog;
})(typeof window !== 'undefined' ? window : globalThis);
