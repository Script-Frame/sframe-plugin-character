# Kỳ · Sử Đếm Ngược

Chỉnh [character.json](character.json) trong bản sao của Comp. Đổi `"action": "wave"` thành `"action": "move"` để Kỳ bước sang phải. Đổi `"skin": "explorer"` thành `"skin": "crimson"` để mặc áo đỏ. Đổi `name` để sửa tên trong Objects, giữ nguyên ID. [Danh sách skin](skin/index.json) thuộc riêng Kỳ. Ba skin mẫu là ba phối màu trên cùng bộ trang phục.

| action | Diễn xuất | Giá trị chỉnh được |
|---|---|---|
| idle | Đứng thở, chớp tự nhiên | look, tilt |
| move | Bước theo hai trục màn hình | move_x dương sang phải, move_y dương xuống dưới, step_lift là độ nhấc chân |
| move_left, move_right, move_up, move_down | Bước thẳng | Hướng theo tên |
| move_up_left, move_up_right, move_down_left, move_down_right | Bước chéo | Có thể thay quãng đường trên mỗi trục |
| talk, ask, explain, whisper, exclaim | Trò chuyện, hỏi, giải thích, thì thầm, cảm thán | Biểu cảm, tay, miệng theo từng preset |
| blink | Chớp cả hai mắt | blink từ 0 đến 1 |
| wink | Nháy mắt phải của Kỳ | wink từ 0 đến 1 |
| wave | Vẫy tay | wave là biên độ cổ tay theo radian, wave_hz là số lần mỗi giây |
| address | Dẫn chuyện, mở lòng bàn tay | arm, spread, fan |
| point | Chỉ hướng | shoulder, bend, wrist theo radian, point theo tỉ lệ |
| inspect | Đưa kính lúp lên | lens theo tỉ lệ |
| listen | Lắng nghe, miệng nghỉ | speech bằng 0, head_y theo đơn vị rig |
| nod | Gật đầu | nod từ 0 đến 1 |

## Tạo động tác từ các cử chỉ

Mỗi khóa trong `gestures` định nghĩa min, max, default. Cử chỉ của action ghi đè giá trị mặc định. Cử chỉ của từng cue ghi đè action trong đúng đoạn diễn đó. Để vừa đi vừa nháy mắt, thêm vào `actions` rồi chọn `"action": "move_wink"`.

```json
"move_wink": {
  "name": "Bước sang trái và nháy mắt",
  "description": "Bước sang trái, nháy mắt và gật nhẹ để ra hiệu.",
  "gestures": {"move_x": -240, "step_lift": 40, "wink": 1, "nod": 0.25}
}
```

Điểm chớp mắt chủ động ở 45% đoạn diễn. look dương nhìn sang trái màn hình. Giá trị spread, point, lens chiếm cùng một bàn tay, tổng tối đa 1. Hành động mới có thể ghép các kênh có sẵn. Chuyển động mới ngoài bộ này cần bổ sung code rig và behavior. Kỳ nhìn chính diện, di chuyển trên mặt phẳng, chưa xoay lưng hay chạy.

## Khung và chuyển động

`rig/parts.js` tạo HumanRig và HumanFaceRig của SDK. Kích thước artwork theo tọa độ của Kỳ. `behavior/performance.js` đặt nhịp mắt và chuyển các biểu cảm, động tác của SDK vào khớp. `drawCanvasRig` dùng chung ma trận cho hình và vùng chọn. Khi đóng renderer, gọi `ky.rig.dispose()`. Tạo lại actor ở lần mount sau.

## Tích hợp

Trong `<head>` của Comp, gộp hai bảng `imports` và `integrity` của [character-importmap.json](character-importmap.json) vào một `<script type="importmap">` trước module đầu tiên. Giữ nguyên các mục Film và thư viện khác. Nếu trùng khóa khác phiên bản hay hash, dừng và thống nhất phiên bản trước. Kỳ import trực tiếp [Character SDK công khai](https://github.com/Script-Frame/sframe-character-sdk) theo URL đã ghim. Lần tải đầu cần mạng. Không chép SDK vào thư mục nhân vật. Thao tác Add to Comp chỉ sao chép nhân vật.

Thêm hai khai báo vào trong main của Comp trước canvas. Dùng Worker hỗ trợ tài nguyên JSON.

```html
<span hidden data-film-resource data-clip-asset="./characters/ky/character.json"></span>
<span hidden data-film-resource data-clip-asset="./characters/ky/skin/index.json"></span>
```

Trong animation.js, import một lần, nạp mỗi lần mount và chuẩn bị cue theo giây.

```js
import {loadKy} from './characters/ky/character.js'

// Trong mount
const ky = await loadKy(root,context)
const cue = ky.prepare({start:0,end:3,x:960,y:236,scale:0.79,continuous:true,performanceStart:0})
// Kết hợp đặt câu hỏi với đi chéo, đổi skin
const next = ky.prepare({...cue.endPosition, start:3, end:6, scale:.64, action:'ask',
  skin:'midnight', gestures:{move_x:180, move_y:-90, step_lift:28}})
// Hoặc ky.prepare({...placement,action:'move',skin:'midnight',gestures:{move_x:-300,wink:1}})

// Trong renderer sau nền, trước tiền cảnh
ky.draw(ctx,frame.timeTicks/context.ticksPerSecond,cue,sound,register)
```

Bỏ action và skin trong cue nếu muốn điều khiển bằng hai trường gốc. Điểm x,y là tâm mặt, đế giày thấp hơn 1014 × scale. Dùng `...cue.endPosition` ở đoạn sau để giữ cả hai tọa độ. Để diễn liên tục, giữ performanceStart và continuous qua các đoạn. Đoạn động tác tay nên dài tối thiểu 1,5 giây. Với thoại, sound gồm start tính theo giây, hz là tần số lấy mẫu và levels là chuỗi mức 0–f từ giọng riêng. Truyền undefined khi không có giọng.

Đăng ký ky.objects với Film. Đưa ky.skins vào root.dataset.filmSkins theo ID ky. Ưu tiên skin của shot, rồi placement, cue và mặc định. register(objectId,outline) trả về bốn đỉnh vùng bao mỗi bộ phận, ưu tiên bộ phận trước toàn thân khi chọn. Dành node ky.lens cho cue có gestures.lens dương. Vẽ vào lớp có alpha. Module không xóa nền của cảnh.
