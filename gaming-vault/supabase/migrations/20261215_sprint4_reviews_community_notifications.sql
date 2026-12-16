-- ============================================================================
-- GameVault 2.0 - Sprint 4 Reviews, Community & Notifications Migration
-- File: supabase/migrations/20261215_sprint4_reviews_community_notifications.sql
--
-- DEPENDENCIES:
--   1. DATABASE_SETUP.sql (games, library_items)
--   2. 20261215_sprint1_security_rls.sql (user_profiles, is_admin())
--   3. 20261215_sprint3_commerce_library_admin.sql (set_updated_at(), library_items)
--
-- DESIGN PRINCIPLES:
--   1. Non-destructive & Idempotent: Safe to re-run (IF NOT EXISTS,
--      DROP POLICY IF EXISTS, CREATE OR REPLACE).
--   2. Transaction-safe: Wrapped in BEGIN ... COMMIT.
--   3. Integrity & Least-privilege:
--      - game_reviews.verified_purchase is computed server-side via trigger
--        against public.library_items so clients cannot spoof verified status.
--      - Content moderation (hiding/locking/pinning, resolving content_reports)
--        is gated by public.is_admin().
--      - Notifications are readable/updatable only by the owning user; creation
--        is restricted to service_role.
-- ============================================================================

BEGIN;

-- Fallback if Sprint 4 is inspected standalone without Sprint 3 helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. GAME_REVIEWS: ONE REVIEW PER USER PER GAME + VERIFIED PURCHASE FLAG
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.game_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game_id BIGINT NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  body TEXT NOT NULL,
  verified_purchase BOOLEAN NOT NULL DEFAULT false,
  helpful_count INTEGER NOT NULL DEFAULT 0 CHECK (helpful_count >= 0),
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT game_reviews_user_game_unique UNIQUE (user_id, game_id)
);

CREATE INDEX IF NOT EXISTS idx_game_reviews_game_created
  ON public.game_reviews (game_id, created_at DESC)
  WHERE is_hidden = false;
CREATE INDEX IF NOT EXISTS idx_game_reviews_user_id ON public.game_reviews (user_id);
CREATE INDEX IF NOT EXISTS idx_game_reviews_helpful
  ON public.game_reviews (game_id, helpful_count DESC)
  WHERE is_hidden = false;

