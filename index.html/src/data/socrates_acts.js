/**
 * ATHENS Studio — Kịch Bản 5 Hồi Chính + 3 Hồi Phụ (Phiên Tòa Socrates 399 TCN)
 * Tách module từ src/app.js.
 */
(function (global) {
  'use strict';

    const ACTS = [
      {
        id: 0, num: 'HỒI I', introChars: [{id:'socrates', expr:'calm'}, {id:'plato', expr:'calm'}], title: 'Elenchus & Đức Hạnh Dưới Mái Stoa', mood: 'agora', scene: 'agora',
        context: 'Athens · Mùa xuân 399 TCN · Hành lang Stoa Poikile (Khung cảnh tái dựng)',
        academicLabels: ['reconstruction', 'fiction', 'primary_source'],
        academicNote: 'Lưu ý sử liệu: Không có văn bản cổ nào ghi nhận cuộc trò chuyện trực tiếp giữa Socrates và Plato tại Stoa Poikile năm 399 TCN (Plato chưa từng tự đặt mình làm nhân vật đối thoại). Hồi I dùng khung cảnh tái dựng/sáng tạo này để giới thiệu các chủ đề cốt lõi từ Apology, Meno và Protagoras.',
        sourceIds: ['plato_apol_20e', 'plato_dialogues_other', 'xen_mem', 'xen_symp', 'arist_ethics_meta'],
        theme: 'Tri thức, sự hiểu biết, Akrasia và điều kiện của một định nghĩa tốt',
        question: 'Ta có thực sự biết điều mình cho là đúng — và biết điều thiện có đủ để hành động thiện không?',
        literary: 'Dưới bóng râm hàng cột đá cẩm thạch của khu chợ Agora, trước khi phiên tòa bắt đầu, một cuộc trò chuyện tái dựng giữa Socrates và người học trò trẻ Plato mở ra câu hỏi khó nhất của mọi thời đại: nền tảng nào giúp con người sống đúng?',
        lines: [
          {
            isStageIntro: true, speaker: 'narrator', ep: 'interp',
            labels: ['fact', 'interpretation'],
            sourceIds: ['plato_apol_18d', 'xen_mem', 'xen_symp', 'arist_ethics_meta', 'aristophanes_plays'],
            cite: 'Vấn đề Socrates (Plato, Xenophon, Aristophanes, Aristotle)',
            note: 'Socrates không viết tác phẩm nào. ATHENS 5.1 tách bạch 7 nhãn học thuật để bạn luôn biết đâu là sự kiện có cơ sở, đâu là lời trong văn bản cổ (của Plato/Xenophon), đâu là diễn giải, tái dựng, hư cấu hay nội dung còn tranh luận.',
            breakdown: {
              fact: 'Socrates sống tại Athens, không để lại tác phẩm viết và bị xét xử năm 399 TCN.',
              source: 'Bốn nguồn cổ đại chính (Plato, Xenophon, Aristophanes, Aristotle) phác họa những chân dung khác nhau về ông.',
              framing: 'Tất cả lời thoại tiếng Việt trong ứng dụng đều được gắn nhãn rõ để không nhầm với bản ghi âm lịch sử.'
            },
            left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'calm',
            text: 'Athens, mùa xuân năm 399 TCN. Trước khi bước vào cuộc đối thoại, hãy nhớ Vấn đề Socrates qua các ghi chép khác nhau của Plato, Xenophon và Aristophanes: chúng ta không có bản ghi âm lịch sử — mỗi câu thoại đều gắn nhãn nguồn rõ ràng để bạn tự kiểm chứng.'
          },
          {
            speaker: 'plato', ep: 'source',
            labels: ['reconstruction', 'primary_source', 'disputed'],
            sourceIds: ['plato_apol_20e', 'xen_apol'],
            cite: 'Plato, Apology 20e–21d; đối chiếu Xenophon, Apology 14',
            note: 'Câu chuyện lời sấm Delphi do nhân vật Socrates tự kể trước tòa trong Apology 20e–21d, không phải lời Plato hỏi tại Stoa Poikile. Cần đối chiếu với phiên bản khác của Xenophon (Apology 14).',
            breakdown: {
              source: 'Plato (Apology 20e–21d) kể Chaerephon hỏi đền Delphi xem có ai khôn ngoan hơn Socrates không; còn Xenophon (Apology 14) ghi lời sấm là “không ai tự do, công chính và tiết độ hơn”.',
              framing: 'Việc để Plato trực tiếp hỏi Socrates tại Stoa là tái dựng giáo dục để giới thiệu Delphi, Elenchus và Aporia.'
            },
            debate: 'Nội dung chính xác của lời sấm Delphi mâu thuẫn giữa Plato và Xenophon; giới sử học cũng tranh luận mức độ lịch sử của tình tiết này.',
            left: 'socrates', leftExpr: 'witty', right: 'plato', rightExpr: 'calm',
            text: 'Thưa thầy, lời sấm truyền Delphi nói không ai khôn ngoan hơn thầy. Phải chăng trí tuệ bắt đầu từ khoảnh khắc ta nhận ra mình không biết, khi Elenchus đẩy những định nghĩa hời hợt vào Aporia?'
          },
          {
            speaker: 'socrates', ep: 'interp',
            labels: ['reconstruction', 'primary_source', 'interpretation'],
            sourceIds: ['plato_apol_20e', 'plato_apol_29a', 'plato_dialogues_other'],
            cite: 'Plato, Apology 21d, 29d–30b; Meno 71e–72d; Euthyphro 5d–6e',
            note: 'Gộp hai ý từ các đối thoại sớm của Plato: khiêm nhường nhận thức (Apology 21d), chăm sóc linh hồn/Eudaimonia (Apology 29d–30b) và yêu cầu tìm đặc tính chung thay vì liệt kê ví dụ (Meno 71e–72d, Euthyphro 5d–6e). Không gán học thuyết linh hồn ba phần của Republic IV (Plato thời kỳ giữa) vào miệng Socrates lịch sử.',
            breakdown: {
              source: 'Apology 21d (không tưởng mình biết điều không biết), Meno 71e–72d & Euthyphro 5d–6e (tìm đặc tính chung của đức hạnh).',
              framing: 'Ghép thành một phát biểu liên tục bằng tiếng Việt và liên hệ khái niệm Eudaimonia (diễn giải triết học).'
            },
            left: 'socrates', leftExpr: 'sharp', right: 'plato', rightExpr: 'calm',
            text: 'Đúng là ta chỉ hơn người khác ở chỗ không tưởng mình biết điều mình chưa biết. Để hướng tới một đời sống tốt đẹp (Eudaimonia) và có định nghĩa vững về Đức hạnh, ta không thể chỉ liệt kê vài ví dụ — ta phải tìm điểm chung khiến mọi hành động thiện đều thiện.'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_apol_20e'],
            cite: 'Plato, Apology 21c–22e (Hành trình kiểm chứng chính trị gia, thi sĩ & thợ thủ công)',
            note: 'Trong Apology 21c–22e, Socrates kể lại ba nhóm người ông từng chất vấn để kiểm tra lời sấm Delphi: chính trị gia (tưởng mình biết nhưng không biết), thi sĩ (sáng tác bằng cảm hứng chứ không giải thích được thơ mình), và thợ thủ công (giỏi nghề nhưng ngộ nhận mình am hiểu cả việc lớn nhất của đời sống).',
            left: 'socrates', leftExpr: 'witty', right: 'plato', rightExpr: 'calm',
            text: 'Khi nghe lời sấm Delphi, ta không tự mãn mà đi tìm người khôn ngoan hơn mình. Ta hỏi các chính trị gia — họ nổi giận khi lộ ra mình không hiểu điều mình tuyên bố. Ta hỏi các thi sĩ — họ viết rất hay nhưng không giải thích nổi chính câu thơ của mình. Ngay cả những người thợ thủ công giỏi nghề cũng tưởng vì mình rành việc tay chân nên mình thông suốt mọi việc lớn nhất.'
          },
          {
            speaker: 'plato', ep: 'recon',
            labels: ['reconstruction', 'interpretation'],
            sourceIds: ['plato_apol_20e', 'plato_apol_18d'],
            cite: 'Tái dựng đối thoại nối mạch từ Apology 22e–23c',
            note: 'Trong Apology 23a–c, chính việc vạch trần sự thiếu hiểu biết công khai của những người có uy tín đã gieo rắc nhiều oán thù cho Socrates trước năm 399 TCN.',
            left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'anguish',
            text: 'Và chính vì thầy chất vấn họ ngay giữa quảng trường đông người mà bao bậc quyền thế đã ôm hận với thầy! Người ta không ghét câu hỏi — họ ghét cảm giác bị lột trần ảo tưởng trước đám đông.'
          },
          {
            speaker: 'plato', ep: 'recon',
            labels: ['reconstruction', 'interpretation', 'disputed'],
            sourceIds: ['plato_dialogues_other', 'arist_ethics_meta'],
            cite: 'Plato, Protagoras 352b–358d; Meno 89d–100b; Aristotle, NE VII.2 (1145b21–27)',
            note: 'Lời thoại tái dựng phản biện vào thuyết duy trí đạo đức (“đức hạnh là tri thức”) dựa trên vấn đề Akrasia trong Protagoras, câu hỏi “đức hạnh có dạy được không” trong Meno và nhận xét của Aristotle trong Nicomachean Ethics VII.2.',
            breakdown: {
              source: 'Protagoras 352b–358d và Aristotle NE VII.2 ghi nhận tranh luận xoay quanh Akrasia.',
              framing: 'Đặt câu phản biện vào miệng nhân vật Plato trẻ là dàn dựng sư phạm để chuẩn bị cho nút thắt Elenchus.'
            },
            debate: 'Giới học giả vẫn thảo luận liệu thuyết “không ai cố ý làm ác” thuộc về Socrates lịch sử hay là một giai đoạn thử nghiệm trong đối thoại của Plato.',
            left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'sharp',
            text: 'Nhưng thưa thầy, con vẫn băn khoăn: nếu thầy bảo “đức hạnh là tri thức”, thế sao có hiện tượng Akrasia — người ta biết rõ điều xấu hại thân nhưng vẫn làm? Liệu đức hạnh có thực sự dạy được chỉ bằng lý lẽ không?'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_dialogues_other', 'arist_ethics_meta'],
            cite: 'Plato, Protagoras 352b–356c; đối chiếu Aristotle, NE VII.2',
            note: 'Socrates trong Protagoras lập luận rằng tri thức thật sự không thể bị kéo lê như một nô lệ trước dục vọng nhất thời; khi người ta làm điều hại, họ đang bị ảo giác khoảng cách gần–xa đánh lừa.',
            left: 'socrates', leftExpr: 'witty', right: 'plato', rightExpr: 'sharp',
            text: 'Con hãy thử nghĩ xem, Plato: có ai đứng trước hai cái cân — một bên là niềm vui thoáng qua hôm nay, một bên là nỗi hại rõ rệt ngày mai — mà vẫn chọn nỗi hại khi thực sự thấy rõ trọng lượng của cả hai không? Hay họ chỉ đang bị cái gần trước mắt phóng đại lên?'
          },
          {
            speaker: 'plato', ep: 'recon',
            labels: ['reconstruction', 'interpretation'],
            sourceIds: ['plato_dialogues_other', 'arist_ethics_meta'],
            cite: 'Tái dựng phản biện tâm lý đạo đức (tiền đề cho Republic IV & NE VII)',
            note: 'Lời đáp tái dựng làm rõ căng thẳng giữa thuyết duy trí đạo đức và kinh nghiệm xung đột nội tâm của con người.',
            left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'anguish',
            text: 'Nhưng thưa thầy, ngay lúc cơn giận hay nỗi sợ ập tới, con người vẫn thấy rõ hậu quả mà vẫn không kìm được tay mình! Nếu chỉ quy mọi lỗi lầm về “chưa hiểu đủ sâu”, liệu ta có đang né tránh sức mạnh thực sự của cảm xúc không?'
          },
          { type: 'elenchus', nodeId: 'act1_virtue' },
          {
            speaker: 'plato', ep: 'source',
            labels: ['fact', 'primary_source', 'fiction'],
            sourceIds: ['plato_euthyphro', 'plato_apol_23e', 'diog_laert_2_40'],
            cite: 'Plato, Euthyphro 2a–b; Apology 23e–24b; Diogenes Laërtius 2.40',
            note: 'Tách bạch: Việc Meletus (cùng Anytus và Lycon) khởi kiện Socrates năm 399 TCN là sự kiện lịch sử [FACT] có nguồn sơ cấp; nhưng cảnh Plato chạy tới Stoa Poikile báo tin là tình tiết sáng tạo [FICTION] để chuyển cảnh sang Hồi I·B.',
            breakdown: {
              fact: 'Meletus đứng tên nộp đơn kiện Socrates trước quan Archon Vương, cùng sự tham gia của Anytus và Lycon (399 TCN).',
              source: 'Plato (Euthyphro 2a–b; Apology 23e–24b) và Diogenes Laërtius 2.40.',
              framing: 'Tình tiết Plato chạy vào báo tin tại Stoa Poikile là [FICTION] nối mạch kịch bản.'
            },
            left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'anguish',
            text: 'Thưa thầy! Nhà thơ trẻ Meletus — cùng Anytus và Lycon — vừa dán cáo trạng khởi kiện thầy ra tòa án Heliaia. Họ nói những cuộc truy vấn của thầy đang làm lung lay thành bang!'
          }
        ]
      },
      {
        id: 10, num: 'HỒI I·B', introChars: [{id:'socrates', expr:'calm'}, {id:'euthyphro', expr:'sharp'}], title: 'Cổng Quan Archon Vương: Euthyphro & Lòng Sùng Đạo', mood: 'agora', scene: 'agora',
        context: 'Athens · Mùa xuân 399 TCN · Trước cổng quan Archon Vương (Stoa Basileios)',
        academicLabels: ['primary_source', 'reconstruction', 'uncertain'],
        academicNote: 'Bám sát bối cảnh đối thoại Euthyphro (2a–16a) của Plato tại vòng thẩm vấn sơ bộ (anakrisis, diễn ra trước phiên tòa chính thức nhiều tuần). Tuy nhiên, cuộc gặp với Euthyphro có thực sự xảy ra ngoài đời hay là dàn dựng văn học của Plato vẫn ở trạng thái [UNCERTAIN]. Lưu ý thuật ngữ gốc hosiotes nghĩa là “lòng sùng đạo / sự kính thần”, hẹp hơn “đạo đức” hiện đại.',
        sourceIds: ['plato_euthyphro'],
        theme: 'Lòng sùng đạo (hosiotes), ý muốn thần linh và nền tảng của chuẩn mực luân lý',
        question: 'Điều sùng đạo đúng vì thần yêu nó, hay thần yêu nó vì nó đúng?',
        literary: 'Socrates tới Stoa Basileios dự thủ tục sơ bộ của vụ kiện thì gặp Euthyphro, người đi kiện chính cha mình về cái chết của một người làm thuê và tự tin mình hiểu rõ lòng sùng đạo. Cuộc trò chuyện ngắn trở thành một trong những truy vấn nổi tiếng nhất về tôn giáo và luân lý.',
        lines: [
          {
            isStageIntro: true, speaker: 'narrator', ep: 'source',
            labels: ['primary_source', 'uncertain'],
            sourceIds: ['plato_euthyphro'],
            cite: 'Plato, Euthyphro 2a–5d',
            note: 'Bối cảnh lấy từ đối thoại Euthyphro của Plato tại cổng quan Archon Vương (nơi thụ lý sơ bộ các vụ án liên quan tôn giáo/giết người). Tính lịch sử của cuộc gặp và lời thoại cụ thể vẫn chưa đủ dữ liệu xác nhận.',
            breakdown: {
              source: 'Plato, Euthyphro 2a–5d đặt bối cảnh hai người gặp nhau trước Stoa Basileios.',
              framing: 'Đây là đối thoại triết học của Plato; không có nguồn cổ độc lập nào khác xác nhận cuộc gặp này.'
            },
            left: 'socrates', leftExpr: 'calm', right: 'euthyphro', rightExpr: 'sharp',
            text: 'Trước cổng quan Archon Vương, Socrates gặp Euthyphro, một thầy bói tự xưng am hiểu việc thần linh. Ông đang đi kiện cha mình vì cái chết của một người làm thuê.'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_euthyphro'],
            cite: 'Plato, Euthyphro 4a–e (Bối cảnh vụ kiện người cha tại Naxos)',
            note: 'Theo Euthyphro 4c–e, một người làm thuê giết nô lệ trong cơn say; cha Euthyphro trói anh ta ném xuống hố chờ hỏi quan tư tế ở Athens thì người đó chết vì đói lạnh. Gia đình Euthyphro phẫn nộ cho rằng con kiện cha là bất kính.',
            left: 'socrates', leftExpr: 'witty', right: 'euthyphro', rightExpr: 'sharp',
            text: 'Bởi thần Zeus, Euthyphro! Hẳn ngươi phải nắm chắc lòng sùng đạo đến mức tuyệt đối mới dám đứng ra truy tố chính cha ruột mình về cái chết của một người làm thuê, bất chấp cả gia tộc đang phẫn nộ!'
          },
          {
            speaker: 'euthyphro', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_euthyphro'],
            cite: 'Plato, Euthyphro 4e–5a',
            note: 'Euthyphro tự tin rằng sự hiểu biết chính xác về việc thần linh là điều duy nhất khiến ông vượt trội hơn đám đông.',
            left: 'socrates', leftExpr: 'calm', right: 'euthyphro', rightExpr: 'sharp',
            text: 'Chính xác, Socrates! Tôi sẽ chẳng hơn gì đám đông nếu không hiểu rõ từng chi tiết về điều sùng đạo và bất kính. Người nhà tôi chỉ nhìn quan hệ cha con mà quên mất sự ô uế trước thần linh.'
          },
          {
            speaker: 'euthyphro', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_euthyphro'],
            cite: 'Plato, Euthyphro 5d–6a',
            note: 'Tóm lược diễn đạt lại định nghĩa đầu tiên của nhân vật Euthyphro trong văn bản Plato (5d–6a), viện dẫn huyền thoại Zeus trói Cronos. Lưu ý hosiotes nghĩa chính xác là lòng sùng đạo / sự kính thần.',
            breakdown: {
              source: 'Plato, Euthyphro 5d–6a.',
              framing: 'Rút gọn lời thoại bằng tiếng Việt cho nhịp tương tác.'
            },
            left: 'socrates', leftExpr: 'calm', right: 'euthyphro', rightExpr: 'sharp',
            text: 'Lòng sùng đạo là truy tố kẻ phạm tội, dù đó là cha mình. Chính Zeus cũng trói cha mình là Cronos. Các thần sẽ chứng giám cho tôi.'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_euthyphro'],
            cite: 'Plato, Euthyphro 6d–e, 7b–8a',
            note: 'Hiệu đính phạm vi Stephanus: yêu cầu đặc tính chung (eidos) thay vì ví dụ nằm ở 6d–e; lập luận các thần bất đồng với nhau về điều công chính/đẹp đẽ nằm ở 7b–8a.',
            breakdown: {
              source: 'Plato, Euthyphro 6d–e (yêu cầu eidos) và 7b–8a (bất đồng giữa các thần).',
              framing: 'Gộp hai bước lập luận trong văn bản Plato thành một câu thoại ngắn.'
            },
            left: 'socrates', leftExpr: 'sharp', right: 'euthyphro', rightExpr: 'calm',
            text: 'Một ví dụ chưa phải là định nghĩa. Ta cần cái làm cho mọi hành động sùng đạo đều sùng đạo. Nhưng nếu các thần bất đồng với nhau, ta biết điều gì là sùng đạo bằng cách nào?'
          },
          {
            speaker: 'euthyphro', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_euthyphro'],
            cite: 'Plato, Euthyphro 9e (Thu hẹp định nghĩa sang sự đồng thuận của TẤT CẢ chư thần)',
            note: 'Sau khi Socrates chỉ ra các thần trong thần thoại thường bất đồng, Euthyphro thu hẹp định nghĩa thành điều được TẤT CẢ các vị thần cùng yêu thích — mở trực tiếp vào câu hỏi kinh điển ở 10a.',
            left: 'socrates', leftExpr: 'sharp', right: 'euthyphro', rightExpr: 'sweating',
            text: 'Được thôi, tôi sửa lại cho chặt: điều sùng đạo là điều được TẤT CẢ các vị thần cùng yêu thích, còn điều tất cả đều ghét là bất kính! Vậy là không còn chuyện thần này thích, thần kia ghét nữa nhé!'
          },
          { type: 'elenchus', nodeId: 'act1b_piety' },
          {
            speaker: 'narrator', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_euthyphro'],
            cite: 'Plato, Euthyphro 15e–16a',
            note: 'Euthyphro viện cớ đang vội rồi bỏ đi ở cuối đối thoại (15e–16a), để lại câu hỏi trong trạng thái Aporia. Lưu ý phiên tòa chính thức diễn ra sau vòng sơ bộ này một khoảng thời gian.',
            left: 'socrates', leftExpr: 'calm', right: null,
            text: 'Euthyphro nói mình đang vội và rời đi. Socrates ở lại một mình với câu hỏi còn bỏ ngỏ, và phiên tòa Heliaia đang chờ ông.'
          }
        ]
      },
      {
        id: 1, num: 'HỒI II', introChars: [{id:'socrates', expr:'sharp'}, {id:'meletus', expr:'accusatory'}], title: 'Tòa Án Heliaia: Đối Chất Meletus', mood: 'court', scene: 'court',
        context: 'Tòa án Nhân dân Athens · Năm 399 TCN · Ước tính ~500/501 công dân (còn tranh luận)',
        academicLabels: ['fact', 'primary_source', 'reconstruction', 'uncertain'],
        academicNote: 'Phiên tòa công khai xét xử Socrates năm 399 TCN trước hàng trăm bồi thẩm viên là sự kiện lịch sử [FACT]. Tuy nhiên, không có diễn văn gốc nào của Meletus hay bản tốc ký tòa án tồn tại; màn đối chất bám theo văn bản Plato (Apology), còn quy mô 500 hay 501 người và âm thanh gõ chuyển cảnh đều được tách nhãn rõ.',
        sourceIds: ['plato_apol_23e', 'plato_apol_24c', 'plato_apol_26b', 'arist_athpol', 'aeschines_tim'],
        theme: 'Công lý, quyền lực, giáo dục, trách nhiệm và giới hạn tự do tư tưởng',
        question: 'Ai có quyền xác định điều gì có hại cho thanh niên — và tự do truy vấn có giới hạn không?',
        literary: 'Vết thương từ chiến tranh Peloponnese và chế độ Ba Mươi Bạo Chúa vẫn còn in hằn trong ký ức công dân Athens. Đứng trước đồng hồ nước Klepsydra, không chỉ Socrates bị xét xử — mà chính nỗi lo âu của một nền dân chủ mong manh cũng đang vang vọng giữa phiên tòa.',
        lines: [
          {
            isStageIntro: true, speaker: 'narrator', ep: 'source',
            labels: ['fact', 'primary_source', 'fiction'],
            sourceIds: ['arist_athpol'],
            cite: 'Aristotle, Ath. Pol. 67–68 (thủ tục); hiệu ứng gõ là [FICTION]',
            sfx: 'gavel', shake: true,
            note: 'Tòa án dân chủ Athens xét xử công khai và tính giờ bằng đồng hồ nước Klepsydra (Ath. Pol. 67.2). LƯU Ý: Tòa án Athens cổ đại KHÔNG dùng búa gỗ thẩm phán — tiếng gõ chuyển cảnh và thanh tâm lý bồi thẩm viên chỉ là yếu tố dàn dựng hiện đại [FICTION].',
            breakdown: {
              fact: 'Tòa án dân chủ Athens xét xử công khai và giới hạn thời gian bằng Klepsydra.',
              framing: 'Âm thanh gõ chuyển cảnh (kiểu búa hiện đại) và thanh phần trăm tâm lý là [FICTION] hỗ trợ trải nghiệm, không phải dữ liệu lịch sử.'
            },
            left: 'socrates', leftExpr: 'calm', right: 'meletus', rightExpr: 'calm',
            text: 'Tòa án Heliaia khai mạc bên đồng hồ nước Klepsydra. Lưu ý: thanh tâm lý bồi thẩm viên phía trên và âm thanh gõ chuyển cảnh chỉ là mô phỏng hiện đại (tòa án cổ không dùng búa gỗ), không phải số liệu lịch sử.'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['primary_source', 'fact', 'reconstruction'],
            sourceIds: ['plato_apol_18d', 'aristophanes_plays'],
            cite: 'Plato, Apology 18b–19c; Aristophanes, Clouds (423 TCN)',
            note: 'Trong Apology 18b–19c, Socrates cho rằng nguy hiểm hơn cả Meletus là những “kẻ buộc tội cũ” đã gieo định kiến suốt nhiều thập kỷ — trong đó có vở hài kịch Clouds của Aristophanes vẽ ông như kẻ nghiên cứu bầu trời và bẻ cong lý lẽ.',
            left: 'socrates', leftExpr: 'calm', right: 'meletus', rightExpr: 'calm',
            text: 'Thưa công dân Athens, trước khi đáp lời Meletus, tôi phải đối mặt với những kẻ buộc tội đáng sợ hơn nhiều — đó là lời đồn đại hàng chục năm nay, như vở hài kịch Clouds của Aristophanes từng biếm họa tôi lơ lửng trong giỏ, dạy người ta biến lý yếu thành lý mạnh. Những định kiến ấy không đứng trên bục này để tôi chất vấn.'
          },
          {
            speaker: 'meletus', ep: 'source',
            labels: ['fact', 'primary_source', 'interpretation', 'reconstruction'],
            sourceIds: ['plato_apol_23e', 'xen_mem', 'diog_laert_2_40', 'arist_athpol', 'aeschines_tim'],
            cite: 'Plato, Apology 24b–c; Xenophon, Mem. 1.1.1; Diog. Laërt. 2.40; đối chiếu Ath. Pol. 39.6',
            sfx: 'crowd',
            note: 'TÁCH BẠCH QUAN TRỌNG: Hai tội danh chính thức (Asebeia và làm băng hoại thanh niên) là [FACT]/[PRIMARY SOURCE]. Tuy nhiên, do Đạo luật Ân xá 403 TCN (Ath. Pol. 39.6) cấm truy tố trực tiếp các sự việc thời Ba Mươi Bạo Chúa, việc cho Meletus nhắc thẳng Ba Mươi Bạo Chúa là [RECONSTRUCTION]/[INTERPRETATION] nhằm hiển thị động cơ chính trị ngầm được nhiều sử gia phân tích (cf. Aeschines 173).',
            breakdown: {
              fact: 'Cáo trạng chính thức gồm Asebeia (bất kính chư thần/du nhập thần sự mới) và làm băng hoại thanh niên.',
              source: 'Plato Apology 24b–c, Xenophon Mem. 1.1.1, Diogenes Laërtius 2.40.',
              framing: 'Không còn diễn văn gốc của Meletus; lời nhắc trực tiếp Ba Mươi Bạo Chúa là tái dựng diễn giải (phải đặt cạnh Đạo luật Ân xá 403 TCN).'
            },
            debate: 'Các sử gia tranh luận mức độ chi phối giữa động cơ tôn giáo – giáo dục (như cáo trạng ghi) và động cơ chính trị hậu 403 TCN (Critias, Alcibiades).',
            left: 'socrates', leftExpr: 'calm', right: 'meletus', rightExpr: 'accusatory',
            text: 'Thưa công dân Athens! Tôi truy tố Socrates tội Asebeia — bất kính chư thần thành bang — và làm băng hoại thanh niên! Sau thảm họa Ba Mươi Bạo Chúa, nền dân chủ này không thể chịu nổi thêm một thế hệ trẻ khinh nhờn mọi chuẩn mực chung!'
          },
          {
            speaker: 'meletus', ep: 'recon',
            labels: ['reconstruction', 'interpretation'],
            sourceIds: ['xen_mem', 'aeschines_tim', 'plato_dialogues_other'],
            cite: 'Tái dựng lập luận công dân (Steelman cho bên nguyên — không còn diễn văn gốc)',
            note: 'Diễn văn gốc của Meletus và Anytus không còn tồn tại. Đoạn thoại này tái dựng theo nguyên tắc Steelman nỗi lo có thật của công dân Athens năm 399 TCN trước sự gắn bó trước đây của Critias và Alcibiades với Socrates.',
            breakdown: {
              fact: 'Critias (Ba Mươi Bạo Chúa) và Alcibiades từng giao du với Socrates (Xenophon Mem. 1.2.12).',
              framing: 'Toàn bộ lời phát biểu này là [RECONSTRUCTION] diễn giải lập luận công dân mạnh nhất có thể của bên buộc tội.'
            },
            left: 'socrates', leftExpr: 'calm', right: 'meletus', rightExpr: 'sharp',
            text: 'Đừng tưởng đây là chuyện thù ghét cá nhân! Một thành bang sống sót nhờ sự đồng thuận và tôn trọng luật lệ. Khi một người suốt ngày tháo dỡ niềm tin của thanh niên mà không dựng lên gì thay thế, ông ta không thể nói mình vô can trước hỗn loạn!'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_apol_24c'],
            cite: 'Plato, Apology 24c–25c (Phép loại suy người huấn luyện ngựa)',
            note: 'Bám sát đoạn đối chất trong Apology 24c–25c do Plato viết: Meletus đáp mọi công dân đều làm thanh niên tốt lên chỉ trừ Socrates; Socrates dùng phép loại suy loài ngựa để bác bỏ. Lưu ý đây là văn bản Plato, không phải bản ghi tốc ký.',
            breakdown: {
              source: 'Plato, Apology 24c–25c (nhân vật Socrates đối chất Meletus).',
              framing: 'Diễn đạt rút gọn tiếng Việt từ nguyên tác Hy Lạp.'
            },
            left: 'socrates', leftExpr: 'sharp', right: 'meletus', rightExpr: 'sweating',
            text: 'Lời lo âu của anh đáng được xét nghiêm túc, Meletus. Vậy hãy trả lời: anh bảo TẤT CẢ công dân Athens đều làm thanh niên tốt lên, duy chỉ một mình tôi làm hỏng họ. Thế với loài ngựa thì sao: có phải ai cũng huấn luyện được ngựa, hay chỉ số ít bậc thầy mới làm được?'
          },
          {
            speaker: 'socrates', ep: 'cinema',
            labels: ['primary_source', 'fiction'],
            sourceIds: ['plato_apol_24c', 'plato_apol_26b'],
            cite: 'Plato, Apology 25d–26a & 27b–e (lập luận) + [FICTION] hiệu ứng biểu cảm',
            note: 'Hiệu đính đầy đủ trích dẫn: Lập luận về mâu thuẫn giữa “vô thần hoàn toàn” và “tin vào Daimonion” nằm ở Apology 27b–e; lập luận “gây hại vô tình phải chỉ dạy chứ không trừng phạt” nằm ở Apology 25d–26a. Riêng hiệu ứng Meletus đổ mồ hôi/run trên sân khấu là [FICTION], không có trong văn bản cổ.',
            breakdown: {
              source: 'Plato, Apology 27b–e (Daimonion vs vô thần) và 25d–26a (gây hại vô tình cần chỉ dạy).',
              framing: 'Biểu cảm Meletus đổ mồ hôi và run rẩy trên sân khấu là [FICTION] phục vụ trực quan.'
            },
            left: 'socrates', leftExpr: 'witty', right: 'meletus', rightExpr: 'sweating',
            text: 'Còn về tội vô thần: anh vừa cáo buộc tôi không tin vị thần nào, lại vừa tố tôi tin vào dấu hiệu thần linh Daimonion! Làm sao có kẻ tin vào chuyện ngựa mà không tin có ngựa? Và nếu tôi làm hại thanh niên vì vô tình, lẽ ra anh phải chỉ dạy tôi chứ không phải đòi tử hình! (Hiệu ứng Meletus đổ mồ hôi trên sân khấu là [FICTION].)'
          },
          {
            speaker: 'meletus', ep: 'recon',
            labels: ['reconstruction', 'interpretation'],
            sourceIds: ['plato_apol_23e', 'aeschines_tim'],
            cite: 'Tái dựng phản công của bên nguyên (đặt trong bối cảnh dư luận Athens)',
            note: 'Không có diễn văn gốc của Meletus; lời thoại tái dựng phản ứng phòng vệ tự nhiên khi bị dồn vào mâu thuẫn câu chữ trước 500 bồi thẩm viên.',
            left: 'socrates', leftExpr: 'sharp', right: 'meletus', rightExpr: 'furious',
            text: 'Ông lại dùng trò bẻ chữ quen thuộc để làm khán đài rối trí, Socrates! Dù ông nói khéo đến đâu, cả thành bang này đều thấy thanh niên giàu có học theo ông rồi quay về chế giễu cha anh và các tập tục thiêng liêng của Athens!'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['fact', 'primary_source', 'disputed'],
            sourceIds: ['plato_apol_32b', 'xen_hell', 'xen_mem'],
            cite: 'Plato, Apology 32b–d; Xenophon, Hellenica 1.7.14–15 & Mem. 4.4.2–3',
            debate: 'Plato nhấn mạnh Socrates phản đối một mình vụ Arginusae, còn Xenophon (Hellenica 1.7.14–15) ghi ban đầu có vài prytaneis khác cùng phản đối trước khi nhượng bộ.',
            note: 'Socrates đưa ra hai bằng chứng công khai chứng minh ông không đứng về phe bạo chúa cũng không a dua đám đông: bảo vệ đúng luật năm 406 TCN (Arginusae) và từ chối lệnh Ba Mươi Bạo Chúa đi bắt Leon xứ Salamis năm 404 TCN.',
            left: 'socrates', leftExpr: 'sharp', right: 'meletus', rightExpr: 'calm',
            text: 'Nếu các ngài nghi tôi thân với Ba Mươi Bạo Chúa, hãy nhớ bằng chứng hành động chứ không phải tin đồn: năm 406 TCN, tôi phản đối việc xử tập thể các tướng trận Arginusae trái luật giữa cơn giận của chính nền dân chủ; còn năm 404 TCN, khi Ba Mươi Bạo Chúa ra lệnh tôi đi bắt công dân vô tội Leon xứ Salamis, tôi lặng lẽ bỏ về nhà bất chấp nguy cơ mất mạng.'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_apol_29a', 'plato_apol_33a'],
            cite: 'Plato, Apology 30e, 33a–c',
            note: 'Ẩn dụ con ruồi trâu (gadfly, 30e) đánh thức con ngựa lớn nhưng chậm chạp là thành bang Athens, kết hợp với khẳng định tính công khai (33a–c).',
            left: 'socrates', leftExpr: 'calm', right: 'meletus', rightExpr: 'accusatory',
            text: 'Nếu thành bang này ví như một con tuấn mã lớn nhưng dễ ngủ quên trong sự tự mãn, thì những câu hỏi khó chịu của tôi chỉ như con ruồi trâu giữ cho nó tỉnh táo. Và tôi chưa từng dạy kín sau cánh cửa đóng — ai cũng có thể đứng nghe và phản bác lại tôi.'
          },
          { type: 'elenchus', nodeId: 'act2_inquiry' }
        ]
      },
      {
        id: 2, num: 'HỒI III', introChars: [{id:'socrates', expr:'serene'}, {id:'plato', expr:'anguish'}], title: 'Hoàng Hôn Phán Quyết & Cái Chết', mood: 'verdict', scene: 'verdict',
        context: 'Heliaia · Nghi thức bỏ phiếu Psephos & Bản án năm 399 TCN',
        academicLabels: ['fact', 'primary_source', 'disputed', 'uncertain'],
        academicNote: 'Việc Socrates bị đa số bồi thẩm viên kết tội rồi tuyên án tử hình qua hai vòng bỏ phiếu là sự kiện lịch sử [FACT]. Tuy nhiên, con số phiếu cụ thể, hình thức đĩa đồng năm 399 TCN và màn đề xuất Prytaneion/phạt tiền đều có sự bất định hoặc mâu thuẫn giữa các nguồn cổ đại (Plato vs. Xenophon vs. Diogenes Laërtius).',
        sourceIds: ['plato_apol_36a', 'plato_apol_36d', 'plato_apol_39a', 'xen_apol', 'diog_laert_2_40', 'arist_athpol'],
        theme: 'Số đông, tính hợp pháp vs. công bằng, nỗi sợ cái chết và giá trị sự sống',
        question: 'Đa số có thể sai không — và có nên hy sinh nguyên tắc sống để cứu lấy mạng sống?',
        literary: 'Ánh nắng chiều nhuộm đỏ hàng ghế đá. Nhịp thở của phiên tòa chậm lại trước hai chiếc vò bỏ phiếu. Trong khoảng lặng giữa hai vòng bỏ phiếu, một câu hỏi vang lên vượt qua tiếng rì rầm của đám đông: điều gì đáng sợ hơn — cái chết hay sự phản bội chính mình?',
        lines: [
          {
            isStageIntro: true, speaker: 'narrator', ep: 'source',
            labels: ['fact', 'reconstruction', 'uncertain'],
            sourceIds: ['arist_athpol', 'aristophanes_plays'],
            cite: 'Aristotle, Ath. Pol. 68–69 (thế kỷ IV); đối chiếu Aristophanes, Wasps (422 TCN)',
            sfx: 'gavel',
            note: 'Bồi thẩm viên Athens bỏ phiếu kín qua 2 vòng là [FACT], nhưng việc năm 399 TCN dùng đĩa đồng trục đặc/rỗng (như Ath. Pol. mô tả ở thập niên 330–320 TCN) hay vẫn dùng sỏi/vỏ sò thả vào hai vò riêng vẫn là [UNCERTAIN]/[RECONSTRUCTION].',
            breakdown: {
              fact: 'Phiên tòa tiến hành bỏ phiếu kín hai vòng (kết tội và định mức hình phạt).',
              framing: 'Hình ảnh đĩa đồng trục đặc/rỗng và tiếng gõ chuyển cảnh là [RECONSTRUCTION] dựa trên tài liệu thế kỷ IV TCN.'
            },
            left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'anguish',
            text: 'Hoàng hôn buông xuống Heliaia. Một khoảng lặng nặng nề bao trùm khi các bồi thẩm viên tiến lên thực hiện nghi thức bỏ phiếu kín Psephos cho vòng thứ nhất.'
          },
          {
            type: 'vote', round: 1, title: 'Vòng 1: Kết Tội hay Vô Tội?',
            primaryCite: 'Plato, Apology 36a',
            primaryText: 'Plato KHÔNG nêu tổng số 500/501 hay tỷ số tuyệt đối. Ông chỉ ghi nhân vật Socrates nói nếu 30 phiếu đổi sang bên kia thì ông đã được tha bổng (suy ra chênh lệch khoảng 60 phiếu).',
            secondaryCite: 'Diogenes Laërtius, Lives 2.41 (Thế kỷ III SCN — cần hiệu đính)',
            leftLbl: 'VÔ TỘI (Ước tính)', rightLbl: 'CÓ TỘI (Ước tính)', leftTarget: 220, rightTarget: 280,
            note: 'CÒN TRANH LUẬN: Nguyên văn Hy Lạp Diogenes Laërtius 2.41 chép Socrates bị kết án “nhiều hơn phe tha bổng 281 phiếu” — điều bị giới văn bản học coi là lỗi chép/hiểu nhầm. Các ước tính phổ biến (280–220 nếu đoàn 500, hoặc 281–220 nếu đoàn 501) đều là tái dựng kết hợp Apology 36a với bản hiệu đính của Diogenes.'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_apol_36a'],
            cite: 'Plato, Apology 34c–35b & 36a (Không mang vợ con ra cầu xin thương hại; bất ngờ trước cách biệt 30 phiếu)',
            note: 'Trong Apology 34c–35b, Socrates giải thích ông cũng có vợ và ba con nhỏ nhưng từ chối đưa gia đình ra khóc lóc trước tòa vì làm vậy là xúc phạm phẩm giá của công lý; ở 36a, ông bày tỏ bất ngờ rằng chỉ cần 30 phiếu đổi bên là ông đã trắng án.',
            left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'anguish',
            text: 'Tôi không hề giận dữ trước kết quả này — trái lại, tôi còn bất ngờ vì cách biệt quá sát: giá như chỉ ba mươi lá phiếu đổi bên, tôi đã trắng án. Có lẽ vài người phật lòng vì tôi không đưa vợ và ba con nhỏ lên đây khóc lóc cầu xin; nhưng thuyết phục quan tòa bằng nước mắt thay vì lý lẽ là xúc phạm chính công lý.'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['primary_source', 'disputed'],
            sourceIds: ['plato_apol_36d', 'xen_apol'],
            cite: 'Plato, Apology 36d–38a (đối chiếu mâu thuẫn: Xenophon, Apology 23)',
            note: 'Bám sát lời tự đề xuất hình phạt của Socrates trong Plato (đãi ăn ở Prytaneion 36d–37a; câu nói nổi tiếng ở 38a: “ho de anexetastos bios ou biotos anthropo”). LƯU Ý TRANH LUẬN: Xenophon (Apology 23) lại khẳng định Socrates từ chối đề xuất bất kỳ hình phạt thay thế nào.',
            breakdown: {
              source: 'Plato, Apology 36d–38a ghi đề nghị Prytaneion và tuyên ngôn về đời sống tự vấn.',
              framing: 'Diễn đạt rút gọn tiếng Việt; không trình bày tình tiết Prytaneion như sự thật duy nhất không có đối chứng.'
            },
            debate: 'Mâu thuẫn trực tiếp giữa Plato (Prytaneion rồi phạt 30 mina) và Xenophon (từ chối mọi đề xuất hình phạt thay thế).',
            left: 'socrates', leftExpr: 'sharp', right: 'plato', rightExpr: 'anguish',
            text: 'Thay vì cầu xin, tôi thậm chí nghĩ mình xứng đáng được thành bang đãi cơm tại Prytaneion. Có người sẽ bảo: “Socrates, ông không thể im lặng rời đi sao?” Nhưng điều lớn lao nhất với con người là mỗi ngày trò chuyện về đức hạnh — một đời sống không được tự vấn thì không đáng sống.'
          },
          {
            speaker: 'plato', ep: 'recon',
            labels: ['reconstruction', 'primary_source'],
            sourceIds: ['plato_apol_36d'],
            cite: 'Plato, Apology 38b (Plato có mặt và đứng tên bảo lãnh 30 mina)',
            note: 'Theo Apology 38b, chính Plato cùng Crito, Critobulus và Apollodorus có mặt tại tòa và đứng ra bảo lãnh khoản tiền phạt 30 mina để cứu thầy.',
            left: 'socrates', leftExpr: 'calm', right: 'plato', rightExpr: 'anguish',
            text: 'Thưa thầy, xin hãy nhìn lên hàng ghế khán đài! Lời đề nghị Prytaneion vừa khiến bao người phẫn nộ! Con, Crito và bằng hữu sẵn sàng gom đủ ba mươi mina bạc bảo lãnh ngay lúc này — xin thầy đừng để họ đẩy phiên tòa tới án tử!'
          },
          { type: 'elenchus', nodeId: 'act3_death' },
          {
            type: 'vote', round: 2, title: 'Vòng 2: Hình Phạt Thay Thế hay Tử Hình?',
            primaryCite: 'Plato, Apology 38c',
            primaryText: 'Plato ghi nhận bản án tử hình đã được thông qua sau phần định mức hình phạt, nhưng KHÔNG nêu bất kỳ con số phiếu cụ thể nào cho vòng thứ hai.',
            secondaryCite: 'Diogenes Laërtius, Lives 2.42 (Thế kỷ III SCN)',
            leftLbl: 'PHẠT TIỀN (Ước tính)', rightLbl: 'TỬ HÌNH (Ước tính)', leftTarget: 140, rightTarget: 360,
            note: 'CÒN TRANH LUẬN: Diogenes Laërtius 2.42 ghi có thêm 80 phiếu nghiêng sang án tử hình so với vòng 1 — từ đó học giả ước tính minh họa khoảng ~360 Tử hình / ~140–141 Phạt tiền (phụ thuộc giả định tổng 500 hay 501 bồi thẩm viên).'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_apol_39a'],
            cite: 'Plato, Apology 39c–d (Lời tiên tri gửi phe kết án)',
            note: 'Ở Apology 39c–d, Socrates cảnh báo những người kết án ông rằng giết một người không thể bịt miệng sự chất vấn; sẽ có nhiều người trẻ tuổi và gay gắt hơn đứng lên truy vấn họ.',
            left: 'socrates', leftExpr: 'sharp', right: 'plato', rightExpr: 'anguish',
            text: 'Các ngài tưởng rằng giết tôi rồi sẽ thoát khỏi những người chất vấn cách sống của mình sao? Nhầm rồi: ngay sau tôi sẽ có nhiều người trẻ hơn, gay gắt hơn đứng lên đặt câu hỏi. Cách duy nhất để thoát khỏi sự chỉ trích không phải là bịt miệng người khác, mà là tự làm mình tốt đẹp hơn.'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_apol_39a'],
            cite: 'Plato, Apology 39a–b, 42a',
            note: 'Hiệu đính phạm vi Stephanus: Câu “tránh bất công khó hơn tránh cái chết vì nó chạy nhanh hơn” nằm ở Apology 39a–b (gửi phe đã kết án), còn câu chia tay “ai đi tới điều tốt hơn chỉ thần linh mới biết” là câu khép lại Apology 42a.',
            breakdown: {
              source: 'Plato, Apology 39a–b và 42a (hai đoạn phát biểu sau khi tuyên án).',
              framing: 'Gộp hai câu kết nổi tiếng của Apology; các sử gia lưu ý bài diễn văn sau phán quyết mang tính kiến tạo văn học cao của Plato.'
            },
            left: 'socrates', leftExpr: 'serene', right: 'plato', rightExpr: 'anguish',
            text: 'Không khó để thoát khỏi cái chết, thưa các ngài; khó hơn nhiều là thoát khỏi điều bất công, vì nó chạy nhanh hơn cái chết. Đã đến lúc chia tay: tôi đi về phía cái chết, còn các ngài đi tiếp cuộc sống. Ai đi tới điều tốt hơn — chỉ thần linh mới biết.'
          }
        ]
      },
      {
        id: 11, num: 'HỒI III·B', introChars: [{id:'socrates', expr:'serene'}, {id:'crito', expr:'grief'}], title: 'Trước Bình Minh: Crito Đề Nghị Vượt Ngục', mood: 'prison', scene: 'prison',
        context: 'Ngục thất Athens · Trước bình minh, những ngày chờ thuyền Delos (Crito)',
        academicLabels: ['primary_source', 'reconstruction', 'uncertain'],
        academicNote: 'Dựa trên đối thoại Crito (43a–54e) của Plato. Việc bằng hữu từng đề nghị giúp Socrates trốn ngục cũng được Xenophon (Apology 23) nhắc ngắn gọn, nhưng chi tiết cuộc trò chuyện riêng lúc rạng sáng và hệ thống lập luận là văn bản triết học của Plato.',
        sourceIds: ['plato_crito', 'xen_apol', 'xen_mem'],
        theme: 'Tình bạn, bổn phận gia đình, ý kiến số đông và câu hỏi: điều gì làm một hành động chính đáng?',
        question: 'Khi người thân cầu xin ta bỏ trốn, điều gì đáng được cân nhắc trước: cảm xúc, hậu quả hay lẽ phải?',
        literary: 'Crito vào ngục khi trời còn tối, thấy Socrates ngủ bình thản. Ông mang tin thuyền từ Delos sắp về và bày kế thoát thân. Theo Plato, đây là lần cuối cùng ông dùng tình bạn và nỗi lo cho người ở lại để thuyết phục người thầy của mình.',
        lines: [
          {
            isStageIntro: true, speaker: 'narrator', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_crito', 'plato_phaedo', 'xen_mem'],
            cite: 'Plato, Crito 43a–44b; Phaedo 58a–c; Xenophon, Mem. 4.8.2',
            note: 'Theo Crito 43a–44b: đối thoại trực tiếp giữa Crito và Socrates lúc rạng sáng khi thuyền thiêng từ Delos sắp về (mốc chờ khoảng 30 ngày đến từ Xenophon, Memorabilia 4.8.2).',
            left: 'socrates', leftExpr: 'serene', right: 'crito', rightExpr: 'grief',
            text: 'Theo đối thoại Crito của Plato: Crito đến ngục thất lúc trời còn tối, thấy Socrates đang ngủ yên. Ông không dám đánh thức người bạn già, rồi báo tin con thuyền thiêng từ Delos sắp cập bến.'
          },
          {
            speaker: 'crito', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_crito'],
            cite: 'Plato, Crito 43b–44b (Giấc ngủ bình thản & giấc mơ về xứ Phthia)',
            note: 'Ở Crito 43b, Crito kinh ngạc thấy Socrates ngủ rất yên giữa cơn hoạn nạn; Socrates kể vừa mơ thấy người phụ nữ áo trắng trích câu thơ Homer (Iliad 9.363): “Ngày thứ ba ngươi sẽ tới xứ Phthia trù phú.”',
            left: 'socrates', leftExpr: 'serene', right: 'crito', rightExpr: 'grief',
            text: 'Socrates, tôi ngồi lặng nhìn ông ngủ yên suốt nãy giờ mà kinh ngạc — ở hoàn cảnh này sao ông có thể bình thản đến thế? Con thuyền thiêng từ Delos đã tới mũi Sunium rồi; có lẽ ngày mai là hạn cuối!'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_crito'],
            cite: 'Plato, Crito 44a–b (Giấc mơ Phthia)',
            note: 'Socrates đoán thuyền sẽ về chậm một ngày dựa trên giấc mơ trích câu thơ Homer.',
            left: 'socrates', leftExpr: 'witty', right: 'crito', rightExpr: 'grief',
            text: 'Ta lại nghĩ phải ngày kia cơ, Crito ạ. Trong giấc mơ vừa rồi, một người phụ nữ mặc áo trắng tinh khôi gọi tên ta và đọc câu thơ Homer: “Ngày thứ ba, ngươi sẽ cập bến xứ Phthia trù phú.”'
          },
          {
            speaker: 'crito', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_crito', 'xen_apol'],
            cite: 'Plato, Crito 44b–46a; đối chiếu Xenophon, Apology 23',
            note: 'Tóm lược ba lập luận của nhân vật Crito trong văn bản Plato: tiền bạc & người dẫn đường đã sẵn, con cái còn nhỏ, và tiếng tăm của bạn bè.',
            left: 'socrates', leftExpr: 'calm', right: 'crito', rightExpr: 'grief',
            text: 'Thuyền sắp về rồi, Socrates! Tiền và người dẫn đường đã sẵn. Con ông còn nhỏ, và người đời sẽ bảo chúng tôi tiếc tiền không cứu ông. Xin ông hãy đi!'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_crito'],
            cite: 'Plato, Crito 46b–47a',
            note: 'Nhân vật Socrates trong Plato đặt nguyên tắc chỉ hành động theo lý lẽ đứng vững nhất và chất vấn giá trị của ý kiến số đông.',
            left: 'socrates', leftExpr: 'sharp', right: 'crito', rightExpr: 'grief',
            text: 'Nhiệt tình của ngươi thật đáng quý, Crito. Nhưng ta chỉ có thể làm điều mà sau khi xét kỹ ta thấy đúng. Trước hết hãy hỏi: ta có nên quan tâm ý kiến của số đông không?'
          },
          { type: 'elenchus', nodeId: 'act3b_escape' },
          {
            speaker: 'narrator', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_crito'],
            cite: 'Plato, Crito 54d',
            note: 'Khép lại đối thoại Crito (54d): Crito thừa nhận không còn lý lẽ nào để phản bác. Phần lập luận về Nomoi được mở sâu hơn ở Hồi IV.',
            left: 'socrates', leftExpr: 'serene', right: 'crito', rightExpr: 'grief',
            text: 'Crito không còn lời nào để đáp. Nhưng câu hỏi lớn hơn vẫn còn đó: nếu bản án bất công nhưng đúng luật, ta nợ gì với Luật pháp Athens?'
          }
        ]
      },
      {
        id: 3, num: 'HỒI IV', introChars: [{id:'socrates', expr:'serene'}, {id:'crito', expr:'grief'}], title: 'Ngục Thất & Chén Độc Cần Hemlock', mood: 'prison', scene: 'prison',
        context: 'Ngục thất Athens · Ngày thi hành án (Kết nối sư phạm giữa Crito & Phaedo)',
        academicLabels: ['fact', 'primary_source', 'reconstruction', 'disputed'],
        academicNote: 'Lưu ý dòng thời gian & lớp tường thuật: Trong văn bản Plato, Crito diễn ra một buổi rạng sáng trước khi thuyền Delos về, còn Phaedo diễn ra vào ngày hành quyết sau khi thuyền đã về (và được kể qua 3 lớp: Plato viết → Phaedo thuật lại → nhân vật Socrates; Plato ghi mình bị bệnh vắng mặt ở 59b). Hồi IV nén hai mốc này để hoàn tất mạch triết học pháp quyền trước cảnh cuối.',
        sourceIds: ['plato_phaedo', 'plato_crito', 'arist_athpol'],
        theme: 'Luật pháp (Nomoi), trách nhiệm công dân, lương tri và sự bình thản',
        question: 'Một bản án bất công có làm mất hiệu lực đạo đức của luật pháp — và bất tuân công khai khác gì trốn tránh trách nhiệm?',
        literary: 'Ánh trăng lọt qua song sắt. Theo Phaedo 59b, Plato bị bệnh và không có mặt trong buổi cuối cùng này. Giữa tình bạn tha thiết của Crito và tiếng nói của Luật pháp, Socrates giữ một sự bình thản tiết chế cho đến chén Hemlock cuối cùng.',
        lines: [
          {
            isStageIntro: true, speaker: 'phaedo', ep: 'source',
            labels: ['primary_source', 'fact', 'reconstruction'],
            sourceIds: ['plato_phaedo', 'arist_athpol'],
            cite: 'Plato, Phaedo 59b, 59e–60a; Aristotle, Ath. Pol. 52.1',
            note: 'Phân biệt tầng văn bản: Plato (tác giả) để nhân vật Phaedo thuật lại ngày cuối và ghi rõ Plato bị bệnh không có mặt (59b); Ủy ban Mười Một quản ngục là thể chế có thật (Ath. Pol. 52.1). Việc nối trực tiếp phần Luật pháp của Crito vào ngày này là nén dòng thời gian sư phạm [RECONSTRUCTION].',
            breakdown: {
              fact: 'Socrates bị thi hành án tử hình trong ngục Athens năm 399 TCN; Ủy ban Mười Một phụ trách quản ngục và hành quyết.',
              source: 'Plato, Phaedo 59b (Plato vắng mặt) và 59e–60a (Ủy ban Mười Một báo giờ).',
              framing: 'Kết nối mạch Crito sang ngày hành quyết trong Phaedo là [RECONSTRUCTION].'
            },
            left: 'socrates', leftExpr: 'calm', right: 'crito', rightExpr: 'grief',
            text: 'Ta là Phaedo, thuật lại những giờ cuối cùng của Socrates khi Ủy ban Mười Một đã báo ngày thi hành án. Xin ghi rõ theo Phaedo 59b: hôm ấy Plato bị bệnh và KHÔNG có mặt — khung cảnh sau đây được tái dựng kết nối từ Crito và lời thuật lại của ta.'
          },
          {
            speaker: 'crito', ep: 'recon',
            labels: ['reconstruction', 'primary_source'],
            sourceIds: ['plato_crito'],
            cite: 'Plato, Crito 45c, 50a (nén dòng thời gian vào bối cảnh Hồi IV)',
            note: 'Trong nguyên tác Plato, đề nghị sang Thessaly và cuộc đối thoại về Luật pháp (Nomoi) diễn ra ở Crito (trước ngày hành quyết); ở đây được tái dựng nối tiếp để người học kiểm tra lập luận Nomoi.',
            left: 'socrates', leftExpr: 'calm', right: 'crito', rightExpr: 'grief',
            text: 'Socrates, thuyền sang Thessaly vẫn còn chờ ngoài bến! Nhưng ông vừa nói đến tiếng nói riêng của luật pháp — vậy xin hãy cho tôi nghe, Luật pháp sẽ bảo gì?'
          },
          {
            speaker: 'socrates', ep: 'source',
            labels: ['primary_source', 'reconstruction', 'interpretation'],
            sourceIds: ['plato_crito'],
            cite: 'Plato, Crito 48b–50b',
            note: 'Nhân vật Socrates trong Crito nêu nguyên tắc không đáp trả bất công bằng bất công và nhân cách hóa Luật pháp Athens (Nomoi). Nhiều học giả nhấn mạnh cần phân biệt tiếng nói tu từ của Nomoi với lập trường tuyệt đối của Socrates.',
            left: 'socrates', leftExpr: 'sharp', right: 'crito', rightExpr: 'grief',
            text: 'Lòng nhiệt thành của bạn thật đáng quý, Crito, nhưng ta chỉ có thể đi theo lý lẽ nào đứng vững nhất. Hãy thử nghe tiếng nói của Nomoi: nếu một công dân tự ý phá bỏ bản án hợp pháp chỉ vì thấy mình bị xử oan, luật pháp còn tồn tại được không?'
          },
          {
            speaker: 'crito', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_crito', 'plato_apol_32b'],
            cite: 'Plato, Crito 45c–46a; đối chiếu Apology 32c–d',
            note: 'Crito nhấn mạnh sự khác biệt giữa trật tự luật pháp trên giấy và một bản án cụ thể bị chi phối bởi cảm tính đám đông.',
            left: 'socrates', leftExpr: 'calm', right: 'crito', rightExpr: 'grief',
            text: 'Nhưng Socrates, luật pháp đâu có kết án ông — chính những con người sai lầm tại tòa đã dùng vỏ bọc luật pháp để làm điều bất công! Nếu luật pháp không bảo vệ được người vô tội, ta còn nợ nó sự tuân phục tuyệt đối sao?'
          },
          { type: 'elenchus', nodeId: 'act4_nomoi' },
          {
            speaker: 'phaedo', ep: 'source',
            labels: ['primary_source', 'reconstruction'],
            sourceIds: ['plato_phaedo'],
            cite: 'Plato, Phaedo 116b–d (Viên chức Ủy ban Mười Một bật khóc khi báo giờ)',
            note: 'Một trong những chi tiết nhân văn nổi tiếng nhất của Phaedo (116c–d): chính người lính gác của Ủy ban Mười Một bật khóc khen Socrates là người hiền hòa và cao thượng nhất từng bước vào ngục thất này.',
            left: 'socrates', leftExpr: 'serene', right: 'crito', rightExpr: 'grief',
            text: 'Khi hoàng hôn buông xuống, viên chức của Ủy ban Mười Một bước vào báo giờ thi hành án. Anh ta nói trong nước mắt rằng những tử tù khác thường chửi rủa anh, chỉ riêng Socrates là người hiền hòa và cao thượng nhất từng bước vào chốn ngục thất này — rồi quay mặt bật khóc rời đi.'
          },
          {
            speaker: 'socrates', ep: 'source', audioMood: 'death',
            labels: ['primary_source', 'fact', 'disputed'],
            sourceIds: ['plato_phaedo'],
            cite: 'Plato, Phaedo 117c–118a',
            note: 'Việc Socrates uống độc cần (Hemlock) qua đời năm 399 TCN là sự kiện lịch sử [FACT]; nhưng mức độ chân thực y học của cái chết êm dịu và ý nghĩa lời trăn trối về con gà trống dâng Asclepius (118a) đều đang được giới nghiên cứu tranh luận [DISPUTED].',
            breakdown: {
              fact: 'Socrates qua đời trong ngục Athens năm 399 TCN bằng độc dược thi hành án.',
              source: 'Plato, Phaedo 117c–118a (qua lời kể của nhân vật Phaedo).',
              framing: 'Lời cầu nguyện và câu dặn về Asclepius là bản dịch rút gọn từ văn bản Plato.'
            },
            debate: 'Hai tranh luận lớn: (1) Plato có lý tưởng hóa triệu chứng thể xác của Hemlock không? (2) Con gà trống dâng Asclepius là ẩn dụ “chữa lành khỏi đời sống” hay chỉ là một lời khấn tôn giáo bình thường?',
            left: 'socrates', leftExpr: 'serene', right: 'crito', rightExpr: 'grief',
            text: 'Cảm ơn anh đã mang chén Hemlock tới... Ta cầu nguyện chuyến đi này được bình an. Crito, chúng ta còn nợ thần Asclepius một con gà trống — nhớ trả giúp ta, đừng quên nhé...'
          },
          {
            speaker: 'phaedo', ep: 'source',
            labels: ['primary_source', 'interpretation'],
            sourceIds: ['plato_phaedo'],
            cite: 'Plato, Phaedo 118a',
            note: 'Lời tưởng niệm khép lại Phaedo (118a) — cần đọc trong bối cảnh đây là đánh giá đầy kính ngưỡng của Plato và nhóm học trò dành cho người thầy đã khuất, không phải phán quyết khách quan của toàn thể xã hội Athens.',
            left: 'socrates', leftExpr: 'serene', right: 'crito', rightExpr: 'grief',
            text: 'Đó là kết cục của người bạn chúng ta — con người mà theo cảm nhận của những ai từng sống bên ông, là người tốt đẹp nhất, khôn ngoan nhất và công chính nhất mà chúng tôi từng biết.'
          }
        ]
      },
      {
        id: 12, num: 'HỒI IV·B', introChars: [{id:'plato', expr:'calm'}, {id:'xenophon', expr:'calm'}], title: 'Hồ Sơ Đối Chứng: Plato, Xenophon & Aristotle', mood: 'agora', scene: 'agora',
        context: 'Thế kỷ IV TCN · Phản chiếu phương pháp luận sử học (Không phải một cảnh lịch sử có thật)',
        academicLabels: ['interpretation', 'disputed', 'primary_source'],
        academicNote: 'Lưu ý: Plato và Xenophon chưa từng đứng tranh luận trực tiếp với nhau trong một cảnh lịch sử được ghi chép. Hồi IV·B là phòng đối chiếu sử liệu có dàn dựng sư phạm nhằm đặt song song những điểm trùng khớp và mâu thuẫn giữa Plato, Xenophon và Aristotle về phiên tòa năm 399 TCN.',
        sourceIds: ['plato_apol_36d', 'xen_apol', 'xen_mem', 'arist_ethics_meta', 'plato_rep_1'],
        theme: 'Vấn đề Socrates, mâu thuẫn giữa các nguồn cổ đại và kỷ luật phương pháp luận sử học',
        question: 'Khi hai nhân chứng cổ đại kể trái ngược nhau về cùng một phiên tòa, ta phân định sự thật lịch sử bằng cách nào?',
        literary: 'Chén Hemlock đã khép lại câu chuyện trong Phaedo — nhưng chính Phaedo 59b lại nhắc ta rằng Plato hôm ấy vắng mặt. Trước khi bước vào khoảng lặng Hồi V, hãy đặt lên bàn hai bản tường thuật cổ đại lớn nhất về Socrates để tự mình kiểm chứng.',
        lines: [
          {
            isStageIntro: true, speaker: 'narrator', ep: 'interp',
            labels: ['interpretation', 'disputed'],
            sourceIds: ['plato_apol_18d', 'xen_apol', 'xen_mem', 'arist_ethics_meta'],
            cite: 'Vấn đề Socrates · Plato, Xenophon & Aristotle',
            note: 'Hồi phụ đối chứng: đặt song song cách Plato (có mặt tại tòa, vắng mặt ở Phaedo) và Xenophon (rời Athens năm 401 TCN, nghe kể qua Hermogenes) khắc họa cùng một sự kiện năm 399 TCN.',
            left: 'plato', leftExpr: 'calm', right: 'xenophon', rightExpr: 'calm',
            text: 'Chào mừng đến Phòng Đối Chứng Sử Liệu. Trước khi khép lại hành trình, hãy đặt song song hai nhân chứng lớn nhất thế kỷ IV TCN — Plato và Xenophon — để thấy vì sao không thể biến một văn bản cổ đơn lẻ thành bản ghi âm lịch sử.'
          },
          {
            speaker: 'plato', ep: 'source',
            labels: ['primary_source', 'disputed'],
            sourceIds: ['plato_apol_36d', 'plato_apol_31c'],
            cite: 'Plato, Apology 31c–d, 36d–38b',
            note: 'Tóm lược các điểm đặc trưng trong Apology của Plato: Daimonion chỉ ngăn cản (31d); Socrates đề nghị Prytaneion rồi chấp nhận phạt 30 mina nhờ Plato, Crito, Critobulus, Apollodorus bảo lãnh (38b).',
            debate: 'Cả hai chi tiết này đều mâu thuẫn trực tiếp với Xenophon (Apology 12, 23).',
            left: 'plato', leftExpr: 'sharp', right: 'xenophon', rightExpr: 'calm',
            text: 'Trong bản Apology của tôi, tôi có mặt tại tòa và đứng tên bảo lãnh khoản phạt 30 mina cùng Crito. Với tôi, dấu hiệu Daimonion chỉ ngăn cản thầy làm điều sai — và lời đề nghị Prytaneion cho thấy thầy đặt đời sống tự vấn cao hơn sự sống.'
          },
          {
            speaker: 'xenophon', ep: 'source',
            labels: ['primary_source', 'disputed'],
            sourceIds: ['xen_apol', 'xen_mem'],
            cite: 'Xenophon, Apology 1–2, 12, 14, 23; Memorabilia 1.1.4, 1.1.18',
            note: 'Xenophon ghi rõ ông không có mặt năm 399 TCN mà nghe kể từ Hermogenes (Apol. 2). Ông giải thích giọng điệu tự tôn (Megalēgoria) là vì Socrates đã 70 tuổi và muốn ra đi trước khi suy kiệt, đồng thời khẳng định thầy từ chối đề xuất bất kỳ hình phạt thay thế nào (Apol. 23).',
            debate: 'Xenophon cũng mô tả Daimonion vừa khuyên làm vừa ngăn cản (Mem. 1.1.4) và gọi Socrates là epistatēs (chủ tọa) vụ Arginusae (Mem. 1.1.18).',
            left: 'plato', leftExpr: 'calm', right: 'xenophon', rightExpr: 'sharp',
            text: 'Tôi rời Athens từ năm 401 TCN nên thuật lại qua lời bạn thân Hermogenes. Theo Hermogenes, Socrates KHÔNG hề đề xuất phạt 30 mina — thầy từ chối đề xuất hình phạt vì cho đó là tự nhận tội! Giọng điệu Megalēgoria ấy đến từ việc thầy đã 70 tuổi và không muốn sống mòn trong tuổi già; còn Daimonion thì vừa khuyên nên làm vừa khuyên nên tránh.'
          },
          {
            speaker: 'narrator', ep: 'interp',
            labels: ['interpretation', 'primary_source'],
            sourceIds: ['arist_ethics_meta', 'plato_rep_1'],
            cite: 'Aristotle, Metaphysics M.4 (1078b17–32); Plato, Republic I (338c–344c)',
            note: 'Aristotle (sinh năm 384 TCN, sau khi Socrates mất 15 năm — nguồn thứ cấp thế hệ thứ hai) chỉ rõ Socrates tập trung vào định nghĩa đạo đức và KHÔNG tách rời các Ý niệm như Plato. Các đối thoại như Republic I (đối đầu Thrasymachus) hay Phaedo pha trộn ngày càng sâu triết học riêng của Plato.',
            left: 'plato', leftExpr: 'calm', right: 'xenophon', rightExpr: 'calm',
            text: 'Còn Aristotle — sinh sau Socrates 15 năm, là nguồn thứ cấp thế hệ thứ hai — lưu ý rằng Socrates tập trung vào định nghĩa đạo đức chứ không dựng Học thuyết Ý niệm như Plato. Tương tự, các màn đối đầu sắc bén như trước Thrasymachus trong Republic I phản ánh mạnh mẽ bút pháp triết học của Plato.'
          },
          {
            speaker: 'narrator', ep: 'source',
            labels: ['fact', 'primary_source', 'interpretation'],
            sourceIds: ['aristophanes_plays', 'aeschines_tim'],
            cite: 'Aristophanes, Clouds (423 TCN) & Aeschines, Against Timarchus 173 (345 TCN)',
            note: 'Đặt cạnh hai nguồn ngoài nhóm học trò: Aristophanes là nhân chứng đương thời duy nhất còn trọn vẹn viết khi Socrates còn sống (hài kịch châm biếm); còn nhà hùng biện Aeschines 54 năm sau (345 TCN) nói trước tòa rằng dân Athens đã xử tử “Socrates nhà ngụy biện” vì dạy Critias.',
            left: 'plato', leftExpr: 'calm', right: 'xenophon', rightExpr: 'calm',
            text: 'Chưa hết: nếu rời khỏi nhóm học trò để nghe tiếng nói từ phía đối lập, ta có hài kịch Clouds của Aristophanes (viết lúc Socrates còn sống) và diễn văn của nhà hùng biện Aeschines năm 345 TCN — người nói thẳng trước tòa rằng Athens đã xử tử “Socrates nhà ngụy biện” vì ông từng dạy Critias.'
          },
          { type: 'elenchus', nodeId: 'act4b_sources' },
          {
            speaker: 'narrator', ep: 'interp',
            labels: ['interpretation', 'reconstruction'],
            sourceIds: ['plato_apol_39a', 'xen_apol'],
            cite: 'Tổng kết đối chứng sử liệu · Mở sang Chế độ Đảo Vai & Hồi V',
            note: 'Bạn có thể mở Chế độ Đảo Vai (nút 🎭 trên thanh công cụ) để tự mình đóng vai người chất vấn Euthyphro, Meletus hay Thrasymachus trước khi sang Hồi V.',
            left: 'plato', leftExpr: 'calm', right: 'xenophon', rightExpr: 'calm',
            text: 'Hiểu Vấn đề Socrates không làm câu chuyện mờ đi — trái lại, nó trao cho bạn đôi mắt sử học tỉnh táo. Bạn có thể thử sức ngay với nút 🎭 Chế độ Đảo Vai trên thanh công cụ, hoặc bước tiếp vào khoảng lặng cuối cùng ở Hồi V.'
          }
        ]
      },
      {
        id: 4, num: 'HỒI V', introChars: [{id:'socrates', expr:'serene'}], title: 'Di Sản Của Một Câu Hỏi', mood: 'silence', scene: 'starry',
        context: 'Đêm sao trên đồi Acropolis · Khoảng lặng sau phiên tòa (Văn bản biên tập phản chiếu)',
        academicLabels: ['interpretation', 'fiction'],
        academicNote: 'Hồi V là phần phản chiếu hiện đại do nhóm biên tập viết nhằm tổng kết giá trị triết học mở, KHÔNG phải văn bản cổ đại.',
        sourceIds: ['modern_sep_socrates', 'modern_mill_1859', 'modern_king_1963'],
        theme: 'Lòng can đảm trí tuệ, sự trung thực với chính mình và câu hỏi còn sống mãi',
        question: 'Nếu Socrates đang ngồi trước mặt bạn lúc này, câu hỏi nào bạn muốn hỏi ông nhất?',
        literary: 'Âm thanh của tòa án đã lùi xa. Trước khi nhìn lại hành trình lập luận của chính mình, hãy dành một khoảng lặng để lắng nghe điều còn ở lại sau khi một con người ra đi.',
        isEpilogue: true,
        lines: []
      }
    ];

  global.ATHENS_SOCRATES_ACTS = ACTS;
})(typeof window !== 'undefined' ? window : globalThis);
