/** Member ID lookup and password reset copy. Names and emails remain user data. */
export const uiMessagesMemberRecovery: Readonly<Record<string, readonly [string, string]>> = {
  '아이디·비밀번호 찾기': ['Find ID or password', 'Tìm ID hoặc mật khẩu'],
  '찾을 정보': ['What to find', 'Thông tin cần tìm'],
  '아이디 찾기': ['Find ID', 'Tìm ID'],
  '비밀번호 찾기': ['Find password', 'Tìm mật khẩu'],
  '아이디는 가입한 이메일 주소입니다. 가입할 때 입력한 회원 이름으로 일부를 가린 이메일을 확인합니다.': [
    'Your ID is the email address you signed up with. Enter your member name to see the partly hidden email.',
    'ID là địa chỉ email bạn đã đăng ký. Nhập tên thành viên để xem email đã được che một phần.',
  ],
  '찾은 아이디': ['IDs found', 'ID tìm thấy'],
  '이 이름으로 가입한 회원이 없습니다.': ['No member signed up with this name.', 'Không có thành viên nào đăng ký với tên này.'],
  '인증코드': ['Verification code', 'Mã xác minh'],
  '새 비밀번호': ['New password', 'Mật khẩu mới'],
  '새 비밀번호 확인': ['Confirm new password', 'Xác nhận mật khẩu mới'],
  '다른 이메일로 다시 받기': ['Use a different email', 'Dùng email khác'],
  '가입한 이메일로 6자리 인증코드를 보냅니다. 코드는 10분 동안 사용할 수 있습니다.': [
    'We send a 6-digit code to the email you signed up with. The code is valid for 10 minutes.',
    'Chúng tôi gửi mã 6 chữ số đến email bạn đã đăng ký. Mã có hiệu lực trong 10 phút.',
  ],
  '비밀번호 변경': ['Change password', 'Đổi mật khẩu'],
  '인증코드 받기': ['Send code', 'Gửi mã'],
  '로그인으로 돌아가기': ['Back to sign in', 'Quay lại đăng nhập'],
  '가입된 이메일이면 인증코드를 보냈습니다. 메일이 오지 않으면 1분 뒤 다시 요청하세요.': [
    'If this email is registered, a code has been sent. If it does not arrive, request it again after 1 minute.',
    'Nếu email này đã đăng ký, mã đã được gửi. Nếu không nhận được, hãy yêu cầu lại sau 1 phút.',
  ],
  '새 비밀번호가 서로 일치하지 않습니다.': ['The new passwords do not match.', 'Hai mật khẩu mới không khớp.'],
  '비밀번호를 변경했습니다. 새 비밀번호로 로그인하세요.': [
    'Your password has been changed. Sign in with the new password.',
    'Đã đổi mật khẩu. Hãy đăng nhập bằng mật khẩu mới.',
  ],
  '회원 이름을 2자 이상 입력하세요.': ['Enter at least 2 characters of the member name.', 'Nhập tên thành viên ít nhất 2 ký tự.'],
  '아이디를 찾지 못했습니다.': ['Could not look up the ID.', 'Không thể tra cứu ID.'],
  '인증코드를 요청하지 못했습니다.': ['Could not request a code.', 'Không thể yêu cầu mã.'],
  '인증코드 6자리를 입력하세요.': ['Enter the 6-digit code.', 'Nhập mã 6 chữ số.'],
  '비밀번호를 변경하지 못했습니다.': ['Could not change the password.', 'Không thể đổi mật khẩu.'],
  '인증코드가 올바르지 않거나 만료되었습니다.': ['The code is incorrect or has expired.', 'Mã không đúng hoặc đã hết hạn.'],
  '인증코드를 여러 번 잘못 입력했습니다. 코드를 다시 받으세요.': [
    'Too many incorrect attempts. Request a new code.',
    'Nhập sai mã quá nhiều lần. Hãy yêu cầu mã mới.',
  ],
  '메일 발송 설정이 완료되지 않았습니다. 관리자에게 문의하세요.': [
    'Email delivery is not set up yet. Contact the administrator.',
    'Chưa thiết lập gửi email. Hãy liên hệ quản trị viên.',
  ],
  '인증코드 메일을 보내지 못했습니다. 잠시 후 다시 시도하세요.': [
    'Could not send the code email. Try again shortly.',
    'Không thể gửi email mã xác minh. Hãy thử lại sau.',
  ],
};