CREATE OR REPLACE FUNCTION public.sync_game_review_verified_purchase()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.verified_purchase := EXISTS (
    SELECT 1
    FROM public.library_items li
    WHERE li.user_id = NEW.user_id
      AND li.game_id = NEW.game_id
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_game_reviews_verified_purchase ON public.game_reviews;
CREATE TRIGGER trg_game_reviews_verified_purchase
  BEFORE INSERT OR UPDATE OF user_id, game_id, verified_purchase ON public.game_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_game_review_verified_purchase();

CREATE OR REPLACE FUNCTION public.guard_game_review_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.role() <> 'service_role' AND NOT public.is_admin() THEN
    IF TG_OP = 'INSERT' THEN
      NEW.helpful_count := 0;
      NEW.is_hidden := false;
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.helpful_count := OLD.helpful_count;
      NEW.is_hidden := OLD.is_hidden;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_game_reviews_guard_fields ON public.game_reviews;
CREATE TRIGGER trg_game_reviews_guard_fields
  BEFORE INSERT OR UPDATE ON public.game_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_game_review_fields();

DROP TRIGGER IF EXISTS trg_game_reviews_updated_at ON public.game_reviews;
CREATE TRIGGER trg_game_reviews_updated_at
  BEFORE UPDATE ON public.game_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.game_reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view visible game reviews" ON public.game_reviews;
CREATE POLICY "Anyone can view visible game reviews"
  ON public.game_reviews FOR SELECT
  USING (is_hidden = false OR auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can create their own game reviews" ON public.game_reviews;
CREATE POLICY "Users can create their own game reviews"
  ON public.game_reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own game reviews" ON public.game_reviews;
CREATE POLICY "Users can update their own game reviews"
  ON public.game_reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can moderate game reviews" ON public.game_reviews;
CREATE POLICY "Admins can moderate game reviews"
  ON public.game_reviews FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Users or admins can delete game reviews" ON public.game_reviews;
CREATE POLICY "Users or admins can delete game reviews"
  ON public.game_reviews FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Service role can manage game reviews" ON public.game_reviews;
CREATE POLICY "Service role can manage game reviews"
  ON public.game_reviews FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 2. COMMUNITY_POSTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game_id BIGINT REFERENCES public.games(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'discussion' CHECK (
    category IN ('discussion', 'guide', 'showcase', 'question', 'news')
  ),
  tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  like_count INTEGER NOT NULL DEFAULT 0 CHECK (like_count >= 0),
  comment_count INTEGER NOT NULL DEFAULT 0 CHECK (comment_count >= 0),
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  is_locked BOOLEAN NOT NULL DEFAULT false,
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_community_posts_created
  ON public.community_posts (is_pinned DESC, created_at DESC)
  WHERE is_hidden = false;
CREATE INDEX IF NOT EXISTS idx_community_posts_game_id
  ON public.community_posts (game_id, created_at DESC)
  WHERE game_id IS NOT NULL AND is_hidden = false;
CREATE INDEX IF NOT EXISTS idx_community_posts_author_id ON public.community_posts (author_id);
CREATE INDEX IF NOT EXISTS idx_community_posts_category ON public.community_posts (category);
CREATE INDEX IF NOT EXISTS idx_community_posts_tags ON public.community_posts USING GIN (tags);

DROP TRIGGER IF EXISTS trg_community_posts_updated_at ON public.community_posts;
CREATE TRIGGER trg_community_posts_updated_at
  BEFORE UPDATE ON public.community_posts
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.guard_community_post_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.role() <> 'service_role' AND NOT public.is_admin() THEN
    IF TG_OP = 'INSERT' THEN
      NEW.is_pinned := false;
      NEW.is_locked := false;
      NEW.is_hidden := false;
      NEW.like_count := 0;
      NEW.comment_count := 0;
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.is_pinned := OLD.is_pinned;
      NEW.is_locked := OLD.is_locked;
      NEW.is_hidden := OLD.is_hidden;
      NEW.like_count := OLD.like_count;
      NEW.comment_count := OLD.comment_count;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_community_posts_guard_fields ON public.community_posts;
CREATE TRIGGER trg_community_posts_guard_fields
  BEFORE INSERT OR UPDATE ON public.community_posts
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_community_post_fields();

ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view visible community posts" ON public.community_posts;
CREATE POLICY "Anyone can view visible community posts"
  ON public.community_posts FOR SELECT
  USING (is_hidden = false OR auth.uid() = author_id OR public.is_admin());

DROP POLICY IF EXISTS "Authenticated users can create community posts" ON public.community_posts;
CREATE POLICY "Authenticated users can create community posts"
  ON public.community_posts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS "Authors can update their own community posts" ON public.community_posts;
CREATE POLICY "Authors can update their own community posts"
  ON public.community_posts FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS "Admins can moderate community posts" ON public.community_posts;
CREATE POLICY "Admins can moderate community posts"
  ON public.community_posts FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Authors or admins can delete community posts" ON public.community_posts;
CREATE POLICY "Authors or admins can delete community posts"
  ON public.community_posts FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id OR public.is_admin());

DROP POLICY IF EXISTS "Service role can manage community posts" ON public.community_posts;
CREATE POLICY "Service role can manage community posts"
  ON public.community_posts FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 3. COMMUNITY_COMMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.community_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  parent_comment_id UUID REFERENCES public.community_comments(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_community_comments_post_created
  ON public.community_comments (post_id, created_at ASC)
  WHERE is_hidden = false;
CREATE INDEX IF NOT EXISTS idx_community_comments_author_id ON public.community_comments (author_id);
CREATE INDEX IF NOT EXISTS idx_community_comments_parent_id
  ON public.community_comments (parent_comment_id)
  WHERE parent_comment_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.sync_post_comment_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.community_posts
    SET comment_count = comment_count + 1
    WHERE id = NEW.post_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.community_posts
    SET comment_count = GREATEST(comment_count - 1, 0)
    WHERE id = OLD.post_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_community_comments_count ON public.community_comments;
CREATE TRIGGER trg_community_comments_count
  AFTER INSERT OR DELETE ON public.community_comments
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_post_comment_count();

DROP TRIGGER IF EXISTS trg_community_comments_updated_at ON public.community_comments;
CREATE TRIGGER trg_community_comments_updated_at
  BEFORE UPDATE ON public.community_comments
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.guard_community_comment_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.role() <> 'service_role' AND NOT public.is_admin() THEN
    IF TG_OP = 'INSERT' THEN
      NEW.is_hidden := false;
      NEW.like_count := 0;
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.post_id := OLD.post_id;
      NEW.is_hidden := OLD.is_hidden;
      NEW.like_count := OLD.like_count;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_community_comments_guard_fields ON public.community_comments;
CREATE TRIGGER trg_community_comments_guard_fields
  BEFORE INSERT OR UPDATE ON public.community_comments
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_community_comment_fields();

ALTER TABLE public.community_comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view visible community comments" ON public.community_comments;
CREATE POLICY "Anyone can view visible community comments"
  ON public.community_comments FOR SELECT
  USING (is_hidden = false OR auth.uid() = author_id OR public.is_admin());

DROP POLICY IF EXISTS "Authenticated users can comment on open posts" ON public.community_comments;
CREATE POLICY "Authenticated users can comment on open posts"
  ON public.community_comments FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = author_id
    AND EXISTS (
      SELECT 1
      FROM public.community_posts p
      WHERE p.id = post_id
        AND p.is_locked = false
        AND p.is_hidden = false
    )
  );

DROP POLICY IF EXISTS "Authors can update their own comments" ON public.community_comments;
CREATE POLICY "Authors can update their own comments"
  ON public.community_comments FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS "Admins can moderate community comments" ON public.community_comments;
CREATE POLICY "Admins can moderate community comments"
  ON public.community_comments FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Authors or admins can delete community comments" ON public.community_comments;
CREATE POLICY "Authors or admins can delete community comments"
  ON public.community_comments FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id OR public.is_admin());

DROP POLICY IF EXISTS "Service role can manage community comments" ON public.community_comments;
CREATE POLICY "Service role can manage community comments"
  ON public.community_comments FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 4. COMMUNITY_REACTIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.community_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('post', 'comment', 'review')),
  target_id UUID NOT NULL,
  reaction_type TEXT NOT NULL DEFAULT 'upvote' CHECK (
    reaction_type IN ('upvote', 'like', 'helpful', 'insightful')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT community_reactions_unique UNIQUE (user_id, target_type, target_id, reaction_type)
);

