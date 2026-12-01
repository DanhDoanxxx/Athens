-- ============================================================================
-- ATHENS 399 PWA — Supabase Schema & Row Level Security (RLS) Policies
-- Giai đoạn 1–4: Chuẩn hóa bảng profiles (RBAC), user_progress (Cloud Sync)
-- & hàm RPC nguyên tử OCC chống xung đột ghi đồng thời (kể cả lần ghi đầu tiên)
-- Chạy toàn bộ script này trong Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. BẢNG PROFILES (Lưu vai trò người dùng: student | teacher | admin)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tự động tạo bản ghi profile mặc định role = 'student' khi người dùng đăng ký
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (NEW.id, NEW.email, 'student')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. BẢNG USER_PROGRESS (Lưu tiến trình JSON đã chuẩn hóa)
CREATE TABLE IF NOT EXISTS public.user_progress (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  state_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  version BIGINT NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT state_json_is_object CHECK (jsonb_typeof(state_json) = 'object')
);

-- Nâng cấp an toàn cho cơ sở dữ liệu đã tồn tại trước Giai đoạn 1
ALTER TABLE public.user_progress ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 1;

-- Hàm tự động cập nhật mốc updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_user_progress_updated_at ON public.user_progress;
CREATE TRIGGER trg_user_progress_updated_at
  BEFORE UPDATE ON public.user_progress
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. BẬT ROW LEVEL SECURITY (RLS) BẮT BUỘC
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

-- 4. CHÍNH SÁCH RLS CHO public.profiles
-- Người dùng chỉ được xem hồ sơ của chính mình; KHÔNG cấp quyền UPDATE/INSERT/DELETE
-- trực tiếp từ client để chặn tuyệt đối việc tự nâng quyền role = 'admin'.
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Chặn đặc quyền ghi từ role anon/authenticated lên bảng profiles
REVOKE INSERT, UPDATE, DELETE ON public.profiles FROM anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;

-- 5. CHÍNH SÁCH RLS CHO public.user_progress
-- Người dùng chỉ đọc, thêm, sửa, xóa tiến trình của chính mình (auth.uid() = user_id)
DROP POLICY IF EXISTS "user_progress_select_own" ON public.user_progress;
CREATE POLICY "user_progress_select_own"
  ON public.user_progress
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_progress_insert_own" ON public.user_progress;
CREATE POLICY "user_progress_insert_own"
  ON public.user_progress
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_progress_update_own" ON public.user_progress;
CREATE POLICY "user_progress_update_own"
  ON public.user_progress
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_progress_delete_own" ON public.user_progress;
CREATE POLICY "user_progress_delete_own"
  ON public.user_progress
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

REVOKE ALL ON public.user_progress FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_progress TO authenticated;

-- ============================================================================

-- 5B. HÀM RPC ĐỒNG BỘ NGUYÊN TỬ KIỂM SOÁT PHIÊN BẢN (OPTIMISTIC CONCURRENCY CONTROL)
-- Chặn tuyệt đối lỗi ghi đè (lost update) khi hai thiết bị đẩy dữ liệu đồng thời,
-- kể cả khi cùng ghi lần đầu tiên trên tài khoản mới.
CREATE OR REPLACE FUNCTION public.upsert_user_progress_atomic(
  p_state_json JSONB,
  p_expected_version BIGINT DEFAULT NULL,
  p_force BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_row public.user_progress%ROWTYPE;
  v_next_ver BIGINT;
  v_now TIMESTAMPTZ;
  v_dev_label TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: auth.uid() is null';
  END IF;

  IF p_state_json IS NULL OR jsonb_typeof(p_state_json) <> 'object' THEN
    RAISE EXCEPTION 'Invalid state_json: must be a JSON object';
  END IF;

  IF octet_length(p_state_json::text) > 5242880 THEN
    RAISE EXCEPTION 'Payload too large: state_json exceeds 5 MB limit';
  END IF;

  -- Khóa hàng nguyên tử (row-level lock) ngăn hai thiết bị ghi đè nhau cùng lúc
  SELECT * INTO v_row
  FROM public.user_progress
  WHERE user_id = v_uid
  FOR UPDATE;

  IF NOT FOUND THEN
    -- Chống race condition khi 2 thiết bị cùng ghi lần đầu tiên đồng thời
    INSERT INTO public.user_progress (user_id, state_json, version, updated_at)
    VALUES (v_uid, p_state_json, 1, NOW())
    ON CONFLICT (user_id) DO NOTHING
    RETURNING version, updated_at INTO v_next_ver, v_now;

    IF FOUND THEN
      RETURN jsonb_build_object(
        'ok', true,
        'conflict', false,
        'version', v_next_ver,
        'updated_at', v_now
      );
    END IF;

    -- Thiết bị khác vừa chèn trước vài mili-giây: khóa lại bản ghi đó để kiểm tra xung đột OCC
    SELECT * INTO v_row
    FROM public.user_progress
    WHERE user_id = v_uid
    FOR UPDATE;
  END IF;

  IF NOT p_force AND (p_expected_version IS NULL OR v_row.version <> p_expected_version) THEN
    v_dev_label := COALESCE(v_row.state_json->'deviceMeta'->>'deviceLabel', 'thiết bị khác');
    RETURN jsonb_build_object(
      'ok', false,
      'conflict', true,
      'server_version', v_row.version,
      'server_updated_at', v_row.updated_at,
      'server_device_label', v_dev_label
    );
  END IF;

  UPDATE public.user_progress
  SET state_json = p_state_json,
      version = v_row.version + 1,
      updated_at = NOW()
  WHERE user_id = v_uid
  RETURNING version, updated_at INTO v_next_ver, v_now;

  RETURN jsonb_build_object(
    'ok', true,
    'conflict', false,
    'version', v_next_ver,
    'updated_at', v_now
  );
END;
$$;

REVOKE ALL ON FUNCTION public.upsert_user_progress_atomic(JSONB, BIGINT, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.upsert_user_progress_atomic(JSONB, BIGINT, BOOLEAN) TO authenticated;

-- 6. TRUY VẤN KIỂM TRA NHANH SAU KHI CHẠY (Tùy chọn)
-- ============================================================================
-- Kiểm tra trạng thái RLS (cả 2 bảng phải có rowsecurity = true):
-- SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' AND tablename IN ('profiles', 'user_progress');
--
-- Kiểm tra danh sách policy đang áp dụng:
-- SELECT tablename, policyname, cmd, roles FROM pg_policies WHERE schemaname = 'public' AND tablename IN ('profiles', 'user_progress');
--
-- Cấp quyền admin/teacher (CHỈ thực hiện qua SQL Editor với quyền service_role):
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'ban@example.com';
