/**
 * ATHENS Studio — Từ Điển Sử Liệu (INITIAL_CODEX) & 6 Nút Thắt Elenchus (ELENCHUS_NODES)
 * Tách module từ src/app.js.
 */
(function (global) {
  'use strict';

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

    const INITIAL_CODEX = {
      'Vấn đề Socrates': {
        title: 'Vấn đề Socrates (Socratic Problem)', ep: 'interp',
        labels: ['interpretation', 'disputed'],
        sourceIds: ['plato_apol_18d', 'xen_mem', 'xen_symp', 'arist_ethics_meta', 'aristophanes_plays', 'modern_sep_socrates'],
        cite: 'Plato; Xenophon; Aristophanes (Clouds); Aristotle (Metaph. M.4, NE VII)',
        body: 'Socrates không viết tác phẩm nào. Ta tiếp cận ông chủ yếu qua 3 nhân chứng đương thời khác nhau — Aristophanes (châm biếm trong Clouds lúc ông còn sống), Xenophon (khắc họa thực tiễn, vắng mặt năm 399 TCN), Plato (gửi gắm ngày càng sâu triết học riêng ở đối thoại thời kỳ giữa) — cùng 1 nguồn thứ cấp thế hệ thứ hai là Aristotle (sinh năm 384 TCN, sau khi Socrates mất 15 năm), người giúp tách Socrates khỏi Học thuyết Ý niệm của Plato.',
        debate: 'Giới học giả không đồng thuận về ranh giới chính xác giữa Socrates lịch sử và nhân vật Socrates trong văn bản Plato.'
      },
      'Elenchus': {
        title: 'Elenchus (Truy vấn phản biện)', ep: 'source',
        labels: ['primary_source', 'interpretation'],
        sourceIds: ['plato_apol_20e', 'plato_dialogues_other', 'arist_ethics_meta', 'modern_vlastos_1983', 'modern_geach_1966'],
        cite: 'Plato, Apology 21c–23b; Gorgias 472b; Aristotle, Metaph. M.4',
        body: 'Hoạt động chất vấn một định nghĩa bằng cách rút ra hệ quả từ chính các tiền đề đối phương thừa nhận để bộc lộ mâu thuẫn nội tại. Các ví dụ xuất hiện dày đặc trong đối thoại sớm của Plato, còn việc hệ thống hóa Elenchus thành một “phương pháp quy chuẩn” mang đậm dấu ấn diễn giải của giới nghiên cứu hiện đại.',
        debate: 'Tranh luận học thuật (như Vlastos và các học giả phê bình) xoay quanh việc Elenchus chỉ bác bỏ mâu thuẫn hay có thể chứng minh chân lý đạo đức tích cực.'
      },
      'Aporia': {
        title: 'Aporia (Bế tắc nhận thức tích cực)', ep: 'interp',
        labels: ['primary_source', 'interpretation'],
        sourceIds: ['plato_dialogues_other'],
        cite: 'Plato, Meno 80a–84c',
        body: 'Trạng thái bối rối khi định nghĩa cũ sụp đổ trước phản ví dụ. Trong các đối thoại sớm của Plato, việc thừa nhận mình không biết được xem là bước giải phóng khỏi ảo tưởng tri thức để bắt đầu tìm hiểu thực sự.',
        unlocked: false
      },
      'Akrasia': {
        title: 'Akrasia (Yếu đuối ý chí)', ep: 'interp',
        labels: ['primary_source', 'interpretation', 'disputed'],
        sourceIds: ['plato_dialogues_other', 'arist_ethics_meta'],
        cite: 'Plato, Protagoras 352b–358d; Aristotle, NE VII.2 (1145b21–27)',
        body: 'Hiện tượng biết điều tốt hơn nhưng vẫn làm điều kém hơn vì dục vọng hay cảm xúc. Trong Protagoras, Socrates bác bỏ khả năng này nếu hiểu “tri thức” đủ sâu; Aristotle (NE VII.2) ghi nhận đây là điểm nổi bật của Socrates và phân tích lại nó một cách tế nhị hơn.',
        debate: 'Còn tranh luận về việc thuyết duy trí đạo đức trong Protagoras là lập trường của Socrates lịch sử hay phép thử biện chứng của Plato.',
        unlocked: false
      },
      'Ba Mươi Bạo Chúa': {
        title: 'Ba Mươi Bạo Chúa (404–403 TCN)', ep: 'source',
        labels: ['fact', 'primary_source', 'interpretation'],
        sourceIds: ['xen_hell', 'plato_apol_32b', 'arist_athpol', 'aeschines_tim'],
        cite: 'Xenophon, Hellenica II; Plato, Apology 32c–d; Aristotle, Ath. Pol. 39.6',
        body: 'Chế độ đầu sỏ thân Sparta cai trị Athens sau thất bại chiến tranh Peloponnese, với Critias (từng giao du với Socrates) giữ vai trò nổi bật. Sau khi nền dân chủ phục hồi năm 403 TCN, Đạo luật Ân xá (mē mnēsikakein) cấm truy tố trực tiếp các hành vi cũ, nên vai trò của ký ức này trong vụ án năm 399 TCN là một diễn giải sử học mạnh nhưng không nằm trực tiếp trong văn bản cáo trạng.',
        unlocked: false
      },
      'Daimonion': {
        title: 'Daimonion (Dấu hiệu thần linh nội tâm)', ep: 'source',
        labels: ['primary_source', 'disputed'],
        sourceIds: ['plato_apol_31c', 'xen_mem', 'xen_apol'],
        cite: 'Plato, Apology 31c–d, 40a–c; Xenophon, Mem. 1.1.4; Apology 12',
        body: 'Dấu hiệu thần linh cá nhân mà các nguồn cổ đại gắn với Socrates và thường được liên hệ tới cáo buộc du nhập thực thể thần sự mới. Hai nguồn sơ cấp mô tả nó khác nhau rõ rệt.',
        debate: 'Plato khẳng định Daimonion CHỈ ngăn cản chứ không bao giờ xúi giục; ngược lại, Xenophon (Mem. 1.1.4; Apol. 12) nói nó vừa khuyên nên làm vừa khuyên nên tránh.',
        unlocked: false
      },
      'Asebeia': {
        title: 'Asebeia (Tội bất kính chư thần)', ep: 'source',
        labels: ['fact', 'primary_source'],
        sourceIds: ['plato_apol_23e', 'xen_mem', 'diog_laert_2_40'],
        cite: 'Plato, Apology 24b–c; Xenophon, Mem. 1.1.1; Diogenes Laërtius 2.40',
        body: 'Tội danh hình sự tại Athens cổ đại: không thừa nhận các vị thần thành bang, du nhập các thực thể thần sự mới (kaina daimonia), đi kèm cáo buộc làm băng hoại thanh niên. Cốt lõi cáo trạng này được đồng thuận giữa Plato, Xenophon và bản sao dẫn qua Favorinus.',
        unlocked: false
      },
      'Heliaia': {
        title: 'Heliaia (Tòa án Nhân dân Athens)', ep: 'source',
        labels: ['fact', 'primary_source', 'uncertain'],
        sourceIds: ['arist_athpol'],
        cite: 'Aristotle, Ath. Pol. 63–69',
        body: 'Hệ thống tòa án dân chủ xét xử công khai bởi hàng trăm công dân nam trên 30 tuổi được bốc thăm, các bên tự tranh biện trước đồng hồ nước Klepsydra. Việc gọi riêng địa điểm xét xử Socrates năm 399 TCN là Heliaia hay một dikastērion khác vẫn có thảo luận học thuật.',
        debate: 'Tên tòa cụ thể và quy mô chính xác (500 hay 501 bồi thẩm viên) năm 399 TCN chưa có bằng chứng trực tiếp tuyệt đối.',
        unlocked: false
      },
      'Klepsydra': {
        title: 'Klepsydra (Đồng hồ nước tòa án)', ep: 'source',
        labels: ['fact', 'primary_source'],
        sourceIds: ['arist_athpol'],
        cite: 'Aristotle, Ath. Pol. 67.2',
        body: 'Bình gốm chảy nước dùng để giới hạn thời gian phát biểu công bằng giữa bên nguyên và bên bị tại các tòa án dân chủ Athens — được xác nhận bởi cả văn bản cổ lẫn hiện vật khảo cổ tìm thấy tại Agora.',
        unlocked: false
      },
      'Psephos': {
        title: 'Psephos (Vật bỏ phiếu kín tại tòa)', ep: 'source',
        labels: ['primary_source', 'reconstruction', 'uncertain'],
        sourceIds: ['arist_athpol', 'aristophanes_plays'],
        cite: 'Aristotle, Ath. Pol. 68–69; đối chiếu Aristophanes, Wasps (422 TCN)',
        body: 'Trong thế kỷ IV TCN (Ath. Pol. 68–69), bồi thẩm viên dùng hai đĩa đồng có trục đặc (vô tội) và trục rỗng (có tội) thả vào vò đồng để giữ bí mật. Tuy nhiên, đây là cải cách thế kỷ IV TCN.',
        debate: 'Chưa chắc năm 399 TCN tòa án đã dùng đĩa đồng trục đặc/rỗng hay vẫn dùng sỏi/vỏ sò thả vào hai vò riêng như thời Aristophanes (422 TCN).',
        unlocked: false
      },
      'Nomoi': {
        title: 'Nomoi (Luật pháp thành bang Athens)', ep: 'source',
        labels: ['primary_source', 'interpretation'],
        sourceIds: ['plato_crito', 'plato_apol_29a'],
        cite: 'Plato, Crito 50a–54e',
        body: 'Trong đối thoại Crito, Plato để Socrates nhân cách hóa Luật pháp Athens (Nomoi) lên tiếng lập luận về khế ước ngầm giữa công dân và thành bang: phải thuyết phục thành bang hoặc tuân theo phán quyết hợp pháp.',
        debate: 'Giới nghiên cứu tranh luận gay gắt cách dung hòa bài diễn văn Nomoi (Crito 51b) với tuyên bố bất tuân lệnh cấm triết lý trong Apology 29d.',
        unlocked: false
      },
      'Hemlock': {
        title: 'Hemlock (Độc Cần — Conium maculatum)', ep: 'source',
        labels: ['primary_source', 'disputed'],
        sourceIds: ['plato_phaedo'],
        cite: 'Plato, Phaedo 117a–118a',
        body: 'Độc dược dùng để thi hành án tử hình tại Athens cổ đại. Phaedo mô tả cái lạnh và tê liệt lan dần từ bàn chân lên tim mà không có cơn co giật dữ dội.',
        debate: 'Các nhà y sử và văn bản học tranh luận liệu thực vật học cổ đại có pha chế làm dịu triệu chứng hay Plato đã lý tưởng hóa cái chết để nhấn mạnh sự bình thản triết học.',
        unlocked: false
      },
      'Delphi': {
        title: 'Delphi (Lời sấm truyền đền Apollo)', ep: 'source',
        labels: ['primary_source', 'disputed'],
        sourceIds: ['plato_apol_20e', 'xen_apol'],
        cite: 'Plato, Apology 20e–21a; Xenophon, Apology 14',
        body: 'Đền thờ Apollo ở Delphi. Theo Apology của Plato, Chaerephon hỏi nữ tư tế Pythia xem có ai khôn ngoan hơn Socrates không và nhận câu trả lời là không, khởi nguồn cho hành trình kiểm tra tri thức của Socrates.',
        debate: 'Xenophon (Apology 14) kể khác: lời sấm nói không ai “tự do, công chính và tiết độ hơn Socrates”. Giới sử học cũng tranh luận mức độ lịch sử của sự kiện này.',
        unlocked: false, act: 0
      },
      'Xenophon': {
        title: 'Xenophon (Sử gia & nhân chứng đối chiếu)', ep: 'source',
        labels: ['fact', 'primary_source', 'interpretation'],
        sourceIds: ['xen_mem', 'xen_apol', 'xen_symp', 'xen_hell'],
        cite: 'Xenophon, Memorabilia; Apology; Symposium',
        body: 'Sử gia và quân nhân từng giao du với Socrates. Trong Memorabilia và Apology, ông vẽ chân dung Socrates thực tế, đạo đức và ít siêu hình hơn Plato — là nguồn đối chiếu thiết yếu trong Vấn đề Socrates. Lưu ý: Xenophon rời Athens đi viễn chinh năm 401 TCN nên không chứng kiến trực tiếp phiên tòa năm 399 TCN (ông nghe kể qua Hermogenes, Apol. 2).',
        unlocked: false, act: 0
      },
      'Aristophanes': {
        title: 'Aristophanes (Hài kịch Clouds 423 TCN)', ep: 'source',
        labels: ['fact', 'primary_source', 'interpretation'],
        sourceIds: ['aristophanes_plays', 'plato_apol_18d'],
        cite: 'Aristophanes, Clouds (423 TCN); Plato, Apology 18d–19c',
        body: 'Nhà soạn hài kịch Athens. Vở Clouds (bản hiện còn là bản chỉnh sửa) biếm họa nhân vật Socrates treo mình trong giỏ, nghiên cứu tự nhiên và dạy “lập luận yếu thắng lập luận mạnh”. Trong Apology, Plato cho rằng hình ảnh này góp phần tạo định kiến công chúng.',
        unlocked: false, act: 0
      },
      'Euthyphro': {
        title: 'Euthyphro & Lòng sùng đạo (Hosiotes)', ep: 'source',
        labels: ['primary_source', 'uncertain'],
        sourceIds: ['plato_euthyphro'],
        cite: 'Plato, Euthyphro 2a–16a',
        body: 'Đối thoại của Plato đặt bối cảnh trước Stoa Basileios khi Socrates tới làm thủ tục thẩm vấn sơ bộ (anakrisis). Hai người truy vấn khái niệm hosiotes (lòng sùng đạo / sự kính thần — không đồng nhất hoàn toàn với “đạo đức” nói chung) và đi đến câu hỏi nổi tiếng tại 10a trước khi khép lại trong aporia.',
        debate: 'Liệu Euthyphro có thực sự gặp Socrates hôm ấy hay chỉ là khung dàn dựng văn học của Plato vẫn chưa đủ dữ liệu kết luận.',
        unlocked: false, act: 1
      },
      'Eudaimonia': {
        title: 'Eudaimonia (Đời sống tốt đẹp / Thịnh vượng)', ep: 'interp',
        labels: ['interpretation', 'primary_source'],
        sourceIds: ['plato_apol_29a', 'arist_ethics_meta'],
        cite: 'Plato, Apology 29d–30b; Aristotle, NE I',
        body: 'Thường dịch là “hạnh phúc” hay “sống tốt đẹp, viên mãn”. Với Socrates trong Apology, chăm sóc linh hồn và đức hạnh đứng trên của cải, danh vọng; hệ thống hóa khái niệm eudaimonia chủ yếu đến từ Aristotle và diễn giải học thuật sau này.',
        unlocked: false, act: 0
      },
      'Meletus': {
        title: 'Meletus (Nguyên đơn chính thức)', ep: 'source',
        labels: ['fact', 'primary_source', 'uncertain'],
        sourceIds: ['plato_apol_23e', 'plato_apol_24c', 'plato_euthyphro'],
        cite: 'Plato, Apology 24b–28a; Euthyphro 2b',
        body: 'Người đứng tên chính thức nộp bản cáo trạng chống lại Socrates. Trong đối thoại của Plato, ông được mô tả là người trẻ, ít tiếng tăm và lúng túng khi bị Socrates đối chất về mâu thuẫn trong cáo buộc vô thần.',
        debate: 'Nhân thân chính xác của Meletus (là thi sĩ bi kịch Meletus hay con trai của ông ta) vẫn chưa được giới sử học xác định chắc chắn.',
        unlocked: false, act: 2
      },
      'Anytus': {
        title: 'Anytus (Chính trị gia dân chủ)', ep: 'source',
        labels: ['fact', 'primary_source', 'interpretation'],
        sourceIds: ['plato_apol_23e', 'plato_dialogues_other', 'arist_athpol'],
        cite: 'Plato, Apology 23e, 29c; Meno 89e–95a; Aristotle, Ath. Pol. 27.5, 34.3',
        body: 'Chính trị gia dân chủ có thế lực, từng góp phần lật đổ Ba Mươi Bạo Chúa và khôi phục nền dân chủ năm 403 TCN. Trong Meno, Plato khắc họa ông tỏ ra thù địch với giới sophist và cảnh báo Socrates.',
        debate: 'Nhận định Anytus là “động lực chính trị thực sự” đứng sau vụ kiện là một diễn giải lịch sử rất phổ biến nhưng suy luận gián tiếp từ bối cảnh.',
        unlocked: false, act: 2
      },
      'Prytaneion': {
        title: 'Prytaneion (Tòa thị chính & Màn đề xuất hình phạt)', ep: 'source',
        labels: ['primary_source', 'disputed'],
        sourceIds: ['plato_apol_36d', 'xen_apol'],
        cite: 'Plato, Apology 36d–37a (đối chiếu mâu thuẫn: Xenophon, Apology 23)',
        body: 'Nơi thành bang Athens đãi ăn miễn phí cho người chiến thắng Olympic và các công thần. Theo Plato (Apology 36d–37a), Socrates nói ông xứng đáng được nuôi ăn ở đây trước khi đề nghị nộp phạt 30 mina.',
        debate: 'MÂU THUẪN NGUỒN SƠ CẤP: Xenophon (Apology 23) không hề nhắc Prytaneion mà khẳng định Socrates TỪ CHỐI đề xuất bất kỳ hình phạt thay thế nào (kể cả phạt tiền) vì cho rằng làm vậy là tự nhận tội.',
        unlocked: false, act: 3
      },
      'Crito': {
        title: 'Crito (Bằng hữu & Đối thoại trong ngục)', ep: 'source',
        labels: ['primary_source', 'disputed'],
        sourceIds: ['plato_crito', 'xen_apol'],
        cite: 'Plato, Crito 43a–54e; đối chiếu Xenophon, Apology 23',
        body: 'Người bạn đồng trang lứa giàu có của Socrates, được Plato nhắc là cùng bảo lãnh mức phạt 30 mina (Apology 38b — đối chiếu mâu thuẫn với Xenophon, Apol. 23) và đề nghị giúp Socrates vượt ngục trong đối thoại Crito (43a–54e).',
        debate: 'Xenophon (Apology 23) cũng nhắc bạn bè đề nghị đưa Socrates trốn đi, nhưng toàn bộ bài lập luận của Luật pháp (Nomoi) là sáng tác văn chương – triết học của Plato.',
        unlocked: false, act: 4
      },
      'Delos': {
        title: 'Delos (Con thuyền thiêng Theōria)', ep: 'source',
        labels: ['fact', 'primary_source'],
        sourceIds: ['plato_phaedo', 'xen_mem'],
        cite: 'Plato, Phaedo 58a–c; Xenophon, Memorabilia 4.8.2',
        body: 'Con thuyền thiêng Athens cử sang đảo Delos hằng năm để tưởng niệm lời thề với Apollo. Trong thời gian thuyền đi và về, thành bang không được thi hành án tử (Phaedo 58a–c). Con số cụ thể “khoảng 30 ngày” Socrates lưu lại trong ngục đến từ Xenophon (Memorabilia 4.8.2), không ghi trong Phaedo.',
        unlocked: false, act: 5
      },
      'Mười Một': {
        title: 'Ủy ban Mười Một (Hoi Hendeka)', ep: 'source',
        labels: ['fact', 'primary_source'],
        sourceIds: ['plato_phaedo', 'arist_athpol'],
        cite: 'Plato, Phaedo 59e–60a, 116b–c; Aristotle, Ath. Pol. 52.1',
        body: 'Hội đồng gồm 11 viên chức được bốc thăm hằng năm phụ trách quản lý nhà tù và thi hành bản án tại Athens (Ath. Pol. 52.1). Trong Phaedo, họ tới tháo xiềng và thông báo ngày thi hành án cho Socrates.',
        unlocked: false, act: 5
      },
      'Phaedo': {
        title: 'Phaedo (Đối thoại về ngày cuối của Socrates)', ep: 'source',
        labels: ['primary_source', 'interpretation', 'disputed'],
        sourceIds: ['plato_phaedo'],
        cite: 'Plato, Phaedo 57a–118a',
        body: 'Đối thoại kể lại ngày cuối đời của Socrates thông qua cấu trúc tường thuật gián tiếp: Phaedo xứ Elis kể lại cho Echecrates, đồng thời ghi rõ Plato bị bệnh và vắng mặt (59b).',
        debate: 'Giới nghiên cứu rộng rãi phân biệt khung sự kiện (Socrates uống độc dược) với phần triết học siêu hình về linh hồn bất tử và Ý niệm — vốn phản ánh tư tưởng chín muồi của Plato hơn là Socrates lịch sử.',
        unlocked: false, act: 5
      },
      'Asclepius': {
        title: 'Asclepius (Lời trăn trối về con gà trống)', ep: 'interp',
        labels: ['primary_source', 'disputed'],
        sourceIds: ['plato_phaedo'],
        cite: 'Plato, Phaedo 118a',
        body: 'Lời cuối cùng Plato đặt vào miệng Socrates là nhắc Crito nhớ dâng một con gà trống cho Asclepius — vị thần y học.',
        debate: 'Còn tranh luận nhiều cách hiểu: (1) ẩn dụ coi cái chết là sự “chữa lành” khỏi đời sống thể xác (cách đọc truyền thống/Nietzsche); (2) lời khấn tôn giáo bình thường hoặc cảm tạ việc một người thân (thậm chí chính Plato đang bị bệnh ở 59b) hồi phục; (3) chi tiết khẳng định lòng kính thần của Socrates trước cáo buộc asebeia.',
        unlocked: false, act: 5
      },
      'Thrasymachus': {
        title: 'Thrasymachus (Công lý & Lợi ích kẻ mạnh)', ep: 'source',
        labels: ['primary_source', 'interpretation'],
        sourceIds: ['plato_rep_1'],
        cite: 'Plato, Republic I 336b–354c (đặc biệt 338c–344c)',
        body: 'Nhà hùng biện xứ Chalcedon nổi tiếng trong Republic Quyển I của Plato với tuyên bố thách thức: “công lý là lợi ích của kẻ mạnh hơn”. Socrates dùng Elenchus chỉ ra sự căng thẳng khi kẻ cầm quyền tính sai lợi ích của chính mình.',
        debate: 'Thrasymachus là nhân vật có thật trong lịch sử, nhưng mức độ trung thực của chân dung trong Republic I so với học thuyết thực của ông vẫn được giới học giả thảo luận.',
        unlocked: false, act: 6
      },
      'Hermogenes': {
        title: 'Hermogenes (Nhân chứng trung gian của Xenophon)', ep: 'source',
        labels: ['fact', 'primary_source'],
        sourceIds: ['xen_apol', 'xen_mem', 'plato_phaedo'],
        cite: 'Xenophon, Apology 2; Memorabilia 4.8.4; Plato, Phaedo 59b',
        body: 'Con trai của Hipponicus và là người bạn thân của Socrates (được chính Plato ghi nhận có mặt ngày Socrates qua đời trong Phaedo 59b). Vì Xenophon rời Athens năm 401 TCN, Xenophon ghi rõ ông thuật lại phiên tòa năm 399 TCN dựa trên lời kể của Hermogenes.',
        unlocked: false, act: 6
      },
      'Megalēgoria': {
        title: 'Megalēgoria (Giọng điệu tự tôn trước tòa)', ep: 'source',
        labels: ['primary_source', 'disputed'],
        sourceIds: ['xen_apol', 'plato_apol_36d'],
        cite: 'Xenophon, Apology 1–9, 23; đối chiếu Plato, Apology 36d–38b',
        body: 'Thuật ngữ Hy Lạp (μεγαληγορία) Xenophon dùng để chỉ giọng điệu tự tôn, không chịu nhún nhường của Socrates trước tòa. Xenophon giải thích điều này là vì ở tuổi 70, Socrates muốn rời đời trước khi bệnh tật tuổi già làm suy kiệt — một cách diễn giải khác hẳn trọng tâm sứ mệnh triết lý của Plato.',
        debate: 'Mâu thuẫn lớn về động cơ và chi tiết màn tự đề xuất hình phạt giữa Plato (Prytaneion & 30 mina) và Xenophon (từ chối đề xuất hoàn toàn).',
        unlocked: false, act: 6
      },
      'Nomos vs. Physis': {
        title: 'Nomos vs. Physis (Luật thành văn vs. Luật tự nhiên)', ep: 'interp',
        labels: ['primary_source', 'interpretation'],
        sourceIds: ['antigone_sophocles', 'plato_crito'],
        cite: 'Sophocles, Antigone 450–460; Plato, Crito 50a–54e',
        body: 'Cặp khái niệm trung tâm của tư tưởng Hy Lạp thế kỷ V TCN: nomos là quy ước/luật thành văn do thành bang đặt ra, còn physis (hay luật bất thành văn) chỉ chuẩn mực tự nhiên hoặc đạo đức vượt lên trên sắc lệnh nhất thời. Căng thẳng giữa Antigone và Creon là biểu tượng kinh điển của xung đột này.',
        debate: 'Còn nhiều cách đọc khác nhau (như Hegel vs. truyền thống luật tự nhiên) về việc nên ưu tiên tính ổn định pháp quyền hay nguyên tắc đạo đức bất thành văn khi hai bên xung đột.',
        unlocked: false, act: 7
      },
      'Bất tuân dân sự': {
        title: 'Bất tuân dân sự (Civil Disobedience)', ep: 'interp',
        labels: ['interpretation', 'disputed'],
        sourceIds: ['antigone_sep_civil_disobedience', 'modern_king_1963', 'plato_crito'],
        cite: 'M. L. King Jr. (1963); SEP — Civil Disobedience; đối chiếu Plato, Apology 29d & Crito 51b',
        body: 'Hành động vi phạm một đạo luật bị xem là bất công một cách công khai, phi bạo lực, xuất phát từ lương tâm và sẵn sàng chấp nhận hậu quả pháp lý nhằm thức tỉnh cộng đồng. Khác căn bản với hành vi phạm pháp lén lút hoặc hối lộ để trốn tránh trách nhiệm.',
        debate: 'Giới triết học pháp quyền tranh luận về ranh giới giữa bất tuân ôn hòa hợp lý với hành động làm xói mòn pháp quyền chung trong xã hội đa nguyên.',
        unlocked: false, act: 7
      },
      'Thuyết nhật tâm': {
        title: 'Thuyết nhật tâm & Bằng chứng Thực nghiệm (1633)', ep: 'fact',
        labels: ['fact', 'primary_source', 'disputed'],
        sourceIds: ['galileo_christina_1615', 'galileo_dialogue_1632', 'galileo_sentence_1633', 'galileo_sep_scholar'],
        cite: 'Galileo, Letter to Christina (1615); Dialogue (1632); Bản án 22/06/1633',
        body: 'Mô hình thiên văn Copernicus đặt Mặt Trời ở trung tâm, được Galileo củng cố bằng quan sát kính thiên văn (các pha của Sao Kim, vệ tinh Sao Mộc) nhưng dẫn tới bản án quản thúc năm 1633 tại Rome. Vụ án là bài học kinh điển về căng thẳng giữa bằng chứng thực nghiệm và thẩm quyền giáo điều.',
        debate: 'Giai thoại “Eppur si muove” (“Dù sao Trái Đất vẫn quay”) không có trong biên bản 1633; ngoài ra, lập luận thủy triều của Galileo trong Dialogue sau này được chứng minh là chưa đúng dù mô hình nhật tâm đúng.',
        unlocked: false, act: 7
      },
      'Hộp đen thuật toán': {
        title: 'Hộp đen thuật toán & Tính giải trình (Algorithmic Opacity)', ep: 'interp',
        labels: ['fact', 'interpretation'],
        sourceIds: ['ai_sep_ethics', 'ai_unesco_2021'],
        cite: 'SEP — Ethics of AI and Robotics; UNESCO (2021) Recommendation on the Ethics of AI',
        body: 'Hiện tượng các mô hình học sâu đạt độ chính xác thống kê cao nhưng con người khó truy nguyên lý do cụ thể đằng sau từng quyết định đơn lẻ. Trong các lĩnh vực rủi ro cao (y tế, tư pháp, tín dụng), tính hộp đen tạo xung đột giữa hiệu suất tổng thể và quyền được giải thích, khiếu nại của cá nhân.',
        debate: 'Tranh luận đương đại xoay quanh việc liệu kiểm chứng độ chính xác thực nghiệm có đủ thay thế khả năng giải thích nhân quả (explainability) hay bắt buộc phải có giám sát con người (human-in-the-loop).',
        unlocked: false, act: 7
      },
      'Vòng tròn suy luận': {
        title: 'Ngụy biện Vòng tròn suy luận (Begging the Question)', ep: 'interp',
        labels: ['interpretation'],
        sourceIds: ['arist_ethics_meta', 'modern_vlastos_1983'],
        cite: 'Aristotle, Prior Analytics II.16; Thực hành Elenchus 7 bước',
        body: 'Dùng chính kết luận (diễn đạt bằng từ khác) làm lý do chứng minh cho nó. Ví dụ đời thường: “Quy định này hoàn toàn đúng đắn vì nó là một quy định hợp lý và chuẩn xác.” Cách hóa giải bằng câu hỏi Socratic: “Nếu tạm bỏ kết luận đó sang một bên, có bằng chứng hay nguyên tắc độc lập nào nâng đỡ nó không?”',
        debate: 'Cần phân biệt giữa định nghĩa từ vựng (tautology) với lập luận có tiền đề độc lập.',
        unlocked: true
      },
      'Ngụy biện số đông': {
        title: 'Ngụy biện Số đông (Argumentum ad populum)', ep: 'interp',
        labels: ['interpretation'],
        sourceIds: ['plato_apol_36a', 'modern_mill_1859'],
        cite: 'Plato, Crito 47a–48a; J. S. Mill, On Liberty (1859)',
        body: 'Suy ra một điều là đúng hoặc công bằng chỉ vì đa số tin theo hay ủng hộ. Ví dụ đời thường: “Bài đăng này có 50 nghìn lượt chia sẻ nên thông tin trong đó chắc chắn là thật.” Cách hóa giải: “Nếu 50 nghìn người cùng đọc từ một nguồn chưa kiểm chứng, con số đó có làm tăng độ xác thực của bằng chứng không?”',
        debate: 'Đồng thuận số đông có giá trị thủ tục trong dân chủ, nhưng không tự động bảo đảm chân lý sự thật hay công bằng cho nhóm thiểu số.',
        unlocked: true
      },
      'Lưỡng nan giả': {
        title: 'Ngụy biện Lưỡng nan giả (False Dilemma)', ep: 'interp',
        labels: ['interpretation'],
        sourceIds: ['plato_dialogues_other'],
        cite: 'Thực hành phản biện Socratic & Phân tích cấu trúc lựa chọn',
        body: 'Ép vấn đề phức tạp vào chỉ hai thái cực đối lập và đóng kín mọi phương án trung gian. Ví dụ đời thường: “Hoặc là cấm tuyệt đối AI trong trường học, hoặc là chấp nhận học sinh mất sạch tư duy.” Cách hóa giải: “Giữa cấm tuyệt đối và thả nổi hoàn toàn, còn thiết kế quy tắc trung gian nào (như minh bạch cách dùng hoặc chấm quá trình) không?”',
        debate: 'Chỉ khi hai lựa chọn thực sự phủ định logic lẫn nhau (A và không-A) thì mới là lưỡng nan thực sự.',
        unlocked: true
      },
      'Ngụy biện trượt dốc': {
        title: 'Ngụy biện Trượt dốc (Slippery Slope)', ep: 'interp',
        labels: ['interpretation'],
        sourceIds: ['modern_mill_1859'],
        cite: 'Logic phi hình thức & Đánh giá chuỗi nhân quả',
        body: 'Nhảy vọt từ một bước đi nhỏ sang kịch bản thảm khốc cuối chuỗi mà không chứng minh xác suất hay cơ chế của từng mắt xích trung gian. Ví dụ đời thường: “Nếu hôm nay cho sinh viên dùng AI gợi ý dàn ý, chắc chắn ngày mai cả nền giáo dục sẽ sụp đổ.” Cách hóa giải: “Mắt xích nào biến việc gợi ý dàn ý thành sụp đổ giáo dục, và có cơ chế ngăn chặn ở bước giữa không?”',
        debate: 'Không phải mọi lập luận chuỗi hệ quả đều là trượt dốc — nếu chứng minh được xác suất và cơ chế từng bước thì đó là phân tích rủi ro hợp lệ.',
        unlocked: true
      },
      'Tương quan vs. Nhân quả': {
        title: 'Đánh đồng Tương quan với Nhân quả (Post Hoc / False Cause)', ep: 'interp',
        labels: ['interpretation'],
        sourceIds: ['galileo_sep_scholar'],
        cite: 'Phương pháp khoa học thực nghiệm & Thống kê nhân quả',
        body: 'Kết luận A gây ra B chỉ vì A xảy ra trước B hoặc cả hai cùng tăng giảm. Ví dụ đời thường: “Từ khi khu phố có thêm quán cà phê thì điểm thi tăng, suy ra uống cà phê làm học sinh giỏi hơn.” Cách hóa giải: “Có yếu tố thứ ba nào (như thu nhập khu vực hoặc điều kiện học tập) làm cả hai cùng tăng không?”',
        debate: 'Tương quan là gợi ý đáng giá để đặt giả thuyết, nhưng cần kiểm soát biến nhiễu trước khi kết luận nhân quả.',
        unlocked: true
      },
      'Công kích cá nhân': {
        title: 'Ngụy biện Công kích cá nhân (Ad Hominem)', ep: 'interp',
        labels: ['interpretation'],
        sourceIds: ['plato_apol_18d'],
        cite: 'Plato, Apology 18b–19c (Định kiến về nhân thân trước khi nghe lý lẽ)',
        body: 'Bác bỏ một lập luận dựa trên tuổi tác, xuất thân, tính cách hay động cơ người nói thay vì kiểm tra tiền đề của lập luận đó. Ví dụ đời thường: “Cậu mới là sinh viên năm nhất thì biết gì mà góp ý chính sách.” Cách hóa giải: “Nếu câu lập luận này do một chuyên gia kỳ cựu nói ra, tiền đề của nó có điểm nào sai không?”',
        debate: 'Cần phân biệt giữa công kích cá nhân vô căn cứ với việc kiểm tra xung đột lợi ích hoặc độ tin cậy của nhân chứng sự kiện.',
        unlocked: true
      },
      'Ngoại lệ tùy tiện': {
        title: 'Ngụy biện Ngoại lệ tùy tiện (Special Pleading)', ep: 'interp',
        labels: ['interpretation'],
        sourceIds: ['plato_crito'],
        cite: 'Plato, Crito 50a–54d (Nguyên tắc nhất quán trước luật chung)',
        body: 'Đặt tiêu chuẩn khắt khe cho người khác nhưng tự miễn trừ cho trường hợp của mình mà không nêu nguyên tắc chung. Ví dụ đời thường: “AI sai 4% là không thể chấp nhận, còn bác sĩ sai 8% thì thông cảm được vì con người có trực giác.” Cách hóa giải: “Tiêu chuẩn đánh giá sai số và trách nhiệm giải trình nào nên áp dụng công bằng cho cả hai bên?”',
        debate: 'Ngoại lệ chỉ hợp lệ khi có tiêu chí nguyên tắc rõ ràng áp dụng được cho mọi trường hợp tương đương.',
        unlocked: true
      },
      'Đánh tráo khái niệm': {
        title: 'Ngụy biện Đánh tráo khái niệm (Equivocation)', ep: 'interp',
        labels: ['interpretation'],
        sourceIds: ['plato_dialogues_other', 'modern_geach_1966'],
        cite: 'Plato, Euthyphro; Peter Geach (1966)',
        body: 'Dùng cùng một từ khóa nhưng âm thầm đổi nghĩa giữa hai bước lập luận. Ví dụ đời thường: Bước 1 nói “công bằng” là chia đều như nhau; Bước 2 lại dùng “công bằng” theo nghĩa hỗ trợ nhiều hơn cho người yếu thế. Cách hóa giải: “Trong câu này và câu trước, bạn đang dùng từ ‘công bằng’ theo cùng một định nghĩa chứ?”',
        debate: 'Bước 2 (Định nghĩa) trong Elenchus 7 bước được thiết kế chính để ngăn chặn lỗi đánh tráo khái niệm này.',
        unlocked: true
      }
    };
    // Bảo toàn mặc định mở khóa 2 mục đầu như v3.1
    INITIAL_CODEX['Vấn đề Socrates'].unlocked = true;
    INITIAL_CODEX['Elenchus'].unlocked = true;
    function createInitialCodex() {
      return JSON.parse(JSON.stringify(INITIAL_CODEX));
    }
    let codexData = createInitialCodex();

    /* 5. 5 BỐI CẢNH SVG & 5 NHÂN VẬT SVG NÂNG CẤP BIỂU CẢM (LÔNG MÀY, MẮT, ÁO CHOÀNG) */
    function getStageBG(scene) {
      if (scene === 'agora') {
        return `<svg class="w-full h-full object-cover" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="agSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#143254"/><stop offset="38%" stop-color="#376996"/>
              <stop offset="72%" stop-color="#cf8a55"/><stop offset="100%" stop-color="#f5d59c"/>
            </linearGradient>
            <radialGradient id="agSun" cx="76%" cy="24%" r="34%">
              <stop offset="0%" stop-color="#fff8dc" stop-opacity="0.92"/>
              <stop offset="42%" stop-color="#f4c26b" stop-opacity="0.38"/>
              <stop offset="100%" stop-color="#cf8a55" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="marbleCol" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#c9b492"/><stop offset="35%" stop-color="#f7ecd6"/>
              <stop offset="72%" stop-color="#e3cfa9"/><stop offset="100%" stop-color="#9e8460"/>
            </linearGradient>
            <linearGradient id="agFloor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#d8c3a0"/><stop offset="100%" stop-color="#9a7f5b"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="600" fill="url(#agSky)"/>
          <circle cx="910" cy="145" r="240" fill="url(#agSun)"/>
          <circle cx="910" cy="145" r="32" fill="#fffbe8" opacity="0.88"/>
          <!-- Soft Aegean clouds -->
          <g fill="#fcead0" opacity="0.22">
            <ellipse cx="290" cy="120" rx="135" ry="22"/><ellipse cx="640" cy="95" rx="160" ry="20"/>
          </g>
          <!-- Distant Hymettus mountain range -->
          <path d="M0 405 Q190 315 410 365 Q650 295 920 355 Q1080 325 1200 375 L1200 455 L0 455 Z" fill="#4f5870" opacity="0.58"/>
          <!-- Acropolis rock & Parthenon temple in golden sunlight -->
          <path d="M350 450 L405 318 Q480 295 600 292 Q745 292 810 316 L865 450 Z" fill="#5e4b3c"/>
          <path d="M415 312 L795 308 L805 332 L405 335 Z" fill="#8b735a" opacity="0.82"/>
          <g transform="translate(490, 212)">
            <polygon points="0,30 110,4 220,30" fill="#f7e6c4" stroke="#8c704c" stroke-width="1.4"/>
            <rect x="-3" y="30" width="226" height="10" fill="#e6cfa3"/>
            <g fill="#f5e2bd" stroke="#997d56" stroke-width="0.9">
              <rect x="8" y="40" width="13" height="54"/><rect x="36" y="40" width="13" height="54"/>
              <rect x="64" y="40" width="13" height="54"/><rect x="92" y="40" width="13" height="54"/>
              <rect x="120" y="40" width="13" height="54"/><rect x="148" y="40" width="13" height="54"/>
              <rect x="176" y="40" width="13" height="54"/><rect x="200" y="40" width="13" height="54"/>
            </g>
            <rect x="-10" y="94" width="240" height="8" fill="#ccb186"/>
          </g>
          <!-- Terracotta-roofed Agora houses -->
          <g fill="#a64f38" opacity="0.86">
            <polygon points="150,425 225,392 300,425"/><polygon points="270,432 335,404 400,432"/>
            <polygon points="840,428 920,394 1000,428"/>
          </g>
          <g fill="#d9c29e" opacity="0.85">
            <rect x="165" y="425" width="120" height="30"/><rect x="855" y="428" width="130" height="28"/>
          </g>
          <!-- Mediterranean Cypress & Olive Trees -->
          <g fill="#2b4534">
            <path d="M122 456 Q136 330 150 456 Z"/><path d="M325 454 Q336 355 347 454 Z"/>
            <path d="M1018 456 Q1034 322 1050 456 Z"/>
          </g>
          <g fill="#4c6b4d" opacity="0.92">
            <ellipse cx="955" cy="415" rx="58" ry="28"/><ellipse cx="988" cy="422" rx="44" ry="22"/>
            <ellipse cx="220" cy="432" rx="46" ry="20"/>
          </g>
          <!-- Agora Marble Flagstone Floor with Perspective -->
          <rect x="0" y="445" width="1200" height="155" fill="url(#agFloor)"/>
          <g stroke="#876d4c" stroke-width="1.2" opacity="0.45">
            <line x1="0" y1="472" x2="1200" y2="472"/><line x1="0" y1="512" x2="1200" y2="512"/><line x1="0" y1="560" x2="1200" y2="560"/>
            <line x1="600" y1="445" x2="600" y2="600"/><line x1="420" y1="445" x2="260" y2="600"/><line x1="780" y1="445" x2="940" y2="600"/>
          </g>
          <!-- Stoa Poikile Top Architrave & Greek Meander Trim -->
          <rect x="0" y="0" width="1200" height="38" fill="#d9c39e" stroke="#7d6442" stroke-width="2"/>
          <rect x="0" y="38" width="1200" height="10" fill="#b89863"/>
          <!-- Left & Right Fluted Doric Marble Columns -->
          <g>
            <rect x="14" y="48" width="84" height="18" rx="3" fill="#e8d4ad" stroke="#806542" stroke-width="1.5"/>
            <rect x="24" y="66" width="64" height="398" fill="url(#marbleCol)" stroke="#806542" stroke-width="1.6"/>
            <g stroke="#967a54" stroke-width="1" opacity="0.55">
              <line x1="36" y1="68" x2="36" y2="462"/><line x1="50" y1="68" x2="50" y2="462"/><line x1="64" y1="68" x2="64" y2="462"/><line x1="78" y1="68" x2="78" y2="462"/>
            </g>
            <rect x="12" y="460" width="88" height="16" rx="2" fill="#d9c094" stroke="#785f3d" stroke-width="1.5"/>
          </g>
          <g>
            <rect x="1102" y="48" width="84" height="18" rx="3" fill="#e8d4ad" stroke="#806542" stroke-width="1.5"/>
            <rect x="1112" y="66" width="64" height="398" fill="url(#marbleCol)" stroke="#806542" stroke-width="1.6"/>
            <g stroke="#967a54" stroke-width="1" opacity="0.55">
              <line x1="1124" y1="68" x2="1124" y2="462"/><line x1="1138" y1="68" x2="1138" y2="462"/><line x1="1152" y1="68" x2="1152" y2="462"/><line x1="1166" y1="68" x2="1166" y2="462"/>
            </g>
            <rect x="1100" y="460" width="88" height="16" rx="2" fill="#d9c094" stroke="#785f3d" stroke-width="1.5"/>
          </g>
          <!-- Floating sunlit dust motes -->
          <g fill="#fff5d6">
            <circle class="dust-mote" cx="340" cy="240" r="2.2"/><circle class="dust-mote" cx="620" cy="190" r="1.9" style="animation-delay:1.5s"/>
            <circle class="dust-mote" cx="840" cy="260" r="2.4" style="animation-delay:3.1s"/>
          </g>
        </svg>`;
      }
      if (scene === 'court' || scene === 'verdict') {
        const sun = scene === 'verdict';
        return `<svg class="w-full h-full object-cover" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="ctSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${sun ? '#210b12' : '#0c1f3a'}"/>
              <stop offset="55%" stop-color="${sun ? '#8a3224' : '#244970'}"/>
              <stop offset="100%" stop-color="${sun ? '#d97a41' : '#1a273d'}"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="600" fill="url(#ctSky)"/>
          ${sun ? `<circle cx="600" cy="195" r="76" fill="#ff9e4a" opacity="0.34"/><circle cx="600" cy="195" r="38" fill="#ffd996" opacity="0.65"/>` : ''}
          <!-- Classical Colonnade Wall behind the Heliaia Court -->
          <g fill="${sun ? '#3b2121' : '#1f2c42'}" opacity="0.88">
            <rect x="80" y="135" width="1040" height="14"/>
            <rect x="120" y="149" width="24" height="125"/><rect x="240" y="149" width="24" height="125"/>
            <rect x="360" y="149" width="24" height="125"/><rect x="480" y="149" width="24" height="125"/>
            <rect x="696" y="149" width="24" height="125"/><rect x="816" y="149" width="24" height="125"/>
            <rect x="936" y="149" width="24" height="125"/><rect x="1056" y="149" width="24" height="125"/>
          </g>
          <!-- Tiered Stone Amphitheater Benches (500 Citizens Jury) -->
          <path d="M0 265 Q600 170 1200 265 L1200 455 L0 455 Z" fill="${sun ? '#261417' : '#151e2e'}" stroke="#d4af37" stroke-opacity="0.32" stroke-width="2"/>
          <path d="M0 308 Q600 220 1200 308" fill="none" stroke="${sun ? '#5c2d29' : '#283854'}" stroke-width="3"/>
          <path d="M0 352 Q600 272 1200 352" fill="none" stroke="${sun ? '#5c2d29' : '#283854'}" stroke-width="3"/>
          <path d="M0 398 Q600 326 1200 398" fill="none" stroke="${sun ? '#5c2d29' : '#283854'}" stroke-width="3"/>
          <!-- Subtle Jury Silhouettes -->
          <g fill="${sun ? '#14090b' : '#0b101b'}" opacity="0.72">
            <circle cx="190" cy="272" r="10"/><circle cx="240" cy="264" r="10"/><circle cx="295" cy="256" r="10"/><circle cx="355" cy="249" r="10"/>
            <circle cx="845" cy="249" r="10"/><circle cx="905" cy="256" r="10"/><circle cx="960" cy="264" r="10"/><circle cx="1010" cy="272" r="10"/>
            <circle cx="220" cy="316" r="11"/><circle cx="285" cy="307" r="11"/><circle cx="350" cy="298" r="11"/>
            <circle cx="850" cy="298" r="11"/><circle cx="915" cy="307" r="11"/><circle cx="980" cy="316" r="11"/>
          </g>
          <!-- Carved Marble Speaker's Bema & Klepsydra Water Clock -->
          <rect x="505" y="372" width="190" height="82" rx="4" fill="${sun ? '#36211e' : '#222b3d'}" stroke="#c49936" stroke-width="2.2"/>
          <rect x="495" y="366" width="210" height="10" rx="2" fill="#d4af37" opacity="0.75"/>
          <g transform="translate(580, 314)">
            <path d="M6 0 L34 0 L28 32 L12 32 Z" fill="#c27246" stroke="#f3d98b" stroke-width="1.5"/>
            <line x1="20" y1="32" x2="20" y2="52" stroke="#7dd3fc" stroke-width="2" stroke-dasharray="3 2"/>
            <ellipse cx="20" cy="52" rx="14" ry="4" fill="#38bdf8" opacity="0.55"/>
          </g>
          <!-- Courtroom Marble Floor -->
          <rect x="0" y="452" width="1200" height="148" fill="${sun ? '#1c1013' : '#101624'}"/>
          <rect x="0" y="446" width="1200" height="7" fill="#c49936" opacity="0.82"/>
          <!-- Bronze Braziers with Dancing Flame -->
          <g transform="translate(105,342)">
            <rect x="20" y="44" width="12" height="62" fill="#5e4624"/>
            <path d="M6 42 Q26 56 46 42 Z" fill="#8f6b32" stroke="#d4af37" stroke-width="1.5"/>
            <g class="anim-flame"><path d="M26 0 C42 18 42 34 26 42 C10 34 10 18 26 0 Z" fill="#ff7b29"/><path d="M26 12 C34 22 34 32 26 38 C18 32 18 22 26 12 Z" fill="#ffe082"/></g>
          </g>
          <g transform="translate(1042,342)">
            <rect x="20" y="44" width="12" height="62" fill="#5e4624"/>
            <path d="M6 42 Q26 56 46 42 Z" fill="#8f6b32" stroke="#d4af37" stroke-width="1.5"/>
            <g class="anim-flame"><path d="M26 0 C42 18 42 34 26 42 C10 34 10 18 26 0 Z" fill="#ff7b29"/><path d="M26 12 C34 22 34 32 26 38 C18 32 18 22 26 12 Z" fill="#ffe082"/></g>
          </g>
        </svg>`;
      }
      if (scene === 'starry') {
        return `<svg class="w-full h-full object-cover" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs><linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#05070e"/><stop offset="62%" stop-color="#0d172e"/><stop offset="100%" stop-color="#1e2d4a"/></linearGradient></defs>
          <rect width="1200" height="600" fill="url(#stSky)"/>
          <g fill="#fff8dc" opacity="0.85">
            <circle cx="140" cy="80" r="1.6"/><circle cx="290" cy="130" r="1.2"/><circle cx="460" cy="65" r="2"/>
            <circle cx="620" cy="110" r="1.4"/><circle cx="790" cy="70" r="1.8"/><circle cx="960" cy="120" r="1.5"/>
            <circle cx="1090" cy="85" r="2"/><circle cx="380" cy="190" r="1.2"/><circle cx="880" cy="180" r="1.3"/>
            <circle cx="215" cy="210" r="1.5"/><circle cx="710" cy="155" r="1.9"/><circle cx="1010" cy="205" r="1.2"/>
          </g>
          <path d="M280 540 L365 398 L845 394 L930 540 Z" fill="#121826"/>
          <g transform="translate(495, 314)" fill="#1d2840" stroke="#d4af37" stroke-opacity="0.4" stroke-width="1.2">
            <polygon points="0,28 105,2 210,28"/><rect x="12" y="28" width="12" height="54"/><rect x="46" y="28" width="12" height="54"/>
            <rect x="80" y="28" width="12" height="54"/><rect x="114" y="28" width="12" height="54"/><rect x="148" y="28" width="12" height="54"/><rect x="182" y="28" width="12" height="54"/>
          </g>
        </svg>`;
      }
      return `<svg class="w-full h-full object-cover" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <radialGradient id="lampGlow" cx="18%" cy="38%" r="42%">
            <stop offset="0%" stop-color="#ffaa4c" stop-opacity="0.34"/>
            <stop offset="60%" stop-color="#b85c26" stop-opacity="0.10"/>
            <stop offset="100%" stop-color="#0b0f19" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="1200" height="600" fill="#0b0f18"/>
        <!-- Ancient Ashlar Stone Wall Courses -->
        <g stroke="#1e2536" stroke-width="1.6" opacity="0.65">
          <line x1="0" y1="90" x2="1200" y2="90"/><line x1="0" y1="180" x2="1200" y2="180"/><line x1="0" y1="270" x2="1200" y2="270"/><line x1="0" y1="360" x2="1200" y2="360"/>
          <line x1="220" y1="0" x2="220" y2="90"/><line x1="540" y1="0" x2="540" y2="90"/><line x1="860" y1="0" x2="860" y2="90"/>
          <line x1="360" y1="90" x2="360" y2="180"/><line x1="720" y1="90" x2="720" y2="180"/>
          <line x1="180" y1="180" x2="180" y2="270"/><line x1="580" y1="180" x2="580" y2="270"/><line x1="940" y1="180" x2="940" y2="270"/>
        </g>
        <rect width="1200" height="600" fill="url(#lampGlow)"/>
        <!-- Arched Prison Window with Mediterranean Moon -->
        <g transform="translate(860,55)">
          <path d="M0 145 L0 65 A75 65 0 0 1 150 65 L150 145 Z" fill="#101f3d" stroke="#2c354c" stroke-width="7"/>
          <path d="M104 40 A16 16 0 1 0 119 59 A12 12 0 1 1 104 40 Z" fill="#f7eed2"/>
          <circle cx="42" cy="48" r="1.6" fill="#fff"/><circle cx="70" cy="30" r="1.3" fill="#fff"/>
          <line x1="50" y1="8" x2="50" y2="145" stroke="#0c101a" stroke-width="7"/>
          <line x1="100" y1="8" x2="100" y2="145" stroke="#0c101a" stroke-width="7"/>
        </g>
        <!-- Hanging Terracotta Oil Lamp -->
        <g transform="translate(182,196)">
          <line x1="22" y1="-196" x2="22" y2="28" stroke="#695335" stroke-width="2.5"/>
          <path d="M4 34 Q22 48 42 34 L34 26 L12 26 Z" fill="#a85c36" stroke="#d4af37" stroke-width="1.4"/>
          <g class="anim-flame"><path d="M22 -4 C34 12 34 24 22 30 C10 24 10 12 22 -4 Z" fill="#ff9e3d"/><path d="M22 6 C28 15 28 22 22 27 C16 22 16 15 22 6 Z" fill="#fff0a8"/></g>
        </g>
        <!-- Stone Floor & Kylix Cup of Hemlock on Pedestal -->
        <rect x="0" y="454" width="1200" height="146" fill="#151b29"/>
        <rect x="546" y="432" width="108" height="30" rx="3" fill="#232a3b" stroke="#475569" stroke-width="1.5"/>
        <g transform="translate(550,396)">
          <path d="M18 14 Q50 38 82 14 Z" fill="#3a6b4d" stroke="#d4af37" stroke-width="2.2"/>
          <path d="M28 42 L72 42 L56 26 L44 26 Z" fill="#a67c32"/>
        </g>
      </svg>`;
    }

    /* Stylized 2D Animated Graphic-Novel Characters (Classical Greek Editorial — Cel-Shaded + Live Motion) */
    function renderCharSVG(id, expr = 'calm') {
      const isSweat = expr === 'sweating';
      const isSerene = expr === 'serene';
      const isAngry = expr === 'furious' || expr === 'accusatory';
      const isSad = expr === 'anguish' || expr === 'grief';
      const isSharp = expr === 'sharp';
      const isWitty = expr === 'witty';

      const PAL = {
        socrates:     { robe: '#ede4d3', robeShadow: '#c7b89c', trim: '#d4af37', hair: '#e5e7eb', hairShadow: '#9ca3af', skin: '#e8b992', skinShadow: '#c68d65', aura: '#d4af37', accent: '#f3d98b', age: 'elder', prop: 'hand_open' },
        plato:        { robe: '#214d6e', robeShadow: '#15344d', trim: '#7dd3fc', hair: '#2e221b', hairShadow: '#18110d', skin: '#ebbfa0', skinShadow: '#c8926e', aura: '#38bdf8', accent: '#7dd3fc', age: 'young', prop: 'tablet' },
        meletus:      { robe: '#8c262a', robeShadow: '#5e1619', trim: '#f59e0b', hair: '#1c181a', hairShadow: '#0d0b0c', skin: '#e5b390', skinShadow: '#bf8762', aura: '#f43f5e', accent: '#fbbf24', age: 'young', prop: 'scroll' },
        crito:        { robe: '#476145', robeShadow: '#2f422e', trim: '#c8b878', hair: '#a1a8b3', hairShadow: '#646b75', skin: '#e2b18d', skinShadow: '#bd855e', aura: '#86efac', accent: '#d4af37', age: 'elder', prop: 'plead' },
        euthyphro:    { robe: '#82552d', robeShadow: '#59371b', trim: '#e6c36a', hair: '#2c1e16', hairShadow: '#140d09', skin: '#dfad86', skinShadow: '#b8825a', aura: '#f59e0b', accent: '#fde68a', age: 'mid',   prop: 'staff' },
        xenophon:     { robe: '#2c5c58', robeShadow: '#1a3d3a', trim: '#5eead4', hair: '#4a3525', hairShadow: '#291c13', skin: '#e6b692', skinShadow: '#bf8963', aura: '#2dd4bf', accent: '#99f6e4', age: 'mid',   prop: 'stylus' },
        thrasymachus: { robe: '#5c2656', robeShadow: '#3b1537', trim: '#e879f9', hair: '#241518', hairShadow: '#12090b', skin: '#e0ae8a', skinShadow: '#b8815c', aura: '#c084fc', accent: '#f0abfc', age: 'mid',   prop: 'hand_open' },
        citizen:      { robe: '#475569', robeShadow: '#2c3542', trim: '#cbd5e1', hair: '#3f4752', hairShadow: '#1e242b', skin: '#e3b38f', skinShadow: '#bc8660', aura: '#94a3b8', accent: '#e2e8f0', age: 'mid',   prop: 'hand_open' }
      }[id] || { robe: '#ede4d3', robeShadow: '#c7b89c', trim: '#d4af37', hair: '#e5e7eb', hairShadow: '#9ca3af', skin: '#e8b992', skinShadow: '#c68d65', aura: '#d4af37', accent: '#f3d98b', age: 'elder', prop: 'hand_open' };

      // Dynamic facial expressions (eyebrows, eyes, mouth)
      let browL = 'M122 141 Q136 136 149 141', browR = 'M171 141 Q184 136 198 141';
      if (isSharp || isAngry) {
        browL = 'M121 136 L150 147'; browR = 'M199 136 L170 147';
      } else if (isSad || isSweat) {
        browL = 'M121 147 Q136 140 149 136'; browR = 'M171 136 Q184 140 199 147';
      } else if (isWitty) {
        browL = 'M122 142 Q136 139 149 142'; browR = 'M171 137 Q185 130 199 137';
      }

      const mouthClosed = (isWitty || isSerene)
        ? 'M144 210 Q160 222 176 208'
        : (isAngry || isSad)
          ? 'M145 218 Q160 208 175 218'
          : 'M146 213 Q160 216 174 213';

      const pupilShift = isWitty ? 2 : (isSweat ? -2 : 0);
      const eyesSvg = isSerene
        ? `<path d="M126 156 Q136 163 146 156" fill="none" stroke="#231a14" stroke-width="3" stroke-linecap="round"/>
           <path d="M174 156 Q184 163 194 156" fill="none" stroke="#231a14" stroke-width="3" stroke-linecap="round"/>`
        : `<path d="M124 156 Q136 147 148 156 Q136 164 124 156 Z" fill="#fffdf7" stroke="#231a14" stroke-width="2"/>
           <circle cx="${136 + pupilShift}" cy="156" r="4.2" fill="#231a14"/>
           <circle cx="${134.5 + pupilShift}" cy="154.5" r="1.4" fill="#ffffff"/>
           <path d="M172 156 Q184 147 196 156 Q184 164 172 156 Z" fill="#fffdf7" stroke="#231a14" stroke-width="2"/>
           <circle cx="${184 + pupilShift}" cy="156" r="4.2" fill="#231a14"/>
           <circle cx="${182.5 + pupilShift}" cy="154.5" r="1.4" fill="#ffffff"/>
           <ellipse class="eyelid" cx="136" cy="156" rx="13" ry="8" fill="${PAL.skin}" opacity="0"/>
           <ellipse class="eyelid" cx="184" cy="156" rx="13" ry="8" fill="${PAL.skin}" opacity="0"/>`;

      // Distinct hairstyle & beard silhouette per character
      let hairBack = '', hairTop = '', beard = '';
      if (id === 'socrates') {
        hairTop = `<path d="M97 154 C89 124 98 98 118 96 C109 114 111 138 114 156 Z" fill="${PAL.hair}" stroke="#231a14" stroke-width="2.2"/>
                   <path d="M223 154 C231 124 222 98 202 96 C211 114 209 138 206 156 Z" fill="${PAL.hair}" stroke="#231a14" stroke-width="2.2"/>
                   <path d="M134 114 Q160 109 186 114" fill="none" stroke="${PAL.skinShadow}" stroke-width="1.8" opacity="0.7"/>
                   <path d="M138 122 Q160 118 182 122" fill="none" stroke="${PAL.skinShadow}" stroke-width="1.5" opacity="0.6"/>`;
        beard = `<path d="M106 176 C106 232 128 272 160 278 C192 272 214 232 214 176 C204 198 188 204 160 202 C132 204 116 198 106 176 Z" fill="${PAL.hair}" stroke="#231a14" stroke-width="2.4"/>
                 <path d="M126 226 Q142 254 160 264 Q178 254 194 226" fill="none" stroke="${PAL.hairShadow}" stroke-width="2" opacity="0.7"/>
                 <path d="M138 198 Q160 190 182 198 Q174 208 160 205 Q146 208 138 198 Z" fill="${PAL.hair}" stroke="#231a14" stroke-width="1.8"/>`;
      } else {
        hairBack = `<path d="M96 158 C88 94 118 64 160 64 C202 64 232 94 224 158 C216 122 196 102 160 100 C124 102 104 122 96 158 Z" fill="${PAL.hair}" stroke="#231a14" stroke-width="2.4"/>`;
        hairTop = `<path d="M114 96 Q135 76 162 80 Q188 76 206 98" fill="none" stroke="${PAL.hairShadow}" stroke-width="3" stroke-linecap="round" opacity="0.65"/>`;
        if (id === 'euthyphro') {
          hairTop += `<path d="M104 116 Q160 100 216 116 L215 126 Q160 110 105 126 Z" fill="#d4af37" stroke="#5c3d0e" stroke-width="1.8"/>`;
        }
        beard = `<path d="M109 180 C112 224 134 252 160 256 C186 252 208 224 211 180 C200 198 184 204 160 203 C136 204 120 198 109 180 Z" fill="${PAL.hair}" stroke="#231a14" stroke-width="2.2"/>
                 <path d="M142 198 Q160 192 178 198" fill="none" stroke="${PAL.hairShadow}" stroke-width="2.4"/>`;
      }

      // Unique animated hand & prop per character
      let handProp = '';
      if (PAL.prop === 'tablet') {
        handProp = `<g class="char2d-hand">
          <rect x="206" y="298" width="54" height="66" rx="5" fill="#5c3d24" stroke="#1f1712" stroke-width="2.4" transform="rotate(-8 233 331)"/>
          <rect x="213" y="305" width="40" height="52" rx="2" fill="#d9c69e" transform="rotate(-8 233 331)"/>
          <line x1="220" y1="320" x2="244" y2="317" stroke="#7a6244" stroke-width="2"/>
          <line x1="221" y1="331" x2="245" y2="328" stroke="#7a6244" stroke-width="2"/>
          <circle cx="208" cy="342" r="12" fill="${PAL.skin}" stroke="#231a14" stroke-width="2.2"/>
        </g>`;
      } else if (PAL.prop === 'scroll') {
        handProp = `<g class="char2d-hand">
          <rect x="210" y="294" width="44" height="64" rx="4" fill="#f5e6c8" stroke="#231a14" stroke-width="2.2" transform="rotate(6 232 326)"/>
          <rect x="204" y="290" width="56" height="9" rx="4" fill="#c49936" stroke="#231a14" stroke-width="2" transform="rotate(6 232 326)"/>
          <rect x="204" y="352" width="56" height="9" rx="4" fill="#c49936" stroke="#231a14" stroke-width="2" transform="rotate(6 232 326)"/>
          <line x1="220" y1="312" x2="244" y2="315" stroke="#8c262a" stroke-width="2"/>
          <line x1="219" y1="324" x2="243" y2="327" stroke="#5c3d24" stroke-width="1.8"/>
          <circle cx="212" cy="336" r="11" fill="${PAL.skin}" stroke="#231a14" stroke-width="2.2"/>
        </g>`;
      } else if (PAL.prop === 'staff') {
        handProp = `<g class="char2d-hand">
          <line x1="242" y1="246" x2="232" y2="398" stroke="#b58627" stroke-width="6" stroke-linecap="round"/>
          <circle cx="243" cy="240" r="11" fill="#e6c36a" stroke="#5c3d0e" stroke-width="2.2"/>
          <circle cx="236" cy="322" r="12" fill="${PAL.skin}" stroke="#231a14" stroke-width="2.2"/>
        </g>`;
      } else {
        handProp = `<g class="char2d-hand">
          <path d="M214 348 C216 322 228 308 240 310 C250 312 252 326 244 338 L236 356 Z" fill="${PAL.skin}" stroke="#231a14" stroke-width="2.2"/>
          <path d="M226 312 L232 296" stroke="${PAL.skin}" stroke-width="6" stroke-linecap="round"/>
          <path d="M226 312 L232 296" stroke="#231a14" stroke-width="2" stroke-linecap="round"/>
        </g>`;
      }

      return `<svg class="char2d-svg char-breathe ${isSweat ? 'anim-tremble' : ''} w-full h-full max-h-[375px]" viewBox="0 0 320 400" data-char="${escapeHtml(id)}" aria-label="${escapeHtml(id)}">
        <defs>
          <radialGradient id="aura_${id}" cx="50%" cy="46%" r="48%">
            <stop offset="0%" stop-color="${PAL.aura}" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="${PAL.aura}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <!-- Subtle Classical Halo Backdrop -->
        <circle class="char2d-aura" cx="160" cy="188" r="124" fill="url(#aura_${id})"/>
        <circle cx="160" cy="188" r="98" fill="none" stroke="${PAL.trim}" stroke-width="1.2" stroke-dasharray="4 6" opacity="0.35"/>

        <!-- Torso & Classical Draped Himation (Cel-Shaded 2D) -->
        <g class="char2d-cloak">
          <path d="M40 400 C48 300 92 266 160 266 C228 266 272 300 280 400 Z" fill="${PAL.robe}" stroke="#1c1816" stroke-width="3"/>
          <path d="M160 266 C224 268 268 302 278 400 L184 400 C178 340 168 298 160 266 Z" fill="${PAL.robeShadow}" opacity="0.55"/>
          <!-- Diagonal Drapery Folds -->
          <path d="M84 282 Q160 338 242 288" fill="none" stroke="${PAL.trim}" stroke-width="5" stroke-linecap="round"/>
          <path d="M96 316 Q165 362 248 322" fill="none" stroke="#1c1816" stroke-width="2" opacity="0.35"/>
          <path d="M74 348 Q158 386 254 352" fill="none" stroke="#1c1816" stroke-width="2" opacity="0.3"/>
          ${id === 'meletus' || id === 'plato' ? `<circle cx="108" cy="296" r="8" fill="#d4af37" stroke="#1c1816" stroke-width="2"/>` : ''}
        </g>

        <!-- Neck -->
        <rect x="139" y="238" width="42" height="40" rx="12" fill="${PAL.skin}" stroke="#1c1816" stroke-width="2.2"/>
        <path d="M139 246 Q160 264 181 246 L181 258 Q160 272 139 258 Z" fill="${PAL.skinShadow}" opacity="0.65"/>

        <!-- Animated Head Group -->
        <g class="char2d-head">
          ${hairBack}
          <!-- Ears -->
          <ellipse cx="105" cy="166" rx="7" ry="12" fill="${PAL.skin}" stroke="#1c1816" stroke-width="2"/>
          <ellipse cx="215" cy="166" rx="7" ry="12" fill="${PAL.skinShadow}" stroke="#1c1816" stroke-width="2"/>
          <!-- Stylized Face Plane with Cel Shadow -->
          <path d="M107 156 C107 106 128 86 160 86 C192 86 213 106 213 156 C213 206 188 234 160 236 C132 234 107 206 107 156 Z" fill="${PAL.skin}" stroke="#1c1816" stroke-width="2.6"/>
          <path d="M164 88 C194 90 212 110 212 156 C212 204 188 232 162 234 C180 212 186 178 184 146 C182 118 176 98 164 88 Z" fill="${PAL.skinShadow}" opacity="0.42"/>
          <!-- Nose -->
          <path d="M160 148 L156 178 Q160 183 166 178" fill="none" stroke="#8a5638" stroke-width="2.4" stroke-linecap="round"/>
          ${hairTop}
          ${beard}
          <!-- Eyebrows -->
          <g stroke="${id === 'socrates' ? '#b8bec7' : PAL.hair}" stroke-width="3.6" stroke-linecap="round" fill="none">
            <path d="${browL}"/><path d="${browR}"/>
          </g>
          <!-- Eyes + Blinking Eyelids -->
          <g class="eyes-group">${eyesSvg}</g>
          ${isSweat ? `<path class="anim-sweat" d="M202 126 Q210 140 202 146 Q194 140 202 126 Z" fill="#7dd3fc" stroke="#0369a1" stroke-width="1.2"/>` : ''}
          <!-- Lip-Synced Mouth -->
          <g class="mouth-group">
            <path class="mouth-closed" d="${mouthClosed}" fill="none" stroke="#5e2c22" stroke-width="2.8" stroke-linecap="round"/>
            <ellipse class="mouth-open" cx="160" cy="213" rx="9" ry="5.5" fill="#5e241b" stroke="#231a14" stroke-width="1.5" opacity="0"/>
          </g>
        </g>

        <!-- Animated Hand & Character Prop -->
        ${handProp}
      </svg>`;
    }

    /* 6. 6 NÚT THẮT ELENCHUS 2 VÒNG */
    const ELENCHUS_NODES = {
      act1_virtue: {
        id: 'act1_virtue', labels: ['interpretation', 'reconstruction', 'primary_source'], sourceIds: ['plato_dialogues_other', 'arist_ethics_meta'], actNum: 'Hồi I', topic: 'Tri thức, Akrasia & Đức hạnh',
        prompt: 'Plato vừa đặt phản ví dụ Akrasia (biết điều hại nhưng vẫn làm). Bạn chọn lập trường nào về nền tảng của Đức hạnh?',
        stances: [
          {
            key: 'virtue_knowledge',
            label: 'Đức hạnh là Tri thức thấu suốt — kẻ làm sai thực chất chỉ mới “biết bằng lời” chứ chưa hiểu trọn vẹn điều thiện.',
            premise: 'Mọi sai lầm đạo đức rốt cuộc đều là sai lầm nhận thức; nếu hiểu đủ sâu, ý chí sẽ tự động hướng về điều thiện.',
            counterSpeaker: 'Plato phản biện (Giới hạn của thuyết duy trí)',
            counterText: '“Nếu thế, ta có đang biến từ ‘biết’ thành một khái niệm không thể kiểm chứng không? Hễ thấy ai làm sai ta lại bảo ‘vì họ chưa thực sự biết’ — vậy làm sao phân biệt người yếu ý chí với người ngu muội?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Tri thức đạo đức khác thông tin bề mặt ở chỗ nó đi kèm năng lực cân đo giá trị lâu dài, không bị cơn bốc đồng đánh tráo.', verdict: 'Tinh chỉnh khái niệm chặt chẽ (Protagoras 356c–358d)', detail: 'Bạn tách được “nhận thức bề mặt” khỏi “sự thấu suốt giá trị”, giúp lập trường Socratic đứng vững trước câu hỏi vòng tròn.', jury: 3,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['primary_source', 'interpretation'], sourceIds: ['plato_dialogues_other'], cite: 'Plato, Protagoras 356c–358d', note: 'Socrates ví tri thức đạo đức với nghệ thuật đo lường khoảng cách gần–xa.', left: 'socrates', leftExpr: 'sharp', right: 'plato', rightExpr: 'calm', text: 'Chính là nghệ thuật đo lường đó, Plato: cơn khát trước mắt trông lớn hơn nỗi hại ngày mai chỉ vì ta nhìn nó quá gần.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia & điều chỉnh: Phản ví dụ của con hợp lý — tri thức là điều kiện cần, nhưng đức hạnh còn đòi hỏi rèn luyện cảm xúc và ý chí.', verdict: 'Tiến bộ nhận thức (Tinh thần Aporia)', detail: 'Thừa nhận giới hạn của thuyết duy trí đạo đức không phải yếu đuối, mà là bước tiến dẫn tới tâm lý học đạo đức sâu hơn.', jury: 4,
                follow: { speaker: 'plato', ep: 'interp', labels: ['interpretation', 'primary_source'], sourceIds: ['plato_dialogues_other', 'arist_ethics_meta'], cite: 'Đối chiếu: Plato, Republic IV & Aristotle, NE VII', note: 'Cả Plato thời kỳ giữa lẫn Aristotle đều thừa nhận xung đột giữa lý trí và dục vọng.', left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'calm', text: 'Con cảm thấy rõ hơn rồi: lý trí soi đường, nhưng nếu cảm xúc không được rèn luyện, ta vẫn có thể bước chệch khỏi con đường mình thấy rõ.' } },
              { mode: 'counter', label: '(C) Phản bác lại Socrates: Thực ra ta không thể dạy đức hạnh chỉ bằng tranh luận; đức hạnh chỉ nảy sinh từ thực hành và thói quen.', verdict: 'Phản biện độc lập đáng suy ngẫm', detail: 'Bạn thách thức chính giả định của phương pháp Elenchus — mở ra câu hỏi kinh điển trong đối thoại Meno.', jury: 2,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_dialogues_other', 'xen_symp'], cite: 'Plato, Meno 96c–100b; đối chiếu Xenophon, Symposium Ch. 2', note: 'Trong Meno (và cả Xenophon, Symposium Ch. 2), Socrates đều đặt câu hỏi liệu đức hạnh có thể dạy được hay không.', left: 'socrates', leftExpr: 'witty', right: 'plato', rightExpr: 'calm', text: 'Một cú phản đòn thú vị! Nếu đức hạnh chỉ đến từ thói quen mà thiếu suy xét, làm sao ta biết thói quen nào đáng giữ, thói quen nào là định kiến?' } }
            ]
          },
          {
            key: 'virtue_convention',
            label: 'Đức hạnh được xác định bởi chuẩn mực và sự đồng thuận lâu đời của cộng đồng Athens.',
            premise: 'Chuẩn mực đạo đức không tồn tại độc lập với cộng đồng; điều được số đông thừa nhận qua truyền thống chính là thước đo.',
            counterSpeaker: 'Socrates phản biện (Phản ví dụ lịch sử Arginusae 406 TCN)',
            counterText: '“Năm 406 TCN, chính đa số công dân Athens sôi sục đòi xử tử tập thể các tướng lĩnh trận Arginusae trái luật, rồi hôm sau lại hối hận. Vậy hành động ấy hôm qua là đức hạnh còn hôm nay thành tội ác sao?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Không phải cơn bốc đồng nhất thời, mà là các nguyên tắc đã qua thử thách lý tính qua nhiều thế hệ.', verdict: 'Tinh chỉnh có căn cứ', detail: 'Bạn tách được cảm xúc đám đông khỏi truyền thống có lý tính — nhưng chính tiêu chuẩn “thử thách lý tính” mới là thước đo sau cùng.', jury: 3,
                follow: { speaker: 'socrates', ep: 'source', cite: 'Plato, Apology 32b–c', labels: ['fact', 'primary_source', 'disputed'], sourceIds: ['plato_apol_32b', 'xen_hell', 'xen_mem'], debate: 'Plato (Apology 32b–c) nhấn mạnh Socrates phản đối một mình, còn Xenophon (Hellenica 1.7.14–15) cho biết ban đầu vài prytaneis khác cùng phản đối trước khi nhượng bộ.', note: 'Socrates thuộc nhóm 50 prytaneis (ủy ban thường trực bộ lạc Antiochis) năm 406 TCN. Plato (Apology 32b–c) nhấn mạnh ông phản đối một mình, còn Xenophon (Hellenica 1.7.14–15) kể ban đầu có vài prytaneis khác cùng phản đối trước khi nhượng bộ áp lực.', left: 'socrates', leftExpr: 'sharp', right: 'plato', rightExpr: 'calm', text: 'Hễ đã phải gọi tới “thử thách lý tính”, thì lý tính chứ không phải số lượng cánh tay giơ lên mới là thước đo tối hậu.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia & điều chỉnh: Số đông có thể sai lầm và đổi ý — đức hạnh phải có căn cứ độc lập với đám đông.', verdict: 'Tiến bộ nhận thức (Thoát ngụy biện số đông)', detail: 'Bạn nhận ra giới hạn của việc đồng nhất chân lý đạo đức với sự đồng thuận nhất thời.', jury: 2,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_crito'], cite: 'Plato, Crito 47a–48a', note: 'Socrates lập luận ta nên lắng nghe người thực sự hiểu về công chính thay vì số đông.', left: 'socrates', leftExpr: 'witty', right: 'plato', rightExpr: 'calm', text: 'Nhận ra chỗ đứng cũ bị lung lay là khởi đầu tốt nhất, bởi từ đây ta mới thực sự bắt đầu tìm kiếm.' } },
              { mode: 'rigid', label: '(C) Giữ nguyên lập trường: Quyền định đoạt đúng sai luôn thuộc về đa số ở thời điểm đó, dù hôm sau họ đổi ý.', verdict: 'Lập trường cứng nhắc (Tự triệt tiêu chuẩn mực)', detail: 'Nếu đúng/sai đảo ngược sau một đêm, khái niệm đức hạnh trở nên rỗng nghĩa và hợp thức hóa mọi bất công của đa số.', jury: -3,
                follow: { speaker: 'plato', ep: 'recon', labels: ['reconstruction', 'interpretation'], sourceIds: ['plato_crito', 'plato_apol_32b'], cite: 'Tái dựng phản biện Elenchus', note: 'Cảnh báo hệ quả của thuyết tương đối theo số đông.', left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'anguish', text: 'Nếu đa số quyết định cả đúng lẫn sai, thì mai này nếu số đông kết án một người vô tội, sự vô tội có biến thành tội ác không?' } }
            ]
          },
          {
            key: 'virtue_action',
            label: 'Đức hạnh không nằm ở định nghĩa trừu tượng mà ở hậu quả tốt đẹp hành động mang lại cho người khác.',
            premise: 'Giá trị đạo đức được đo bằng kết quả thực tế có lợi cho cộng đồng, không cần định nghĩa bản chất trừu tượng.',
            counterSpeaker: 'Socrates phản biện (Câu hỏi về tiêu chuẩn “tốt đẹp”)',
            counterText: '“Nhưng làm sao ta biết một hậu quả là ‘tốt đẹp’ hay ‘có hại’ nếu ta chưa hề làm rõ thế nào là điều tốt cho linh hồn và cộng đồng?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Kết hợp cả hai — cần định nghĩa rõ mục tiêu “tốt đẹp” nhưng luôn kiểm chứng nó qua hậu quả thực tế.', verdict: 'Tinh chỉnh cân bằng lý thuyết & thực tiễn', detail: 'Bạn giữ được tính thực tiễn mà vẫn thừa nhận vai trò không thể thiếu của việc làm rõ khái niệm.', jury: 4,
                follow: { speaker: 'socrates', ep: 'recon', labels: ['reconstruction', 'interpretation'], sourceIds: ['plato_dialogues_other'], cite: 'Tái dựng hội thoại Elenchus', note: 'Kết nối định nghĩa khái niệm với kiểm chứng đời sống.', left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'calm', text: 'Một sự kết hợp sáng suốt: không có mục tiêu rõ, hành động sẽ mù quáng; không có kiểm chứng đời sống, định nghĩa sẽ chỉ là lời sáo.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Đúng là nói “mang lại điều tốt” mà chưa định nghĩa “tốt là gì” vẫn là đi vòng tròn.', verdict: 'Tiến bộ nhận thức (Nhận diện định nghĩa vòng tròn)', detail: 'Phát hiện định nghĩa vòng tròn là một trong những kỹ năng cốt lõi nhất của Elenchus.', jury: 3,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['interpretation', 'primary_source'], sourceIds: ['plato_dialogues_other', 'arist_ethics_meta'], cite: 'Phương pháp định nghĩa Socratic (Meno 71e–72d; Metaph. M.4)', note: 'Một định nghĩa tốt không được lặp lại chính khái niệm đang cần giải thích.', left: 'socrates', leftExpr: 'witty', right: 'plato', rightExpr: 'calm', text: 'Nhận ra vòng tròn ngôn từ chính là lúc đầu óc ta bắt đầu thực sự sắc bén.' } },
              { mode: 'counter', label: '(C) Phản bác lại Socrates: Đôi khi ta nhận ra một hành động tàn nhẫn hay tử tế ngay lập tức mà không cần định nghĩa triết học hoàn hảo.', verdict: 'Phản biện sắc bén (Giới hạn của chủ nghĩa định nghĩa)', detail: 'Nhiều triết gia hiện đại cũng phản biện “ngụy biện Socratic” rằng ta vẫn có thể nhận biết ví dụ rõ ràng trước khi có định nghĩa hoàn chỉnh.', jury: 3,
                follow: { speaker: 'plato', ep: 'interp', labels: ['interpretation', 'disputed'], sourceIds: ['modern_geach_1966', 'plato_euthyphro'], debate: 'P. Geach (1966) phê bình giả định cho rằng phải có định nghĩa hoàn chỉnh mới nhận biết được ví dụ; nhiều học giả sau đó tranh luận liệu Socrates trong đối thoại sớm có thực sự mắc ngụy biện này hay không.', cite: 'Tranh luận học thuật về "Socratic Fallacy" (P. Geach, 1966)', note: 'Câu hỏi liệu có bắt buộc phải có định nghĩa hoàn hảo mới nhận biết được đức hạnh.', left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'calm', text: 'Đó là điều con cũng băn khoăn: trực giác đạo đức giúp ta nhận ra nhiều trường hợp rõ ràng, nhưng khi hai giá trị xung đột nhau, trực giác lại chia rẽ.' } }
            ]
          },
          {
            key: 'virtue_plural',
            label: 'Đức hạnh không phải một thứ duy nhất — can đảm, công chính, tiết độ là những phẩm chất riêng biệt.',
            premise: 'Một người có thể giỏi phẩm chất này mà kém phẩm chất khác, nên không thể quy mọi đức hạnh về một thứ tri thức chung.',
            counterSpeaker: 'Socrates phản biện (Protagoras 350a–c; Laches 193b–c & 198a–199e)',
            counterText: '“Người lao xuống giếng không biết lặn và thợ lặn lành nghề — ai mới thực sự can đảm? (Protagoras 350a nhấn mạnh tri thức tạo sự tự tin, còn Laches 193b–c dùng chính ví dụ này để bóc tách nghịch lý của sự kiên trì thiếu hiểu biết.) Nếu can đảm là tri thức về điều đáng sợ và đáng tin cậy (Laches 194e–199e), nó có còn tách khỏi toàn bộ hiểu biết về thiện–ác không?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Các đức hạnh khác nhau về lĩnh vực, nhưng cùng cần sự hiểu biết về điều tốt để vận hành đúng.', verdict: 'Tinh chỉnh (Đa dạng nhưng cùng nền tảng)', detail: 'Bạn giữ sự khác biệt giữa các phẩm chất mà vẫn thừa nhận một nền tảng chung — sát với cách Nicias đề xuất ở Laches 194e–195a và phép phân tích ở 198a–199e.', jury: 2,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['primary_source', 'interpretation'], sourceIds: ['plato_dialogues_other'], cite: 'Plato, Laches 194e–195a & 198a–199e', note: 'Nicias định nghĩa can đảm là tri thức về điều đáng sợ và đáng tin cậy; ở 198a–199e Socrates chỉ ra tri thức ấy bao trùm mọi thiện–ác (quá khứ, hiện tại, tương lai), tức toàn bộ đức hạnh.', left: 'socrates', leftExpr: 'sharp', right: 'plato', rightExpr: 'calm', text: 'Nếu cùng cần hiểu biết về điều thiện và điều ác ấy thì chúng gần nhau hơn ngươi nghĩ. Vậy cái nền chung ấy là gì?' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Tôi chưa giải thích được can đảm là gì nếu tách khỏi hiểu biết.', verdict: 'Tiến bộ nhận thức (Nhận ra khoảng trống định nghĩa)', detail: 'Bạn đi đúng hướng của Laches (199e–201c): cuộc tìm định nghĩa can đảm khép lại trong aporia và lời hẹn cùng tiếp tục học hỏi.', jury: 2,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_dialogues_other'], cite: 'Plato, Laches 199e–201c', note: 'Laches kết thúc trong aporia (199e–200a): cả Socrates, Laches lẫn Nicias đều thừa nhận chưa tìm ra định nghĩa can đảm và cần cùng tìm thầy học tiếp (200a–201c).', left: 'socrates', leftExpr: 'witty', right: 'plato', rightExpr: 'calm', text: 'Ta cũng chưa tìm ra. Thế mới biết cả ta lẫn các ngươi đều còn phải học thêm, và đó là điểm bắt đầu tốt.' } },
              { mode: 'counter', label: '(C) Phản bác lại Socrates: Có kẻ rất dũng cảm nhưng bất công, nên đức hạnh không thể là một khối thống nhất.', verdict: 'Phản biện sắc bén (Đúng lập luận của Protagoras 349d)', detail: 'Đây chính là phản ví dụ kinh điển Protagoras nêu ở 349d: nhiều người cực kỳ bất công, bất kính, phóng túng, ngu muội nhưng lại rất can đảm.', jury: 1,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'disputed'], sourceIds: ['plato_dialogues_other'], debate: 'Tính thống nhất của các đức hạnh (Unity of Virtue) là chủ đề tranh luận sâu rộng trong nghiên cứu triết học Socratic.', cite: 'Plato, Protagoras 329c–d & 349b–351b', note: 'Ở Protagoras 329c–d đặt vấn đề thống nhất đức hạnh; ở 349d chính Protagoras nêu phản ví dụ kẻ bất công nhưng can đảm, và ở 350c–351b phản bác việc đồng nhất tự tin (tharros) với can đảm (andreia).', left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'calm', text: 'Chính Protagoras cũng từng phản bác ta như vậy! Nhưng sự “dũng cảm” của kẻ bất công có dựa trên hiểu biết, hay chỉ là liều lĩnh?' } }
            ]
          }
        ]
      },
      act1b_piety: {
        id: 'act1b_piety', labels: ['primary_source', 'interpretation', 'uncertain'], sourceIds: ['plato_euthyphro'], actNum: 'Hồi I·B', topic: 'Lòng sùng đạo (Hosiotes) & Ý muốn của thần',
        prompt: 'Euthyphro vừa tuyên bố: “Đạo đức là điều các thần yêu thích.” Socrates hỏi: điều gì đứng trước — sự yêu thích của thần hay bản thân điều đạo đức? Bạn chọn lập trường nào?',
        stances: [
          {
            key: 'piety_divine',
            label: 'Điều đạo đức chính là điều thần linh yêu thích — thần linh là thước đo tối hậu.',
            premise: 'Chuẩn mực đạo đức bắt nguồn từ ý chí của các thần; không có thước đo nào cao hơn họ.',
            counterSpeaker: 'Socrates phản biện (Câu hỏi Euthyphro, 10a)',
            counterText: '“Điều đạo đức được thần yêu vì nó đạo đức, hay nó đạo đức chỉ vì được thần yêu? Nếu các thần bất đồng với nhau, cùng một việc sẽ vừa đạo đức vừa vô đạo đức sao?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Thần linh yêu điều thiện vì bản tính toàn thiện của họ, nên không thể bất đồng về điều thiện.', verdict: 'Tinh chỉnh bằng bản tính thần linh', detail: 'Bạn né mâu thuẫn giữa các thần, nhưng ngầm thừa nhận điều thiện có nội dung độc lập với ý muốn thần.', jury: 1,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['primary_source', 'interpretation'], sourceIds: ['plato_euthyphro'], cite: 'Plato, Euthyphro 10a–11b', note: 'Diễn giải thế lưỡng nan Euthyphro trong triết học đạo đức.', left: 'socrates', leftExpr: 'sharp', right: 'euthyphro', rightExpr: 'calm', text: 'Nếu thần yêu điều thiện vì nó thiện, thì cái “thiện” ấy phải có trước sự yêu thích. Vậy ta vẫn chưa biết nó là gì, Euthyphro ạ.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Có lẽ ta chưa định nghĩa được “đạo đức” — việc cầu viện thần chỉ che giấu khoảng trống ấy.', verdict: 'Tiến bộ nhận thức (Nhận ra khoảng trống định nghĩa)', detail: 'Bạn đi đúng hướng kết thúc của đối thoại: bế tắc có ích, mở đường cho truy vấn tiếp.', jury: 2,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_euthyphro'], cite: 'Plato, Euthyphro 15c–e', note: 'Đối thoại kết thúc trong aporia; Euthyphro vội bỏ đi.', left: 'socrates', leftExpr: 'witty', right: 'euthyphro', rightExpr: 'calm', text: 'Ta thà cùng ngươi tìm lại từ đầu, để trước phiên tòa ta biết thế nào là đạo đức thật sự.' } },
              { mode: 'counter', label: '(C) Phản bác lại Socrates: Hỏi mãi như vậy chỉ làm dân chúng mất niềm tin vào thần linh mà không đưa ra thứ gì thay thế.', verdict: 'Phản biện thực tế (Hệ quả xã hội của truy vấn)', detail: 'Bạn nêu đúng mối lo mà người Athens dành cho Socrates, và đây cũng là cơ sở của cáo buộc ở Hồi II.', jury: 1,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['interpretation', 'primary_source'], sourceIds: ['plato_apol_20e', 'plato_apol_23e'], cite: 'Plato, Apology 23c–24b', note: 'Liên hệ mối lo của thành bang với các cuộc truy vấn.', left: 'socrates', leftExpr: 'sharp', right: 'euthyphro', rightExpr: 'calm', text: 'Ta hiểu nỗi lo đó. Nhưng một niềm tin không chịu được câu hỏi thì có đáng để ta giữ không, Euthyphro?' } }
            ]
          },
          {
            key: 'piety_reason',
            label: 'Đạo đức phải có lý do độc lập với ý muốn thần — con người dùng lý trí để nhận ra điều đúng.',
            premise: 'Điều đúng có thể được kiểm tra bằng lý lẽ, không cần dựa vào uy quyền của thần thánh hay truyền thống.',
            counterSpeaker: 'Euthyphro phản biện (Tái dựng)',
            counterText: '“Nhưng nếu ta bỏ thần linh ra, thành bang dựa vào đâu để phân biệt người có tội? Chính cách nghĩ ấy khiến người Athens nghi ngờ ông, Socrates!”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Tôn trọng nghi lễ như tập tục công dân, nhưng phán xét đúng sai bằng lý trí.', verdict: 'Tách nghi lễ khỏi nền tảng đạo đức', detail: 'Bạn phân biệt thực hành tôn giáo công cộng với cơ sở của phán đoán đạo đức, điều có liên quan trực tiếp đến cáo buộc asebeia.', jury: 2,
                follow: { speaker: 'socrates', ep: 'interp', cite: 'Plato, Apology 26b–28a', note: 'Lưu ý thủ tục Athens: cuộc gặp ở Stoa Basileios là vòng thẩm vấn sơ bộ (anakrisis), diễn ra trước phiên xét xử chính thức nhiều tuần chứ không phải “ngày mai”.', left: 'socrates', leftExpr: 'calm', right: 'euthyphro', rightExpr: 'calm', labels: ['reconstruction', 'interpretation'], sourceIds: ['plato_apol_26b', 'plato_euthyphro'], text: 'Vậy ta có thể vừa dâng lễ vừa hỏi “vì sao”. Khi phiên tòa chính thức mở ra trước Heliaia, ta sẽ phải nói điều đó.' } },
              { mode: 'counter', label: '(C) Phản bác lại Socrates: Nếu mọi thứ đều phải qua truy vấn thì không ai dám hành động — cần có niềm tin được chấp nhận.', verdict: 'Phản biện đáng suy ngẫm', detail: 'Bạn chạm tới giới hạn thực hành của Elenchus: sống không thể chờ định nghĩa hoàn hảo.', jury: 1,
                follow: { speaker: 'socrates', ep: 'recon', labels: ['reconstruction', 'interpretation'], sourceIds: ['plato_euthyphro', 'plato_apol_20e'], cite: 'Tái dựng hội thoại Elenchus', note: 'Socrates đáp lại bằng thái độ khiêm tốn về tri thức.', left: 'socrates', leftExpr: 'witty', right: 'euthyphro', rightExpr: 'calm', text: 'Có lẽ vậy. Nhưng ta muốn biết mình đang tin điều gì, trước khi hành động nhân danh nó.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Nếu lý trí không đủ để biết đạo đức, có lẽ ta phải thừa nhận giới hạn của chính nó.', verdict: 'Tiến bộ nhận thức (Thừa nhận giới hạn của lý trí)', detail: 'Bạn giữ tinh thần Socratic: biết mình chưa biết là bước khởi đầu, không phải kết thúc.', jury: 2,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_apol_20e'], cite: 'Plato, Apology 21d', note: 'Bám sát tinh thần “ta không biết và cũng không tưởng mình biết” (ha mē oida oude oiomai eidenai).', left: 'socrates', leftExpr: 'witty', right: 'euthyphro', rightExpr: 'calm', text: 'Chính vậy. Ta chỉ hơn người khác ở chỗ không tưởng mình biết điều mình chưa biết.' } }
            ]
          },
          {
            key: 'piety_tradition',
            label: 'Giữ nghi lễ và tập tục tổ tiên — sự gắn kết cộng đồng quan trọng hơn việc chứng minh bằng lý lẽ.',
            premise: 'Tập tục lâu đời mang giá trị xã hội vượt khỏi khả năng lý giải của từng cá nhân.',
            counterSpeaker: 'Socrates phản biện (Euthyphro 13a–14b)',
            counterText: '“Nếu nghi lễ chỉ là trao đổi quà tặng với thần, thần được lợi gì? Và nếu ta làm theo tập tục mà không biết vì sao, ta đang thờ phụng hay chỉ đang bắt chước?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Nghi lễ không dành cho thần được lợi, mà để cộng đồng cùng bày tỏ giá trị chung.', verdict: 'Tinh chỉnh (Nghi lễ như thực hành xã hội)', detail: 'Bạn chuyển từ lợi ích của thần sang chức năng cộng đồng, một cách bảo vệ tập tục chặt chẽ hơn.', jury: 2,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['interpretation', 'primary_source'], sourceIds: ['plato_euthyphro'], cite: 'Diễn giải Euthyphro 14b–15b', note: 'Socrates thử chuyển từ “trao đổi” sang “phục vụ”.', left: 'socrates', leftExpr: 'calm', right: 'euthyphro', rightExpr: 'calm', text: 'Nếu vậy, ta cần biết cộng đồng muốn bày tỏ giá trị nào. Và giá trị ấy có đứng được trước câu hỏi không?' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Tôi thờ phụng theo tập tục nhưng chưa biết vì sao, và điều đó đáng để suy nghĩ lại.', verdict: 'Tiến bộ nhận thức (Thừa nhận niềm tin chưa kiểm chứng)', detail: 'Bạn nhận ra khoảng cách giữa thực hành và hiểu biết, đúng điểm Socrates muốn chạm tới.', jury: 2,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_euthyphro'], cite: 'Plato, Euthyphro 15b–e', note: 'Socrates đề nghị tìm hiểu lại ý nghĩa của hosiotes.', left: 'socrates', leftExpr: 'witty', right: 'euthyphro', rightExpr: 'calm', text: 'Vậy ta cùng tìm xem, ngươi và ta, “đạo đức” thật sự là gì.' } },
              { mode: 'rigid', label: '(C) Giữ nguyên lập trường: Tập tục không cần lý do — cứ làm theo là đủ.', verdict: 'Lập trường cứng nhắc (Tập tục không cần kiểm chứng)', detail: 'Nếu tập tục không thể bị đặt câu hỏi thì không còn cách phân biệt tập tục tốt với tập tục tồi.', jury: 0,
                follow: { speaker: 'socrates', ep: 'recon', labels: ['reconstruction', 'interpretation'], sourceIds: ['plato_euthyphro'], cite: 'Tái dựng phản biện Elenchus', note: 'Cảnh báo về tập tục không thể kiểm chứng.', left: 'socrates', leftExpr: 'sharp', right: 'euthyphro', rightExpr: 'calm', text: 'Vậy nếu tập tục khác nhau từ thành này sang thành khác, ta biết cái nào đúng bằng cách nào?' } }
            ]
          }
        ]
      },
      act2_inquiry: {
        id: 'act2_inquiry', labels: ['interpretation', 'reconstruction', 'primary_source'], sourceIds: ['plato_apol_29a', 'plato_apol_33a', 'xen_mem', 'modern_mill_1859'], actNum: 'Hồi II', topic: 'Tự do Truy vấn & Trách nhiệm Công dân',
        prompt: 'Meletus vừa nêu nỗi lo có thật của Athens sau thời Ba Mươi Bạo Chúa. Bạn định vị ranh giới của tự do truy vấn ra sao?',
        stances: [
          {
            key: 'inquiry_gadfly',
            label: 'Truy vấn công khai là nghĩa vụ sống còn của công dân — không thể bịt miệng câu hỏi chỉ vì thành bang đang bất an (Apology 30e).',
            premise: 'Tự do chất vấn niềm tin phổ biến mang lại lợi ích lâu dài lớn hơn mọi rủi ro bất ổn chính trị trước mắt.',
            counterSpeaker: 'Meletus phản biện (Trách nhiệm trước hệ quả)',
            counterText: '“Critias và Alcibiades từng ngồi nghe ông tháo dỡ mọi giá trị truyền thống! Khi người trẻ chỉ học cách chế giễu niềm tin cũ mà không có nền tảng thay thế, người gieo câu hỏi có thực sự vô can không?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Truy vấn chân chính không phải hoài nghi phá hoại; nó đi kèm trách nhiệm tìm chuẩn mực tốt hơn và không thể quy tội người thầy cho lựa chọn tự do của kẻ trưởng thành.', verdict: 'Tinh chỉnh sắc sảo (Tách Elenchus khỏi chủ nghĩa hư vô)', detail: 'Bạn đối diện trực tiếp với lập luận mạnh nhất của Meletus thay vì né tránh.', jury: 6,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_apol_33a', 'xen_mem'], cite: 'Plato, Apology 33a–b; Xenophon, Mem. 1.2.12', note: 'Socrates khẳng định ông không nhận tiền dạy quyền lực và không thể chịu trách nhiệm cho hành vi trái ngược với cách sống của ông.', left: 'socrates', leftExpr: 'sharp', right: 'meletus', rightExpr: 'calm', text: 'Tôi chưa từng dạy ai mưu cầu quyền lực hay chà đạp luật pháp. Kẻ lạm dụng lý lẽ để làm ác phải chịu trách nhiệm cho chính lựa chọn của hắn.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Tự do truy vấn quả thực có rủi ro bị lạm dụng — nhưng trao cho số đông quyền kiểm duyệt tư tưởng còn nguy hiểm hơn.', verdict: 'Trung thực lịch sử & nhận thức cao', detail: 'Thừa nhận rủi ro thực tế của tự do tư tưởng khiến lập luận cân bằng và thuyết phục hơn hẳn.', jury: 7,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['interpretation', 'reconstruction'], sourceIds: ['plato_apol_29a', 'modern_mill_1859'], cite: 'Diễn giải triết học chính trị về phiên tòa 399 TCN', note: 'So sánh rủi ro của tự do chất vấn với hiểm họa của kiểm duyệt.', left: 'socrates', leftExpr: 'calm', right: 'meletus', rightExpr: 'calm', text: 'Mọi công cụ sắc bén đều có thể bị dùng sai; nhưng không ai vì thế mà tước bỏ lý trí khỏi thành bang.' } },
              { mode: 'rigid', label: '(C) Giữ nguyên lập trường: Người đặt câu hỏi không bao giờ cần quan tâm đến bối cảnh hay hệ quả xã hội.', verdict: 'Thiếu chiều sâu trách nhiệm công dân', detail: 'Tách rời hoàn toàn phát ngôn khỏi bối cảnh tổn thương sau nội chiến làm suy yếu sức thuyết phục trước bồi thẩm đoàn.', jury: -8,
                follow: { speaker: 'meletus', ep: 'recon', labels: ['reconstruction', 'interpretation'], sourceIds: ['xen_hell', 'aeschines_tim', 'arist_athpol'], cite: 'Tái dựng tranh biện tại Heliaia (đặt cạnh Đạo luật Ân xá 403 TCN)', note: 'Phản ứng công dân tái dựng dựa trên bối cảnh hậu Ba Mươi Bạo Chúa (không có diễn văn gốc của Meletus).', left: 'socrates', leftExpr: 'sharp', right: 'meletus', rightExpr: 'accusatory', text: 'Thưa các bồi thẩm viên! Chính thái độ đứng ngoài nỗi đau của thành bang ấy là điều khiến chúng tôi lo ngại.' } }
            ]
          },
          {
            key: 'inquiry_civic_limit',
            label: 'Trong một nền dân chủ mong manh, tự do truy vấn phải chịu giới hạn nếu nó làm suy yếu đồng thuận công dân.',
            premise: 'Sự ổn định của thể chế dân chủ và niềm tin chung được đặt trên quyền chất vấn không giới hạn của cá nhân.',
            counterSpeaker: 'Socrates phản biện (Ai có thẩm quyền kiểm duyệt?)',
            counterText: '“Nếu thành bang được phép cấm những câu hỏi làm lung lay niềm tin chung, thì khi chính giới cầm quyền hay đa số đang đi vào sai lầm, ai đủ quyền lên tiếng cảnh báo họ?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Chỉ nên giới hạn hành vi bạo lực hay kích động lật đổ pháp luật, không cấm tranh luận triết học ôn hòa.', verdict: 'Tinh chỉnh chuẩn mực pháp quyền', detail: 'Bạn vẽ được ranh giới cốt lõi giữa hành vi gây hại trực tiếp và tự do thảo luận tư tưởng.', jury: 6,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['interpretation'], sourceIds: ['modern_mill_1859', 'plato_apol_29a'], cite: 'Liên hệ hiện đại: J.S. Mill, On Liberty (Chương II, 1859)', note: 'J.S. Mill lấy chính vụ án Socrates làm ví dụ kinh điển bảo vệ tự do thảo luận ôn hòa.', left: 'socrates', leftExpr: 'calm', right: 'meletus', rightExpr: 'sweating', text: 'Nếu phân biệt được giữa bạo lực phá hoại và đối thoại ôn hòa, thì cáo trạng kết tội những câu hỏi của tôi tự mất cơ sở.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Người nắm quyền đặt ra giới hạn cũng có thể sai lầm — kiểm duyệt rất dễ biến thành công cụ bịt miệng.', verdict: 'Tiến bộ nhận thức (Nhận ra nghịch lý kiểm duyệt)', detail: 'Bạn chỉ trúng tử huyệt của mọi cơ chế giao độc quyền chân lý cho quyền lực chính trị.', jury: 3,
                follow: { speaker: 'socrates', ep: 'recon', labels: ['reconstruction', 'interpretation'], sourceIds: ['plato_apol_29a', 'modern_mill_1859'], cite: 'Tái dựng tranh biện tại Heliaia', note: 'Rủi ro của quyền lực kiểm duyệt tư tưởng.', left: 'socrates', leftExpr: 'calm', right: 'meletus', rightExpr: 'calm', text: 'Câu hỏi khó nhất không phải là “có nên bảo vệ thành bang không”, mà là “ai đủ khôn ngoan để quyết định câu hỏi nào bị cấm”.' } },
              { mode: 'rigid', label: '(C) Giữ nguyên lập trường: Bất kỳ tư tưởng nào khiến đa số bất an đều nên bị loại bỏ khỏi quảng trường.', verdict: 'Mâu thuẫn với khả năng tự sửa sai của xã hội', detail: 'Loại bỏ mọi ý kiến gây bất an sẽ đóng băng cộng đồng trong mọi sai lầm hiện hành.', jury: -3,
                follow: { speaker: 'meletus', ep: 'recon', labels: ['reconstruction', 'interpretation'], sourceIds: ['plato_apol_23e', 'aeschines_tim'], cite: 'Tái dựng tranh biện tại Heliaia', note: 'Lập trường này đồng thuận với bản chất cáo trạng của Meletus.', left: 'socrates', leftExpr: 'calm', right: 'meletus', rightExpr: 'witty', text: 'Vậy thì chính ông cũng thừa nhận sự yên ổn của đa số quan trọng hơn những cuộc truy vấn bất tận!' } }
            ]
          },
          {
            key: 'inquiry_pedagogy',
            label: 'Vấn đề không phải cấm truy vấn, mà là phải dạy người trẻ cách tư duy có trách nhiệm thay vì chỉ học cách bác bỏ.',
            premise: 'Chất lượng giáo dục và phương pháp đối thoại quyết định liệu truy vấn sẽ xây dựng hay phá hủy cộng đồng.',
            counterSpeaker: 'Meletus phản biện (Ai đủ tư cách làm thầy?)',
            counterText: '“Nghe rất hay, nhưng ai là người kiểm chứng xem Socrates đang dạy ‘tư duy có trách nhiệm’ hay đang gieo mầm kiêu ngạo cho đám thanh niên nhà giàu?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Chính tính công khai giữa quảng trường — nơi bất kỳ công dân nào cũng có thể chất vấn ngược lại Socrates — là cơ chế kiểm chứng minh bạch nhất.', verdict: 'Tinh chỉnh sâu sắc (Minh bạch công khai)', detail: 'Socrates không dạy bí mật trong phòng kín; mọi cuộc đối thoại đều diễn ra công khai giữa Agora.', jury: 7,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_apol_33a'], cite: 'Plato, Apology 33a–c', note: 'Socrates nhấn mạnh ông nói chuyện công khai với cả người giàu lẫn người nghèo, không giấu giếm điều gì.', left: 'socrates', leftExpr: 'sharp', right: 'meletus', rightExpr: 'calm', text: 'Tôi chưa từng đóng cửa dạy kín cho riêng ai. Bất kỳ công dân nào cũng có thể đứng nghe và chất vấn ngược lại tôi ngay giữa ánh sáng ban ngày.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Quả thực rất khó có trọng tài hoàn hảo về giáo dục — đó là lý do xã hội cần đối thoại mở thay vì bản án tử hình.', verdict: 'Tiến bộ nhận thức', detail: 'Khi không có trọng tài tuyệt đối, hình phạt không thể đảo ngược như tử hình càng trở nên nguy hiểm.', jury: 5,
                follow: { speaker: 'socrates', ep: 'recon', labels: ['reconstruction', 'interpretation'], sourceIds: ['plato_apol_24c', 'plato_apol_36a'], cite: 'Tái dựng tranh biện tại Heliaia', note: 'Lập luận chống lại sự vội vã của hình phạt tối đa.', left: 'socrates', leftExpr: 'calm', right: 'meletus', rightExpr: 'calm', text: 'Nếu việc phân định ai làm hỏng thanh niên khó đến thế, há chẳng phải ta nên đối thoại kỹ hơn thay vì vội kết án chết sao?' } },
              { mode: 'counter', label: '(C) Phản bác lại Socrates: Ngay cả khi công khai, lối chất vấn làm người khác bẽ mặt trước đám đông vẫn có thể tạo ra thù hận thay vì giác ngộ.', verdict: 'Phản biện tâm lý sắc bén về phương pháp Elenchus', detail: 'Chính Plato trong các đối thoại sau này cũng nhận thấy hạn chế của lối Elenchus gây bẽ mặt công khai.', jury: 4,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_apol_20e'], cite: 'Plato, Apology 21d–23a', note: 'Socrates tự thừa nhận việc vạch trần sự thiếu hiểu biết công khai đã tạo ra rất nhiều kẻ thù cho ông.', left: 'socrates', leftExpr: 'calm', right: 'meletus', rightExpr: 'calm', text: 'Lời nhận xét thật thà đấy. Chính sự khó chịu khi bị vạch trần trước đám đông là thứ đã gieo nhiều oán giận dẫn tôi tới bục này hôm nay.' } }
            ]
          }
        ]
      },
      act3_death: {
        id: 'act3_death', labels: ['primary_source', 'interpretation', 'disputed'], sourceIds: ['plato_apol_29a', 'plato_apol_36d', 'xen_apol'], actNum: 'Hồi III', topic: 'Nguyên tắc, Nỗi sợ & Giá trị Sự sống',
        prompt: 'Phán quyết kết tội đã rơi xuống. Trước lựa chọn giữa thỏa hiệp để sống tiếp và giữ nguyên tắc triết lý, bạn đứng về đâu?',
        stances: [
          {
            key: 'death_unexamined',
            label: 'Điều chắc chắn xấu là từ bỏ sự tự vấn và làm điều bất công; còn cái chết, ta không biết nó tốt hay xấu (Apology 29a, 38a).',
            premise: 'Chất lượng đạo đức của sự sống cao hơn độ dài sinh học; ta không được sợ điều chưa biết hơn điều chắc chắn sai.',
            counterSpeaker: 'Plato & bằng hữu phản biện',
            counterText: '“Thưa thầy! Nếu thầy chấp nhận nộp phạt ôn hòa hoặc tạm im lặng, chẳng phải thầy vẫn còn sống để chăm lo cho gia đình và dẫn dắt bao thế hệ nữa sao?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Sự sống rất quý (nên tôi vẫn đề nghị nộp phạt 30 mina theo bảo lãnh của bằng hữu), nhưng không thể đánh đổi bằng lời hứa ngừng sống trung thực.', verdict: 'Tinh chỉnh cân bằng & sát sử liệu (Apology 38b)', detail: 'Bạn tránh cực đoan “tìm cái chết”, phân tách rõ điều có thể thương lượng (tiền bạc) và điều không thể (lương tâm).', jury: 3,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'disputed'], sourceIds: ['plato_apol_36d', 'xen_apol'], debate: 'Plato (Apology 38b) ghi Socrates đề nghị nộp phạt 1 mina rồi nâng lên 30 mina nhờ bạn bè bảo lãnh; ngược lại, Xenophon (Apology 23) khẳng định Socrates từ chối đề xuất bất kỳ hình phạt thay thế nào.', cite: 'Plato, Apology 38b (đối chiếu mâu thuẫn: Xenophon, Apology 23)', note: 'Theo Plato (Apology 38b), Socrates đề nghị nộp phạt 30 mina bạc với sự bảo lãnh của Plato, Crito, Critobulus và Apollodorus; tuy nhiên Xenophon (Apology 23) kể khác.', left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'anguish', text: 'Tôi không hề coi thường sự sống — nên tôi chấp nhận mức phạt 30 mina do Plato và Crito bảo lãnh. Nhưng tôi không thể hứa sẽ ngừng tự vấn.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Rất khó phân định rạch ròi giữa lòng kiên định triết học và sự kiêu hãnh khi đề nghị đãi cơm ở Prytaneion.', verdict: 'Trung thực nhận thức sâu sắc', detail: 'Giới sử học vẫn tranh luận liệu đề nghị Prytaneion là kiên định hay là hành động khiêu khích không cần thiết.', jury: 4,
                follow: { speaker: 'plato', ep: 'interp', labels: ['interpretation', 'disputed'], sourceIds: ['plato_apol_36d', 'xen_apol'], debate: 'Giới nghiên cứu tranh luận liệu lời đề nghị Prytaneion là kiên định đạo đức, mỉa mai Socratic hay khiêu khích — và liệu nó có xảy ra đúng như Plato kể không (xem Xenophon, Apology 23).', cite: 'Tranh luận học thuật về Apology 36d–38b', note: 'Lằn ranh mong manh giữa kiên định và khiêu khích trước tòa.', left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'anguish', text: 'Con hiểu thầy không muốn nói dối trước tòa, dù lời đề nghị ấy khiến ngọn lửa phẫn nộ bùng lên không thể cứu vãn.' } },
              { mode: 'rigid', label: '(C) Giữ nguyên lập trường: Cái chết chắc chắn tốt hơn sự sống, nên hãy khiêu khích để bị xử tử càng nhanh càng tốt.', verdict: 'Tự mâu thuẫn ngay với Apology 29a', detail: 'Vừa nói “không biết cái chết tốt hay xấu” nhưng lại khẳng định “cái chết chắc chắn tốt hơn” là tự phủ định tiền đề của chính mình.', jury: -10,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_apol_29a'], cite: 'Plato, Apology 29a–b', note: 'Socrates không ca ngợi cái chết mù quáng; ông chỉ giữ thái độ khiêm nhường nhận thức trước cái chết.', left: 'socrates', leftExpr: 'sharp', right: 'plato', rightExpr: 'anguish', text: 'Khoan đã! Khẳng định cái chết chắc chắn tốt hơn sự sống lại chính là giả vờ biết điều mình không hề biết!' } }
            ]
          },
          {
            key: 'death_prudential',
            label: 'Bảo toàn mạng sống bằng lưu đày hay tạm im lặng là khôn ngoan — còn sống mới còn cơ hội tiếp tục tìm sự thật.',
            premise: 'Tồn tại sinh học là điều kiện cần của mọi đóng góp đạo đức và trí tuệ về sau.',
            counterSpeaker: 'Socrates phản biện (Tính nhất quán của cả đời người)',
            counterText: '“Ta đã 70 tuổi, cả đời nói rằng làm điều bất công đáng sợ hơn cái chết. Nếu phút thử thách thực sự ta lại rút lui vì sợ chết, liệu những lời ta từng nói còn giá trị gì không?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Chỉ nên nhượng bộ về hình thức (như nộp phạt) chứ không phản bội nguyên tắc sống; nếu lưu đày mà vẫn được suy tư thì đáng cân nhắc.', verdict: 'Tinh chỉnh thực tế & có nguyên tắc', detail: 'Bạn tìm kiếm lối thoát bảo toàn cả sự sống lẫn liêm chính thay vì chấp nhận thế lưỡng nan cực đoan.', jury: 5,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_apol_36d'], cite: 'Plato, Apology 37c–e', note: 'Socrates giải thích rằng nếu sang thành bang khác mà vẫn giữ lối truy vấn, ông cũng sẽ lại bị trục xuất.', left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'anguish', text: 'Nếu lưu đày mà vẫn tiếp tục chất vấn, người xứ khác cũng sẽ đuổi tôi đi; còn nếu sống mà phải câm lặng, đó đâu còn là đời sống tôi chọn.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Nếu sống thêm vài năm bằng cách tự phủ định cả đời mình, sự sống ấy quả thực chứa đầy mâu thuẫn.', verdict: 'Tiến bộ nhận thức (Trọng lượng của sự nhất quán)', detail: 'Bạn nhận ra vì sao nhân cách và sự nhất quán giữa lời nói – hành động lại có sức nặng đến vậy.', jury: 2,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_crito'], cite: 'Plato, Crito 48b', note: 'Điều cốt yếu không phải chỉ là sống, mà là sống tốt đẹp và công chính.', left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'anguish', text: 'Điều đáng quý nhất không phải chỉ là kéo dài hơi thở, mà là sống sao cho không thẹn với chính mình.' } },
              { mode: 'counter', label: '(C) Phản bác lại Socrates: Chẳng phải trách nhiệm với vợ con và học trò cũng là một nghĩa vụ đạo đức ngang hàng với sự nhất quán triết học sao?', verdict: 'Phản biện nhân văn rất mạnh (Tiếng nói Crito 45c–d)', detail: 'Bạn đặt đúng xung đột đạo đức thực sự giữa nghĩa vụ gia đình và nguyên tắc triết học.', jury: 4,
                follow: { speaker: 'plato', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_crito', 'xen_mem'], cite: 'Plato, Crito 45c–d; đối chiếu Xenophon, Mem. 4.8.2', note: 'Chính Crito sẽ dùng lập luận trách nhiệm với con cái trong những ngày Socrates chờ thuyền Delos (~30 ngày theo Xenophon, Mem. 4.8.2 — không phải ngay đêm tuyên án).', left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'anguish', text: 'Đó là gánh nặng đau đớn nhất, và trong những ngày chờ thi hành án sắp tới trong ngục thất, Crito sẽ còn chất vấn thầy điều ấy một lần nữa.' } }
            ]
          },
          {
            key: 'death_majority_wrong',
            label: 'Một phán quyết hợp pháp theo thủ tục đa số vẫn có thể bất công — nhưng ta phải đối diện nó một cách công khai.',
            premise: 'Tính hợp pháp thủ tục (legality) và công lý đạo đức (justice) là hai phạm trù tách biệt nhau.',
            counterSpeaker: 'Tiếng nói từ khán đài Heliaia',
            counterText: '“Nếu mỗi bị cáo đều tuyên bố phán quyết hợp pháp của tòa là bất công, vậy nền dân chủ lấy gì làm chuẩn mực chung để xét xử?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Tôn trọng quy trình pháp luật để xã hội vận hành, nhưng vẫn giữ quyền phê bình đạo đức để pháp luật tự cải thiện.', verdict: 'Tinh chỉnh sắc bén (Pháp quyền tự sửa sai)', detail: 'Bạn phân biệt rõ giữa việc thừa nhận thẩm quyền thủ tục và việc thần thánh hóa phán quyết của đa số.', jury: 5,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['interpretation'], sourceIds: ['plato_apol_29a', 'plato_crito'], cite: 'Triết học pháp quyền từ Apology & Crito', note: 'Phê bình đạo đức là động lực để luật pháp tiến gần hơn tới công lý.', left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'calm', text: 'Tòa án có thể kết án thân xác tôi theo thủ tục, nhưng chỉ có lý lẽ và sự thật mới phán xét được linh hồn.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Căng thẳng giữa “hợp pháp” và “công bằng” không có công thức đơn giản — nó đòi hỏi cả kỷ luật pháp quyền lẫn lương tri cá nhân.', verdict: 'Tiến bộ nhận thức', detail: 'Bạn chấp nhận tính bi kịch thực sự của xung đột giá trị thay vì chọn câu trả lời một chiều.', jury: 4,
                follow: { speaker: 'socrates', ep: 'recon', labels: ['reconstruction', 'interpretation'], sourceIds: ['plato_apol_36a', 'plato_apol_39a'], cite: 'Tái dựng suy tư trước phán quyết', note: 'Bi kịch của phiên tòa 399 TCN nằm chính ở xung đột giữa hai giá trị đều có lý.', left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'anguish', text: 'Chính vì không có công thức dễ dàng nào, nên mỗi lựa chọn hôm nay mới nặng tựa ngàn cân.' } },
              { mode: 'rigid', label: '(C) Giữ nguyên lập trường: Hễ đa số đã bỏ phiếu đúng thủ tục thì phán quyết đó tự động là công bằng.', verdict: 'Đánh đồng hợp pháp với công bằng', detail: 'Lịch sử cho thấy nhiều bản án đúng thủ tục vẫn là sai lầm nghiêm trọng về đạo đức.', jury: -2,
                follow: { speaker: 'plato', ep: 'recon', labels: ['reconstruction', 'interpretation'], sourceIds: ['plato_apol_39a', 'plato_crito'], cite: 'Tái dựng phản biện tại Heliaia', note: 'Phân tách tính hợp pháp khỏi công lý.', left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'anguish', text: 'Nếu thủ tục tự động tạo ra công lý, thì lịch sử sẽ chẳng bao giờ có khái niệm “án oan”.' } }
            ]
          }
        ]
      },
      act3b_escape: {
        id: 'act3b_escape', labels: ['primary_source', 'reconstruction', 'disputed'], sourceIds: ['plato_crito', 'xen_apol'], actNum: 'Hồi III·B', topic: 'Lời đề nghị vượt ngục: Tình thân, Tiếng tăm & Lẽ phải',
        prompt: 'Crito báo thuyền từ Delos sắp về, bạn bè đã gom tiền. Ông viện dẫn các con còn nhỏ và tiếng tăm của bạn bè. Bạn chọn lập trường nào về lời đề nghị vượt ngục?',
        stances: [
          {
            key: 'escape_flee',
            label: 'Nên vượt ngục — bảo vệ con cái và bạn bè là bổn phận, còn bản án này vốn bất công.',
            premise: 'Nghĩa vụ với những người phụ thuộc vào mình và việc tránh một cái chết oan có thể quan trọng hơn việc giữ trọn một nguyên tắc.',
            counterSpeaker: 'Socrates phản biện (Crito 46b–48b)',
            counterText: '“Điều ta cần hỏi không phải tiền bạc, tiếng tăm hay con cái, mà là: bỏ trốn có chính đáng hay không? Một cuộc sống đáng sống có thể là một cuộc sống mà ta làm điều bất chính để giữ nó sao?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Bổn phận với con cái là bổn phận đạo đức thật sự, không chỉ là tình cảm; nó phải được cân nhắc cùng với nguyên tắc.', verdict: 'Tinh chỉnh: bổn phận là một phần của lẽ phải', detail: 'Bạn không phủ nhận câu hỏi “có chính đáng không”, mà cho rằng trách nhiệm gia đình là một yếu tố của câu trả lời.', jury: 0,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_crito'], cite: 'Plato, Crito 54a–b', note: 'Socrates cho rằng nuôi dạy con cái bằng cách bỏ trốn sẽ không giúp ích gì nếu mất đi sự công chính.', left: 'socrates', leftExpr: 'calm', right: 'crito', rightExpr: 'grief', text: 'Ta không coi nhẹ các con, Crito. Nhưng ta không muốn chúng thừa hưởng một người cha đã bỏ lẽ phải để giữ lấy mạng sống.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Tôi chưa chắc bổn phận nào nặng hơn — có lẽ cần xem lại “công chính” thật sự đòi hỏi gì.', verdict: 'Tiến bộ nhận thức (Nhận ra xung đột bổn phận)', detail: 'Bạn thừa nhận xung đột thật giữa các giá trị thay vì giải quyết vội, đúng tinh thần Socratic.', jury: 0,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['interpretation', 'primary_source'], sourceIds: ['plato_crito'], cite: 'Diễn giải Crito 48b–d', note: 'Socrates đề nghị cùng nhau xét lại bằng lý lẽ, không dùng cảm xúc.', left: 'socrates', leftExpr: 'witty', right: 'crito', rightExpr: 'calm', text: 'Vậy ta hãy cùng xét lại từ đầu, và nếu ngươi thấy ta nói sai thì cứ phản bác. Ta chỉ muốn đi theo lý lẽ nào đứng vững nhất.' } },
              { mode: 'counter', label: '(C) Phản bác lại Socrates: Ông đòi lý lẽ hoàn hảo, nhưng cứu mạng người thân đâu cần chờ một định nghĩa hoàn hảo về công chính.', verdict: 'Phản biện sắc bén (Giới hạn của lý lẽ trong hành động)', detail: 'Bạn chạm đúng chỗ: hành động đôi khi không thể chờ tranh luận xong, như trong phản biện về “Socratic Fallacy” ở Hồi I.', jury: 0,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['interpretation', 'disputed'], sourceIds: ['modern_geach_1966', 'plato_crito'], cite: 'Liên hệ phản biện về Elenchus ở Hồi I (Geach 1966)', note: 'Nối với tranh luận về việc có cần định nghĩa hoàn hảo hay không.', left: 'socrates', leftExpr: 'calm', right: 'crito', rightExpr: 'calm', text: 'Có thể vậy, Crito. Nhưng khi ta chọn vội, ta cũng đang gán cho mình một lý lẽ mà chưa kiểm tra.' } }
            ]
          },
          {
            key: 'escape_stay',
            label: 'Nên ở lại — tiếng tăm và ý kiến số đông không phải thước đo, chỉ có lẽ phải mới đáng theo.',
            premise: 'Giá trị của một hành động nằm ở tính chính đáng của nó, không ở việc người đời nghĩ gì hay hậu quả cho những người thân.',
            counterSpeaker: 'Crito phản biện (Crito 44c–45d)',
            counterText: '“Nhưng nếu ông chết, các con ông thành trẻ mồ côi, và người đời sẽ cho rằng bạn bè ông bủn xỉn không chịu cứu. Chẳng lẽ lẽ phải lại đòi ông bỏ mặc những người ông yêu?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Tôi cân nhắc nỗi đau của họ, nhưng người đời đánh giá sai không làm điều sai thành điều đúng.', verdict: 'Tinh chỉnh: tách tình cảm khỏi tiêu chuẩn đúng sai', detail: 'Bạn giữ nguyên nguyên tắc nhưng thừa nhận cái giá nhân sinh của nó, thay vì coi nhẹ.', jury: 0,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_crito'], cite: 'Plato, Crito 44c–d, 47a–48a', note: 'Socrates hỏi vì sao phải lo ý kiến của số đông thay vì ý kiến của người am hiểu công chính.', left: 'socrates', leftExpr: 'sharp', right: 'crito', rightExpr: 'grief', text: 'Vì sao ta phải quan tâm đến ý kiến của số đông, Crito? Ta chỉ cần nghe người thực sự hiểu điều gì là công chính.' } },
              { mode: 'rigid', label: '(C) Giữ nguyên lập trường: Hậu quả với người thân không liên quan — chỉ lẽ phải mới đáng xét.', verdict: 'Lập trường cứng nhắc (Bỏ qua hệ quả nhân sinh)', detail: 'Nếu mọi hậu quả đều không đáng kể thì lập trường dễ trở nên vô cảm; Socrates ở Crito vẫn nhìn nhận nỗi lo của bạn mình.', jury: 0,
                follow: { speaker: 'socrates', ep: 'recon', labels: ['reconstruction', 'interpretation'], sourceIds: ['plato_crito'], cite: 'Tái dựng phản biện Elenchus', note: 'Cảnh báo giới hạn của việc coi nhẹ hậu quả.', left: 'socrates', leftExpr: 'calm', right: 'crito', rightExpr: 'grief', text: 'Ta không bảo nỗi lo của bạn là vô nghĩa. Ta chỉ nói nó chưa trả lời câu hỏi: làm vậy có chính đáng không?' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Tôi vẫn thấy lẽ phải quan trọng, nhưng chưa biết cân nhắc nó với nỗi đau của những người ở lại thế nào.', verdict: 'Tiến bộ nhận thức (Nhận ra cái giá của nguyên tắc)', detail: 'Bạn thừa nhận cái giá thật của lập trường thay vì phủ nhận nó.', jury: 0,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['interpretation', 'primary_source'], sourceIds: ['plato_crito'], cite: 'Diễn giải Crito 54a–b', note: 'Socrates nhìn nhận mối quan tâm của Crito nhưng vẫn xét lẽ phải trước.', left: 'socrates', leftExpr: 'witty', right: 'crito', rightExpr: 'calm', text: 'Cái giá ấy có thật, Crito. Chính vì thế ta mới càng cần xét kỹ điều mình đang chọn.' } }
            ]
          },
          {
            key: 'escape_dissent',
            label: 'Ở lại, nhưng công khai phản đối bản án — thuyết phục thành bang sửa sai thay vì trốn lén.',
            premise: 'Bất tuân công khai và chịu trách nhiệm khác với trốn tránh: nó giữ khế ước với cộng đồng mà vẫn bày tỏ lương tâm.',
            counterSpeaker: 'Crito phản biện (Crito 45a–46a)',
            counterText: '“Thời gian còn ít, và thành bang đã quyết. Ông còn cách nào để thuyết phục họ trước khi thuyền về? Hay đó chỉ là lời biện hộ để khỏi hành động?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Dù không kịp đổi bản án, việc công khai phản đối vẫn giữ được phẩm giá và đặt ra tiền lệ cho người sau.', verdict: 'Tinh chỉnh (Giá trị của phản đối công khai)', detail: 'Bạn tách hiệu quả tức thời khỏi giá trị lâu dài của việc bày tỏ lương tâm có trách nhiệm.', jury: 0,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_crito'], cite: 'Plato, Crito 51b–c', note: 'Socrates nhắc nguyên tắc: thuyết phục thành bang hoặc tuân theo.', left: 'socrates', leftExpr: 'sharp', right: 'crito', rightExpr: 'calm', text: 'Thuyết phục hoặc tuân theo, Crito. Ta đã dùng cách thứ nhất ở tòa, và giờ chỉ còn cách thứ hai.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Có thể cái chết này không còn đủ thời gian để thuyết phục, nhưng tôi chưa chắc nên làm gì tiếp.', verdict: 'Tiến bộ nhận thức (Nhận ra giới hạn của thuyết phục)', detail: 'Bạn thừa nhận giới hạn thực tế của con đường công khai mà không bỏ nó.', jury: 0,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['interpretation', 'primary_source'], sourceIds: ['plato_crito'], cite: 'Diễn giải Crito 51b–52a', note: 'Socrates đồng ý rằng thời gian đã hết cho việc thuyết phục.', left: 'socrates', leftExpr: 'calm', right: 'crito', rightExpr: 'calm', text: 'Đúng, thời gian đã hết. Nhưng nguyên tắc không hết hạn cùng với thời gian, Crito.' } },
              { mode: 'counter', label: '(C) Phản bác lại Socrates: Nếu thành bang sai rõ ràng, tuân theo chỉ là tiếp tay cho cái sai.', verdict: 'Phản biện đáng suy ngẫm (Giới hạn của việc tuân phục)', detail: 'Bạn đặt lại câu hỏi trung tâm của Hồi IV: tuân phục có phải là đồng lõa không?', jury: 0,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'disputed'], sourceIds: ['plato_apol_29a', 'plato_crito'], debate: 'Căng thẳng kinh điển giữa Apology 29d (không ngừng triết lý dù bị cấm) và Crito 51b (thuyết phục hoặc tuân theo Luật pháp) có nhiều cách giải thích khác nhau trong học giới.', cite: 'Đối chiếu Apology 29d & Crito 51b', note: 'Hai văn bản cho thấy căng thẳng giữa tuân phục và bất tuân.', left: 'socrates', leftExpr: 'witty', right: 'crito', rightExpr: 'calm', text: 'Đó là điều ta sẽ hỏi Luật pháp, Crito, và hãy nghe họ trả lời.' } }
            ]
          }
        ]
      },
      act4_nomoi: {
        id: 'act4_nomoi', labels: ['primary_source', 'interpretation', 'disputed'], sourceIds: ['plato_crito', 'plato_apol_32b', 'modern_king_1963', 'antigone_sep_civil_disobedience'], actNum: 'Hồi IV', topic: 'Luật pháp (Nomoi), Lương tri & Trách nhiệm',
        prompt: 'Trong ngục thất, Crito đã chuẩn bị thuyền vượt ngục. Trước một bản án bất công nhưng hợp pháp, Socrates nên quyết định ra sao?',
        stances: [
          {
            key: 'nomoi_obey',
            label: 'Ở lại chịu án — không thể đáp trả một bất công bằng hành vi lén lút phá hủy nền tảng Nomoi (Crito 49b–51c).',
            premise: 'Trả đũa bất công bằng bất công làm tổn hại linh hồn và phá vỡ khế ước công dân với hệ thống luật pháp.',
            counterSpeaker: 'Crito phản biện (Phản ví dụ Apology 32c)',
            counterText: '“Nhưng chính ông từng bất tuân lệnh Ba Mươi Bạo Chúa bắt Leon xứ Salamis (Apology 32c)! Sao lúc đó ông chống lại mệnh lệnh nhà nước, còn giờ lại chịu khuất phục?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Ta phải bất tuân khi bị ép LÀM điều ác với người vô tội (vụ Leon); còn ở đây bản án chỉ bắt ta CHỊU thiệt thòi cho bản thân trong quy trình pháp luật.', verdict: 'Tinh chỉnh kiệt xuất (Hòa giải Apology 32c & Crito 51b)', detail: 'Phân biệt giữa “bị ép làm bất công” và “chấp nhận chịu bất công” là chìa khóa giải tỏa căng thẳng giữa hai tác phẩm cổ.', jury: 0,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['interpretation', 'primary_source', 'disputed'], sourceIds: ['plato_apol_32b', 'plato_crito'], debate: 'Tách biệt “bị ép làm bất công” (vụ Leon) với “chấp nhận chịu bất công” (án tử của Socrates) là một hướng hòa giải có ảnh hưởng lớn, nhưng một số học giả vẫn cho rằng tiếng nói Nomoi trong Crito cứng rắn hơn lập trường riêng của Socrates.', cite: 'Đối chiếu: Apology 32c–d & Crito 49b–51c', note: 'Phân biệt cốt lõi giữa bị ép làm ác và chịu thiệt thòi cá nhân.', left: 'socrates', leftExpr: 'sharp', right: 'crito', rightExpr: 'grief', text: 'Khác ở gốc rễ, Crito ạ: năm xưa họ ép ta làm ác với Leon — ta từ chối. Hôm nay người chịu thiệt chỉ là thân xác ta; ta không thể tự tay phá vỡ Nomoi.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Quả thực có căng thẳng không thể xóa nhòa giữa bổn phận tôn trọng luật pháp và quyền chống lại bản án oan.', verdict: 'Trung thực nhận thức sâu sắc', detail: 'Bạn không đơn giản hóa Crito thành “phục tùng tuyệt đối”, mà giữ nguyên chiều sâu bi kịch của vấn đề.', jury: 0,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['interpretation', 'primary_source'], sourceIds: ['plato_crito', 'modern_king_1963', 'antigone_sep_civil_disobedience'], cite: 'Di sản triết học pháp quyền từ Plato, Crito', note: 'Căng thẳng giữa pháp quyền và công lý tự nhiên vẫn còn nguyên tính thời sự.', left: 'socrates', leftExpr: 'calm', right: 'crito', rightExpr: 'grief', text: 'Ta cũng không nói điều này là dễ dàng, Crito. Nhưng sau khi cân nhắc mọi lý lẽ tốt nhất ta có, ở lại vẫn là điều ít phản bội chính mình nhất.' } },
              { mode: 'rigid', label: '(C) Giữ nguyên lập trường: Công dân phải phục tùng tuyệt đối mọi mệnh lệnh của nhà nước, kể cả lệnh làm điều ác.', verdict: 'Mâu thuẫn trực tiếp với hình tượng Socrates trong Apology 32c–d & Memorabilia 4.4.3!', detail: 'Theo cả Plato (Apology 32c–d) lẫn Xenophon (Memorabilia 4.4.3), Socrates đã từ chối lệnh của Ba Mươi Bạo Chúa đi bắt Leon xứ Salamis. Phục tùng mù quáng biến pháp quyền thành công cụ của bạo ngược.', jury: 0,
                follow: { speaker: 'crito', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_apol_32b', 'xen_mem'], cite: 'Plato, Apology 32c–d; Xenophon, Mem. 4.4.3', note: 'Cả Plato và Xenophon đều ghi nhận Socrates không tuân lệnh bất lương của Ba Mươi Bạo Chúa.', left: 'socrates', leftExpr: 'calm', right: 'crito', rightExpr: 'grief', text: 'Nhưng cả Athens đều biết ông từng từ chối lệnh của Bạo Chúa vì lương tâm! Sao lại bảo lệnh nào của nhà nước cũng phải tuân theo mù quáng?' } }
            ]
          },
          {
            key: 'nomoi_resist',
            label: 'Một bản án bất công tự mất hiệu lực đạo đức — vượt ngục để bảo vệ sự sống vô tội là chính đáng.',
            premise: 'Công lý đạo đức đứng trên luật pháp thực định; cá nhân có quyền từ chối thi hành bản án mà mình thấy bất công.',
            counterSpeaker: 'Tiếng nói Luật pháp Nomoi phản biện (Crito 50b)',
            counterText: '“Nếu MỌI công dân bị kết án đều tự cho mình quyền tuyên bố bản án bất công rồi hối lộ lính canh trốn thoát, thành bang có còn đứng vững được một ngày không?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Chỉ phản kháng bất công một cách công khai và sẵn sàng chịu trách nhiệm — không hối lộ lén lút để trục lợi riêng.', verdict: 'Tinh chỉnh chuẩn mực (Tiền đề Bất tuân dân sự)', detail: 'Bạn tách được hành vi trốn tránh trách nhiệm khỏi bất tuân dân sự công khai có nguyên tắc.', jury: 0,
                follow: { speaker: 'socrates', ep: 'interp', labels: ['interpretation'], sourceIds: ['modern_king_1963', 'plato_crito'], cite: 'Liên hệ hiện đại: Martin Luther King Jr. (Letter from Birmingham Jail, 1963)', note: 'Bất tuân dân sự hiện đại phân biệt rõ phản kháng công khai với hối lộ lẩn trốn.', left: 'socrates', leftExpr: 'sharp', right: 'crito', rightExpr: 'grief', text: 'Phản kháng công khai và chấp nhận hậu quả khác hẳn với việc bỏ tiền hối lộ trong bóng đêm như kẻ chạy trốn, Crito ạ.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Không ai nên tự làm quan tòa cho chính vụ án của mình; hối lộ vượt ngục có nguy cơ phá vỡ trật tự chung.', verdict: 'Tiến bộ nhận thức (Hiểu phép thử phổ quát hóa)', detail: 'Bạn nhận ra sức nặng của câu hỏi phổ quát hóa trong lập luận của Nomoi.', jury: 0,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_crito'], cite: 'Plato, Crito 50a–b', note: 'Lập luận về sự tồn vong của trật tự pháp luật thành bang.', left: 'socrates', leftExpr: 'calm', right: 'crito', rightExpr: 'grief', text: 'Lắng nghe câu hỏi ấy của Nomoi, ta không thể làm một việc mà nếu ai cũng làm thì thành bang sẽ tan rã.' } },
              { mode: 'rigid', label: '(C) Giữ nguyên lập trường: Chỉ riêng Socrates mới xứng đáng được ngoại lệ vượt ngục, người khác vẫn phải tuân luật.', verdict: 'Ngụy biện Tiêu chuẩn kép (Special Pleading)', detail: 'Tự ban đặc quyền đứng trên luật pháp cho riêng mình vi phạm nguyên tắc công bằng tối thiểu.', jury: 0,
                follow: { speaker: 'socrates', ep: 'recon', labels: ['reconstruction', 'interpretation'], sourceIds: ['plato_crito'], cite: 'Phê bình ngụy biện Tiêu chuẩn kép (tái dựng từ Crito 50a–b)', note: 'Nguyên tắc đạo đức không thể chỉ ưu ái bản thân.', left: 'socrates', leftExpr: 'sharp', right: 'crito', rightExpr: 'grief', text: 'Nếu ta đòi đặc quyền đứng trên luật pháp mà ta yêu cầu đồng bào tuân thủ, đó mới thực sự là bất công.' } }
            ]
          },
          {
            key: 'nomoi_friendship',
            label: 'Trong cơn bế tắc giữa luật pháp và mạng sống, bổn phận bảo vệ người thân và bằng hữu đáng được đặt lên trước.',
            premise: 'Trách nhiệm cụ thể với gia đình và bạn bè (tình thân hữu) có sức nặng đạo đức trực tiếp hơn khế ước trừu tượng với thành bang.',
            counterSpeaker: 'Socrates phản biện (Tình bạn đích thực là gì?)',
            counterText: '“Crito thân mến, nếu ta trốn sang Thessaly sống đời kẻ đào tẩu hổ thẹn, liệu con cái ta có lớn lên tốt đẹp hơn khi thấy cha chúng phản bội mọi điều ông từng dạy không?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Yêu thương gia đình không chỉ là giữ lấy thân xác, mà là để lại cho họ tấm gương sống trung thực và có trách nhiệm.', verdict: 'Tinh chỉnh giàu chiều sâu nhân cách', detail: 'Bạn nâng khái niệm trách nhiệm gia đình từ mức sinh tồn lên mức di sản đạo đức.', jury: 0,
                follow: { speaker: 'socrates', ep: 'source', labels: ['primary_source', 'reconstruction'], sourceIds: ['plato_crito'], cite: 'Plato, Crito 54a–b', note: 'Socrates tin bằng hữu sẽ chăm sóc các con ông, và di sản tốt nhất ông để lại là sự liêm chính.', left: 'socrates', leftExpr: 'calm', right: 'crito', rightExpr: 'grief', text: 'Điều tốt đẹp nhất ta có thể để lại cho các con không phải là một người cha lẩn trốn, mà là niềm tin rằng sống ngay thẳng đáng giá hơn tất thảy.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Không có lựa chọn nào không gây tổn thương — ở lại thì người thân đau khổ, trốn đi thì nhân cách tổn thương.', verdict: 'Nhận thức trọn vẹn tính bi kịch', detail: 'Bạn chạm đúng bản chất của xung đột đạo đức: không phải giữa đúng và sai dễ dàng, mà giữa hai mất mát thực sự.', jury: 0,
                follow: { speaker: 'crito', ep: 'recon', labels: ['reconstruction', 'primary_source'], sourceIds: ['plato_crito'], cite: 'Tái dựng đối thoại Crito – Socrates (cf. Crito 54d)', note: 'Nỗi đau chân thực của tình bạn trước quyết định không thể đảo ngược.', left: 'socrates', leftExpr: 'calm', right: 'crito', rightExpr: 'grief', text: 'Crito cúi đầu im lặng hồi lâu: “Tôi chẳng còn lý lẽ nào để phản bác nữa, Socrates ạ...”' } },
              { mode: 'counter', label: '(C) Phản bác lại Socrates: Liệu triết gia có đang quá cứng nhắc với nguyên tắc trừu tượng mà quên đi nỗi đau rất thật của những người ở lại?', verdict: 'Phản biện nhân văn sắc sảo', detail: 'Một câu hỏi mở mà chính người đọc hiện đại cũng thường đặt ra cho Socrates trong Crito.', jury: 0,
                follow: { speaker: 'socrates', ep: 'recon', labels: ['reconstruction', 'interpretation'], sourceIds: ['plato_crito'], cite: 'Tái dựng tự vấn của Socrates', note: 'Socrates không vô cảm; ông chọn nguyên tắc với sự tỉnh táo và nỗi trăn trở thật.', left: 'socrates', leftExpr: 'calm', right: 'crito', rightExpr: 'grief', text: 'Ta nghe rõ nỗi đau trong câu hỏi ấy. Đừng tưởng ta lạnh lùng; ta chỉ sợ rằng nếu phản bội lý lẽ mình tin suốt bảy mươi năm, ta cũng chẳng còn gì nguyên vẹn để trao cho người ở lại.' } }
            ]
          }
        ]
      },
      act4b_sources: {
        id: 'act4b_sources', labels: ['interpretation', 'disputed', 'primary_source'], sourceIds: ['plato_apol_36d', 'xen_apol', 'xen_mem', 'arist_ethics_meta'], actNum: 'Hồi IV·B', topic: 'Vấn đề Socrates & Phương pháp luận Sử học',
        prompt: 'Plato (có mặt tại tòa) ghi Socrates đề nghị Prytaneion rồi nộp phạt 30 mina; Xenophon (nghe kể qua Hermogenes) lại khẳng định Socrates từ chối đề xuất bất kỳ hình phạt nào. Là người đọc tỉnh táo, bạn xử lý mâu thuẫn hai nguồn sơ cấp này thế nào?',
        stances: [
          {
            key: 'src_plato_only',
            label: 'Tin hoàn toàn bản kể của Plato vì ông có mặt tại phiên tòa (Apology 34a, 38b), còn Xenophon lúc đó không ở Athens.',
            premise: 'Tác giả có mặt trực tiếp tại sự kiện luôn ghi chép chính xác hơn tác giả nghe kể lại.',
            counterSpeaker: 'Xenophon & Phương pháp sử học phản biện',
            counterText: '“Có mặt trực tiếp là lợi thế lớn, nhưng Plato cũng có mặt khi sáng tác các bài diễn văn đầy nghệ thuật và gửi gắm triết học riêng (như trong Phaedo sau này). Còn Hermogenes — người kể lại cho Xenophon — cũng là nhân chứng có mặt (Phaedo 59b). Liệu sự có mặt có tự động loại bỏ thiên kiến mục đích viết không?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Có mặt trực tiếp khiến Plato có trọng lượng cao hơn về các chi tiết công khai (như việc chính ông đứng ra bảo lãnh 30 mina), nhưng vẫn cần đọc với nhận thức về mục đích văn chương–biện hộ của ông.', verdict: 'Tinh chỉnh chuẩn phương pháp luận sử học', detail: 'Bạn phân biệt được chi tiết công khai dễ kiểm chứng đương thời (nhiều công dân Athens sẽ biết ngay nếu Plato bịa việc bảo lãnh) với giọng văn nghệ thuật của tác phẩm.', jury: 0,
                follow: { speaker: 'narrator', ep: 'interp', labels: ['interpretation', 'disputed'], sourceIds: ['plato_apol_36d', 'xen_apol'], cite: 'Phương pháp luận sử học cổ đại', note: 'Nhiều học giả cho rằng khó có chuyện Plato bịa ra tên 4 người bảo lãnh công khai (38b), nhưng động cơ và giọng điệu chi tiết vẫn không thể kiểm chứng tuyệt đối.', left: 'plato', leftExpr: 'calm', right: 'xenophon', rightExpr: 'calm', text: 'Một lập luận sắc bén: chi tiết công khai liên quan nhiều nhân chứng đương thời có độ tin cậy cao hơn, nhưng không biến toàn bộ tác phẩm thành biên bản tốc ký.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Cả hai đều là tác phẩm biện hộ viết nhiều năm sau 399 TCN — ta có thể xác nhận kết quả bản án, còn màn đề xuất hình phạt phải giữ ở trạng thái [DISPUTED].', verdict: 'Trung thực nhận thức chuẩn sử học', detail: 'Bạn từ chối ép hai lời kể trái ngược thành một phiên bản giả tạo và giữ nguyên độ chắc chắn tương xứng với bằng chứng.', jury: 0,
                follow: { speaker: 'narrator', ep: 'interp', labels: ['interpretation', 'disputed'], sourceIds: ['plato_apol_36d', 'xen_apol'], cite: 'Nguyên tắc kiểm định ATHENS', note: 'Mức độ chắc chắn không bao giờ được vượt quá sức nặng của bằng chứng.', left: 'plato', leftExpr: 'calm', right: 'xenophon', rightExpr: 'calm', text: 'Đó chính là kỷ luật của người nghiên cứu: cái gì hội tụ nhiều nguồn thì xem là vững, cái gì hai nguồn mâu thuẫn trực tiếp thì để mở ở trạng thái [DISPUTED].' } },
              { mode: 'rigid', label: '(C) Giữ nguyên lập trường: Mọi chi tiết trong đối thoại Plato đều là lời nói nguyên văn lịch sử của Socrates.', verdict: 'Đánh đồng văn bản Plato với Socrates lịch sử', detail: 'Ngay cả chính Plato trong Phaedo 59b cũng ghi mình vắng mặt, và Aristotle (Metaph. M.4) cho thấy Plato đã đưa Học thuyết Ý niệm riêng vào miệng nhân vật Socrates.', jury: 0,
                follow: { speaker: 'xenophon', ep: 'source', labels: ['primary_source', 'interpretation'], sourceIds: ['arist_ethics_meta', 'plato_phaedo'], cite: 'Aristotle, Metaph. M.4 (1078b17–32); Plato, Phaedo 59b', note: 'Aristotle giúp tách biệt triết học Plato khỏi Socrates lịch sử.', left: 'plato', leftExpr: 'calm', right: 'xenophon', rightExpr: 'sharp', text: 'Nếu mọi lời nhân vật Socrates trong đối thoại của Plato đều là nguyên văn lịch sử, vậy giải thích sao việc Aristotle chỉ rõ Học thuyết Ý niệm là của Plato chứ không phải của thầy chúng ta?' } }
            ]
          },
          {
            key: 'src_cross_check',
            label: 'Đối chiếu song song cả Plato, Xenophon và Aristotle: xem điểm giao nhau là cốt lõi có cơ sở, còn điểm mâu thuẫn gắn nhãn tranh luận [DISPUTED].',
            premise: 'Không một nguồn đơn lẻ nào trung tính tuyệt đối; độ tin cậy tăng lên khi phân tích thiên kiến từng tác giả và đối chiếu nhiều truyền thống.',
            counterSpeaker: 'Phản biện về “Tính độc lập của nguồn”',
            counterText: '“Khoan đã! Nếu cả Plato, Xenophon và Aristotle đều đồng ý một điều gì đó, liệu chúng có luôn là 3 nguồn độc lập không? Nhớ rằng Aristotle học tại Học viện của Plato tới 20 năm, còn Xenophon viết Apology sau khi đã đọc các bản Apology trước đó (mục 1)!”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Đúng — trước khi xem sự trùng khớp là “xác nhận độc lập”, phải kiểm tra khả năng nguồn sau chịu ảnh hưởng hoặc phản hồi lại nguồn trước.', verdict: 'Tinh chỉnh xuất sắc (Nguyên tắc số 4 sử học)', detail: 'Bạn tránh được bẫy phổ biến nhất trong kiểm chứng lịch sử: đếm số lượng nguồn mà quên kiểm tra sự phụ thuộc lẫn nhau giữa các nguồn.', jury: 0,
                follow: { speaker: 'narrator', ep: 'interp', labels: ['interpretation', 'primary_source'], sourceIds: ['xen_apol', 'arist_ethics_meta'], cite: 'Xenophon, Apology 1; Aristotle, NE VII.2 & Metaph. M.4', note: 'Xenophon mở đầu Apology bằng việc nhắc các tác giả khác đã viết về phiên tòa; Aristotle tiếp thu trực tiếp từ môi trường Học viện Plato.', left: 'plato', leftExpr: 'calm', right: 'xenophon', rightExpr: 'calm', text: 'Chính xác: nhiều nguồn cùng nói một chuyện chỉ tăng độ chắc chắn khi chúng thực sự có kênh thông tin độc lập, không phải chép lại hoặc phản ứng từ cùng một gốc.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Ranh giới giữa Socrates lịch sử và hình tượng văn chương là câu hỏi mở khó giải quyết dứt điểm — nên ta phải luôn đọc kèm tên tác giả.', verdict: 'Nhận thức sâu sắc về Vấn đề Socrates', detail: 'Thay vì hỏi “Socrates nói gì?”, câu hỏi chính xác hơn là “Plato / Xenophon / Aristotle khắc họa Socrates thế nào và vì sao?”.', jury: 0,
                follow: { speaker: 'plato', ep: 'interp', labels: ['interpretation', 'disputed'], sourceIds: ['plato_apol_18d', 'xen_mem', 'arist_ethics_meta'], cite: 'Vấn đề Socrates (Socratic Problem)', note: 'Luôn gắn phát ngôn với tác giả văn bản tương ứng.', left: 'plato', leftExpr: 'calm', right: 'xenophon', rightExpr: 'calm', text: 'Khi đọc mỗi lời thoại với câu hỏi “ai viết dòng này, vào lúc nào và nhằm mục đích gì”, bạn đã thực hành chính tinh thần tự vấn mà Socrates để lại.' } },
              { mode: 'counter', label: '(C) Phản bác lại: Nếu không thể biết chắc 100% Socrates lịch sử nói từng chữ thế nào, việc nghiên cứu ông còn ý nghĩa gì nữa?', verdict: 'Phản biện triết học quan trọng', detail: 'Bạn tách được hai giá trị khác nhau: độ chắc chắn sử học về tiểu sử và sức sống triết học của các lập luận còn truyền lại.', jury: 0,
                follow: { speaker: 'narrator', ep: 'interp', labels: ['interpretation'], sourceIds: ['plato_apol_36d', 'modern_sep_socrates'], cite: 'Giá trị kép: Sử học trung thực & Triết học mở', note: 'Một lập luận triết học đứng vững nhờ lý lẽ của nó, không nhờ ai là người đầu tiên phát biểu nó.', left: 'plato', leftExpr: 'calm', right: 'xenophon', rightExpr: 'calm', text: 'Rất đáng suy nghĩ: về mặt sử học ta vẫn có những mốc vững chắc (vụ án 399 TCN, cáo trạng, án tử); còn về mặt triết học, một câu hỏi hay không mất giá trị chỉ vì nó đến với ta qua ngòi bút của Plato hay Xenophon.' } }
            ]
          },
          {
            key: 'src_skeptic',
            label: 'Vì các nguồn mâu thuẫn nhau nên ta không thể biết bất cứ sự thật lịch sử nào về Socrates và phiên tòa 399 TCN.',
            premise: 'Sự hiện diện của mâu thuẫn ở một số chi tiết đồng nghĩa toàn bộ bức tranh lịch sử đều bất khả tri.',
            counterSpeaker: 'Sử gia cổ đại phản biện',
            counterText: '“Từ việc hai nhân chứng bất đồng về màn đề xuất hình phạt, có suy ra được rằng phiên tòa 399 TCN, bản cáo trạng Asebeia và án tử hình cũng không có thật không? Thiếu chắc chắn ở chi tiết có bằng với phủ định toàn bộ sự kiện không?”',
            round2: [
              { mode: 'refine', label: '(A) Bảo vệ & tinh chỉnh: Không phủ nhận sự kiện cốt lõi (Socrates sống, bị xét xử năm 399 TCN và chịu án tử), chỉ hoài nghi ở cấp độ lời thoại và động cơ tâm lý chi tiết.', verdict: 'Tinh chỉnh phân tầng độ chắc chắn', detail: 'Bạn tách được FACT cốt lõi khỏi PRIMARY SOURCE / DISPUTED ở cấp chi tiết — tránh rơi vào hoài nghi cực đoan.', jury: 0,
                follow: { speaker: 'narrator', ep: 'interp', labels: ['fact', 'interpretation'], sourceIds: ['plato_apol_23e', 'xen_mem', 'aristophanes_plays'], cite: 'Phân tầng chứng cứ sử học', note: 'Hoài nghi có phương pháp khác với phủ định cực đoan.', left: 'plato', leftExpr: 'calm', right: 'xenophon', rightExpr: 'calm', text: 'Đây là điểm cân bằng khó nhưng thiết yếu: không tin mù quáng vào từng câu thoại, nhưng cũng không vứt bỏ các sự kiện lịch sử có cơ sở vững.' } },
              { mode: 'aporia', label: '(B) Chấp nhận Aporia: Tôi đã đánh đồng “có tranh luận ở chi tiết” với “không biết gì cả” — đúng là cần phân bậc từ chắc chắn cao tới chưa rõ.', verdict: 'Tiến bộ nhận thức (Thoát ngụy biện toàn bộ–hay–không–có–gì)', detail: 'Nhận diện lưỡng nan giả “biết 100% hoặc không biết gì cả” là bước trưởng thành lớn trong tư duy sử học.', jury: 0,
                follow: { speaker: 'narrator', ep: 'interp', labels: ['interpretation'], sourceIds: ['plato_apol_36a', 'diog_laert_2_40'], cite: 'Hiệu chỉnh niềm tin trong sử học', note: 'Kiến thức lịch sử vận hành theo phổ xác suất và sức mạnh chứng cứ.', left: 'plato', leftExpr: 'calm', right: 'xenophon', rightExpr: 'calm', text: 'Lịch sử hiếm khi cho ta trắng hoặc đen tuyệt đối; sự trưởng thành của tư duy nằm ở việc đặt mức tin tưởng tương xứng với chứng cứ.' } },
              { mode: 'rigid', label: '(C) Giữ nguyên lập trường: Hễ nguồn cổ có thiên kiến thì tất cả đều chỉ là hư cấu, không có sự kiện nào đáng tin.', verdict: 'Hoài nghi cực đoan (Đánh đồng thiên kiến với bịa đặt toàn phần)', detail: 'Mọi sử liệu cổ đại đều có góc nhìn/thiên kiến; nhiệm vụ của sử học là bóc tách thiên kiến bằng đối chiếu, không phải vứt bỏ toàn bộ sử liệu.', jury: 0,
                follow: { speaker: 'xenophon', ep: 'interp', labels: ['interpretation', 'fact'], sourceIds: ['aristophanes_plays', 'xen_hell', 'aeschines_tim'], cite: 'Đối chiếu Clouds (423 TCN), Hellenica, Aeschines 173', note: 'Ngay cả đối thủ hay nhà châm biếm cũng xác nhận sự tồn tại và cái chết của Socrates.', left: 'plato', leftExpr: 'calm', right: 'xenophon', rightExpr: 'sharp', text: 'Ngay cả Aristophanes châm biếm ông lúc còn sống lẫn Aeschines nhắc vụ xử tử ông 54 năm sau đều xác nhận khung sự kiện. Nguồn có góc nhìn riêng không đồng nghĩa toàn bộ lịch sử là bịa đặt.' } }
            ]
          }
        ]
      }
    };

    /* 7. KỊCH BẢN 5 HỒI CHÍNH & 2 HỒI PHỤ (MỞ KHÓA ĐỦ 25/25 CODEX) */
    const SPEAKERS = {
      socrates: { name: 'Socrates', bg: '#d4af37', fg: '#0b0e17' },
      plato:    { name: 'Plato', bg: '#2b6cb0', fg: '#ffffff' },
      meletus:  { name: 'Meletus', bg: '#b84438', fg: '#ffffff' },
      euthyphro:{ name: 'Euthyphro (Tái dựng)', bg: '#8a5a2b', fg: '#ffffff' },
      crito:    { name: 'Crito', bg: '#4e6b46', fg: '#ffffff' },
      phaedo:   { name: 'Phaedo (Tường thuật)', bg: '#6d4c7d', fg: '#ffffff' },
      xenophon: { name: 'Xenophon (Đối chiếu)', bg: '#2d6a62', fg: '#ffffff' },
      narrator: { name: 'Ghi Chú Sử Liệu', bg: '#334155', fg: '#f7f3e8' }
    };

  global.ATHENS_INITIAL_CODEX = INITIAL_CODEX;
  global.ATHENS_ELENCHUS_NODES = ELENCHUS_NODES;
  global.ATHENS_GET_STAGE_BG = getStageBG;
  global.ATHENS_RENDER_CHAR_SVG = renderCharSVG;
  global.ATHENS_SPEAKERS = SPEAKERS;
})(typeof window !== 'undefined' ? window : globalThis);