CREATE INDEX IF NOT EXISTS idx_community_reactions_target
  ON public.community_reactions (target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_community_reactions_user
  ON public.community_reactions (user_id);

CREATE OR REPLACE FUNCTION public.sync_reaction_counters()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_target_type TEXT;
  v_target_id UUID;
  v_delta INTEGER;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_target_type := NEW.target_type;
    v_target_id := NEW.target_id;
    v_delta := 1;
  ELSIF TG_OP = 'DELETE' THEN
    v_target_type := OLD.target_type;
    v_target_id := OLD.target_id;
    v_delta := -1;
  ELSE
    RETURN NULL;
  END IF;

  IF v_target_type = 'post' THEN
    UPDATE public.community_posts
    SET like_count = GREATEST(like_count + v_delta, 0)
    WHERE id = v_target_id;
  ELSIF v_target_type = 'review' THEN
    UPDATE public.game_reviews
    SET helpful_count = GREATEST(helpful_count + v_delta, 0)
    WHERE id = v_target_id;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_community_reactions_counter ON public.community_reactions;
CREATE TRIGGER trg_community_reactions_counter
  AFTER INSERT OR DELETE ON public.community_reactions
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_reaction_counters();

ALTER TABLE public.community_reactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view community reactions" ON public.community_reactions;
CREATE POLICY "Anyone can view community reactions"
  ON public.community_reactions FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can add reactions" ON public.community_reactions;
CREATE POLICY "Authenticated users can add reactions"
  ON public.community_reactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can remove their own reactions" ON public.community_reactions;
CREATE POLICY "Users can remove their own reactions"
  ON public.community_reactions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role can manage community reactions" ON public.community_reactions;
CREATE POLICY "Service role can manage community reactions"
  ON public.community_reactions FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 5. CONTENT_REPORTS (MODERATION QUEUE)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.content_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('post', 'comment', 'review')),
  target_id UUID NOT NULL,
  reason TEXT NOT NULL CHECK (
    reason IN ('spam', 'harassment', 'hate_speech', 'spoilers', 'misinformation', 'other')
  ),
  details TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (
    status IN ('open', 'reviewing', 'resolved', 'dismissed')
  ),
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  resolution_note TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT content_reports_reporter_target_unique UNIQUE (reporter_id, target_type, target_id)
);

