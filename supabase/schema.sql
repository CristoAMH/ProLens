-- ============================================================
-- ProLens Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- ─── Custom Types ───

-- Enum for user roles
CREATE TYPE user_role AS ENUM ('student', 'pro', 'admin');
-- If the type already exists, run this in your editor to upgrade it:
-- ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'admin';

-- Enum for VOD review status
CREATE TYPE vod_status AS ENUM (
  'PENDING_PAYMENT',
  'ASSIGNED',
  'IN_REVIEW',
  'COMPLETED'
);

-- ─── Tables ───

-- Profiles table — extends Supabase auth.users
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  username TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- VODs table — stores video review requests
CREATE TABLE vods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  coach_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  video_url TEXT NOT NULL,
  status vod_status NOT NULL DEFAULT 'PENDING_PAYMENT',
  price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  stripe_session_id TEXT,
  estimated_delivery_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Indexes ───

CREATE INDEX idx_vods_student_id ON vods(student_id);
CREATE INDEX idx_vods_coach_id ON vods(coach_id);
CREATE INDEX idx_vods_status ON vods(status);

-- ─── Auto-update updated_at trigger ───

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_vods_updated_at
  BEFORE UPDATE ON vods
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ─── Row Level Security ───

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE vods ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Anyone can view profiles"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile on signup"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- VODs policies
CREATE POLICY "Students can view own VODs"
  ON vods FOR SELECT
  USING (auth.uid() = student_id);

CREATE POLICY "Coaches can view assigned VODs"
  ON vods FOR SELECT
  USING (auth.uid() = coach_id);

CREATE POLICY "Students can insert own VODs"
  ON vods FOR INSERT
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Coaches can update assigned VODs"
  ON vods FOR UPDATE
  USING (auth.uid() = coach_id);

-- ─── Storage ───

-- Create the vods storage bucket (public, for video playback) with 500MB file size limit
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('vods', 'vods', true, 524288000)
ON CONFLICT (id) DO UPDATE 
SET public = true, file_size_limit = 524288000;

-- Storage policies: users can upload to their own folder
CREATE POLICY "Users can upload to own folder"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'vods'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Storage policies: users can read their own VODs
CREATE POLICY "Users can read own VODs"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'vods'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Storage policies: coaches can read assigned students' VODs
-- (This would need a function or view to check coach assignments — simplified for now)
CREATE POLICY "Coaches can read assigned VODs"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'vods'
    AND EXISTS (
      SELECT 1 FROM vods v
      WHERE v.coach_id = auth.uid()
      AND v.video_url LIKE '%' || storage.filename(name) || '%'
    )
  );

-- ─── Database Triggers ───

-- Create profile automatically on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, username, role)
  VALUES (
    new.id, 
    new.email, 
    -- Generar username a partir del email o id
    COALESCE(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1) || '_' || substr(new.id::text, 1, 5)),
    'student' -- Por defecto alumno
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function after a user is created
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==========================================
-- PROLENS REVIEWS MODULE (CANVAS & DUAL AUDIO)
-- ==========================================

CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vod_id UUID NOT NULL REFERENCES vods(id) ON DELETE CASCADE,
  coach_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  audio_url TEXT,
  annotations JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reviews_vod_id ON reviews(vod_id);

CREATE TRIGGER set_reviews_updated_at
  BEFORE UPDATE ON reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view reviews"
  ON reviews FOR SELECT
  USING (true);

CREATE POLICY "Coaches can create reviews"
  ON reviews FOR INSERT
  WITH CHECK (auth.uid() = coach_id);

CREATE POLICY "Coaches can update own reviews"
  ON reviews FOR UPDATE
  USING (auth.uid() = coach_id);

-- Create the reviews_audio storage bucket (public for easier playback)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('reviews_audio', 'reviews_audio', true, 104857600) -- 100MB max per audio
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Coaches can upload audio"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'reviews_audio'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY "Anyone can listen to review audio"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'reviews_audio');
