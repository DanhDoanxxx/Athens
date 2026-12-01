/**
 * ATHENS Studio — Dữ Liệu Chế Độ Đảo Vai (REVERSE_SCENARIOS)
 * Tách module từ src/app.js.
 */
(function (global) {
  'use strict';

    const REVERSE_SCENARIOS = {
      euthyphro: {
        id: 'euthyphro',
        shortTitle: 'Euthyphro',
        name: 'Euthyphro — Thầy bói trước Stoa Basileios',
        charId: 'euthyphro',
        labels: ['primary_source', 'reconstruction'],
        sourceIds: ['plato_euthyphro'],
        cite: 'Plato, Euthyphro 5d–11b (dàn dựng tương tác)',
        goal: 'Giúp Euthyphro tự nhận ra khoảng trống giữa “ví dụ cụ thể / sự yêu thích của thần” và bản chất của điều sùng đạo (hosiotes) bằng câu hỏi khai mở.',
        openingClaim: '“Tôi am hiểu việc thần linh hơn mọi người! Lòng sùng đạo chính là những gì các vị thần yêu thích — ví như việc tôi đang kiện cha mình vì tội làm chết người làm thuê. Zeus cũng từng trói cha mình là Cronos đấy thôi!”',
        turns: [
          {
            focusLabel: 'Lượt 1/3 · Phân biệt ví dụ vs. định nghĩa chung',
            pedagogyNote: 'Cơ chế Elenchus: tách biệt một ví dụ cụ thể với tiêu chuẩn phổ quát (điều kiện cần và đủ) để có thể kiểm định định nghĩa một cách khách quan.',
            targetKeywords: ['định nghĩa', 'ví dụ', 'điểm chung', 'đặc tính', 'bản chất', 'mọi hành động', 'tiêu chuẩn', 'chỉ là một'],
            choices: [
              {
                kind: 'socratic_open',
                text: 'Tôi hiểu anh đang nêu một trường hợp cụ thể rất mạnh. Nhưng bên cạnh ví dụ kiện cha ấy, đặc tính chung nào khiến MỌI hành động sùng đạo đều được gọi là sùng đạo?'
              },
              {
                kind: 'leading_trap',
                text: 'Chẳng phải việc lấy ví dụ Zeus đánh cha để biện minh kiện cha mình là quá vô lý và bất hiếu sao, đúng chứ?'
              },
              {
                kind: 'ad_hominem',
                text: 'Anh chỉ là kẻ tự phụ khoe khoang hiểu thần linh chứ thực chất chẳng biết gì về đạo đức cả!'
              },
              {
                kind: 'lecturing',
                text: 'Anh sai rồi. Định nghĩa là phải nêu đặc tính phổ quát chứ không được kể ví dụ. Anh nên rút đơn kiện đi.'
              }
            ],
            responses: {
              socratic_open: {
                expr: 'calm',
                text: '“Ừm… anh nói cũng có lý, tôi vừa nêu một ví dụ hơn là tiêu chuẩn chung. Được thôi, vậy tôi định nghĩa rõ hơn: điều gì được các vị thần yêu thích thì là sùng đạo; điều gì các thần ghét thì là bất kính.”'
              },
              leading_trap: {
                expr: 'sharp',
                text: '“Khoan đã! Anh đang gài chữ ‘bất hiếu’ vào miệng tôi đấy! Anh đâu có hỏi để hiểu — anh đang ép tôi nhận lỗi bằng một câu hỏi gài bẫy.”'
              },
              ad_hominem: {
                expr: 'furious',
                text: '“Nếu anh chỉ đứng đây công kích nhân cách tôi thì cuộc nói chuyện chấm dứt tại đây. Sỉ nhục tôi không chứng minh được định nghĩa của tôi sai!”'
              },
              lecturing: {
                expr: 'sharp',
                text: '“Anh bảo tôi sai nhưng anh đâu có chỉ ra mâu thuẫn nào từ chính lời tôi nói! Thuyết giảng suông như thế thì ai chẳng làm được.”'
              }
            }
          },
          {
            focusLabel: 'Lượt 2/3 · Kiểm tra tính nhất quán khi các thần bất đồng',
            pedagogyNote: 'Cơ chế Elenchus: dùng chính tiền đề đối phương thừa nhận (thần thoại các thần bất đồng) để rút ra mâu thuẫn nội tại mà không cần áp đặt quan điểm ngoài.',
            targetKeywords: ['bất đồng', 'tranh cãi', 'khác nhau', 'mâu thuẫn', 'vừa thích vừa ghét', 'các thần', 'đồng thuận', 'tất cả'],
            choices: [
              {
                kind: 'socratic_open',
                text: 'Nếu lòng sùng đạo là điều thần linh yêu thích, vậy theo chính thần thoại anh vừa nhắc, khi các vị thần bất đồng và tranh cãi nhau về cùng một việc, việc đó sẽ vừa sùng đạo vừa bất kính sao?'
              },
              {
                kind: 'leading_trap',
                text: 'Thần linh trong thần thoại đánh nhau suốt ngày, vậy chẳng phải định nghĩa của anh đã sụp đổ hoàn toàn rồi sao?'
              },
              {
                kind: 'closed_binary',
                text: 'Anh chỉ cần trả lời Có hoặc Không thôi: các vị thần có hoàn toàn nhất trí trong mọi chuyện không?'
              },
              {
                kind: 'lecturing',
                text: 'Vì các thần hay bất đồng nên anh bắt buộc phải sửa định nghĩa thành “điều TẤT CẢ các thần đều yêu thích” mới hợp logic.'
              }
            ],
            responses: {
              socratic_open: {
                expr: 'sweating',
                text: '“Chà… câu hỏi đó buộc tôi phải dừng lại. Đúng là các thần hay bất đồng về điều công bằng hay xấu xa. Vậy tôi thu hẹp định nghĩa lại: điều sùng đạo là điều được TẤT CẢ các vị thần cùng yêu thích!”'
              },
              leading_trap: {
                expr: 'sharp',
                text: '“Đừng vội tuyên bố tôi sụp đổ! Nếu anh muốn hỏi nghiêm túc, hãy để tôi tự xem xét hệ quả thay vì ép tôi gật đầu.”'
              },
              closed_binary: {
                expr: 'sharp',
                text: '“Ép tôi trả lời Có hay Không cụt lủn như thế không công bằng! Có những việc các thần đồng thuận, có những việc tranh cãi — anh phải hỏi rõ điểm nào chứ đừng đóng khung nhị phân!”'
              },
              lecturing: {
                expr: 'calm',
                text: '“Anh tự sửa hộ tôi mất rồi — vậy là định nghĩa của anh chứ đâu còn là kết quả tôi tự rút ra qua suy xét nữa?”'
              }
            }
          },
          {
            focusLabel: 'Lượt 3/3 · Thế lưỡng nan Euthyphro (10a)',
            pedagogyNote: 'Cơ chế Elenchus: phân biệt quan hệ nhân–quả với thuộc tính hệ quả (Lưỡng nan Euthyphro 10a) để kiểm tra xem chuẩn đạo đức có nền tảng độc lập hay chỉ là ý chí tùy tiện.',
            targetKeywords: ['vì nó', 'tự nó', 'được yêu', 'trước', 'nguyên nhân', 'lý do', 'tùy tiện', 'độc lập'],
            choices: [
              {
                kind: 'socratic_open',
                text: 'Giả sử mọi vị thần đều đồng thuận yêu một hành động. Vậy hành động ấy được các thần yêu VÌ bản thân nó đã sùng đạo, hay nó trở nên sùng đạo CHỈ VÌ được các thần yêu thích?'
              },
              {
                kind: 'leading_trap',
                text: 'Rõ ràng là thần yêu nó vì nó tốt sẵn rồi — anh thừa nhận là ý muốn thần linh không phải thước đo cuối cùng đi!'
              },
              {
                kind: 'ad_hominem',
                text: 'Tôi thấy anh cứ xoay định nghĩa liên tục để né tránh sự thật rằng anh chẳng hiểu gì cả.'
              },
              {
                kind: 'lecturing',
                text: 'Nếu nó tốt vì được yêu thì đạo đức thành tùy tiện; còn nếu được yêu vì nó tốt thì tiêu chuẩn nằm ngoài thần. Vậy là anh thua rồi.'
              }
            ],
            responses: {
              socratic_open: {
                expr: 'sweating',
                text: '“Khoan đã… nếu tôi đáp ‘vì nó sùng đạo nên mới được yêu’, thì ‘được các thần yêu’ chỉ là hệ quả chứ chưa phải bản chất của sùng đạo! Mọi định nghĩa của tôi cứ chạy vòng tròn như tượng Daedalus vậy… Có lẽ tôi thực sự cần xem lại từ đầu.”'
              },
              leading_trap: {
                expr: 'sharp',
                text: '“Anh lại thúc ép tôi nhận câu trả lời anh muốn rồi! Tôi sẽ không thừa nhận dưới áp lực kiểu đó đâu.”'
              },
              ad_hominem: {
                expr: 'furious',
                text: '“Thôi đủ rồi! Anh chỉ muốn hạ bệ tôi chứ không hề muốn cùng tìm hiểu lòng sùng đạo là gì.”'
              },
              lecturing: {
                expr: 'calm',
                text: '“Anh vừa tự hỏi vừa tự tuyên bố thắng cuộc rồi — nếu anh đã biết hết thì sao còn hỏi tôi làm gì?”'
              }
            }
          }
        ]
      },
      meletus: {
        id: 'meletus',
        shortTitle: 'Meletus',
        name: 'Meletus — Nguyên đơn tại Heliaia',
        charId: 'meletus',
        labels: ['primary_source', 'reconstruction'],
        sourceIds: ['plato_apol_24c', 'plato_apol_26b'],
        cite: 'Plato, Apology 24c–27e (dàn dựng tương tác)',
        goal: 'Dùng câu hỏi khai mở để bộc lộ lỗi khái quát hóa tuyệt đối và mâu thuẫn nội tại trong cáo buộc của Meletus mà không xúc phạm nguyên đơn.',
        openingClaim: '“Tôi đã suy nghĩ rất kỹ về giáo dục thanh niên! Luật pháp và TẤT CẢ công dân Athens đều làm thanh niên tốt lên — duy chỉ một mình Socrates làm băng hoại họ, lại còn hoàn toàn không tin có thần linh nào!”',
        turns: [
          {
            focusLabel: 'Lượt 1/3 · Kiểm tra lượng từ tuyệt đối bằng phép loại suy',
            pedagogyNote: 'Cơ chế Elenchus: dùng tương tự quen thuộc (huấn luyện ngựa — craft analogy) để kiểm chứng xem một khẳng định tuyệt đối (“tất cả làm tốt, duy một người làm hại”) có hợp lý trong thực tế không.',
            targetKeywords: ['tất cả', 'một mình', 'ngựa', 'chuyên môn', 'bậc thầy', 'huấn luyện', 'số ít', 'ai cũng', 'ví dụ'],
            choices: [
              {
                kind: 'socratic_open',
                text: 'Anh rất quan tâm tới việc nuôi dưỡng thanh niên. Nhưng hãy thử phép so sánh này: với loài ngựa hay bất kỳ nghề chuyên môn nào, có phải TẤT CẢ mọi người đều huấn luyện giỏi và chỉ duy nhất một người làm hỏng không?'
              },
              {
                kind: 'leading_trap',
                text: 'Nói tất cả người Athens đều giỏi dạy thanh niên còn một mình Socrates làm hỏng — anh không thấy câu đó quá ngớ ngẩn sao?'
              },
              {
                kind: 'ad_hominem',
                text: 'Anh chỉ là tay thi sĩ trẻ vô danh đi kiện để nổi tiếng, anh biết gì về giáo dục thanh niên!'
              },
              {
                kind: 'lecturing',
                text: 'Lập luận của anh mắc lỗi khái quát hóa quá đà. Chỉ số ít người có chuyên môn mới dạy tốt được, còn đám đông thì không.'
              }
            ],
            responses: {
              socratic_open: {
                expr: 'sweating',
                text: '“Ờ… với ngựa thì đúng là chỉ số ít người huấn luyện lành nghề mới làm chúng tốt lên… nhưng với con người ở Athens thì khác, Socrates vẫn cố tình làm hỏng thanh niên bằng những lời dạy nguy hiểm!”'
              },
              leading_trap: {
                expr: 'accusatory',
                text: '“Tôi không thấy ngớ ngẩn chút nào! Anh đang chế giễu toàn thể công dân ngồi trên khán đài này đấy à?”'
              },
              ad_hominem: {
                expr: 'furious',
                text: '“Thưa các bồi thẩm viên, hãy xem cách ông ta công kích tuổi tác và danh tiếng của tôi thay vì trả lời cáo trạng!”'
              },
              lecturing: {
                expr: 'accusatory',
                text: '“Ông đừng lên lớp tôi về logic nữa! Ông cứ trả lời trước tòa xem ông có cố tình làm hỏng thanh niên không?”'
              }
            }
          },
          {
            focusLabel: 'Lượt 2/3 · Phân biệt cố ý vs. vô ý gây hại',
            pedagogyNote: 'Cơ chế Elenchus: truy ngược động cơ hợp lý từ hệ quả trực tiếp (ai sống gần người xấu đều chịu rủi ro bị hại lại) để buộc nguyên đơn phân biệt lỗi cố ý với thiếu hiểu biết.',
            targetKeywords: ['cố ý', 'vô ý', 'vô tình', 'chỉ dạy', 'gây hại', 'hàng xóm', 'bị hại lại', 'người xấu'],
            choices: [
              {
                kind: 'socratic_open',
                text: 'Nếu một người làm những người sống quanh mình trở nên xấu đi thì chính họ có nguy cơ bị hại ngược lại. Vậy nếu việc làm hỏng thanh niên xảy ra do vô tình chứ không cố ý, cách xử lý phù hợp là chỉ dạy hay đưa ra tòa trừng phạt?'
              },
              {
                kind: 'leading_trap',
                text: 'Chẳng ai ngu gì mà cố tình biến người quanh mình thành kẻ xấu cả — anh thừa nhận mình vu khống đi chứ?'
              },
              {
                kind: 'ad_hominem',
                text: 'Anh chưa bao giờ mở lời khuyên bảo ai, chứng tỏ anh chỉ ôm lòng thù hận cá nhân!'
              },
              {
                kind: 'scope_shift',
                text: 'Khoan đã, trước khi bàn chuyện cố ý hay vô ý, anh đã đóng bao nhiêu thuế và phục vụ quân ngũ ở trận nào cho Athens chưa?'
              }
            ],
            responses: {
              socratic_open: {
                expr: 'sweating',
                text: '“Khó nói lắm… nếu vô tình thì đáng chỉ dạy thật, nhưng tôi tin ông ta làm hỏng họ thông qua việc dạy họ không tin vào bất kỳ vị thần nào hết — ông ta hoàn toàn vô thần!”'
              },
              leading_trap: {
                expr: 'accusatory',
                text: '“Tôi không vu khống! Con người đầy lúc vẫn làm điều gây hại vì kiêu ngạo hoặc lợi ích riêng — anh đừng bẻ chữ tôi!”'
              },
              ad_hominem: {
                expr: 'furious',
                text: '“Gán ghép động cơ thù hận cho tôi không xóa được lời cáo buộc trước tòa đâu!”'
              },
              scope_shift: {
                expr: 'sharp',
                text: '“Chuyện thuế má hay quân ngũ của tôi đâu có liên quan đến cáo trạng đang xét! Ông đang đánh lạc hướng sang chuyện khác thay vì trả lời câu hỏi về thanh niên.”'
              }
            }
          },
          {
            focusLabel: 'Lượt 3/3 · Đối chiếu mâu thuẫn vô thần vs. Daimonia',
            pedagogyNote: 'Cơ chế Elenchus: đặt hai mệnh đề trong chính bản cáo trạng cạnh nhau (tin thần sự mới vs. vô thần hoàn toàn) để bộc lộ mâu thuẫn logic trực tiếp.',
            targetKeywords: ['daimonion', 'daimonia', 'thần sự', 'mâu thuẫn', 'vô thần', 'cáo trạng', 'chuyện ngựa', 'tin vào thần'],
            choices: [
              {
                kind: 'socratic_open',
                text: 'Trong cáo trạng anh ký tên, anh tố tôi tin và du nhập “các thực thể thần sự mới” (daimonia). Làm sao một người có thể tin vào các việc thuộc về thần (daimonia) mà đồng thời lại hoàn toàn không tin có thần linh nào?'
              },
              {
                kind: 'leading_trap',
                text: 'Anh vừa tự vả vào mặt mình rồi đấy, chẳng phải bản cáo trạng của anh là một trò đùa sao?'
              },
              {
                kind: 'ad_hominem',
                text: 'Anh thậm chí còn không đọc kỹ lá đơn kiện do Anytus viết hộ cho mình phải không?'
              },
              {
                kind: 'lecturing',
                text: 'Tin vào daimonia mà bảo vô thần là tự mâu thuẫn P và không-P. Cáo trạng này vô hiệu về mặt logic.'
              }
            ],
            responses: {
              socratic_open: {
                expr: 'sweating',
                text: '“…Khoan đã… đúng là bản cáo trạng ghi du nhập daimonia mới, còn tôi vừa nói hoàn toàn vô thần… Hai mệnh đề đó… quả thực đang đá nhau. Tôi cần phải định nghĩa lại rõ hơn ý mình nói ‘không thừa nhận các vị thần thành bang’…”'
              },
              leading_trap: {
                expr: 'furious',
                text: '“Đừng giễu cợt tòa án! Ý tôi là ông không tôn thờ các vị thần truyền thống của Athens, chứ anh đừng chơi chữ gài bẫy tôi!”'
              },
              ad_hominem: {
                expr: 'furious',
                text: '“Anh đang bôi nhọ tôi trước bồi thẩm đoàn! Đó không phải câu hỏi về nội dung vụ án.”'
              },
              lecturing: {
                expr: 'sharp',
                text: '“Ông cứ đọc thuộc lòng quy tắc logic đi, còn tôi nói tới các vị thần của thành bang Athens!”'
              }
            }
          }
        ]
      },
      thrasymachus: {
        id: 'thrasymachus',
        shortTitle: 'Thrasymachus',
        name: 'Thrasymachus — Nhà hùng biện (Republic I)',
        charId: 'thrasymachus',
        labels: ['primary_source', 'interpretation'],
        sourceIds: ['plato_rep_1'],
        cite: 'Plato, Republic I 338c–344c (đối thoại triết học của Plato)',
        goal: 'Chất vấn luận đề “Công lý là lợi ích của kẻ mạnh” bằng cách kiểm tra khả năng sai lầm của kẻ cầm quyền và bản chất nghệ thuật cai trị.',
        openingClaim: '“Đừng nói mấy lời đạo lý viển vông nữa! Công lý chẳng qua là lợi ích của kẻ mạnh hơn. Ở bất kỳ thành bang nào, phe cầm quyền đặt ra luật pháp có lợi cho chính họ, rồi tuyên bố tuân theo luật ấy là công chính!”',
        turns: [
          {
            focusLabel: 'Lượt 1/3 · Khả năng sai lầm của kẻ cầm quyền',
            pedagogyNote: 'Cơ chế Elenchus: kiểm tra giới hạn nhận thức của chủ thể (kẻ mạnh vẫn có thể mắc sai lầm) trước khi đối chiếu với định nghĩa của chính họ.',
            targetKeywords: ['sai lầm', 'nhầm', 'tính sai', 'tính toán', 'có hại', 'không phải lúc nào', 'mắc lỗi'],
            choices: [
              {
                kind: 'socratic_open',
                text: 'Tôi hiểu anh đang nhìn thẳng vào cách quyền lực viết ra luật pháp. Nhưng anh có cho rằng kẻ cầm quyền là không bao giờ sai lầm, hay đôi khi họ cũng tính nhầm và ban hành luật gây hại cho chính lợi ích của mình?'
              },
              {
                kind: 'leading_trap',
                text: 'Kẻ cầm quyền suốt ngày mắc sai lầm ngớ ngẩn, vậy chẳng phải thuyết của anh hoàn toàn vô nghĩa sao?'
              },
              {
                kind: 'ad_hominem',
                text: 'Chỉ có kẻ bợ đỡ bạo chúa mới nói ra thứ triết lý tàn nhẫn rằng kẻ mạnh luôn đúng!'
              },
              {
                kind: 'lecturing',
                text: 'Anh nhầm rồi. Công lý phải bảo vệ kẻ yếu chứ không thể là công cụ của kẻ mạnh được.'
              }
            ],
            responses: {
              socratic_open: {
                expr: 'calm',
                text: '“Hừm, hỏi thẳng vào vấn đề đấy. Tất nhiên là con người cầm quyền cũng có lúc tính toán sai và ra đạo luật bất lợi cho chính họ — tôi thừa nhận điều đó. Thế thì sao?”'
              },
              leading_trap: {
                expr: 'sharp',
                text: '“Anh đang bóp méo lập luận của tôi rồi vội kết luận! Tôi có bảo ai cầm quyền cũng thông minh tuyệt đối đâu?”'
              },
              ad_hominem: {
                expr: 'furious',
                text: '“Đừng gán nhãn đạo đức cho tôi! Phân tích thực tế quyền lực không có nghĩa là tôi đi bợ đỡ ai!”'
              },
              lecturing: {
                expr: 'sharp',
                text: '“Nghe như bài thuyết giáo cho trẻ con! Anh lấy cơ sở nào chứng minh công lý sinh ra để bảo vệ kẻ yếu?”'
              }
            }
          },
          {
            focusLabel: 'Lượt 2/3 · Bộc lộ mâu thuẫn giữa “tuân luật” và “lợi ích kẻ mạnh”',
            pedagogyNote: 'Cơ chế Elenchus: kết hợp 2 tiền đề đã được đồng thuận (phải tuân luật + kẻ mạnh đôi khi ra luật có hại cho mình) để người đối thoại tự thấy mâu thuẫn.',
            targetKeywords: ['tuân theo', 'mâu thuẫn', 'bất lợi', 'gây hại', 'đồng thời', 'cả hai', 'xung đột'],
            choices: [
              {
                kind: 'socratic_open',
                text: 'Nếu tuân theo luật kẻ cầm quyền đặt ra là công chính, mà kẻ cầm quyền lại có thể ra đạo luật gây hại cho chính mình — vậy khi người dân tuân theo đạo luật sai đó, công lý hóa ra lại là làm điều GÂY HẠI cho kẻ mạnh sao?'
              },
              {
                kind: 'leading_trap',
                text: 'Thấy chưa, anh tự cắn vào đuôi mình rồi! Anh thừa nhận mình sai ngay bây giờ đi!'
              },
              {
                kind: 'closed_binary',
                text: 'Ông trả lời ngắn gọn Có hay Không: công lý rốt cuộc là làm lợi hay làm hại kẻ mạnh?'
              },
              {
                kind: 'lecturing',
                text: 'Đó là mâu thuẫn rõ ràng: vừa là lợi ích kẻ mạnh vừa là bất lợi kẻ mạnh. Vì vậy định nghĩa của anh sai.'
              }
            ],
            responses: {
              socratic_open: {
                expr: 'sweating',
                text: '“Á à, tay này sắc đấy! Đừng vội — tôi nói theo NGHĨA NGHIÊM NGẶT: một người chỉ thực sự là ‘nhà cai trị’ chừng nào hắn không mắc sai lầm! Lúc hắn tính sai, hắn không còn hành động với tư cách kẻ mạnh thực sự nữa.”'
              },
              leading_trap: {
                expr: 'furious',
                text: '“Ai bảo tôi sai? Anh không để tôi làm rõ khái niệm mà đã hò reo thắng cuộc rồi!”'
              },
              closed_binary: {
                expr: 'sharp',
                text: '“Đừng chơi trò ép tôi trả lời Có hoặc Không như thẩm vấn tội phạm! Hãy chỉ rõ vì sao hai tiền đề tôi vừa công nhận lại mâu thuẫn với nhau đi!”'
              },
              lecturing: {
                expr: 'sharp',
                text: '“Khoan đã, anh chưa nghe cách tôi phân biệt nghĩa lỏng và nghĩa chặt của từ ‘người cai trị’!”'
              }
            }
          },
          {
            focusLabel: 'Lượt 3/3 · Kiểm tra bản chất “nghệ thuật” (technē) theo chính nghĩa chặt của Thrasymachus',
            pedagogyNote: 'Cơ chế Elenchus: dùng tương tự nghề nghiệp (bác sĩ, thuyền trưởng) để tách mục tiêu nội tại của một vai trò chuyên môn khỏi lợi ích riêng của người nắm vai trò đó.',
            targetKeywords: ['bác sĩ', 'thuyền trưởng', 'nghệ thuật', 'chăm sóc', 'người bệnh', 'đối tượng', 'phục vụ', 'cai trị'],
            choices: [
              {
                kind: 'socratic_open',
                text: 'Nếu xét theo đúng “nghĩa nghiêm ngặt” mà anh vừa đề xuất: người bác sĩ đích thực (với tư cách bác sĩ) hay người thuyền trưởng đích thực vận hành nghề nghiệp nhằm mang lại lợi ích cho bản thân họ, hay cho người bệnh và hành khách?'
              },
              {
                kind: 'leading_trap',
                text: 'Thế thì rõ ràng kẻ cai trị chân chính phải phục vụ dân chúng chứ không phải bóc lột họ, đúng không nào?'
              },
              {
                kind: 'ad_hominem',
                text: 'Anh đổi định nghĩa xoành xoạch kiểu “nghĩa nghiêm ngặt” chỉ để chữa thẹn thôi!'
              },
              {
                kind: 'lecturing',
                text: 'Mọi nghề chuyên môn đều phục vụ đối tượng yếu hơn, nên cai trị cũng phải phục vụ công dân. Luận điểm của anh bị bác bỏ.'
              }
            ],
            responses: {
              socratic_open: {
                expr: 'sweating',
                text: '“…Bác sĩ theo nghĩa nghiêm ngặt thì hướng tới chữa lành cho bệnh nhân, còn chuyện kiếm tiền là nghệ thuật kiếm lợi riêng… Chết thật, chính cái ‘nghĩa nghiêm ngặt’ tôi vừa dùng để tự cứu lại buộc tôi phải thừa nhận nghệ thuật cai trị đích thực hướng về lợi ích người được cai trị… Trừ khi ta nhìn nó như người chăn cừu vỗ béo đàn cừu để xén lông — ta vẫn còn tranh luận dài đấy!”'
              },
              leading_trap: {
                expr: 'sharp',
                text: '“Đừng gài tôi bằng ví dụ dễ dãi! Người chăn cừu chăm cừu là vì lợi ích của cừu hay vì bữa tiệc của chủ trại?”'
              },
              ad_hominem: {
                expr: 'furious',
                text: '“Tinh chỉnh khái niệm mà anh gọi là chữa thẹn sao? Chính anh mới đang phá vỡ cuộc đối thoại!”'
              },
              lecturing: {
                expr: 'sharp',
                text: '“Đó là lý thuyết sách vở của anh. Ngoài đời kẻ chăn cừu vỗ béo cừu đâu phải vì thương cừu!”'
              }
            }
          }
        ]
      },
      citizen_403: {
        id: 'citizen_403',
        shortTitle: 'Công dân 403 TCN',
        name: 'Công dân Athens hậu 403 TCN — Ổn định vs. Truy vấn',
        charId: 'citizen',
        labels: ['reconstruction', 'interpretation'],
        sourceIds: ['xen_hell', 'arist_athpol', 'modern_mill_1859'],
        cite: 'Tái dựng bối cảnh hậu Ba Mươi Bạo Chúa (403–399 TCN) · Đối chiếu J.S. Mill',
        goal: 'Thấu hiểu nỗi bất an chính đáng của công dân sau nội chiến, đồng thời dùng câu hỏi khai mở kiểm tra ranh giới kiểm duyệt và cơ chế tự sửa sai.',
        openingClaim: '“Thành bang vừa thoát khỏi địa ngục Ba Mươi Bạo Chúa chưa đầy bốn năm! Để giữ yên ổn, bất kỳ ai đứng giữa quảng trường đặt câu hỏi làm lung lay niềm tin chung đều gieo mầm hỗn loạn và nên bị cấm phát ngôn!”',
        turns: [
          {
            focusLabel: 'Lượt 1/3 · Phân biệt câu hỏi ôn hòa với hành vi phá hoại bạo lực',
            pedagogyNote: 'Cơ chế Elenchus: tháo gỡ sự đánh đồng khái niệm (gộp chung đặt câu hỏi ôn hòa với hành vi bạo lực lật đổ) bằng cách yêu cầu phân định ranh giới rõ ràng.',
            targetKeywords: ['phân biệt', 'ôn hòa', 'bạo lực', 'lật đổ', 'hành vi', 'câu hỏi', 'giới hạn', 'ranh giới'],
            choices: [
              {
                kind: 'socratic_open',
                text: 'Nỗi lo sau nội chiến của anh là hoàn toàn dễ hiểu. Nhưng nếu ta áp dụng lệnh cấm ấy, anh phân biệt thế nào giữa hành vi kích động bạo lực lật đổ pháp luật với một cuộc đối thoại ôn hòa chỉ chất vấn một niềm tin đang phổ biến?'
              },
              {
                kind: 'leading_trap',
                text: 'Cấm người khác đặt câu hỏi thì anh khác gì Ba Mươi Bạo Chúa đâu, đúng không?'
              },
              {
                kind: 'ad_hominem',
                text: 'Anh chỉ đang hèn nhát sợ sự thật nên mới muốn bịt miệng người thông minh hơn mình!'
              },
              {
                kind: 'lecturing',
                text: 'Anh không được phép cấm tự do ngôn luận. Lịch sử chứng minh kiểm duyệt luôn dẫn tới độc tài.'
              }
            ],
            responses: {
              socratic_open: {
                expr: 'calm',
                text: '“Cảm ơn anh đã không gạt phăng nỗi đau của chúng tôi. Đúng là đặt câu hỏi ôn hòa khác với cầm vũ khí lật đổ… Nhưng tôi vẫn lo: nếu câu hỏi đó làm người trẻ mất niềm tin vào luật lệ thì hậu quả lâu dài cũng nguy hiểm chứ?”'
              },
              leading_trap: {
                expr: 'furious',
                text: '“Sao anh dám ví công dân bảo vệ nền dân chủ với Ba Mươi Bạo Chúa? Hỏi kiểu quy chụp đó chỉ làm tôi thêm giận!”'
              },
              ad_hominem: {
                expr: 'furious',
                text: '“Gia đình tôi mất người thân năm 404 TCN mà anh gọi tôi là hèn nhát sao? Tôi không nói chuyện với anh nữa!”'
              },
              lecturing: {
                expr: 'sharp',
                text: '“Nói lý thuyết thì dễ lắm khi anh không phải sống qua cảnh thành bang tan vỡ!”'
              }
            }
          },
          {
            focusLabel: 'Lượt 2/3 · Phép thử biên: Ai kiểm duyệt khi đa số mắc sai lầm?',
            pedagogyNote: 'Cơ chế Elenchus: viện dẫn tiền lệ lịch sử mà chính đối phương biết (vụ Arginusae) để kiểm chứng hệ quả dài hạn của việc bịt miệng tiếng nói phản biện.',
            targetKeywords: ['sai lầm', 'ai quyết định', 'đa số', 'kiểm duyệt', 'cảnh báo', 'sửa sai', 'arginusae', 'thẩm quyền'],
            choices: [
              {
                kind: 'socratic_open',
                text: 'Giả sử thành bang trao quyền cấm những câu hỏi gây bất an — vậy vào một ngày mà chính đa số hoặc người cầm quyền đang đi vào quyết định sai lầm (như vụ xét xử vội vàng trận Arginusae), ai sẽ đủ quyền lên tiếng cảnh báo họ?'
              },
              {
                kind: 'leading_trap',
                text: 'Vậy anh thừa nhận đa số toàn sai lầm và hoàn toàn không đáng tin chứ gì?'
              },
              {
                kind: 'ad_hominem',
                text: 'Người dân Athens dễ bị kích động lắm, đưa quyền kiểm duyệt cho các anh chỉ tổ loạn thêm!'
              },
              {
                kind: 'scope_shift',
                text: 'Nhưng giá lúa mì ở cảng Piraeus mùa này tăng cao mới là nguyên nhân gây bất ổn chứ đâu phải chuyện triết học, anh thấy đúng không?'
              }
            ],
            responses: {
              socratic_open: {
                expr: 'sweating',
                text: '“Chuyện Arginusae đúng là vết nhơ khiến cả thành bang hối hận… Nếu lúc đó cấm mọi tiếng nói ngược chiều thì chẳng ai kịp ngăn sai lầm. Nghĩ kỹ lại, giao quyền bịt miệng cho phe đang thắng thế quả thật rất nguy hiểm…”'
              },
              leading_trap: {
                expr: 'sharp',
                text: '“Tôi không nói đa số lúc nào cũng sai! Anh đang đẩy tôi sang thái cực phủ nhận cả nền dân chủ.”'
              },
              ad_hominem: {
                expr: 'furious',
                text: '“Khinh miệt đồng bào mình như thế thì làm sao thuyết phục được ai lắng nghe anh?”'
              },
              scope_shift: {
                expr: 'sharp',
                text: '“Giá lúa mì là chuyện kinh tế khác — ta đang bàn xem cấm đặt câu hỏi công khai có thực sự giúp dân chủ tránh sai lầm hay không cơ mà!”'
              }
            }
          },
          {
            focusLabel: 'Lượt 3/3 · Tìm tiêu chuẩn ranh giới đứng vững cho cả ổn định lẫn tự do',
            pedagogyNote: 'Cơ chế Elenchus: chuyển từ tranh luận cực đoan Có/Không sang thiết lập tiêu chuẩn ranh giới có điều kiện (công khai, phi bạo lực, minh bạch căn cứ).',
            targetKeywords: ['tiêu chuẩn', 'ranh giới', 'công khai', 'phản biện', 'trách nhiệm', 'nguyên tắc', 'điều kiện', 'thay vì'],
            choices: [
              {
                kind: 'socratic_open',
                text: 'Khi nhìn thấy cả hai rủi ro — bất ổn nếu thiếu trách nhiệm và đóng băng sai lầm nếu kiểm duyệt — đâu là tiêu chuẩn công khai giúp cộng đồng bảo vệ luật lệ mà vẫn giữ sống những câu hỏi trung thực?'
              },
              {
                kind: 'leading_trap',
                text: 'Thế tóm lại anh đồng ý thả tự do hoàn toàn cho Socrates và hủy bỏ mọi luật lệ bảo vệ cộng đồng rồi đúng không?'
              },
              {
                kind: 'ad_hominem',
                text: 'Thấy chưa, ban đầu anh hô hào cấm đoán ghê lắm mà hỏi hai câu đã lung lay!'
              },
              {
                kind: 'lecturing',
                text: 'Đáp án đúng duy nhất là nguyên tắc gây hại của J.S. Mill: chỉ cấm hành vi gây hại trực tiếp, còn lại phải cho phép hết.'
              }
            ],
            responses: {
              socratic_open: {
                expr: 'calm',
                text: '“Câu hỏi đó khiến tôi thấy rõ hơn hẳn: có lẽ thứ cần ngăn không phải là ‘câu hỏi làm ta khó chịu’, mà là hành vi phá hoại luật pháp và bạo lực; còn với câu hỏi công khai thì cách đáp trả xứng đáng với nền dân chủ là đối thoại lại bằng lý lẽ mạnh hơn, chứ không phải bằng bản án.”'
              },
              leading_trap: {
                expr: 'sharp',
                text: '“Không, tôi không hề đòi hủy bỏ luật lệ! Anh đừng nhảy cóc sang kết luận cực đoan như vậy.”'
              },
              ad_hominem: {
                expr: 'furious',
                text: '“Suy nghĩ lại mà bị anh chế giễu là lung lay thì từ sau ai còn dám thành thật đối thoại nữa?”'
              },
              lecturing: {
                expr: 'calm',
                text: '“Anh nói ra tên nguyên tắc có sẵn thì gọn đấy, nhưng tôi muốn tự mình hiểu ranh giới ‘gây hại’ nằm ở đâu.”'
              }
            }
          }
        ]
      }
    };

  global.ATHENS_REVERSE_SCENARIOS = REVERSE_SCENARIOS;
})(typeof window !== 'undefined' ? window : globalThis);
