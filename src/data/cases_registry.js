/**
 * ATHENS Studio — Hệ thống quản lý nhiều vụ án (Multi-Case Registry)
 * Giai đoạn 4: Cho phép mở rộng vụ án mới mà không sửa mã lõi.
 */
(function (global) {
  'use strict';

  const DEFAULT_CASES = [
    {
      id: 'socrates',
      mode: 'narrative',
      primary: true,
      tier: 'Mùa 1 · Đầy đủ 5 Hồi + 3 Hồi phụ',
      tierCls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50',
      title: 'Phiên Tòa Socrates (Athens · 399 TCN)',
      theme: 'Dân chủ số đông vs. lương tâm cá nhân, Elenchus 7 bước, Chế độ Đảo Vai và 31 nguồn học thuật & sử liệu đối chiếu.',
      action: '▶ Mở vụ án đầy đủ'
    },
    {
      id: 'galileo',
      mode: 'interactive_2round',
      primary: false,
      tier: 'Mùa 2 · Tương tác 2 vòng · 5 nguồn kiểm chứng',
      tierCls: 'bg-amber-500/20 text-amber-200 border-amber-400/50',
      title: 'Vụ Án Galileo Galilei (Rome · 22/06/1633)',
      theme: 'Chứng cứ thực nghiệm vs. thẩm quyền giáo điều: nên đối đầu nguyên tắc hay nhượng bộ hình thức để cứu công trình?',
      action: '🔭 Chơi vụ án Galileo',
      headerBadge: 'Vụ Án Tương Tác · Minh Bạch Sử Liệu',
      promptTitle: 'Vòng 1/2 — Nêu lập trường (Rome · 22/06/1633)',
      promptQuote: '“Trước bản án quản thúc và lời buộc từ bỏ thuyết nhật tâm, nhà khoa học nên chọn đối đầu nguyên tắc hay nhượng bộ hình thức để cứu lấy công trình khoa học?”',
      factSummary: 'Tháng 2/1632 in *Dialogue* tại Florence; ngày 22/06/1633 tại Rome Galileo bị buộc đọc lời từ bỏ thuyết nhật tâm và quản thúc tại Arcetri.',
      disputedSummary: 'Câu *“Eppur si muove”* chỉ xuất hiện hơn 100 năm sau, không có trong biên bản 1633.',
      editionFooter: 'Ấn bản chuẩn: A. Favaro (*Edizione Nazionale*) · M. Finocchiaro (1989) · S. Drake (UC Press).',
      claimEvidence: [
        {
          tag: 'FACT',
          claim: 'Tháng 2/1632 Galileo in *Dialogue Concerning the Two Chief World Systems* tại Florence; ngày 22/06/1633 tại Rome ông bị kết án và buộc đọc lời từ bỏ thuyết nhật tâm.',
          evidence: 'Biên bản bản án & lời tuyên thệ ngày 22/06/1633 (tuyển tập Favaro / Finocchiaro 1989).',
          sourceUrl: 'https://sourcebooks.web.fordham.edu/mod/1630galileo.asp'
        },
        {
          tag: 'FACT',
          claim: 'Trong thời gian quản thúc tại Arcetri, Galileo hoàn tất *Two New Sciences* (xuất bản tại Leiden năm 1638) — nền tảng cơ học cổ điển.',
          evidence: 'Stanford Encyclopedia of Philosophy — mục Galileo Galilei (tiểu sử & công trình 1638).',
          sourceUrl: 'https://plato.stanford.edu/entries/galileo/'
        },
        {
          tag: 'DISPUTED',
          claim: 'Câu “Eppur si muove” (“Dù sao Trái Đất vẫn quay”) không xuất hiện trong biên bản phiên tòa 1633 mà chỉ được ghi nhận hơn một thế kỷ sau.',
          evidence: 'Nghiên cứu lịch sử khoa học hiện đại (Stillman Drake; SEP — Galileo).',
          sourceUrl: 'https://plato.stanford.edu/entries/galileo/'
        }
      ],
      sources: [
        { label: '🔗 [1615] Letter to Grand Duchess Christina (Fordham)', url: 'https://sourcebooks.web.fordham.edu/mod/galileo-tuscany.asp' },
        { label: '🔗 [1632] Dialogue — Stillman Drake trans. (Open Library)', url: 'https://openlibrary.org/works/OL15659546W/Dialogo_dei_massimi_sistemi?edition=dialogueconcerni0000gali_z9e2' },
        { label: '🔗 [1633] Bản án & Lời từ bỏ 22/06/1633 (Fordham)', url: 'https://sourcebooks.web.fordham.edu/mod/1630galileo.asp' },
        { label: '🔗 [1633] Indictment & Abjuration PDF (Ohio State Univ.)', url: 'https://hti.osu.edu/sites/hti.osu.edu/files/1633-indictment-of-galileo.pdf' },
        { label: '🔗 Stanford Encyclopedia of Philosophy — Galileo', url: 'https://plato.stanford.edu/entries/galileo/' }
      ],
      round3Challenge: {
        title: 'Vòng 3/3 — Thử thách Phản ví dụ & Di sản Phương pháp',
        prompt: 'Nếu một giả thuyết khoa học ngày nay có bằng chứng quan sát mạnh nhưng vẫn còn một điểm chưa giải thích trọn vẹn (như thủy triều của Galileo), ranh giới nào phân biệt sự thận trọng khoa học với việc bảo thủ quyền uy?',
        choices: [
          {
            label: 'A. Chỉ chấp nhận khi lý thuyết giải thích được 100% mọi hiện tượng không còn khe hở nào.',
            shiftTag: 'Chuẩn tuyệt đối hóa',
            verdict: 'Rủi ro: đòi hỏi hoàn hảo 100% sẽ đóng cửa hầu hết tiến bộ khoa học (kể cả cơ học Newton hay thuyết tiến hóa thời kỳ đầu). Khoa học vận hành bằng mô hình tốt nhất hiện có kèm khả năng bị bác bỏ (falsifiability).'
          },
          {
            label: 'B. Phân biệt cốt lõi đã kiểm chứng (pha sao Kim, vệ tinh Mộc Tinh) với phần giả thuyết chưa vững (thủy triều), cho phép tranh luận công khai.',
            shiftTag: 'Hiệu chỉnh nhận thức vững',
            verdict: 'Xuất sắc: bạn giữ được kỷ luật kiểm chứng của khoa học thực nghiệm mà không rơi vào giáo điều ngược — thừa nhận giới hạn của bằng chứng mà vẫn bảo vệ tự do truy vấn.'
          },
          {
            label: 'C. Để cơ quan quản lý xã hội quyết định lý thuyết nào được phép giảng dạy để tránh xáo trộn niềm tin công chúng.',
            shiftTag: 'Ưu tiên ổn định hơn chân lý',
            verdict: 'Căng thẳng cốt lõi: lập trường này lặp lại chính lý lẽ của Tòa án 1633. Về dài hạn, ổn định xây trên việc che giấu bằng chứng thực nghiệm luôn mong manh trước thực tế.'
          }
        ]
      },
      stances: [
        {
          label: 'Nhượng bộ hình thức (đọc lời từ bỏ) để sống tiếp và hoàn thành công trình khoa học sau này.',
          premise: 'Giá trị của chân lý khoa học nằm ở khả năng kiểm chứng lâu dài qua tác phẩm, không nằm ở việc tử vì đạo.',
          counter: 'Nếu một học giả công khai tuyên thệ phủ nhận điều mình tin có chứng cứ, liệu uy tín phương pháp khoa học và lòng dũng cảm trí thức của thế hệ sau có bị tổn thương?',
          r2: [
            {
              label: 'Giữ nguyên: Sự tồn tại của tác phẩm Two New Sciences (1638) chứng minh bảo toàn năng lực nghiên cứu quan trọng hơn cử chỉ đối đầu.',
              verdict: 'Lập trường thực dụng có căn cứ lịch sử: trong thực tế, thời gian quản thúc tại Arcetri giúp Galileo hoàn tất Two New Sciences — nền móng cơ học hiện đại.'
            },
            {
              label: 'Điều chỉnh phạm vi: Chỉ nên nhượng bộ hình thức khi cưỡng ép đe dọa tính mạng, đồng thời phải ghi chép trung thực chứng cứ cho hậu thế.',
              verdict: 'Tinh chỉnh khéo léo: bạn đặt rõ ranh giới giữa sống sót trước cưỡng bức và trách nhiệm trung thực với bằng chứng khoa học.'
            }
          ]
        },
        {
          label: 'Từ chối tuyên thệ từ bỏ thuyết nhật tâm để bảo vệ tính liêm chính tuyệt đối của bằng chứng quan sát.',
          premise: 'Chân lý thực nghiệm không thể bị thương lượng bởi quyền lực pháp lý hay tôn giáo.',
          counter: 'Nếu bị kết án nặng hơn và mọi bản thảo cơ học sau này bị tịch thu vĩnh viễn, cộng đồng khoa học châu Âu sẽ mất đi công trình vật lý nền tảng. Trách nhiệm với tương lai tri thức có đáng cân nhắc không?',
          r2: [
            {
              label: 'Giữ nguyên: Giống Socrates năm 399 TCN, giữ trọn chuẩn mực liêm chính trí thức có sức lan tỏa vượt thời đại hơn bất kỳ một cuốn sách đơn lẻ nào.',
              verdict: 'Lập trường nguyên tắc nhất quán: bạn chấp nhận cái giá cá nhân để bảo vệ chuẩn mực đạo đức trí thức, gần với lựa chọn của Socrates trong Apology.'
            },
            {
              label: 'Tạm hoãn (Aporia): Chưa đủ tiêu chí duy nhất — cần cân nhắc cả bối cảnh cưỡng bức lẫn tác động dài hạn lên cộng đồng học thuật.',
              verdict: 'Aporia chín chắn: nhận ra xung đột thực sự giữa hai giá trị chính đáng (liêm chính công khai vs. bảo tồn tri thức) thay vì giản lược một chiều.'
            }
          ]
        }
      ]
    },
    {
      id: 'antigone',
      mode: 'interactive_2round',
      primary: false,
      tier: 'Mùa 2 · Tương tác 2 vòng · Mới mở khóa',
      tierCls: 'bg-purple-500/20 text-purple-200 border-purple-400/50',
      title: 'Antigone vs. Creon (Thebes · Sophocles)',
      theme: 'Luật thành văn của nhà nước vs. nghĩa vụ đạo đức–gia đình bất thành văn: khi nào bất tuân dân sự là chính đáng?',
      action: '⚖️ Chơi vụ án Antigone',
      headerBadge: 'Vụ Án Tương Tác · Bi Kịch & Triết Học Pháp Quyền',
      promptTitle: 'Vòng 1/2 — Nêu lập trường (Thebes · Khoảng 441 TCN)',
      promptQuote: '“Khi sắc lệnh hợp pháp của vua Creon cấm chôn cất kẻ phản bội thành bang, Antigone có quyền phá luật để chôn anh trai mình theo luật đạo đức bất thành văn không?”',
      factSummary: 'Vở bi kịch *Antigone* của Sophocles được trình diễn tại Athens khoảng năm 441 TCN, đặt ra xung đột kinh điển giữa *nomos* (luật thành văn) và luật tự nhiên/đạo đức.',
      disputedSummary: 'Hegel diễn giải đây không phải cuộc chiến Thiện–Ác đơn giản, mà là va chạm giữa hai bổn phận chính đáng (nhà nước vs. gia đình) cùng đi đến cực đoan.',
      editionFooter: 'Nguyên tác: Sophocles, *Antigone* (khoảng 441 TCN) · Đối chiếu bản dịch R. C. Jebb / Perseus Digital Library.',
      claimEvidence: [
        {
          tag: 'FACT',
          claim: 'Trong *Antigone* (dòng 450–460), Antigone viện dẫn “luật bất thành văn và bất biến của thần linh” để biện minh cho việc trái sắc lệnh của vua Creon.',
          evidence: 'Sophocles, *Antigone* 450–460 (bản dịch R. C. Jebb, Perseus Digital Library).',
          sourceUrl: 'https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0186'
        },
        {
          tag: 'INTERP',
          claim: 'Xung đột Antigone – Creon thường được diễn giải (như Hegel trong *Phenomenology of Spirit*) là va chạm giữa hai bổn phận chính đáng cùng cực đoan hóa, không chỉ là Thiện đấu Ác.',
          evidence: 'Stanford Encyclopedia of Philosophy — Civil Disobedience & truyền thống triết học pháp quyền.',
          sourceUrl: 'https://plato.stanford.edu/entries/civil-disobedience/'
        }
      ],
      sources: [
        { label: '🔗 Perseus Digital Library — Sophocles, Antigone (R. C. Jebb)', url: 'https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0186' },
        { label: '🔗 Stanford Encyclopedia of Philosophy — Civil Disobedience', url: 'https://plato.stanford.edu/entries/civil-disobedience/' }
      ],
      round3Challenge: {
        title: 'Vòng 3/3 — Thử thách Hệ quả & Ranh giới Bất tuân Dân sự',
        prompt: 'Giả sử mỗi công dân đều viện dẫn “lương tâm cá nhân” để từ chối tuân theo những đạo luật mình cho là bất công. Tiêu chí nào phân biệt bất tuân dân sự có trách nhiệm (Antigone / M. L. King Jr.) với tình trạng vô chính phủ?',
        choices: [
          {
            label: 'A. Phải công khai hành động, bất bạo động và sẵn sàng chấp nhận hậu quả pháp lý thay vì trốn tránh.',
            shiftTag: 'Kỷ luật bất tuân có trách nhiệm',
            verdict: 'Rất chặt chẽ: đây chính là tiêu chí cổ điển từ Crito của Plato đến Thư từ nhà tù Birmingham (1963) — phản đối luật bất công nhưng vẫn tôn trọng nguyên tắc thượng tôn pháp luật bằng cách chịu trách nhiệm công khai.'
          },
          {
            label: 'B. Chỉ cần động cơ xuất phát từ tình cảm gia đình hoặc niềm tin chân thành là đủ chính đáng.',
            shiftTag: 'Chủ quan hóa chuẩn mực',
            verdict: 'Điểm yếu cần soi xét: động cơ chân thành không đảm bảo tính phổ quát. Nếu mọi niềm tin cá nhân đều đứng trên luật chung mà không có tiêu chí công khai, xung đột giữa các nhóm sẽ không thể phân xử.'
          },
          {
            label: 'C. Không bao giờ được phá luật; chỉ được vận động sửa luật theo đúng quy trình dù phải chờ nhiều thế hệ.',
            shiftTag: 'Pháp trị thuần túy',
            verdict: 'Căng thẳng đạo đức: lập trường này bảo vệ trật tự thể chế nhưng bế tắc trước những sắc lệnh vi phạm phẩm giá con người tức thời khi không còn kênh sửa luật hợp pháp (như dưới chế độ chuyên quyền của Creon).'
          }
        ]
      },
      stances: [
        {
          label: 'Ủng hộ Antigone: Khi luật thành văn vi phạm phẩm giá cơ bản và nghĩa vụ đạo đức phổ quát, lương tâm đứng cao hơn sắc lệnh.',
          premise: 'Tính hợp pháp (legality) không đồng nhất với tính chính đáng (legitimacy).',
          counter: 'Nếu mỗi công dân đều tự viện dẫn “luật bất thành văn” của riêng mình để bỏ qua luật chung sau nội chiến, làm sao thành bang giữ được trật tự và công bằng cho tất cả?',
          r2: [
            {
              label: 'Tinh chỉnh phạm vi: Bất tuân chỉ chính đáng khi công khai, phi bạo lực, nhắm vào sắc lệnh vi phạm phẩm giá tối thiểu và chấp nhận đối diện hậu quả pháp lý.',
              verdict: 'Tinh chỉnh rất sắc bén — tiệm cận tiêu chuẩn bất tuân dân sự có nguyên tắc (từ Socrates trong Crito đến M. L. King Jr. 1963).'
            },
            {
              label: 'Giữ nguyên: Nghĩa vụ đạo đức cơ bản là tuyệt đối và không thể bị trì hoãn vì lý do ổn định chính trị.',
              verdict: 'Lập trường đạo đức nghĩa vụ (deontological) rõ ràng, nhưng cần lưu ý câu hỏi ngược: ai phân xử khi hai “nghĩa vụ tuyệt đối” va chạm nhau?'
            }
          ]
        },
        {
          label: 'Ủng hộ Creon: Sau nội chiến, sự thượng tôn pháp luật chung là điều kiện tối thiểu để bảo vệ toàn bộ cộng đồng.',
          premise: 'Không có trật tự pháp quyền thì không thể bảo vệ bất kỳ quyền gia đình hay tự do cá nhân nào.',
          counter: 'Nhưng Creon không chỉ giữ luật — ông từ chối lắng nghe lời khuyên của con trai Haemon và tiên tri Tiresias, đồng nhất ý chí cá nhân của người cầm quyền với lợi ích thành bang. Thượng tôn pháp luật có đồng nghĩa với độc đoán không?',
          r2: [
            {
              label: 'Điều chỉnh: Ủng hộ thượng tôn pháp luật nhưng phản đối sắc lệnh độc đoán thiếu cơ chế phản biện công khai và thiếu giới hạn nhân đạo.',
              verdict: 'Điều chỉnh cân bằng: tách biệt được “pháp quyền vì công ích” với “chuyên quyền núp bóng trật tự”.'
            },
            {
              label: 'Giữ nguyên: Trong tình trạng khẩn cấp hậu chiến, quyết định dứt khoát của lãnh đạo phải được đặt trên ngoại lệ cá nhân.',
              verdict: 'Nhất quán theo hướng duy trì trật tự khẩn cấp, nhưng để ngỏ rủi ro lạm quyền khi không có giới hạn cho “tình trạng khẩn cấp”.'
            }
          ]
        }
      ]
    },
    {
      id: 'ai_ethics',
      mode: 'interactive_2round',
      primary: false,
      tier: 'Mùa 2 · Tương tác 2 vòng + Elenchus',
      tierCls: 'bg-sky-500/20 text-sky-200 border-sky-400/50',
      title: 'Đạo Đức AI & Trách Nhiệm Giải Trình (Thế kỷ XXI)',
      theme: 'Thuật toán ra quyết định thay con người trong y tế, tuyển dụng và tư pháp: hiệu suất cao có biện minh cho hộp đen thiếu giải trình?',
      action: '🤖 Chơi vụ án Đạo đức AI',
      headerBadge: 'Vụ Án Đương Đại · Triết Học Công Nghệ',
      promptTitle: 'Vòng 1/2 — Nêu lập trường (Đạo đức thuật toán)',
      promptQuote: '“Nếu một hệ thống AI chẩn đoán hoặc chấm điểm rủi ro có độ chính xác trung bình cao hơn con người nhưng không thể giải thích rõ lý do từng quyết định, xã hội có nên cho phép nó ra quyết định ràng buộc không?”',
      factSummary: 'Các mô hình học sâu hiện đại thường đạt hiệu suất thống kê cao nhưng mang tính “hộp đen” (opacity), tạo căng thẳng giữa hiệu quả tổng thể và quyền được giải trình của cá nhân chịu tác động.',
      disputedSummary: 'Tranh luận đương đại: liệu độ chính xác thống kê vượt trội có đủ thay thế yêu cầu minh bạch nguyên nhân (explainability) trong các lĩnh vực rủi ro cao hay không.',
      editionFooter: 'Tham khảo khung đạo đức AI: Nguyên tắc Minh bạch, Giải trình và Giám sát của con người (Human-in-the-loop).',
      claimEvidence: [
        {
          tag: 'FACT',
          claim: 'Các hệ thống học sâu hiện đại thường có tính “hộp đen” (opacity), gây khó khăn cho việc truy nguyên lý do từng quyết định đơn lẻ.',
          evidence: 'Stanford Encyclopedia of Philosophy — Ethics of Artificial Intelligence and Robotics (mục Transparency & Opacity).',
          sourceUrl: 'https://plato.stanford.edu/entries/ethics-ai/'
        },
        {
          tag: 'FRAMEWORK',
          claim: 'Khung đạo đức AI quốc tế yêu cầu tính giải trình (explainability), trách nhiệm giải trình (accountability) và quyền khiếu nại với con người trong lĩnh vực rủi ro cao.',
          evidence: 'UNESCO (2021) — *Recommendation on the Ethics of Artificial Intelligence* (nguyên tắc Transparency, Explainability & Human Oversight).',
          sourceUrl: 'https://www.unesco.org/en/artificial-intelligence/recommendation-ethics'
        }
      ],
      sources: [
        { label: '🔗 Stanford Encyclopedia — Ethics of AI & Robotics', url: 'https://plato.stanford.edu/entries/ethics-ai/' },
        { label: '🔗 UNESCO — Recommendation on the Ethics of AI', url: 'https://www.unesco.org/en/artificial-intelligence/recommendation-ethics' }
      ],
      round3Challenge: {
        title: 'Vòng 3/3 — Thử thách Giải trình & Phân bổ Trách nhiệm Pháp lý',
        prompt: 'Khi một hệ thống AI chẩn đoán y khoa hoặc chấm điểm tín dụng đưa ra quyết định sai gây thiệt hại nghiêm trọng dù có độ chính xác trung bình 96%, ai phải chịu trách nhiệm giải trình cuối cùng?',
        choices: [
          {
            label: 'A. Chia trách nhiệm theo chuỗi: nhà phát triển (dữ liệu & kiểm thử thiên lệch), đơn vị triển khai (giám sát con người) và cơ chế khiếu nại cho người chịu tác động.',
            shiftTag: 'Quản trị giải trình đa tầng',
            verdict: 'Chuẩn mực vững vàng: phù hợp với Khuyến nghị Đạo đức AI của UNESCO (2021) — độ chính xác thống kê không bao giờ xóa bỏ quyền được giải thích và khiếu nại của cá nhân rơi vào nhóm 4% sai sót.'
          },
          {
            label: 'B. Miễn trách nhiệm cho tổ chức triển khai nếu thuật toán đã đạt độ chính xác trung bình cao hơn con người.',
            shiftTag: 'Thực dụng thống kê cực đoan',
            verdict: 'Rủi ro nghiêm trọng: điều này biến nhóm thiểu số chịu sai sót hệ thống thành “chi phí chấp nhận được” và triệt tiêu động lực phát hiện thiên lệch dữ liệu (algorithmic bias).'
          },
          {
            label: 'C. Cấm hoàn toàn mọi mô hình AI học sâu trong các lĩnh vực có tác động pháp lý hoặc y tế.',
            shiftTag: 'Phòng ngừa tuyệt đối',
            verdict: 'Cần cân nhắc chi phí cơ hội: cấm tuyệt đối tránh được rủi ro hộp đen nhưng có thể bỏ lỡ lợi ích cứu người khi AI đóng vai trò công cụ hỗ trợ (human-in-the-loop) có kiểm định độc lập.'
          }
        ]
      },
      stances: [
        {
          label: 'Cho phép áp dụng nếu độ chính xác thực nghiệm vượt trội con người — cứu được nhiều người hơn là tiêu chuẩn đạo đức cao nhất.',
          premise: 'Kết quả thực tế tổng thể (vị lợi) quan trọng hơn khả năng giải thích từng bước nội bộ của thuật toán.',
          counter: 'Nếu mô hình chính xác 95% trên toàn dân số nhưng sai lệch hệ thống ở một nhóm thiểu số mà không ai giải thích hay khiếu nại được, nạn nhân sẽ mất hoàn toàn quyền tự vệ trước quyết định sai.',
          r2: [
            {
              label: 'Thu hẹp phạm vi: Chỉ dùng AI hộp đen ở vai trò hỗ trợ tham khảo (human-in-the-loop) kèm kiểm toán thiên kiến độc lập, không giao quyền quyết định cuối cùng.',
              verdict: 'Tinh chỉnh rất vững: dung hòa được lợi ích độ chính xác với cơ chế bảo vệ quyền khiếu nại và trách nhiệm pháp lý của con người.'
            },
            {
              label: 'Tạm hoãn (Aporia): Hiệu suất thống kê và quyền giải trình cá nhân xung đột thực sự — cần đặt ngưỡng rủi ro riêng cho từng lĩnh vực thay vì trả lời có/không tuyệt đối.',
              verdict: 'Aporia chín chắn: bạn nhận diện đúng xung đột giá trị giữa tối ưu vị lợi và công bằng quy trình, sẵn sàng đưa luận đề này vào Phòng Elenchus 7 bước để kiểm định sâu hơn.'
            }
          ]
        },
        {
          label: 'Cấm dùng AI hộp đen cho quyết định ràng buộc (y tế, tư pháp, tín dụng) nếu không giải trình được căn cứ bằng ngôn ngữ con người kiểm tra được.',
          premise: 'Mọi quyết định tác động sâu đến quyền và sinh mạng con người phải có chủ thể chịu trách nhiệm và khả năng phản biện công bằng.',
          counter: 'Ngay cả bác sĩ hay thẩm phán con người cũng thường dựa vào trực giác khó giải trình đầy đủ và mang thiên kiến ẩn. Phải chăng ta đang đặt tiêu chuẩn khắt khe hơn cho máy mà bỏ qua sai sót của con người?',
          r2: [
            {
              label: 'Điều chỉnh: Áp dụng cùng tiêu chuẩn kiểm chứng công bằng cho cả người và AI — bắt buộc công khai bằng chứng sai số theo nhóm và có quy trình phúc thẩm.',
              verdict: 'Lập luận nhất quán và tránh được ngụy biện tiêu chuẩn kép (Special Pleading) giữa con người và thuật toán.'
            },
            {
              label: 'Giữ nguyên: Với con người ta có thể truy cứu trách nhiệm pháp lý và đạo đức cá nhân, còn thuật toán hộp đen làm mờ trách nhiệm giải trình.',
              verdict: 'Lập trường nhấn mạnh trách nhiệm giải trình (accountability) rất rõ ràng — trọng tâm không chỉ là độ chính xác mà là cấu trúc trách nhiệm xã hội.'
            }
          ]
        }
      ]
    },
    {
      id: 'confucius_sheep',
      order: 5,
      status: 'playable',
      tier: 'Vụ Án Á Đông · 10 phút',
      tierCls: 'bg-rose-950/75 text-rose-200 border-rose-400/50',
      title: 'Người Cha Trộm Cừu — Luật Pháp vs. Tình Thân (Á Đông)',
      theme: 'Luận Ngữ XIII.18 (Khổng Tử) vs. Hàn Phi Tử: khi cha trộm cừu, người con nên tố cáo để giữ phép công hay che giấu vì tình thân? Đặt song song với Crito & Antigone.',
      action: '▶ Mở Vụ Án Á Đông (3 Vòng)',
      headerBadge: 'Vụ Án Á Đông · Đạo Đức & Pháp Luật So Sánh',
      promptTitle: 'Vòng 1/2 — Nêu lập trường (Luận Ngữ XIII.18 vs. Hàn Phi Tử)',
      promptQuote: '“Diệp Công nói với Khổng Tử: ‘Ở quê tôi có người chính trực, cha trộm cừu mà con ra làm chứng tố cáo.’ Khổng Tử đáp: ‘Người chính trực ở quê tôi khác thế: cha che cho con, con che cho cha — sự chính trực nằm ngay trong đó.’ Hàn Phi Tử sau này phản bác gay gắt lập trường này. Theo bạn, người con nên chọn phía nào?”',
      factSummary: 'Cuộc tranh luận giữa Khổng Tử (Luận Ngữ XIII.18) và Hàn Phi Tử (thiên Ngũ Đố) là một trong những tình huống đạo đức–pháp lý kinh điển nhất của tư tưởng Á Đông, tương ứng trực tiếp với xung đột trong Crito và Antigone ở Hy Lạp cổ đại.',
      disputedSummary: 'Tranh luận triết học mở: liệu nghĩa vụ gia đình có thể đứng trên pháp luật công cộng hay không, và nhà nước pháp quyền hiện đại giải quyết xung đột này bằng cơ chế nào.',
      editionFooter: 'Tham khảo: Luận Ngữ XIII.18 (Chinese Text Project) · Hàn Phi Tử Ch. 49 (Columbia AFE).',
      claimEvidence: [
        {
          tag: 'PRIMARY_SOURCE',
          claim: 'Khổng Tử cho rằng sự chính trực (trực) gắn liền với lòng tin cậy cốt lõi trong gia đình (“cha che cho con, con che cho cha”), không nên ép người con phá hủy quan hệ huyết thống để lấy danh tiếng công chính.',
          evidence: 'Luận Ngữ (Analects), thiên Tử Lộ XIII.18.',
          sourceUrl: 'https://ctext.org/analects/zi-lu'
        },
        {
          tag: 'PRIMARY_SOURCE',
          claim: 'Hàn Phi Tử phản bác rằng nếu khuyến khích bao che cho người thân thì pháp luật sẽ sụp đổ, còn nếu trừng phạt người con tố cáo thì không ai dám bảo vệ công lý — cho thấy mâu thuẫn giữa tình riêng và phép công.',
          evidence: 'Hàn Phi Tử (Han Feizi), thiên 49 Ngũ Đố (The Five Vermin).',
          sourceUrl: 'https://www-1.gsb.columbia.edu/main_pop/ps/ps_china-hanfei-five-vermin.htm'
        }
      ],
      sources: [
        { label: '🔗 Luận Ngữ XIII.18 — Chinese Text Project', url: 'https://ctext.org/analects/zi-lu' },
        { label: '🔗 Hàn Phi Tử (Ngũ Đố) — Columbia University AFE', url: 'https://www-1.gsb.columbia.edu/main_pop/ps/ps_china-hanfei-five-vermin.htm' }
      ],
      round3Challenge: {
        title: 'Vòng 3/3 — Thử thách Phản Ví Dụ: Ranh Giới Của Sự Bao Che',
        prompt: 'Giả sử người cha không chỉ trộm một con cừu mà chuẩn bị thực hiện hành vi gây nguy hiểm trực tiếp đến tính mạng nhiều người vô tội. Nguyên tắc “con che cho cha” của bạn lúc này sẽ xử lý ra sao?',
        choices: [
          {
            label: 'A. Phân tầng theo mức độ gây hại: pháp luật hiện đại miễn nghĩa vụ bắt buộc tố giác người thân ở lỗi nhẹ (quyền từ chối làm chứng), nhưng bắt buộc ngăn chặn khi có nguy hại nghiêm trọng đến tính mạng hoặc an toàn cộng đồng.',
            shiftTag: 'Phân tầng nghĩa vụ theo mức độ gây hại',
            verdict: 'Lập trường cân bằng và chặt chẽ nhất: bảo vệ được nền tảng tin cậy gia đình như Khổng Tử lo ngại, đồng thời giữ ranh giới bảo vệ người vô tội và tính nghiêm minh của pháp luật.'
          },
          {
            label: 'B. Giữ tuyệt đối: dù tội nặng đến đâu, con cái vẫn không bao giờ được tố cáo cha mẹ.',
            shiftTag: 'Đạo đức quan hệ tuyệt đối',
            verdict: 'Chịu áp lực phản ví dụ cực mạnh: nếu đặt tình thân lên trên cả sinh mạng người vô tội khác, đạo đức gia đình có nguy cơ biến thành chủ nghĩa bè phái và đồng lõa với cái ác.'
          },
          {
            label: 'C. Trừng phạt hình sự mọi hành vi không tố giác người thân dù là vi phạm rất nhỏ để giữ kỷ cương tuyệt đối.',
            shiftTag: 'Pháp trị cưỡng chế tuyệt đối',
            verdict: 'Rủi ro xói mòn xã hội: ép công dân tố giác người thân ở mọi lỗi nhỏ phá vỡ lòng tin cốt lõi trong gia đình — lý do khiến nhiều bộ luật tố tụng hình sự hiện đại đều có điều khoản miễn trừ lời khai người thân.'
          }
        ]
      },
      stances: [
        {
          label: 'Ủng hộ Khổng Tử: Không nên tố cáo cha, mà nên khuyên nhủ cha trả lại cừu và sửa sai trong gia đình.',
          premise: 'Gia đình là nền tảng đạo đức đầu tiên của xã hội; nếu nhà nước buộc con cái tố cáo cha mẹ, lòng tin tối thiểu giữa người với người sẽ tan vỡ.',
          counter: 'Nếu người cha không nghe lời khuyên và tiếp tục trộm cắp của hàng xóm nghèo, sự im lặng của người con có đang đẩy thiệt hại sang người vô tội để đổi lấy sự êm ấm cho gia đình mình không?',
          r2: [
            {
              label: 'Thu hẹp phạm vi: Không chủ động tố giác công khai ở sai phạm nhỏ nhưng phải tìm cách bồi hoàn cho nạn nhân; nếu cha tái phạm hoặc gây hại nghiêm trọng thì phải báo cơ quan chức năng.',
              verdict: 'Điều chỉnh rất thực tế: dung hòa được trách nhiệm với nạn nhân, nghĩa vụ sửa sai trong gia đình và giới hạn của pháp luật.'
            },
            {
              label: 'Tạm hoãn (Aporia): Xung đột giữa hiếu đạo và công lý là bế tắc đạo đức thực sự — không thể giải quyết bằng một quy tắc cứng duy nhất cho mọi tình huống.',
              verdict: 'Aporia sâu sắc: bạn nhận diện đúng căng thẳng giữa đạo đức quan hệ (relational ethics) và công lý phổ quát (universal justice).'
            }
          ]
        },
        {
          label: 'Ủng hộ Hàn Phi Tử: Pháp luật phải bình đẳng với mọi người, không thể có ngoại lệ vì quan hệ máu mủ.',
          premise: 'Nếu ai cũng bao che cho người thân thì pháp luật sẽ mất hiệu lực và người ngay thẳng chịu thiệt.',
          counter: 'Trong thực tế pháp luật hiện đại, rất nhiều quốc gia cho phép người thân có “quyền từ chối làm chứng chống lại cha mẹ/vợ chồng” (spousal/familial privilege) đối với tội ít nghiêm trọng. Phải chăng pháp luật tốt cũng cần giới hạn quyền can thiệp vào tình thân?',
          r2: [
            {
              label: 'Điều chỉnh: Giữ nguyên tắc pháp luật công bằng trong xét xử (tòa án không thiên vị), nhưng không ép buộc con cái phải tự tay tố cáo cha ở các lỗi tài sản nhỏ.',
              verdict: 'Phân tách xuất sắc giữa “nghĩa vụ xét xử công minh của tòa án” và “nghĩa vụ tố giác cá nhân của người thân” — tháo gỡ trực tiếp mâu thuẫn của Hàn Phi Tử.'
            },
            {
              label: 'Giữ nguyên: Bất kỳ sự miễn trừ nào theo quan hệ gia đình đều mở kẽ hở cho tham nhũng và bao che quyền lực.',
              verdict: 'Lập trường nhất quán cao về pháp trị — đặc biệt mạnh khi áp dụng vào bối cảnh công vụ và chống tham nhũng.'
            }
          ]
        }
      ]
    }
  ];

  const registry = new Map();
  DEFAULT_CASES.forEach((c) => registry.set(c.id, c));

  const CaseManager = {
    listCases() {
      return Array.from(registry.values());
    },
    getCase(id) {
      return registry.get(id) || null;
    },
    registerCase(caseDef) {
      if (!caseDef || typeof caseDef.id !== 'string' || !caseDef.id.trim()) {
        throw new Error('Case definition must include a non-empty string id.');
      }
      registry.set(caseDef.id, caseDef);
      return caseDef;
    }
  };

  global.ATHENS_CASES_REGISTRY = DEFAULT_CASES;
  global.ATHENS_CASE_MANAGER = CaseManager;
})(typeof window !== 'undefined' ? window : globalThis);
