// Supabase(서버) 연결 정보
// 비어 있으면 "체험 모드"로 동작합니다: 기록이 이 기기에만 저장되고, 교사 화면도 이 기기의 기록만 보여 줍니다.
// 연결 방법은 docs/서버-연결-안내.md 참고
//
// anon key는 웹 페이지에 넣도록 만들어진 공개용 키입니다.
// service_role key(비밀 키)는 절대 여기에 넣지 마세요.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || ''
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || ''
