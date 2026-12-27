# Kỳ · Sử Đếm Ngược

Chỉnh [character.json](character.json) trong bản sao của Comp. Đổi `"action": "wave"` thành `"action": "move"` để Kỳ bước sang phải. Đổi `"skin": "explorer"` thành `"skin": "crimson"` để mặc áo đỏ. Đổi `name` để sửa tên trong Objects, giữ nguyên ID. [Danh sách skin](skin/index.json) thuộc riêng Kỳ. Mỗi skin có kiểu áo, phụ kiện và bảng màu riêng.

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

## Xem thử trong Library

Kỳ (267) đứng yên khi mở. Chọn một hàng để thử riêng, bấm Mix để ghép thêm động tác hoặc kéo thanh tua để dừng ở một khung. Rig và Skins giữ nguyên thời điểm đó. Chớp hai mắt kéo dài 0,6 giây, nháy mắt phải kéo dài 1,2 giây. Khi phối chớp mắt với đi bộ, bước đi tiếp tục sau khi mở mắt. Đứng nghỉ vẫn có nhịp thở và chớp mắt tự nhiên. Nhép miệng chỉ hoạt động khi `speech` lớn hơn 0 và có dữ liệu giọng. Trong Comp, ghép động tác thoại với các động tác dùng kênh độc lập.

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

`rig/parts.js` tạo HumanRig và HumanFaceRig của SDK. Kích thước artwork theo tọa độ của Kỳ. `behavior/performance.js` đặt nhịp mắt và chuyển các biểu cảm, động tác của SDK vào khớp. `drawCanvasRig` dùng chung ma trận cho hình và vùng chọn. Khi đóng renderer, giải phóng chuỗi frame trước khi gọi `ky.dispose()`. Tạo lại actor ở lần mount sau.

## Tích hợp

Trong `<head>` của Comp, gộp hai bảng `imports` và `integrity` của [character-importmap.json](character-importmap.json) vào một `<script type="importmap">` trước module đầu tiên. Giữ nguyên các mục Film và thư viện khác. Nếu trùng khóa khác phiên bản hay hash, dừng và thống nhất phiên bản trước. Kỳ import trực tiếp [Character SDK công khai](https://github.com/Script-Frame/sframe-character-sdk) theo URL đã ghim. Lần tải đầu cần mạng. Không chép SDK vào thư mục nhân vật. Thao tác Add to Comp chỉ sao chép nhân vật.

Thêm hai khai báo vào trong main của Comp trước canvas. Dùng Worker hỗ trợ tài nguyên JSON.

```html
<span hidden data-film-resource data-clip-asset="./characters/ky/character.json"></span>
<span hidden data-film-resource data-clip-asset="./characters/ky/skin/index.json"></span>
```

Trong `animation.js`, nạp nhân vật một lần mỗi khi mount. Để đổi trang phục, gọi `useSkin` trên bản thể. Các lượt lấy mẫu sau sẽ dùng trang phục mới.

```js
import {loadKy} from './characters/ky/character.js'

const ky = await loadKy(root, context)
ky.useSkin('midnight')
const frames = ky.actions([
  {action:'move_right'},
  {action:'blink', delaySeconds:0.5},
]).toFrames()

// Tại mỗi tick cục bộ trong [0, frames.durationTicks)
const frame = frames.getFrame(localTicks)
ctx.save()
ctx.translate(960, 300)
ctx.scale(.64, .64)
frame.draw(ctx)
ctx.restore()

// Khi đóng phiên
frames.dispose()
ky.dispose()
```

Gốc của Kỳ nằm ở tâm mặt. Dùng `frame.pose.matrices` khi vẽ lớp khớp và `frame.draw(ctx, undefined, hits)` để thu vùng chọn trong tọa độ nhân vật. Khi đưa vào Film, truyền chuỗi `frames` cho track và giữ chuỗi còn hiệu lực trong suốt cảnh.

Mỗi mục trong `skin/index.json` chọn một bộ đồ trong [appearance/outfits.js](appearance/outfits.js). Explorer đeo dây da, Crimson có cầu vai và áo choàng, Midnight có mũ trùm và trâm trăng. Trang phục dùng chung khớp với nhân vật. `draw()` trả về ma trận của tư thế vừa vẽ. [rig/parts.js](rig/parts.js) đặt điểm đánh dấu ngay tại các khớp trên hình.

## Dáng đi chính diện

`behavior/performance.js` dùng `stepAt` để lấy vị trí chân và `solveTwoBoneIK` để gập từng gối. `rig/parts.js` quy định các mốc hông, đầu gối và cổ chân theo hình vẽ. Ống ủng theo cẳng chân, đế giày theo cổ chân. Hai vai đánh ngược chiều nhau theo nhịp chuyển trọng tâm. Khi cánh tay đang làm động tác riêng, động tác đó được ưu tiên. Các hướng đi là hướng trên màn hình, nhân vật vẫn nhìn về phía máy quay.
