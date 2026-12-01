/** In-app user manual copy: [Korean, English, Vietnamese].
 *
 * `[[라벨]]` marks an on-screen label. It is written as the Korean source label and
 * rendered through the UI catalog, so the manual always names a button exactly as the
 * app shows it in the current language. Every marked label must exist in the catalog
 * (userManualContent.test.ts). */
export type ManualText = readonly [ko: string, en: string, vi: string];
export type ManualTopic = { title: ManualText; lines: readonly ManualText[] };
export type ManualSection = { id: string; title: ManualText; intro?: ManualText; topics: readonly ManualTopic[] };

export const USER_MANUAL: readonly ManualSection[] = [
  {
    id: 'start',
    title: ['시작하기', 'Getting started', 'Bắt đầu'],
    intro: [
      'Load Studio는 컨테이너·트럭에 화물을 어떻게 실을지 계산하고 3D로 보여 주는 도구입니다.',
      'Load Studio calculates how to load cargo into a container or truck and shows the result in 3D.',
      'Load Studio tính toán cách xếp hàng vào container hoặc xe tải và hiển thị kết quả bằng 3D.',
    ],
    topics: [
      {
        title: ['작업 흐름', 'How a job flows', 'Trình tự công việc'],
        lines: [
          ['왼쪽 단계 목록을 위에서 아래로 따라가면 됩니다. 모두 6단계입니다.', 'Follow the step list on the left from top to bottom. There are 6 steps.', 'Làm theo danh sách bước bên trái từ trên xuống. Có tất cả 6 bước.'],
          ['화면 아래 오른쪽 버튼으로 다음 단계로 가고, 왼쪽 버튼으로 이전 단계로 돌아갑니다.', 'Use the button at the bottom right to go on, and the one on the left to go back.', 'Dùng nút ở góc dưới bên phải để sang bước sau, nút bên trái để quay lại.'],
          ['오른쪽 [[현재 작업]] 요약에서 선택한 장비, 제품, 적재 수량과 검증 상태를 항상 확인할 수 있습니다.', 'The [[현재 작업]] summary on the right always shows the chosen equipment, products, loaded quantity and verification status.', 'Bảng tóm tắt [[현재 작업]] bên phải luôn hiển thị thiết bị, sản phẩm, số lượng đã xếp và trạng thái kiểm tra.'],
        ],
      },
      {
        title: ['먼저 알아둘 점', 'Before you begin', 'Lưu ý trước khi bắt đầu'],
        lines: [
          ['PC 화면에서 사용합니다. 모바일에서는 저장된 계획 보기만 제공합니다.', 'Use it on a PC. On mobile only saved plans can be viewed.', 'Hãy dùng trên máy tính. Trên điện thoại chỉ xem được kế hoạch đã lưu.'],
          ['작업 내용을 계속 보관하려면 회원으로 로그인하세요. 로그인하지 않으면 창을 닫거나 새로 고칠 때 내용이 사라질 수 있습니다.', 'Sign in as a member to keep your work. Without signing in, it can be lost when the window is closed or reloaded.', 'Hãy đăng nhập thành viên để lưu công việc. Nếu không đăng nhập, dữ liệu có thể mất khi đóng hoặc tải lại trang.'],
          ['화면 위쪽에서 한국어 · English · Tiếng Việt로 언어를 바꿀 수 있습니다.', 'Switch between 한국어, English and Tiếng Việt at the top of the screen.', 'Có thể đổi ngôn ngữ 한국어 · English · Tiếng Việt ở phía trên màn hình.'],
        ],
      },
    ],
  },
  {
    id: 'steps',
    title: ['6단계 따라 하기', 'The 6 steps', '6 bước thực hiện'],
    topics: [
      {
        title: ['1단계 · 적재공간 선택', 'Step 1 · Choose the loading space', 'Bước 1 · Chọn không gian xếp hàng'],
        lines: [
          ['[[컨테이너]] 또는 [[트럭]] 탭에서 사용할 장비 카드를 고릅니다.', 'Pick an equipment card on the [[컨테이너]] or [[트럭]] tab.', 'Chọn thẻ thiết bị ở tab [[컨테이너]] hoặc [[트럭]].'],
          ['카드 아래에서 내부 규격, 적재중량, 바닥하중, 용적을 확인합니다. 실제 장비와 다르면 규격 편집으로 고칩니다.', 'Check the inner size, payload, floor load and volume below the cards. Edit the specification if your equipment differs.', 'Kiểm tra kích thước trong, tải trọng, tải sàn và thể tích bên dưới. Hãy sửa thông số nếu thiết bị thực tế khác.'],
        ],
      },
      {
        title: ['2단계 · 제품 선택', 'Step 2 · Choose products', 'Bước 2 · Chọn sản phẩm'],
        lines: [
          ['등록된 회사 제품을 이름이나 제품코드로 찾아 이번 출하 수량만 입력합니다.', 'Find registered company products by name or code and enter only the quantity for this shipment.', 'Tìm sản phẩm đã đăng ký theo tên hoặc mã và chỉ nhập số lượng của lô hàng này.'],
          ['수량이 입력된 제품이 하나 이상 있어야 다음 단계로 갈 수 있습니다.', 'At least one product needs a quantity before you can continue.', 'Cần ít nhất một sản phẩm có số lượng để sang bước tiếp theo.'],
          ['목록이 비어 있으면 먼저 제품을 등록하세요(「제품·박스 등록」 참고).', 'If the list is empty, register products first (see "Products and boxes").', 'Nếu danh sách trống, hãy đăng ký sản phẩm trước (xem "Sản phẩm và thùng").'],
        ],
      },
      {
        title: ['3단계 · 제품 포장', 'Step 3 · Packaging', 'Bước 3 · Đóng gói'],
        lines: [
          ['제품마다 추천 박스가 자동으로 적용됩니다. 필요하면 목록에서 다른 박스 후보로 바꿉니다.', 'A recommended box is applied to each product. Change it to another candidate from the list if needed.', 'Thùng đề xuất được áp dụng tự động cho từng sản phẩm. Có thể đổi sang thùng khác trong danh sách.'],
          ['[[박스 내부 보기]]로 박스 안에 제품이 어떻게 들어가는지 확인합니다.', 'Use [[박스 내부 보기]] to see how the products sit inside the box.', 'Dùng [[박스 내부 보기]] để xem sản phẩm nằm trong thùng như thế nào.'],
          ['포장을 확정해야 적재 방식을 고를 수 있습니다.', 'Packaging must be confirmed before you choose a loading method.', 'Phải xác nhận đóng gói trước khi chọn phương thức xếp hàng.'],
        ],
      },
      {
        title: ['4단계 · 적재 방식 선택', 'Step 4 · Loading method', 'Bước 4 · Phương thức xếp hàng'],
        lines: [
          ['적재 유형을 고릅니다: [[박스 직접 적재]], [[파렛트 적재]], [[혼합 적재]].', 'Choose the loading type: [[박스 직접 적재]], [[파렛트 적재]] or [[혼합 적재]].', 'Chọn kiểu xếp: [[박스 직접 적재]], [[파렛트 적재]] hoặc [[혼합 적재]].'],
          ['파렛트를 쓰면 파렛트 규격 비교표에서 사용할 규격을 고릅니다. 수령처가 지정한 규격이 있으면 위쪽에서 먼저 선택하세요.', 'With pallets, pick the pallet size from the comparison table. If the receiver requires a size, select it at the top first.', 'Khi dùng pallet, chọn kích thước trong bảng so sánh. Nếu nơi nhận yêu cầu kích thước, hãy chọn ở phía trên trước.'],
          ['배송지가 여러 곳이면 품목별 착지 번호로 하역 순서를 정합니다. 같은 배송지는 같은 번호를 씁니다.', 'With several delivery points, set the unloading order by stop number per item. The same destination uses the same number.', 'Nếu có nhiều điểm giao, đặt thứ tự dỡ hàng bằng số điểm dừng cho từng mặt hàng. Cùng điểm giao dùng cùng số.'],
          ['함께 실으면 안 되는 화물은 혼적·온도 구분에서 조합을 추가합니다.', 'Add combinations that must not travel together under mixed-load and temperature classes.', 'Thêm các tổ hợp không được xếp chung trong phần phân loại hàng ghép và nhiệt độ.'],
        ],
      },
      {
        title: ['5단계 · 자동 적재', 'Step 5 · Automatic loading', 'Bước 5 · Xếp hàng tự động'],
        lines: [
          ['[[최종 적재 진행]]을 누르면 적재 계산, 제약 조건, 물리 검증, 관성 검증을 순서대로 실행합니다.', 'Press [[최종 적재 진행]] to run the loading calculation, constraint checks, physics check and inertia check in order.', 'Nhấn [[최종 적재 진행]] để lần lượt chạy tính toán xếp hàng, kiểm tra ràng buộc, kiểm tra vật lý và quán tính.'],
          ['화물이 많으면 시간이 걸립니다. 진행 상황은 검사 진행 표시에서 볼 수 있습니다.', 'Large jobs take time. Progress is shown in the inspection status.', 'Lô hàng lớn sẽ mất thời gian. Tiến độ hiển thị trong trạng thái kiểm tra.'],
          ['관성 검증은 출발 가속, 급정거, 급회전 세 가지 상황에서 화물이 움직이는지 확인합니다.', 'The inertia check tests whether cargo moves under acceleration, hard braking and sharp turning.', 'Kiểm tra quán tính xem hàng có dịch chuyển khi tăng tốc, phanh gấp và cua gấp hay không.'],
        ],
      },
      {
        title: ['6단계 · 결과 확인', 'Step 6 · Review the result', 'Bước 6 · Xem kết quả'],
        lines: [
          ['결과 탭에서 적재 수량, 미적재, 무게 분포, 안전 검사를 확인합니다.', 'Check loaded quantity, unloaded cargo, weight distribution and safety checks on the result tabs.', 'Xem số lượng đã xếp, hàng chưa xếp, phân bố trọng lượng và kiểm tra an toàn ở các tab kết quả.'],
          ['검증을 통과하면 작업지시서를 열어 인쇄할 수 있습니다.', 'Once verification passes you can open and print the work order.', 'Khi kiểm tra đạt, có thể mở và in phiếu công việc.'],
          ['미적재가 있거나 검증에 실패하면 장비, 수량, 적재 방식을 바꿔 다시 계산하세요.', 'If cargo is left over or verification fails, change the equipment, quantity or method and run again.', 'Nếu còn hàng chưa xếp hoặc kiểm tra không đạt, hãy đổi thiết bị, số lượng hoặc phương thức rồi tính lại.'],
        ],
      },
    ],
  },
  {
    id: 'results',
    title: ['결과와 3D 화면 보기', 'Results and the 3D view', 'Kết quả và màn hình 3D'],
    topics: [
      {
        title: ['결과 탭', 'Result tabs', 'Các tab kết quả'],
        lines: [
          ['[[적재 결과]]: 요청 수량, 적재 수량, 용적·중량 사용률과 작업 판정.', '[[적재 결과]]: requested and loaded quantity, volume and weight utilisation, and the job verdict.', '[[적재 결과]]: số lượng yêu cầu và đã xếp, tỷ lệ sử dụng thể tích, trọng lượng và kết luận.'],
          ['[[미적재]]: 싣지 못한 품목과 그 이유.', '[[미적재]]: items that were not loaded and why.', '[[미적재]]: mặt hàng chưa xếp được và lý do.'],
          ['[[무게 분포]]: 총 중량, 앞뒤·좌우 무게중심 편차, 최대 바닥하중.', '[[무게 분포]]: total weight, front-rear and left-right centre-of-gravity offset, and maximum floor load.', '[[무게 분포]]: tổng trọng lượng, độ lệch trọng tâm trước-sau, trái-phải và tải sàn lớn nhất.'],
          ['[[안전 검사]]: 제약 조건별 통과·확인·실패와 관성 검사 결과.', '[[안전 검사]]: pass, review or fail per constraint, and the inertia check results.', '[[안전 검사]]: đạt, cần xem lại hoặc không đạt theo từng ràng buộc và kết quả kiểm tra quán tính.'],
        ],
      },
      {
        title: ['3D 화면 조작', 'Using the 3D view', 'Thao tác màn hình 3D'],
        lines: [
          ['빈 공간을 드래그하면 회전, 휠은 확대·축소, 오른쪽 버튼 드래그는 화면 이동입니다.', 'Drag empty space to rotate, use the wheel to zoom, and right-drag to pan.', 'Kéo vùng trống để xoay, cuộn chuột để phóng to/thu nhỏ, kéo chuột phải để di chuyển.'],
          ['화물을 오른쪽 클릭하면 적재 정보가 나오고, 왼쪽 버튼으로 끌면 위치를 옮깁니다.', 'Right-click cargo for its loading details; left-drag cargo to move it.', 'Nhấp chuột phải vào hàng để xem thông tin; kéo chuột trái để di chuyển hàng.'],
          ['입체·상단·후면·측면 보기로 전환하고, 외벽 숨기기와 높이 단면으로 안쪽을 볼 수 있습니다.', 'Switch between perspective, top, rear and side views; hide the walls or use the height section to look inside.', 'Chuyển giữa các góc nhìn phối cảnh, trên, sau và bên; ẩn vách hoặc dùng mặt cắt chiều cao để nhìn bên trong.'],
        ],
      },
      {
        title: ['다 싣지 못했을 때 · 차량 나누기', 'When it does not fit · splitting vehicles', 'Khi không xếp hết · chia xe'],
        lines: [
          ['박스 직접 적재에서 화물이 남거나 검증에 실패하면 차량을 2대로 나누는 제안이 나옵니다. 버튼을 눌러야 나뉩니다.', 'For direct box loading, when cargo is left over or verification fails you are offered a split into 2 vehicles. Nothing is split until you press the button.', 'Với xếp thùng trực tiếp, khi còn hàng hoặc kiểm tra không đạt, hệ thống đề xuất chia thành 2 xe. Chỉ chia khi bạn nhấn nút.'],
          ['품목을 차량에 고르게 나누며, 차량 탭을 바꾸면 그 차량의 화물로 다시 계산하고 검증합니다.', 'Items are divided evenly. Changing the vehicle tab recalculates and verifies that vehicle\'s cargo.', 'Hàng được chia đều. Khi đổi tab xe, hệ thống tính lại và kiểm tra hàng của xe đó.'],
          ['작업지시서는 차량마다 따로 출력합니다. 최대 6대까지 나눌 수 있고 한 대로 되돌릴 수도 있습니다.', 'Print a work order per vehicle. You can split into up to 6 vehicles or go back to one.', 'In phiếu công việc riêng cho từng xe. Có thể chia tối đa 6 xe hoặc quay về một xe.'],
        ],
      },
    ],
  },
  {
    id: 'adjust',
    title: ['직접 옮기기 · 적재 대기장', 'Moving cargo by hand · staging yard', 'Di chuyển thủ công · bãi chờ'],
    topics: [
      {
        title: ['적재 대기장', 'Staging yard', 'Bãi chờ xếp hàng'],
        lines: [
          ['아직 싣지 않은 화물이 차량 밖 대기장에 놓입니다. 대기 화물을 차량 안으로 끌어다 놓거나 선택한 뒤 [[선택 화물 적재]]를 누릅니다.', 'Cargo not yet loaded waits in the yard outside the vehicle. Drag it into the vehicle, or select it and press [[선택 화물 적재]].', 'Hàng chưa xếp nằm ở bãi chờ ngoài xe. Kéo vào trong xe hoặc chọn rồi nhấn [[선택 화물 적재]].'],
          ['실은 화물을 다시 빼려면 [[대기장으로 회수]], 방금 한 일을 취소하려면 [[되돌리기]]를 씁니다.', 'Use [[대기장으로 회수]] to take loaded cargo back out, and [[되돌리기]] to undo the last action.', 'Dùng [[대기장으로 회수]] để đưa hàng đã xếp ra lại, và [[되돌리기]] để hoàn tác thao tác vừa làm.'],
          ['끌어 놓을 때 윤곽선이 초록이면 놓을 수 있고 빨강이면 놓을 수 없는 자리입니다.', 'While dragging, a green outline means the spot is allowed and a red one means it is refused.', 'Khi kéo, viền xanh lá là vị trí được phép, viền đỏ là vị trí bị từ chối.'],
        ],
      },
      {
        title: ['손으로 옮긴 뒤에는', 'After moving by hand', 'Sau khi di chuyển thủ công'],
        lines: [
          ['화물을 옮기거나 되돌리면 이전 검증 결과는 무효가 됩니다. 운송 검증을 다시 실행하세요.', 'Moving or undoing cargo invalidates the earlier verification. Run the transport verification again.', 'Di chuyển hoặc hoàn tác sẽ làm kết quả kiểm tra trước đó mất hiệu lực. Hãy chạy lại kiểm tra vận chuyển.'],
          ['무게중심 오류가 남아도 옮길 수는 있지만, 오류가 있는 동안에는 검증을 통과하지 못합니다.', 'A move is allowed even if a centre-of-gravity error remains, but verification will not pass while it does.', 'Vẫn có thể di chuyển khi còn lỗi trọng tâm, nhưng sẽ không đạt kiểm tra khi lỗi còn tồn tại.'],
          ['파렛트 적재에서는 손으로 놓은 파렛트를 [[자리 고정]]하면 자동 적재가 그 자리를 유지합니다. 고정은 저장되지 않습니다.', 'In pallet loading, a hand-placed pallet can be pinned with [[자리 고정]] so automatic loading keeps its place. Pins are not saved.', 'Khi xếp pallet, có thể cố định pallet đặt tay bằng [[자리 고정]] để xếp tự động giữ nguyên vị trí. Việc cố định không được lưu.'],
        ],
      },
    ],
  },
  {
    id: 'documents',
    title: ['작업지시서와 파일', 'Work orders and files', 'Phiếu công việc và tệp'],
    topics: [
      {
        title: ['작업지시서', 'Work order', 'Phiếu công việc'],
        lines: [
          ['6단계 아래 버튼이나 [[메뉴]] → [[작업지시서 보기]]로 엽니다. 새 창으로 열리므로 브라우저의 팝업 차단을 풀어 주세요.', 'Open it from the button at the end of step 6 or [[메뉴]] → [[작업지시서 보기]]. It opens in a new window, so allow pop-ups in your browser.', 'Mở bằng nút ở cuối bước 6 hoặc [[메뉴]] → [[작업지시서 보기]]. Phiếu mở ở cửa sổ mới, hãy cho phép cửa sổ bật lên.'],
          ['새 창에서 A4로 인쇄하거나 PDF로 저장합니다.', 'Print on A4 or save as PDF from that window.', 'In khổ A4 hoặc lưu PDF từ cửa sổ đó.'],
          ['검증을 마치지 않았으면 검토용 문서만 만들 수 있고, 적재가 불가능한 결과는 작업지시서를 만들 수 없습니다.', 'Without completed verification only a review document is available, and no work order is made for a result that cannot be loaded.', 'Nếu chưa hoàn tất kiểm tra, chỉ tạo được tài liệu để xem xét; kết quả không thể xếp sẽ không tạo được phiếu.'],
        ],
      },
      {
        title: ['점검 파일', 'Check file', 'Tệp kiểm tra'],
        lines: [
          ['[[점검 파일 다운로드]]는 최종 배치, 미적재, 무게중심, 바닥하중, 물리·관성 결과를 ZIP 파일 하나로 내려받습니다.', '[[점검 파일 다운로드]] saves the final placement, unloaded cargo, centre of gravity, floor load and physics and inertia results as one ZIP file.', '[[점검 파일 다운로드]] tải về một tệp ZIP gồm bố trí cuối cùng, hàng chưa xếp, trọng tâm, tải sàn và kết quả vật lý, quán tính.'],
          ['결과가 이상해 보일 때 이 파일을 담당자에게 전달하면 원인을 찾기 쉽습니다.', 'If a result looks wrong, pass this file to the person in charge to help find the cause.', 'Khi kết quả có vẻ bất thường, hãy gửi tệp này cho người phụ trách để dễ tìm nguyên nhân.'],
        ],
      },
    ],
  },
  {
    id: 'inspections',
    title: ['점검 메뉴', 'Inspections', 'Menu kiểm tra'],
    intro: [
      '[[메뉴]] → [[점검]]에서 현재 적재 결과를 항목별로 다시 계산해 볼 수 있습니다.',
      'Under [[메뉴]] → [[점검]] you can recalculate the current result one check at a time.',
      'Trong [[메뉴]] → [[점검]], bạn có thể tính lại kết quả hiện tại theo từng hạng mục.',
    ],
    topics: [
      {
        title: ['점검 항목', 'Available checks', 'Các hạng mục'],
        lines: [
          ['[[경계·충돌 점검]]: 화물이 적재 공간을 벗어나거나 서로 겹치는지 확인합니다.', '[[경계·충돌 점검]]: whether cargo leaves the loading space or overlaps.', '[[경계·충돌 점검]]: hàng có vượt ra ngoài không gian xếp hoặc chồng lấn nhau hay không.'],
          ['[[무게중심 점검]]: 무게중심 위치와 앞뒤·좌우 편차를 계산합니다.', '[[무게중심 점검]]: the centre of gravity and its front-rear and left-right offset.', '[[무게중심 점검]]: vị trí trọng tâm và độ lệch trước-sau, trái-phải.'],
          ['[[총중량·바닥 하중 추정]]: 허용 적재중량과 비교하고 바닥에 걸리는 하중을 추정합니다.', '[[총중량·바닥 하중 추정]]: compares against the payload limit and estimates the load on the floor.', '[[총중량·바닥 하중 추정]]: so với tải trọng cho phép và ước tính tải lên sàn.'],
          ['[[관성 테스트]]: 출발·급정거·급회전 상황을 3D 애니메이션으로 재생합니다.', '[[관성 테스트]]: plays acceleration, hard braking and sharp turning as a 3D animation.', '[[관성 테스트]]: phát mô phỏng 3D khi tăng tốc, phanh gấp và cua gấp.'],
        ],
      },
    ],
  },
  {
    id: 'catalog',
    title: ['제품·박스 등록', 'Products and boxes', 'Sản phẩm và thùng'],
    topics: [
      {
        title: ['회사 제품', 'Company products', 'Sản phẩm của công ty'],
        lines: [
          ['[[메뉴]]의 [[작업 준비]]에서 회사 제품 관리를 열어 제품코드, 제품명, 크기(mm), 중량(kg)을 등록합니다.', 'Open company product management under [[작업 준비]] in the [[메뉴]] and register the product code, name, size (mm) and weight (kg).', 'Mở quản lý sản phẩm công ty trong [[작업 준비]] của [[메뉴]] rồi đăng ký mã, tên, kích thước (mm) và trọng lượng (kg).'],
          ['제품이 많으면 엑셀 양식을 내려받아 채운 뒤 올립니다. 같은 제품코드는 수정되고 새 코드는 추가되며, 파일에 없는 제품은 그대로 남습니다.', 'For many products, download the Excel template, fill it in and upload it. Existing codes are updated, new codes are added, and products missing from the file are kept.', 'Nếu có nhiều sản phẩm, hãy tải mẫu Excel, điền rồi tải lên. Mã đã có sẽ được cập nhật, mã mới được thêm, sản phẩm không có trong tệp vẫn giữ nguyên.'],
        ],
      },
      {
        title: ['박스', 'Boxes', 'Thùng'],
        lines: [
          ['개인 박스 목록은 회원 로그인 후 사용할 수 있습니다.', 'The personal box list is available after member sign-in.', 'Danh sách thùng cá nhân dùng được sau khi đăng nhập thành viên.'],
          ['박스코드, 크기(m), 중량, 최대 적층 단수, 상부 허용하중을 입력해 등록합니다. 엑셀로 한꺼번에 추가하거나 수정할 수도 있습니다.', 'Register a box with its code, size (m), weight, maximum stacking tiers and allowed top load. You can also add or edit many at once with Excel.', 'Đăng ký thùng với mã, kích thước (m), trọng lượng, số tầng xếp tối đa và tải cho phép phía trên. Cũng có thể thêm hoặc sửa hàng loạt bằng Excel.'],
          ['엑셀 파일에서 행을 지워도 등록된 박스는 삭제되지 않습니다.', 'Removing a row from the Excel file does not delete a registered box.', 'Xóa một dòng trong tệp Excel không xóa thùng đã đăng ký.'],
        ],
      },
    ],
  },
  {
    id: 'account',
    title: ['로그인과 저장', 'Sign-in and saving', 'Đăng nhập và lưu'],
    topics: [
      {
        title: ['회원 로그인', 'Member sign-in', 'Đăng nhập thành viên'],
        lines: [
          ['오른쪽 위 [[로그인]]에서 [[회원]]을 고르고 이메일과 비밀번호로 로그인합니다. 처음이면 [[회원가입]]에서 이름, 이메일, 8자 이상 비밀번호를 입력합니다.', 'Choose [[회원]] under [[로그인]] at the top right and sign in with your email and password. New users enter a name, email and a password of 8 or more characters under [[회원가입]].', 'Chọn [[회원]] trong [[로그인]] ở góc trên bên phải và đăng nhập bằng email, mật khẩu. Người mới nhập tên, email và mật khẩu từ 8 ký tự trong [[회원가입]].'],
          ['로그인하면 제품, 박스, 현재 작업, 저장한 계획이 계정에 보관되어 다른 PC에서도 이어서 쓸 수 있습니다.', 'After signing in, your products, boxes, current job and saved plans are kept in your account and can be used on another PC.', 'Sau khi đăng nhập, sản phẩm, thùng, công việc hiện tại và kế hoạch đã lưu được giữ trong tài khoản và dùng được trên máy khác.'],
        ],
      },
      {
        title: ['아이디·비밀번호 찾기', 'Finding your ID or password', 'Tìm ID hoặc mật khẩu'],
        lines: [
          ['로그인 화면 아래 [[아이디·비밀번호 찾기]]를 누릅니다.', 'Press [[아이디·비밀번호 찾기]] below the sign-in form.', 'Nhấn [[아이디·비밀번호 찾기]] bên dưới màn hình đăng nhập.'],
          ['[[아이디 찾기]]: 아이디는 가입한 이메일입니다. 가입할 때 쓴 회원 이름을 입력하면 일부를 가린 이메일을 보여 줍니다.', '[[아이디 찾기]]: your ID is the email you signed up with. Enter your member name to see the partly hidden email.', '[[아이디 찾기]]: ID là email đã đăng ký. Nhập tên thành viên để xem email đã che một phần.'],
          ['[[비밀번호 찾기]]: 가입 이메일로 받은 6자리 인증코드와 새 비밀번호를 입력합니다. 코드는 10분 동안 쓸 수 있습니다.', '[[비밀번호 찾기]]: enter the 6-digit code sent to your sign-up email and a new password. The code is valid for 10 minutes.', '[[비밀번호 찾기]]: nhập mã 6 chữ số gửi đến email đăng ký và mật khẩu mới. Mã có hiệu lực 10 phút.'],
        ],
      },
      {
        title: ['작업 저장과 계획 관리', 'Saving work and managing plans', 'Lưu công việc và quản lý kế hoạch'],
        lines: [
          ['[[메뉴]] → [[현재 작업 저장]]으로 지금 장비와 화물 계획을 저장하고, [[저장 작업 불러오기]]로 다시 엽니다.', 'Save the current equipment and cargo plan with [[메뉴]] → [[현재 작업 저장]], and reopen it with [[저장 작업 불러오기]].', 'Lưu thiết bị và kế hoạch hàng hiện tại bằng [[메뉴]] → [[현재 작업 저장]], mở lại bằng [[저장 작업 불러오기]].'],
          ['[[계획 관리]]에서는 이름을 붙여 여러 계획을 저장하고, 불러오거나 삭제합니다.', 'In [[계획 관리]] you can save several plans under names, then load or delete them.', 'Trong [[계획 관리]], có thể lưu nhiều kế hoạch theo tên, sau đó mở hoặc xóa.'],
          ['[[전체 초기화]]는 현재 작업의 화물과 적재 결과를 모두 지웁니다. 되돌릴 수 없으니 필요한 계획은 먼저 저장하세요.', '[[전체 초기화]] clears all cargo and results of the current job. It cannot be undone, so save any plan you need first.', '[[전체 초기화]] xóa toàn bộ hàng và kết quả của công việc hiện tại. Không thể hoàn tác, hãy lưu kế hoạch cần thiết trước.'],
        ],
      },
      {
        title: ['기업 작업 공간', 'Company workspace', 'Không gian làm việc doanh nghiệp'],
        lines: [
          ['회원 로그인 후 [[메뉴]] → [[기업 작업 공간]]에서 회사를 만들거나 받은 초대코드로 참여합니다.', 'After member sign-in, create a company or join with an invite code under [[메뉴]] → [[기업 작업 공간]].', 'Sau khi đăng nhập, tạo doanh nghiệp hoặc tham gia bằng mã mời trong [[메뉴]] → [[기업 작업 공간]].'],
          ['현재 적재안을 계획으로 저장해 직원과 공유하고, 승인 검토를 제출합니다. 제출한 사람은 자기 계획을 직접 승인할 수 없습니다.', 'Save the current loading as a plan to share with staff and submit it for review. The person who submits cannot approve their own plan.', 'Lưu phương án xếp hiện tại thành kế hoạch để chia sẻ với nhân viên và gửi xét duyệt. Người gửi không thể tự duyệt kế hoạch của mình.'],
          ['초대코드는 직원 이메일에 묶인 1회용이며 7일 동안 유효합니다. 메일로 자동 발송되지 않으니 직접 전달하세요.', 'An invite code is single-use, tied to the employee\'s email and valid for 7 days. It is not emailed automatically, so pass it on yourself.', 'Mã mời dùng một lần, gắn với email nhân viên và có hiệu lực 7 ngày. Mã không được gửi tự động qua email, hãy tự chuyển cho họ.'],
        ],
      },
    ],
  },
  {
    id: 'settings',
    title: ['화면 위쪽 설정', 'Settings in the top bar', 'Cài đặt ở thanh trên'],
    topics: [
      {
        title: ['자주 쓰는 설정', 'Common settings', 'Cài đặt thường dùng'],
        lines: [
          ['[[현재 장비]]: 지금 선택된 컨테이너·차량입니다. 누르면 다른 장비로 바꿀 수 있습니다.', '[[현재 장비]]: the container or vehicle in use. Press it to change equipment.', '[[현재 장비]]: container hoặc xe đang dùng. Nhấn để đổi thiết bị.'],
          ['배경: 3D 화면의 배경을 바꿉니다. 보기 전용이며 적재 계산과 무관합니다.', 'Background: changes the backdrop of the 3D view. It is display only and does not affect the calculation.', 'Nền: đổi phông nền của màn hình 3D. Chỉ để hiển thị, không ảnh hưởng đến tính toán.'],
          ['적재 규칙: 규칙을 바꾸면 이전 적재·점검 결과가 초기화되므로 다시 계산해야 합니다.', 'Loading rules: changing the rules clears earlier loading and inspection results, so run the loading again.', 'Quy tắc xếp hàng: đổi quy tắc sẽ xóa kết quả xếp và kiểm tra trước đó, cần tính lại.'],
          ['[[메뉴]] → [[차량 규격 관리]]: 차량의 내부 크기, 최대 적재중량, 바닥 허용하중을 실제 차량에 맞게 고칩니다.', '[[메뉴]] → [[차량 규격 관리]]: adjust a vehicle\'s inner size, maximum payload and allowed floor load to match the real vehicle.', '[[메뉴]] → [[차량 규격 관리]]: chỉnh kích thước trong, tải trọng tối đa và tải sàn cho phép cho đúng với xe thực tế.'],
        ],
      },
    ],
  },
  {
    id: 'caution',
    title: ['꼭 알아둘 점', 'Important limits', 'Giới hạn cần biết'],
    topics: [
      {
        title: ['계산 결과의 의미', 'What the results mean', 'Ý nghĩa của kết quả'],
        lines: [
          ['이 프로그램의 계산과 검증 통과는 실제 운송 안전 인증이나 출고 승인이 아닙니다.', 'A calculation or a passed verification in this program is not a real transport safety certification or dispatch approval.', 'Kết quả tính toán và kiểm tra đạt trong chương trình không phải là chứng nhận an toàn vận chuyển hay phê duyệt xuất hàng thực tế.'],
          ['장비 명판, 축하중 자료, 현장 고박 상태는 반드시 따로 확인하세요.', 'Always check the equipment nameplate, axle-load data and on-site securing separately.', 'Luôn kiểm tra riêng nhãn thiết bị, dữ liệu tải trục và tình trạng chằng buộc tại hiện trường.'],
          ['WHAT-IF 검토 결과는 검토 전용이며 출고 승인에 쓸 수 없습니다.', 'WHAT-IF review results are for review only and cannot be used for dispatch approval.', 'Kết quả xem xét WHAT-IF chỉ để tham khảo, không dùng để phê duyệt xuất hàng.'],
          ['화물 이동 연출과 대기장 배치는 화면 표시용이며 실제 상차 경로나 현장 동선을 검증한 것이 아닙니다.', 'Cargo motion and the yard layout are for display and do not verify the real loading route or site traffic.', 'Hiệu ứng di chuyển hàng và bố trí bãi chờ chỉ để hiển thị, không kiểm chứng lộ trình xếp hàng hay luồng di chuyển thực tế.'],
        ],
      },
    ],
  },
];

/** Labels marked with [[...]] anywhere in the manual. */
export function manualLabels(): string[] {
  const found = new Set<string>();
  const scan = (text: ManualText | undefined) => text?.forEach(value => {
    for (const match of value.matchAll(/\[\[(.+?)\]\]/g)) found.add(match[1]);
  });
  for (const section of USER_MANUAL) {
    scan(section.title); scan(section.intro);
    for (const topic of section.topics) { scan(topic.title); topic.lines.forEach(scan); }
  }
  return [...found];
}