CREATE INDEX IF NOT EXISTS idx_content_reports_status_created
  ON public.content_reports (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_reports_target
  ON public.content_reports (target_type, target_id);

DROP TRIGGER IF EXISTS trg_content_reports_updated_at ON public.content_reports;
CREATE TRIGGER trg_content_reports_updated_at
  BEFORE UPDATE ON public.content_reports
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.content_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Reporters and admins can view content reports" ON public.content_reports;
CREATE POLICY "Reporters and admins can view content reports"
  ON public.content_reports FOR SELECT
  TO authenticated
  USING (auth.uid() = reporter_id OR public.is_admin());

DROP POLICY IF EXISTS "Authenticated users can submit content reports" ON public.content_reports;
CREATE POLICY "Authenticated users can submit content reports"
  ON public.content_reports FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = reporter_id
    AND status = 'open'
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
    AND resolution_note IS NULL
  );

DROP POLICY IF EXISTS "Admins can update content reports" ON public.content_reports;
CREATE POLICY "Admins can update content reports"
  ON public.content_reports FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete content reports" ON public.content_reports;
CREATE POLICY "Admins can delete content reports"
  ON public.content_reports FOR DELETE
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Service role can manage content reports" ON public.content_reports;
CREATE POLICY "Service role can manage content reports"
  ON public.content_reports FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 6. NOTIFICATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (
    type IN (
      'order_paid',
      'library_grant',
      'comment_reply',
      'post_reaction',
      'review_helpful',
      'report_resolved',
      'system'
    )
  ),
  title TEXT NOT NULL,
  body TEXT,
  link TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  is_read BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread_created
  ON public.notifications (user_id, is_read, created_at DESC);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own notifications" ON public.notifications;
CREATE POLICY "Users can view their own notifications"
  ON public.notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own notifications" ON public.notifications;
CREATE POLICY "Users can update their own notifications"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.guard_notification_update_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.role() <> 'service_role' THEN
    NEW.user_id := OLD.user_id;
    NEW.type := OLD.type;
    NEW.title := OLD.title;
    NEW.body := OLD.body;
    NEW.link := OLD.link;
    NEW.metadata := OLD.metadata;
    NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notifications_guard_update ON public.notifications;
CREATE TRIGGER trg_notifications_guard_update
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_notification_update_fields();

DROP POLICY IF EXISTS "Users can delete their own notifications" ON public.notifications;
CREATE POLICY "Users can delete their own notifications"
  ON public.notifications FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role can manage notifications" ON public.notifications;
CREATE POLICY "Service role can manage notifications"
  ON public.notifications FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

COMMIT;
